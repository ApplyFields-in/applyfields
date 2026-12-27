"""Legal pages Word file -> src/content/legal.json (read by components/legal-page.tsx).

When the company sends a new version of the legal docx, run from apps/web:
    python scripts/legal-from-docx.py "../../../ApplyFields_Legal_Pages_Final.docx"
and commit the changed legal.json. Only "Part B" (the page texts) is read; Part A and the appendices are notes.
Each page starts at a Heading 1 ("1. Terms of Use"); its next line ("applyfields.com/terms · Last updated: ...")
gives the URL slug. Heading 2 = section, "•  " lines and List Paragraphs = bullet list, tables as they are.
"""
import json
import re
import sys
from pathlib import Path

import docx
from docx.table import Table
from docx.text.paragraph import Paragraph

OUT = Path(__file__).resolve().parent.parent / "src" / "content" / "legal.json"


def slugify(heading: str) -> str:
    text = re.sub(r"^\d+\.\s*", "", heading).lower()
    return re.sub(r"[^a-z0-9]+", "-", text).strip("-")


def is_header_row(row) -> bool:
    runs = [r for c in row.cells for p in c.paragraphs for r in p.runs if r.text.strip()]
    return bool(runs) and all(r.bold for r in runs)


def main(path: str) -> None:
    d = docx.Document(path)
    pages, page, section, in_part_b = {}, None, None, False

    def blocks():
        return section["blocks"] if section else page["intro"]

    def add_list_item(text: str):
        b = blocks()
        if b and "ul" in b[-1]:
            b[-1]["ul"].append(text)
        else:
            b.append({"ul": [text]})

    for el in d.element.body.iterchildren():
        tag = el.tag.split("}")[1]
        if tag == "p":
            p = Paragraph(el, d)
            text, style = p.text.strip(), p.style.name
            if not text:
                continue
            if text.startswith("Part B"):
                in_part_b = True
                continue
            if not in_part_b:
                continue
            if style == "Heading 1":
                if text.startswith("Appendix"):
                    break
                page = {"title": re.sub(r"^\d+\.\s*", "", text), "meta": None, "intro": [], "sections": []}
                section = None
                continue
            if page is None:
                continue
            if page["meta"] is None and text.startswith("applyfields.com/"):
                slug, _, meta = text.partition(" · ")
                pages[slug.removeprefix("applyfields.com/")] = page
                page["meta"] = meta
                continue
            if style == "Heading 2":
                section = {"id": slugify(text), "title": text, "blocks": []}
                page["sections"].append(section)
            elif text.startswith("•"):
                add_list_item(text.lstrip("• ").strip())
            elif style == "List Paragraph":
                add_list_item(text)
            else:
                blocks().append({"p": text})
        elif tag == "tbl" and in_part_b and page is not None:
            t = Table(el, d)
            rows = [[c.text.strip() for c in r.cells] for r in t.rows]
            blocks().append({"table": rows, "header": is_header_row(t.rows[0])})

    # A short paragraph followed by a bullet list before the first section is the page's "In short" box.
    for pg in pages.values():
        intro = pg["intro"]
        for i in range(len(intro) - 1):
            if "p" in intro[i] and "ul" in intro[i + 1] and len(intro[i]["p"]) < 40:
                pg["box"] = {"title": intro[i]["p"], "items": intro[i + 1]["ul"]}
                del intro[i : i + 2]
                break

    assert len(pages) >= 10, f"expected 10 legal pages, found {list(pages)}"
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(pages, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"wrote {OUT} ({', '.join(pages)})")


if __name__ == "__main__":
    main(sys.argv[1])
