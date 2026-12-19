from unittest.mock import MagicMock, patch

import pytest

from app.downloader import DownloadedPDF
from app.extract.extractor import ExtractionError
from app.pipeline import process_pdf_notice, update_kind_for

PDF = DownloadedPDF(
    url="https://example.com/notice.pdf",
    content=b"%PDF-1.4 test",
    content_hash="a" * 64,
    mime_type="application/pdf",
)
RESULT = {"fields": {}, "field_status": {}, "confidence": 0.9}


def _run(title="Test Notification", **patches):
    connection = MagicMock()
    engine = MagicMock()
    engine.begin.return_value.__enter__.return_value = connection
    defaults = {
        "download_pdf": MagicMock(return_value=PDF),
        "scraped_document_exists": MagicMock(return_value=False),
        "pdf_to_text": MagicMock(return_value="notice text"),
        "find_extraction_by_hash": MagicMock(return_value=None),
        "extract": MagicMock(return_value=RESULT),
        "get_engine": MagicMock(return_value=engine),
        "save_scraped_document": MagicMock(return_value="document-test-id"),
        "create_draft_for_document": MagicMock(return_value="opportunity-test-id"),
        "save_extraction": MagicMock(),
        "file_draft_as_update": MagicMock(return_value=True),
    }
    mocks = {**defaults, **patches}
    with patch.multiple("app.pipeline", **mocks):
        result = process_pdf_notice(
            source_id="source-test",
            run_id="run-test",
            source_key="ssc",
            organization_id="org-test",
            category="central_govt",
            url="https://example.com/notice.pdf",
            title=title,
        )
    return result, mocks, connection


def test_new_pdf_is_extracted_and_never_stored() -> None:
    result, m, connection = _run()

    assert result["status"] == "draft_created"
    assert result["extracted"] is True
    assert result["confidence"] == 0.9
    assert "storage_path" not in result

    saved = m["save_scraped_document"].call_args.kwargs
    assert saved["extracted_text"] == "notice text"
    assert "storage_path" not in saved  # the PDF itself is not kept

    m["extract"].assert_called_once_with(
        "notice text", "Test Notification", "https://example.com/notice.pdf"
    )
    m["save_extraction"].assert_called_once_with(
        connection,
        document_id="document-test-id",
        opportunity_id="opportunity-test-id",
        extracted_text=None,
        result=RESULT,
        error=None,
    )


def test_same_pdf_hash_reuses_cached_extraction() -> None:
    cached = {**RESULT, "confidence": 0.7}
    result, m, _ = _run(find_extraction_by_hash=MagicMock(return_value=cached))
    m["extract"].assert_not_called()  # no second Groq call for the same PDF
    assert result["confidence"] == 0.7


def test_scanned_pdf_still_creates_a_manual_draft() -> None:
    result, m, connection = _run(
        pdf_to_text=MagicMock(side_effect=ExtractionError("Scanned PDF (no text layer)"))
    )
    assert result["status"] == "draft_created"
    assert result["extracted"] is False
    assert "Scanned PDF" in result["error"]
    m["extract"].assert_not_called()
    assert m["save_extraction"].call_args.kwargs["result"] is None


def test_duplicate_pdf_skips_extraction() -> None:
    result, m, _ = _run(
        scraped_document_exists=MagicMock(return_value=True),
        get_opportunity_id_for_scraped_document=MagicMock(return_value="opportunity-existing-id"),
    )
    assert result["status"] == "duplicate"
    assert result["opportunity_id"] == "opportunity-existing-id"
    m["pdf_to_text"].assert_not_called()
    m["extract"].assert_not_called()
    m["save_scraped_document"].assert_not_called()


# Real titles from the live data (2026-12-09) that were wrongly published as jobs.
@pytest.mark.parametrize(
    ("title", "kind"),
    [
        ("Advt No.ISRO:ICRB:02(EMC-CEPO):2026 - Results of the interviews", "result"),
        ("First Provisional Merit list of Maharashtra Circle, sports quota", "result"),
        ("Pending Results Declaration: Sports Quota Recruitment, Karnataka", "result"),
        ("Last Date Extended: Group-A and Group-B Posts, Dept of Space", "extension"),
        ("Extension of time for receipt of applications, Medical Officer", "extension"),
        ("Amendment: SCT PC (Civil) and SCT PC (APSP) Posts, AP Police", "other"),
        ("Corrigendum for vacancies of Skilled Artisan (Ordinary Grade)", "other"),
        ("SSC CGL 2026 Tier-I Answer Key", "answer_key"),
        ("Admit Card for Junior Engineer Examination 2026", "admit_card"),
    ],
)
def test_update_titles_are_classified(title: str, kind: str) -> None:
    assert update_kind_for(title) == kind


@pytest.mark.parametrize(
    "title",
    [
        "Forest Section Officer, A.P. Forest Subordinate Service",
        "Notice of Combined Higher Secondary (10+2) Level Examination, 2026",
        "Recruitment of AAO (Generalists/ Specialists/ Assistant Engineers) 2025",
        "Paid Internship for Engineering Students, VRDE Ahilyanagar",
    ],
)
def test_openings_stay_jobs(title: str) -> None:
    assert update_kind_for(title) is None


def test_result_notice_is_filed_as_draft_announcement() -> None:
    result, m, connection = _run(title="Declaration of Results - Sports Quota Recruitment")

    assert result["status"] == "update_draft"
    assert result["update_kind"] == "result"
    kwargs = m["file_draft_as_update"].call_args.kwargs
    assert kwargs["opportunity_id"] == "opportunity-test-id"
    assert kwargs["kind"] == "result"
    assert kwargs["url"] == PDF.url


def test_opening_is_not_filed_as_announcement() -> None:
    result, m, _ = _run()
    assert result["status"] == "draft_created"
    m["file_draft_as_update"].assert_not_called()
