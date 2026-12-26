import ssl

import httpx
import pytest

from app import fetcher
from app.fetcher import fetch, is_allowed_by_robots


def test_fetch_returns_response():
    response = fetch("https://example.com")

    assert response.status_code == 200
    assert "Example Domain" in response.text


def test_robots_check_allows_example():
    assert is_allowed_by_robots("https://example.com/")


def test_fetch_retries_on_http_error(monkeypatch):
    calls = []

    def fake_get(*args, **kwargs):
        calls.append(1)

        if len(calls) < 4:
            raise httpx.ConnectError("temporary failure")

        return httpx.Response(200, request=httpx.Request("GET", "https://example.com"))

    monkeypatch.setattr(fetcher._client, "get", fake_get)
    monkeypatch.setattr("app.fetcher.is_allowed_by_robots", lambda url: True)
    monkeypatch.setattr("app.fetcher.time.sleep", lambda seconds: None)

    response = fetch("https://example.com")

    assert response.status_code == 200
    assert len(calls) == 4


def test_robots_4xx_means_no_rules_but_5xx_stops(monkeypatch):
    def respond(code):
        return lambda *a, **k: httpx.Response(
            code, request=httpx.Request("GET", "https://x.gov.in")
        )

    monkeypatch.setattr(fetcher._client, "get", respond(403))
    assert is_allowed_by_robots("https://x.gov.in/page")

    monkeypatch.setattr(fetcher._client, "get", respond(503))
    try:
        is_allowed_by_robots("https://x.gov.in/page")
        raise AssertionError("5xx robots.txt must not count as allowed")
    except httpx.HTTPStatusError:
        pass


def test_flaky_robots_is_retried_but_disallow_is_not(monkeypatch):
    calls = []

    def flaky(url):
        calls.append(1)
        if len(calls) == 1:
            raise httpx.ConnectError("tls blip")
        return True

    monkeypatch.setattr("app.fetcher.is_allowed_by_robots", flaky)
    monkeypatch.setattr("app.fetcher.time.sleep", lambda seconds: None)
    monkeypatch.setattr(
        fetcher._client,
        "get",
        lambda *a, **k: httpx.Response(200, request=httpx.Request("GET", "https://x.gov.in")),
    )
    assert fetch("https://x.gov.in").status_code == 200
    assert len(calls) == 2

    calls.clear()
    monkeypatch.setattr("app.fetcher.is_allowed_by_robots", lambda url: calls.append(1) or False)
    try:
        fetch("https://x.gov.in")
        raise AssertionError("disallowed URL must not be fetched")
    except PermissionError:
        assert len(calls) == 1


@pytest.mark.parametrize(
    "url",
    [
        "http://127.0.0.1:9/",
        "http://localhost/",
        "http://169.254.169.254/latest/",
        "http://10.0.0.1/",
    ],
)
def test_private_addresses_are_refused(url):
    with pytest.raises(PermissionError):
        fetcher._client.get(url)


def test_incomplete_chain_is_retried_with_bundled_intermediates(monkeypatch):
    request = httpx.Request("GET", "https://portal-psc.ap.gov.in/")

    def broken_chain(*args, **kwargs):
        raise httpx.ConnectError("[SSL: CERTIFICATE_VERIFY_FAILED] unable to get local issuer")

    monkeypatch.setattr(fetcher._client, "get", broken_chain)
    monkeypatch.setattr(
        fetcher._fallback_client, "get", lambda *a, **k: httpx.Response(200, request=request)
    )
    assert fetcher._get("https://portal-psc.ap.gov.in/").status_code == 200

    # Any other connect error is not retried on the fallback client.
    def refused(*args, **kwargs):
        raise httpx.ConnectError("Connection refused")

    monkeypatch.setattr(fetcher._client, "get", refused)
    with pytest.raises(httpx.ConnectError):
        fetcher._get("https://portal-psc.ap.gov.in/")


def test_bundled_intermediates_load():
    assert fetcher._context_with_intermediates().cert_store_stats()["x509_ca"] > 100


def test_old_tls_server_is_retried_with_legacy_renegotiation(monkeypatch):
    request = httpx.Request("GET", "https://upsssc.gov.in/")

    def old_tls(*args, **kwargs):
        raise httpx.ConnectError("[SSL: UNSAFE_LEGACY_RENEGOTIATION_DISABLED] unsafe legacy")

    monkeypatch.setattr(fetcher._client, "get", old_tls)
    monkeypatch.setattr(
        fetcher._legacy_client, "get", lambda *a, **k: httpx.Response(200, request=request)
    )
    assert fetcher._get("https://upsssc.gov.in/").status_code == 200
    assert fetcher._legacy_context().verify_mode == ssl.CERT_REQUIRED


def test_robots_rules_read_the_same_on_every_python(monkeypatch):
    """The longest matching rule wins and wildcards count (RFC 9309). Python before late 3.13 took
    the first match instead, so India Post's "Allow: /" hid its "Disallow: /api/"."""

    def robots(body):
        monkeypatch.setattr(
            fetcher._client,
            "get",
            lambda *a, **k: httpx.Response(
                200, text=body, request=httpx.Request("GET", "https://x.gov.in/robots.txt")
            ),
        )

    robots("User-agent: *\nAllow: /\nDisallow: /api/\n")
    assert is_allowed_by_robots("https://x.gov.in/vacancies")
    assert not is_allowed_by_robots("https://x.gov.in/api/documents/file/abc")

    robots("User-agent: *\nDisallow: /files/\nAllow: /files/public/\nDisallow: /*.pdf$\n")
    assert is_allowed_by_robots("https://x.gov.in/files/public/list")
    assert not is_allowed_by_robots("https://x.gov.in/files/private")
    assert not is_allowed_by_robots("https://x.gov.in/notice.pdf")

    # A group naming us beats "*"; an empty file has no rules.
    robots("User-agent: *\nDisallow: /\n\nUser-agent: ApplyFieldsBot\nAllow: /\n")
    assert is_allowed_by_robots("https://x.gov.in/page")
    robots("")
    assert is_allowed_by_robots("https://x.gov.in/page")
