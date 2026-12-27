import datetime as dt
from unittest.mock import patch

import pytest
from fastapi.testclient import TestClient  # type: ignore
from pydantic import ValidationError

from app.main import app
from app.scrapers.generic import GenericPdfListScraper, first_date

LIST_URL = "https://psc.example.gov.in/notifications"

HTML = """
<table>
  <tr><td>12/10/2026</td>
      <td><a href="/uploads/notif/group2.pdf">Notification No. 5/2026 Group-II</a></td></tr>
  <tr><td><a href="/uploads/notif/group2.pdf">Duplicate link</a></td></tr>
  <tr><td><a href="/uploads/notif/results.pdf">Results of Group-I</a></td></tr>
  <tr><td><a href="/uploads/other/syllabus.pdf">Notification syllabus</a></td></tr>
  <tr><td><a href="/uploads/notif/page.html">Notification page</a></td></tr>
  <tr><td><a href="https://evil.example.com/uploads/notif/x.pdf">Notification off-site</a></td></tr>
</table>
<a href="https://cdn.example.gov.in/uploads/notif/AE.PDF">Advertisement dt. 03-11-2026 AE posts</a>
"""


def scraper(**config) -> GenericPdfListScraper:
    return GenericPdfListScraper("tgpsc", LIST_URL, config)


def test_filters_by_host_path_and_title_words() -> None:
    notices = scraper(
        hosts=["psc.example.gov.in", "cdn.example.gov.in"],
        path_contains="/uploads/notif/",
        title_words=["notification", "advertisement"],
    ).find_notices(HTML)

    assert [(n.url, n.published_on) for n in notices] == [
        (
            "https://psc.example.gov.in/uploads/notif/group2.pdf",
            dt.date(2026, 10, 12),
        ),  # date from its row
        (
            "https://cdn.example.gov.in/uploads/notif/AE.PDF",
            dt.date(2026, 11, 3),
        ),  # date from its text
    ]


def test_empty_config_keeps_every_pdf_on_the_list_page_host() -> None:
    urls = [n.url for n in scraper().find_notices(HTML)]

    assert urls == [
        "https://psc.example.gov.in/uploads/notif/group2.pdf",
        "https://psc.example.gov.in/uploads/notif/results.pdf",
        "https://psc.example.gov.in/uploads/other/syllabus.pdf",
    ]


def test_bad_config_is_rejected() -> None:
    with pytest.raises(ValidationError):
        scraper(title_word=["typo"])  # misspelt key
    with pytest.raises(ValidationError):
        scraper(category="jobs")  # not an opportunity_category value


def test_bare_ampersand_query_links_stay_intact() -> None:
    # WBPSC: href="Download?param1=X.pdf&param2=advertisement" (html.parser read "&para" as "¶").
    html = '<a href="Download?param1=Ad_7.pdf&param2=advertisement">Advertisement No. 7/2026</a>'
    notices = scraper(doc_path_contains="/download").find_notices(html)
    assert [n.url for n in notices] == [
        "https://psc.example.gov.in/Download?param1=Ad_7.pdf&param2=advertisement"
    ]


def test_first_date_skips_impossible_dates() -> None:
    assert first_date("No. 31/45/2026 dated 05.01.2026") == dt.date(2026, 1, 5)
    assert first_date("no date") is None


# --- routing in main.py ---------------------------------------------------------------------------

client = TestClient(app)


def source(config) -> dict:
    return {
        "id": "source-test",
        "key": "tgpsc",
        "name": "TGPSC",
        "organization_id": "db0e0c5c-38a8-45d6-b0ba-9ce16047c836",
        "list_url": LIST_URL,
        "kind": "html",
        "interval_hours": 6,
        "config": config,
    }


def post(src: dict):
    with (
        patch("app.main.settings.internal_service_token", "test-token"),
        patch("app.main.get_active_source", return_value=src),
        patch("app.main.start_scrape_run", return_value="run-test"),
        patch("app.main.fetch") as fetch_mock,
        patch(
            "app.main.process_pdf_notice",
            return_value={"inserted": True, "status": "saved"},
        ) as process_mock,
        patch("app.main.finish_scrape_run"),
    ):
        fetch_mock.return_value.text = HTML
        response = client.post("/scrape/tgpsc", headers={"X-Internal-Token": "test-token"})
    return response, process_mock


def test_source_with_config_uses_generic_scraper_and_its_category() -> None:
    response, process_mock = post(
        source(
            {
                "path_contains": "/uploads/notif/",
                "title_words": ["group-ii"],
                "category": "state_govt",
            }
        )
    )

    assert response.status_code == 200
    assert response.json()["new_items"] == 1
    assert process_mock.call_args.kwargs["category"] == "state_govt"
    assert process_mock.call_args.kwargs["url"].endswith("/group2.pdf")


def test_source_without_scraper_or_config_is_unknown() -> None:
    response, _ = post(source(None))
    assert response.status_code == 404


def test_invalid_config_is_a_409() -> None:
    response, _ = post(source({"hostz": []}))
    assert response.status_code == 409
    assert "invalid config" in response.json()["detail"]


def test_skip_words_and_limit() -> None:
    urls = [n.url for n in scraper(skip_words=["results"], limit=2).find_notices(HTML)]

    assert urls == [
        "https://psc.example.gov.in/uploads/notif/group2.pdf",
        "https://psc.example.gov.in/uploads/other/syllabus.pdf",
    ]


# --- documents without .pdf, and per-vacancy detail pages -----------------------------------------


def test_doc_path_contains_accepts_pdfs_without_extension() -> None:
    html = """
    <a href="/preview/RElSRUNU==r95v">05/G/2026 GENERAL RECRUITMENT - Town Planning</a>
    <a href="/preview/V0VCTk9URQ==r95v">Results web note</a>
    <a href="/about">About the commission</a>
    """
    s = scraper(doc_path_contains="/preview/", title_words=["recruitment"])

    assert [n.url for n in s.find_notices(html)] == [
        "https://psc.example.gov.in/preview/RElSRUNU==r95v"
    ]
    assert s.is_document_url("https://psc.example.gov.in/preview/RElSRUNU==r95v")
    assert not scraper().is_document_url("https://psc.example.gov.in/preview/RElSRUNU==r95v")


def test_detail_pages_are_followed_and_named_by_their_heading() -> None:
    list_html = """
    <a href="/vacancies/">Vacancies</a>
    <a href="http://psc.example.gov.in/vacancies/ra-posts">View More</a>
    <a href="/vacancies/ra-posts">View More</a>
    <a href="/vacancies/old-results">View More</a>
    """
    pages = {
        "https://psc.example.gov.in/vacancies/ra-posts": """
            <h1>Lab invites applications for RA posts</h1>
            <a href="/files/vacancy/advt.pdf">View</a>
            <a href="/files/brochure.pdf">Annual brochure of the lab</a>""",
        "https://psc.example.gov.in/vacancies/old-results": """
            <h1>Final results of interview</h1>
            <a href="/files/vacancy/result.pdf">View</a>""",
    }
    s = GenericPdfListScraper(
        "drdo",
        "https://psc.example.gov.in/vacancies",
        {
            "detail_path_contains": "/vacancies/",
            "path_contains": "/vacancy/",
            "skip_words": ["result"],
        },
    )

    with patch("app.scrapers.generic.fetch") as fetch_mock:
        fetch_mock.side_effect = lambda url: type("R", (), {"text": pages[url]})()
        notices = s.find_notices(list_html)

    # http link upgraded to the list page's https, fetched once; results page skipped by its title.
    assert [(n.title, n.url) for n in notices] == [
        (
            "Lab invites applications for RA posts",
            "https://psc.example.gov.in/files/vacancy/advt.pdf",
        )
    ]
    assert fetch_mock.call_count == 2


def test_generic_link_text_takes_its_row_text_and_skip_words_apply_to_it() -> None:
    html = """
    <table>
      <tr><td>11/12/2026</td><td>Recruitment to 119 posts of Civil Judge</td>
          <td><a href="/docs/n1.pdf">Click Here</a></td></tr>
      <tr><td>19/11/2026</td><td>Provisionally selected candidates for Driver</td>
          <td><a href="/docs/n2.pdf">Notification</a></td></tr>
    </table>
    <a href="/docs/n3.pdf">Click here</a>
    """
    notices = scraper(skip_words=["provisionally selected"]).find_notices(html)

    assert [(n.title, n.url.rsplit("/", 1)[1], n.published_on) for n in notices] == [
        (
            "11/12/2026 Recruitment to 119 posts of Civil Judge Click Here",
            "n1.pdf",
            dt.date(2026, 12, 11),
        ),
        ("Click here", "n3.pdf", None),  # no row: keeps its own text
    ]


def test_doc_path_contains_also_looks_in_the_query():
    """C-DAC serves every PDF from index.aspx: ?id=pdf_hrd_sil&dynamicId=Advertisement-X.pdf"""
    from app.scrapers.generic import GenericPdfListScraper

    scraper = GenericPdfListScraper(
        "cdac",
        "https://www.cdac.in/index.aspx?id=current_jobs",
        {"doc_path_contains": "id=pdf_hrd_sil", "title_words": ["advertisement", "walk-in"],
         "skip_words": ["application form"]},
    )
    base = "/index.aspx?id="
    html = f"""
      <a href="{base}pdf_hrd_sil&dynamicId=Advertisement-Consultant.pdf">Advertisement No. 1</a>
      <a href="{base}pdf_hrd_sil&dynamicId=Form.pdf">Application Form for Walk-In Interview</a>
      <a href="{base}ca_SelectListWalkin">Select List - Walk-In</a>
      <a href="{base}pdf_hrd&dynamicId=result.pdf">Selected candidate against Advertisement 02</a>
    """
    notices = scraper.find_notices(html)
    assert [n.url for n in notices] == [
        "https://www.cdac.in/index.aspx?id=pdf_hrd_sil&dynamicId=Advertisement-Consultant.pdf"
    ]
    assert scraper.is_document_url(notices[0].url)
