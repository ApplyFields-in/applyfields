import {
  BadRequestException,
  Injectable,
  Logger,
  Optional,
  ServiceUnavailableException,
} from '@nestjs/common';
import * as net from 'node:net';

export interface VirusScanResult {
  clean: boolean;
  threat?: string;
  engine: 'clamav' | 'builtin' | 'disabled';
}

export interface VirusScanConfig {
  host?: string;
  port?: number;
  timeoutMs?: number;
  failClosed?: boolean;
  mode?: string;
}

// Standard EICAR antivirus test signature (split to avoid static false positives in source scanners).
const EICAR_SIGNATURE =
  'X5O!P%@AP[4\\PZX54(P^)7CC)7}$' + 'EICAR-STANDARD-ANTIVIRUS-TEST-FILE!$H+H*';
const EICAR_BUFFER = Buffer.from(EICAR_SIGNATURE, 'ascii');
const STREAM_CHUNK_BYTES = 64 * 1024;

@Injectable()
export class VirusScanService {
  private readonly logger = new Logger(VirusScanService.name);
  private readonly host: string;
  private readonly port: number;
  private readonly timeoutMs: number;
  private readonly failClosed: boolean;
  private readonly mode: string;
  private warnedFallback = false;

  constructor(@Optional() config?: VirusScanConfig) {
    this.host = (config?.host ?? process.env.CLAMAV_HOST ?? '').trim();
    const parsedPort = Number(config?.port ?? process.env.CLAMAV_PORT ?? 3310);
    this.port = Number.isFinite(parsedPort) && parsedPort > 0 ? parsedPort : 3310;
    const parsedTimeout = Number(config?.timeoutMs ?? process.env.CLAMAV_TIMEOUT_MS ?? 10000);
    this.timeoutMs = Number.isFinite(parsedTimeout) && parsedTimeout > 0 ? parsedTimeout : 10000;
    this.mode = (config?.mode ?? process.env.VIRUS_SCAN_MODE ?? '').trim().toLowerCase();

    if (config?.failClosed !== undefined) {
      this.failClosed = config.failClosed;
    } else if (process.env.VIRUS_SCAN_FAIL_CLOSED !== undefined) {
      this.failClosed = process.env.VIRUS_SCAN_FAIL_CLOSED === 'true';
    } else {
      this.failClosed = process.env.NODE_ENV === 'production' && this.host.length > 0;
    }
  }

  /**
   * Scans an in-memory buffer for EICAR signatures and, when ClamAV (`clamd`)
   * is configured, streams the buffer over TCP using the `zINSTREAM` protocol.
   */
  async scanBuffer(buffer: Buffer): Promise<VirusScanResult> {
    if (this.mode === 'off') {
      return { clean: true, engine: 'disabled' };
    }

    if (buffer.includes(EICAR_BUFFER)) {
      return {
        clean: false,
        threat: 'Eicar-Signature',
        engine: 'builtin',
      };
    }

    if (!this.host) {
      if (this.failClosed) {
        throw new ServiceUnavailableException(
          'Document virus scanner is not configured. Please try again later.',
        );
      }
      if (!this.warnedFallback) {
        this.warnedFallback = true;
        this.logger.warn(
          'CLAMAV_HOST is not set; using built-in signature checks only (dev fallback).',
        );
      }
      return { clean: true, engine: 'builtin' };
    }

    try {
      return await this.scanWithClamd(buffer);
    } catch (err) {
      if (
        err instanceof BadRequestException ||
        err instanceof ServiceUnavailableException
      ) {
        throw err;
      }
      const message = err instanceof Error ? err.message : String(err);
      this.logger.error(`ClamAV scan failed (${this.host}:${this.port}): ${message}`);
      if (this.failClosed) {
        throw new ServiceUnavailableException(
          'Document security scanner is temporarily unavailable. Please try again later.',
        );
      }
      return { clean: true, engine: 'builtin' };
    }
  }

  /** Scans the buffer and throws a user-facing BadRequestException if an infection is detected. */
  async scanOrThrow(
    buffer: Buffer,
    context?: { fileName?: string; userId?: string },
  ): Promise<VirusScanResult> {
    const result = await this.scanBuffer(buffer);
    if (!result.clean) {
      this.logger.warn(
        `Blocked infected upload (${result.threat ?? 'unknown'}) engine=${result.engine} file=${context?.fileName ?? 'unknown'} user=${context?.userId ?? 'unknown'}`,
      );
      throw new BadRequestException(
        `Upload blocked: security scan detected malicious content (${result.threat ?? 'malware'}). Please verify your file and try again.`,
      );
    }
    return result;
  }

  private scanWithClamd(buffer: Buffer): Promise<VirusScanResult> {
    return new Promise((resolve, reject) => {
      const socket = net.createConnection({ host: this.host, port: this.port });
      const chunks: Buffer[] = [];
      let settled = false;

      const finish = (err?: Error, result?: VirusScanResult) => {
        if (settled) return;
        settled = true;
        socket.destroy();
        if (err) reject(err);
        else if (result) resolve(result);
      };

      socket.setTimeout(this.timeoutMs, () => {
        finish(new Error(`ClamAV scan timed out after ${this.timeoutMs}ms`));
      });

      socket.on('error', (err) => finish(err));
      socket.on('data', (chunk) => chunks.push(chunk));

      socket.on('connect', () => {
        socket.write('zINSTREAM\0');
        for (let offset = 0; offset < buffer.length; offset += STREAM_CHUNK_BYTES) {
          const slice = buffer.subarray(offset, offset + STREAM_CHUNK_BYTES);
          const header = Buffer.allocUnsafe(4);
          header.writeUInt32BE(slice.length, 0);
          socket.write(header);
          socket.write(slice);
        }
        socket.end(Buffer.alloc(4, 0));
      });

      socket.on('end', () => {
        const raw = Buffer.concat(chunks).toString('utf8').replace(/\0/g, '').trim();
        if (!raw) {
          return finish(new Error('Empty response from ClamAV daemon'));
        }
        const foundMatch = raw.match(/stream:\s*(.+?)\s+FOUND$/i);
        if (foundMatch) {
          return finish(undefined, {
            clean: false,
            threat: foundMatch[1],
            engine: 'clamav',
          });
        }
        if (/stream:\s*OK$/i.test(raw)) {
          return finish(undefined, { clean: true, engine: 'clamav' });
        }
        return finish(new Error(`Unexpected ClamAV response: ${raw}`));
      });
    });
  }
}
