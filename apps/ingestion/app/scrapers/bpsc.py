"""
BPSC (Bihar Public Service Commission). The advertisement page is a WordPress table that its
own script fills by POSTing to admin-ajax.php, so the plain HTML has no links. The same call
answers JSON, newest first: one row per advertisement, with several PDFs (important notice,
syllabus, forms …) of which only the one labelled "Advertisement" is the notification.
"""

import datetime as dt
import html
import json
from urllib.parse import urljoin, urlsplit

from bs4 import BeautifulSoup

from app.fetcher import fetch
from app.scrapers.base import BaseScraper, NoticeLink

_AJAX = "https://bpsc.bihar.gov.in/wp-admin/admin-ajax.php"
_HOSTS = {"bpsc.bihar.gov.in"}


class BPSCScraper(BaseScraper):
    source_key = "bpsc"
    list_url = "https://bpsc.bihar.gov.in/advertisement/"
    category = "state_govt"
    # ponytail: first page only (newest 15 rows ≈ 2 months of BPSC adverts); raise if a run is
    # ever missed for longer than that.
    per_page = 15
    # A BPSC advertisement takes ~3.5 min to read, and Render cuts a request at 15 min: 3 per run.
    max_new_per_run = 3

    def find_notices(self, payload: str) -> list[NoticeLink]:
        """Rows of the ajax JSON → the "Advertisement" PDF of each."""
        notices: list[NoticeLink] = []
        seen: set[str] = set()
        for post in json.loads(payload).get("data", {}).get("posts", []):
            fields = post.get("fields") or {}
            if not isinstance(fields, dict):
                continue
            title = html.unescape(fields.get("home_subject_details", "")).strip()
            advt_no = html.unescape(fields.get("home_advertisement_no", "")).strip()
            if advt_no and advt_no not in title:
                title = f"{title} {advt_no}".strip()
            try:
                published = dt.date.fromisoformat(fields.get("home_date", ""))
            except ValueError:
                published = None

            links = BeautifulSoup(fields.get("home_view_download", ""), "html.parser")
            for anchor in links.find_all("a", href=True):
                url = urljoin(self.list_url, anchor["href"].strip())
                if anchor.get_text(" ", strip=True).lower() != "advertisement":
                    continue
                if urlsplit(url).hostname not in _HOSTS or not self.is_document_url(url):
                    continue
                if title and url not in seen:
                    seen.add(url)
                    notices.append(NoticeLink(title=title, url=url, published_on=published))
                break
        return notices

    def discover_notices(self) -> list[NoticeLink]:
        response = fetch(
            _AJAX,
            data={
                "action": "fetch_category_data",
                "category": "advertisement",
                "subcategory": "all",
                "page_group": "home",
                "page": 1,
                "post_per_page": self.per_page,
            },
        )
        return self.find_notices(response.text)
