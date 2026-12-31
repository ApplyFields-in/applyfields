# ruff: noqa: E501  (bundle fixture copied from the live site, Dec 2026)
import datetime as dt

from app.scrapers.appolice import APPoliceScraper

JS = (
    "qn=[{to:`/UI/index`,label:`Home`}];"
    "Xr=[{notificationNo:`92/SLPRB/Rect.2/2026`,date:`16.09.2026`,posts:[`SCT PC CIVIL (MEN & WOMEN),`,`SCT PC (APSP) (MEN)`],"
    "startDate:`27.11.2026`,endDate:`16.12.2026`,applyUrl:`https://slprb.ap.gov.in/apply-online/pc-civil`,"
    "userGuideUrl:`${M}/2026_PDFS/SLPRBAP_PC_USERGUIDE.pdf`,attachments:[N(`${M}//2026_PDFS/SLPRB_AP_PC_Notification_2026.pdf`)]},"
    "{notificationNo:`81/SLPRB/Rect.1/2026`,date:`16.09.2026`,posts:[`SCT SI CIVIL (MEN & WOMEN),`],"
    "attachments:[N(`${M}//2026_PDFS/SLPRB_AP_SI_Notification_2026.pdf`),N(`${M}/2026_PDFS/Corrigendum_for_SI_Communication.pdf`)]}]"
)


def test_reads_notifications_and_their_pdfs_from_the_bundle():
    notices = APPoliceScraper().parse_bundle(JS)

    assert [n.url for n in notices] == [
        "https://slprb.ap.gov.in/2026_PDFS/SLPRB_AP_PC_Notification_2026.pdf",
        "https://slprb.ap.gov.in/2026_PDFS/SLPRB_AP_SI_Notification_2026.pdf",
        "https://slprb.ap.gov.in/2026_PDFS/Corrigendum_for_SI_Communication.pdf",
    ]
    assert (
        notices[0].title
        == "Notification 92/SLPRB/Rect.2/2026: SCT PC CIVIL (MEN & WOMEN), SCT PC (APSP) (MEN)"
    )
    assert notices[0].published_on == dt.date(2026, 9, 16)


def test_shell_without_bundle_finds_nothing():
    assert APPoliceScraper().find_notices("<html><body><div id=root></div></body></html>") == []


def test_reads_pdfs_after_a_site_build_renames_the_base_variable():
    renamed = APPoliceScraper().parse_bundle(JS.replace("${M}", "${j}").replace("N(", "Gn("))

    assert renamed == APPoliceScraper().parse_bundle(JS)
    assert len(renamed) == 3
