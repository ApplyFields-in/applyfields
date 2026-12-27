"""Polite HTTP fetching with robots.txt enforcement and retry handling."""

import ipaddress
import socket
import ssl
import time
from pathlib import Path
from urllib.parse import urlparse

import certifi
import httpx
import truststore
from protego import Protego

from app.config import settings

_ssl_context = truststore.SSLContext(ssl.PROTOCOL_TLS_CLIENT)


def _refuse_private_hosts(request: httpx.Request) -> None:
    """SSRF guard: links come from third-party pages, so never call our own network.

    Runs on every request, redirects included (httpx request hook).
    """
    # ponytail: checks DNS once, httpx resolves again (DNS-rebinding gap); pin the IP in a
    # custom transport if that ever matters.
    host = request.url.host
    try:
        infos = socket.getaddrinfo(host, None)
    except socket.gaierror:
        return  # unknown host: let httpx raise its own ConnectError
    for info in infos:
        if not ipaddress.ip_address(str(info[4][0]).split("%")[0]).is_global:
            raise PermissionError(f"Refusing to fetch non-public address: {host}")


# Every outbound scraper request goes through this client.
_client = httpx.Client(verify=_ssl_context, event_hooks={"request": [_refuse_private_hosts]})


def _context_with_intermediates() -> ssl.SSLContext:
    """Public roots plus the intermediate CAs some official sites leave out of their chain
    (APPSC). Windows fetches a missing intermediate itself; OpenSSL on Linux (Render) does not."""
    context = ssl.create_default_context(cafile=certifi.where())
    context.load_verify_locations(Path(__file__).parent / "certs" / "intermediates.pem")
    return context


def _legacy_context() -> ssl.SSLContext:
    """Many state government servers (HPPSC, MPPSC, RSMSSB, UPSSSC …) still need TLS legacy
    renegotiation, which OpenSSL 3 refuses. Certificates are still fully verified.
    ponytail: legacy renegotiation is weaker against an active MITM; acceptable for reading
    public notices, used only after that exact handshake error."""
    context = _context_with_intermediates()
    context.options |= getattr(ssl, "OP_LEGACY_SERVER_CONNECT", 0x4)
    return context


_hooks = {"request": [_refuse_private_hosts]}
_fallback_client = httpx.Client(verify=_context_with_intermediates(), event_hooks=_hooks)
_legacy_client = httpx.Client(verify=_legacy_context(), event_hooks=_hooks)


def _get(url: str, **kwargs) -> httpx.Response:
    """GET (POST when `data` is given) through the normal client; on an incomplete certificate
    chain once more with the bundled intermediates, on an old-TLS server once more with legacy
    renegotiation. Nothing here skips a certificate check."""
    verb = "post" if "data" in kwargs else "get"
    try:
        return getattr(_client, verb)(url, **kwargs)
    except httpx.ConnectError as exc:
        if "UNSAFE_LEGACY_RENEGOTIATION_DISABLED" in str(exc):
            return getattr(_legacy_client, verb)(url, **kwargs)
        if "CERTIFICATE_VERIFY_FAILED" in str(exc):
            return getattr(_fallback_client, verb)(url, **kwargs)
        raise


def is_allowed_by_robots(url: str) -> bool:
    """Check whether the configured crawler may fetch a URL."""
    parsed = urlparse(url)
    robots_url = f"{parsed.scheme}://{parsed.netloc}/robots.txt"

    response = _get(
        robots_url,
        headers={"User-Agent": settings.user_agent},
        timeout=10.0,
        follow_redirects=True,  # sbi.co.in → sbi.bank.in, TGPSC 302s its robots.txt
    )

    # RFC 9309: a 4xx robots.txt means "no rules"; a 5xx still stops us (raise below).
    if 400 <= response.status_code < 500:
        return True

    response.raise_for_status()

    # Not urllib.robotparser: older Pythons take the first matching rule, not the longest, and
    # ignore wildcards, so the same robots.txt was read differently here and on the server.
    return Protego.parse(response.text).can_fetch(url, settings.user_agent.split("/")[0])


def fetch(url: str, data: dict | None = None) -> httpx.Response:
    """Fetch a URL after checking robots.txt, with retries and crawl delay.
    `data` makes it a form POST, for list pages that load rows by ajax (BPSC); only read-only
    queries belong here, since a failed attempt is sent again."""
    headers = {"User-Agent": settings.user_agent}
    extra = {"data": data} if data is not None else {}

    for attempt in range(4):
        if attempt > 0:
            time.sleep(2 ** (attempt - 1))

        try:
            # Inside the retry: a flaky TLS handshake on robots.txt (IBPS) is retried too.
            # PermissionError is not an httpx error, so a real "disallow" stops at once.
            if not is_allowed_by_robots(url):
                raise PermissionError(f"robots.txt disallows fetching: {url}")

            response = _get(
                url,
                headers=headers,
                timeout=10.0,
                follow_redirects=True,
                **extra,
            )
            response.raise_for_status()

            # Apply the configured delay after a successful fetch.
            if settings.crawl_delay_seconds > 0:
                time.sleep(settings.crawl_delay_seconds)

            return response

        except httpx.HTTPError:
            if attempt == 3:
                raise

    raise RuntimeError("Fetch failed unexpectedly")
