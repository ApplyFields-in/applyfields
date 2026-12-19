# ruff: noqa: E501  (fixture trimmed from the live admin-ajax answer, Dec 2026)
import datetime as dt
import json

from app.scrapers.bpsc import BPSCScraper


def _row(date, advt_no, subject, links):
    anchors = "".join(f'<a href="{href}" class="styled-link"><span class="download-icon-span"><b><svg><path d="M12 4v12"/></svg></b></span> {text}</a>' for text, href in links)
    return {
        "date": date,
        "fields": {
            "home_date": date,
            "home_advertisement_no": advt_no,
            "home_subject_details": subject,
            "home_view_download": f'<div class="file-container">{anchors}</div>',
        },
        "category": "Advertisement",
        "subcategory": "Important Notices",
    }


U = "https://bpsc.bihar.gov.in/wp-content/uploads/BPSC_content/Notices/"
PAYLOAD = json.dumps({"success": True, "data": {"posts": [
    _row("2026-12-07", "(Advt. No. 27/2026)",
         "For the post of Exploration &amp; Excavation Officer under Art &amp; Culture Dept., Govt. of Bihar. (Advt. No. 27/2026)",
         [("Important Notice", U + "Important-Notice-272026.pdf"), ("Advertisement", U + "Advertisement-272026.pdf")]),
    _row("2026-11-26", "(Advt. No. 16/2026)",
         "for the Post of Assistant Education Development Officer under Education Dept., Govt. of Bihar.",
         [("Advertisement", U + "AEDO-Advt-No.-16-2026.pdf"), ("Syllabus", U + "Syllabus-16.pdf")]),
    _row("2026-11-20", "", "Notice only, no advertisement",
         [("Important Notice", U + "Notice.pdf")]),
    _row("2026-11-19", "", "Copied elsewhere",
         [("Advertisement", "https://mirror.example.com/Advertisement.pdf")]),
], "total_pages": 13, "total_records": 193}})


def test_keeps_only_the_advertisement_pdf_of_each_row():
    notices = BPSCScraper().find_notices(PAYLOAD)

    assert [n.url for n in notices] == [U + "Advertisement-272026.pdf", U + "AEDO-Advt-No.-16-2026.pdf"]
    assert notices[0].title.startswith("For the post of Exploration & Excavation Officer")
    assert notices[0].title.count("Advt. No. 27/2026") == 1
    assert notices[1].title.endswith("(Advt. No. 16/2026)")
    assert notices[1].published_on == dt.date(2026, 11, 26)


def test_empty_or_odd_answers_give_no_notices():
    assert BPSCScraper().find_notices('{"success": true, "data": {"posts": [{"fields": []}]}}') == []
    assert BPSCScraper().find_notices('{"success": false}') == []
