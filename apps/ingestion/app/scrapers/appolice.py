"""
AP State Level Police Recruitment Board (slprb.ap.gov.in).

The site is a single-page app: the home page HTML is an empty shell, and every notification
(number, date, posts, PDFs) is written into the JavaScript bundle as data, e.g.

    {notificationNo:`81/SLPRB/Rect.1/2026`,date:`16.09.2026`,posts:[`SCT SI CIVIL ...`],
     ...,attachments:[N(`${M}//2026_PDFS/SLPRB_AP_SI_Notification_2026.pdf`)]}

So we read the bundle the shell loads (its name changes on every site deploy) and parse those
records. ponytail: regex over minified JS; if the board restructures the bundle this returns
nothing (the run shows 0 found), and the fix is a new pattern here, not a headless browser.
"""

import datetime as dt
import re
from urllib.parse import quote, urljoin

from bs4 import BeautifulSoup

from app.fetcher import fetch
from app.scrapers.base import BaseScraper, NoticeLink

_RECORD = re.compile(
    r"\{notificationNo:`([^`]+)`,date:`([^`]*)`,posts:\[([^\]]*)\](.*?)\}(?=,\{|\])", re.S
)
# The base-path variable is renamed by the minifier on every site build (M in Nov, j in Dec 2026).
_ATTACHMENT = re.compile(r"\$\{[\w$]+\}/+([^`]+?\.pdf)`")


def _date(value: str) -> dt.date | None:
    try:
        return dt.datetime.strptime(value.strip(), "%d.%m.%Y").date()
    except ValueError:
        return None


class APPoliceScraper(BaseScraper):
    source_key = "ap-police"
    list_url = "https://slprb.ap.gov.in/"
    category = "police"

    def find_notices(self, html: str) -> list[NoticeLink]:
        script = BeautifulSoup(html, "html.parser").find(
            "script", src=re.compile(r"/assets/index-.*\.js$")
        )
        if not script:
            return []
        return self.parse_bundle(fetch(urljoin(self.list_url, script["src"])).text)

    def parse_bundle(self, js: str) -> list[NoticeLink]:
        notices: list[NoticeLink] = []
        seen: set[str] = set()
        for number, date, posts, rest in _RECORD.findall(js):
            names = ", ".join(
                p.strip(" ,") for p in re.findall(r"`([^`]*)`", posts) if p.strip(" ,")
            )
            title = f"Notification {number}: {names}" if names else f"Notification {number}"
            attachments = re.search(r"attachments:\[(.*?)\]", rest, re.S)
            for path in _ATTACHMENT.findall(attachments.group(1) if attachments else ""):
                url = urljoin(self.list_url, quote(path))
                if url in seen:
                    continue
                seen.add(url)
                notices.append(NoticeLink(title=title, url=url, published_on=_date(date)))
        return notices
