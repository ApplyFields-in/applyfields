"""Sarkari Result as a radar for new notifications — never as a source of content.

We read its RSS feed for new posts, open each post only to find the "Download Notification" link,
and hand that OFFICIAL PDF to the normal pipeline. None of their text is stored: the draft is
filled from the official PDF, and source_url is the official one. Links still hosted on an
aggregator (their mirrors, other job portals) are dropped, so a reviewer only ever sees
government / employer documents.
"""

import re
import xml.etree.ElementTree as ET
from email.utils import parsedate_to_datetime
from urllib.parse import urlsplit

import httpx
from bs4 import BeautifulSoup

from app.config import settings
from app.fetcher import _ssl_context, fetch, is_allowed_by_robots
from app.pipeline import update_kind_for
from app.scrapers.base import BaseScraper, NoticeLink

# Hosts that are other job portals / mirrors, never the official publisher.
_AGGREGATOR = re.compile(r"sarkari|rojgar|naukri|jobalert|freejob", re.I)
_SHORTENERS = {"tinyurl.com", "bit.ly", "rb.gy", "cutt.ly", "shorturl.at", "t.ly", "is.gd"}
# Their titles for a new opening: "X Online Form 2026 for 41 Post", "Y Recruitment 2026".
_NEW_OPENING = re.compile(r"\b(online|offline) form\b|\brecruitment\b|\bvacanc(y|ies)\b", re.I)
_NOT_NEW = re.compile(r"extended|correction|schedule|exam date|re-?open|edit form|city", re.I)
_NOTIFICATION_ROW = re.compile(r"\bdownload\b.*\bnotification\b", re.I)


def is_official(url: str) -> bool:
    parts = urlsplit(url)
    host = (parts.hostname or "").lower()
    return (
        parts.scheme == "https"
        and bool(host)
        and not _AGGREGATOR.search(host)
        and host not in _SHORTENERS
    )


def is_new_opening(title: str) -> bool:
    return (
        bool(_NEW_OPENING.search(title))
        and not _NOT_NEW.search(title)
        and not update_kind_for(title)
    )


class SarkariResultScraper(BaseScraper):
    source_key = "sarkariresult"
    list_url = "https://www.sarkariresult.com/feed_rss.xml"
    # ponytail: one feed page = their newest 10 posts (~a day). Run at least every 12 h, or raise
    # this if they ever post faster; each page costs 10 polite post-page fetches.
    feed_pages = 1

    def find_notices(self, html: str) -> list[NoticeLink]:
        """The feed's posts (their pages, not documents). Only new openings: posts about admit
        cards, results, answer keys or extensions are skipped (the official scrapers file those)."""
        posts = []
        for item in ET.fromstring(html.encode()).iter("item"):
            title = (item.findtext("title") or "").strip()
            url = (item.findtext("link") or "").strip()
            if not title or not url or not is_new_opening(title):
                continue
            try:
                published = parsedate_to_datetime(item.findtext("pubDate") or "").date()
            except (TypeError, ValueError):
                published = None
            posts.append(NoticeLink(title=title, url=url, published_on=published))
        return posts

    def notification_url(self, post_html: str) -> str | None:
        """The link in the post's "Download Notification" row, or None."""
        soup = BeautifulSoup(post_html, "html.parser")
        for row in soup.find_all("tr"):
            cells = row.find_all(["td", "th"])
            if len(cells) < 2 or not _NOTIFICATION_ROW.search(cells[0].get_text(" ", strip=True)):
                continue
            for link in row.find_all("a", href=True):
                href = link["href"].strip()
                if href.startswith("http") and "sarkariresult.com" not in href.lower():
                    return href
        return None

    def resolve_document_url(self, url: str) -> str:
        """Follow a shortener to where it points (the downloader refuses cross-host redirects)."""
        if (urlsplit(url).hostname or "").lower() not in _SHORTENERS or not is_allowed_by_robots(
            url
        ):
            return url
        response = httpx.head(
            url,
            headers={"User-Agent": settings.user_agent},
            verify=_ssl_context,
            timeout=10.0,
            follow_redirects=True,
        )
        return str(response.url)

    def discover_notices(self) -> list[NoticeLink]:
        notices: list[NoticeLink] = []
        seen: set[str] = set()
        for page in range(1, self.feed_pages + 1):
            feed_url = self.list_url if page == 1 else f"{self.list_url}?paged={page}"
            for post in self.find_notices(fetch(feed_url).text):
                try:
                    found = self.notification_url(fetch(post.url).text)
                    url = found and self.resolve_document_url(found)
                except (httpx.HTTPError, PermissionError):
                    continue  # one broken post must not stop the radar
                if not url or not is_official(url) or url in seen:
                    continue
                seen.add(url)
                notices.append(
                    NoticeLink(title=post.title, url=url, published_on=post.published_on)
                )
        return notices

    def is_document_url(self, url: str) -> bool:
        # Official sites often serve PDFs without .pdf (APIs, /download?id=); the downloader still
        # refuses anything that isn't really a PDF.
        return is_official(url)
