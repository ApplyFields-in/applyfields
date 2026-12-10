# ruff: noqa: E501  (fixtures copied from the live feed / post pages, Dec 2026)
import datetime as dt

import app.scrapers.sarkariresult as sr
from app.scrapers.sarkariresult import SarkariResultScraper, is_new_opening, is_official

FEED = """<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/"><channel>
<title>SARKARI RESULT</title><link>https://www.sarkariresult.com</link>
<item><title>CPCL Executive Online Form 2026 for 41 Post</title>
  <link>https://www.sarkariresult.com/2026/cpcl-executive-advt-2-2026/</link>
  <pubDate>Thu, 10 Dec 2026 10:02:11 +0000</pubDate></item>
<item><title>CTET 2026 Admit Card for December Exam</title>
  <link>https://www.sarkariresult.com/2026/ctet-september-2026/</link>
  <pubDate>Wed, 09 Dec 2026 16:45:00 +0000</pubDate></item>
<item><title>BSEB Bihar DELED Admission Online Form 2027 &#124; Last Date Extended</title>
  <link>https://www.sarkariresult.com/2027/bihar-bseb-deled-dec27/</link>
  <pubDate>Thu, 10 Dec 2026 12:32:26 +0000</pubDate></item>
<item><title>UP Police Constable Online Form 2026 for 2954 Post</title>
  <link>https://www.sarkariresult.com/2027/up-police-constable-dec26/</link>
  <pubDate>not a date</pubDate></item>
</channel></rss>"""

POST = """<table>
<tr><td>Sarkari Result Android App</td><td><a href="https://play.google.com/store/apps/details?id=x">Click Here</a></td></tr>
<tr><td>Apply Online</td><td><a href="https://cpcle26.onlineregistrationform.org/TNCPCL/index.action">Click Here</a></td></tr>
<tr><td>Download Exam Notice</td><td><a href="https://www.cpcl.co.in/wp-content/uploads/2026/12/Exam-Date.pdf">Click Here</a></td></tr>
<tr><td>Download Notification</td><td><a href="https://www.sarkariresult.com/wp-content/copy.pdf">Mirror</a>
  <a href="https://www.cpcl.co.in/wp-content/uploads/2026/11/Advertisment-for-Recruitment-of-Executives.pdf">Click Here</a></td></tr>
<tr><td>Official Website</td><td><a href="https://www.cpcl.co.in/company/people/careers/">Click Here</a></td></tr>
</table>"""


def test_feed_keeps_new_openings_only():
    posts = SarkariResultScraper().find_notices(FEED)

    assert [p.title for p in posts] == [
        "CPCL Executive Online Form 2026 for 41 Post",
        "UP Police Constable Online Form 2026 for 2954 Post",
    ]
    assert posts[0].published_on == dt.date(2026, 12, 10)
    assert posts[1].published_on is None


def test_new_opening_titles():
    # Live titles, 10 Dec 2026.
    assert is_new_opening("NPC Technical Assistant Online Form 2026 for 15 Post")
    assert is_new_opening("Jammu and Kashmir Bank Apprentices Online Form 2026 for 614 Post")
    assert not is_new_opening("Rajasthan RSSB LDC / Junior Assistant Typing Test Exam Schedule 2026")
    assert not is_new_opening("BSEB Bihar DELED Admission Online Form 2027 | Extended")
    assert not is_new_opening("NTA All India Sainik Schools AISSEE 2027 Correction Date")
    assert not is_new_opening("CLAT 2027 Admission Answer Key | Entrance Exam")
    assert not is_new_opening("RPSC AAE Marks / Final Answer Key / Merit List 2026 for 281 Post")


def test_post_gives_the_official_notification_pdf():
    assert SarkariResultScraper().notification_url(POST) == (
        "https://www.cpcl.co.in/wp-content/uploads/2026/11/Advertisment-for-Recruitment-of-Executives.pdf"
    )
    assert SarkariResultScraper().notification_url("<p>Admit card only</p>") is None


def test_only_official_hosts_pass():
    assert is_official("https://npcindia.gov.in/api/v1/careers/files/career_1.pdf")
    assert is_official("https://www.cpcl.co.in/a.pdf")
    assert not is_official("http://www.cpcl.co.in/a.pdf")
    assert not is_official("https://doc.sarkariresults.org.in/UP_Police_Constable_2026.pdf")
    assert not is_official("https://www.freejobalert.com/x.pdf")
    assert not is_official("https://tinyurl.com/442e97v2")


def test_discover_follows_shortener_and_drops_mirrors(monkeypatch):
    up_post = POST.replace(
        "https://www.cpcl.co.in/wp-content/uploads/2026/11/Advertisment-for-Recruitment-of-Executives.pdf",
        "https://tinyurl.com/442e97v2",
    )
    pages = {
        SarkariResultScraper.list_url: FEED,
        "https://www.sarkariresult.com/2026/cpcl-executive-advt-2-2026/": POST,
        "https://www.sarkariresult.com/2027/up-police-constable-dec26/": up_post,
    }

    class Page:
        def __init__(self, text):
            self.text = text

    monkeypatch.setattr(sr, "fetch", lambda url: Page(pages[url]))
    # The UP Police short link points at a Sarkari mirror, not uppbpb.gov.in: it must be dropped.
    monkeypatch.setattr(
        SarkariResultScraper,
        "resolve_document_url",
        lambda self, url: "https://doc.sarkariresults.org.in/UP.pdf" if "tinyurl" in url else url,
    )

    notices = SarkariResultScraper().discover_notices()

    assert [n.url for n in notices] == [
        "https://www.cpcl.co.in/wp-content/uploads/2026/11/Advertisment-for-Recruitment-of-Executives.pdf"
    ]
    assert notices[0].title == "CPCL Executive Online Form 2026 for 41 Post"
