"""Polite HTTP fetching with robots.txt enforcement and retry handling."""

import ipaddress
import socket
import ssl
import time
import urllib.robotparser
from urllib.parse import urlparse

import httpx
import truststore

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


def is_allowed_by_robots(url: str) -> bool:
    """Check whether the configured crawler may fetch a URL."""
    parsed = urlparse(url)
    robots_url = f"{parsed.scheme}://{parsed.netloc}/robots.txt"

    response = _client.get(
        robots_url,
        headers={"User-Agent": settings.user_agent},
        timeout=10.0,
        follow_redirects=True,  # sbi.co.in → sbi.bank.in, TGPSC 302s its robots.txt
    )

    # RFC 9309: a 4xx robots.txt means "no rules"; a 5xx still stops us (raise below).
    if 400 <= response.status_code < 500:
        return True

    response.raise_for_status()

    parser = urllib.robotparser.RobotFileParser()
    parser.parse(response.text.splitlines())

    return parser.can_fetch(settings.user_agent, url)


def fetch(url: str) -> httpx.Response:
    """Fetch a URL after checking robots.txt, with retries and crawl delay."""
    headers = {"User-Agent": settings.user_agent}

    for attempt in range(4):
        if attempt > 0:
            time.sleep(2 ** (attempt - 1))

        try:
            # Inside the retry: a flaky TLS handshake on robots.txt (IBPS) is retried too.
            # PermissionError is not an httpx error, so a real "disallow" stops at once.
            if not is_allowed_by_robots(url):
                raise PermissionError(f"robots.txt disallows fetching: {url}")

            response = _client.get(
                url,
                headers=headers,
                timeout=10.0,
                follow_redirects=True,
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
