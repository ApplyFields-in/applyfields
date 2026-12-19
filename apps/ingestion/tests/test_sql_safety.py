"""SQL injection guard: SQL text must never be built from values.

Every query goes through sqlalchemy text("... :name ...") with values passed as parameters.
This fails if anyone writes text(f"..."), text("..." + x), text("...".format(...)) or "..." % x.
"""

import ast
from pathlib import Path

APP = Path(__file__).resolve().parents[1] / "app"


def _is_text_call(node: ast.AST) -> bool:
    return (
        isinstance(node, ast.Call)
        and (getattr(node.func, "id", None) or getattr(node.func, "attr", None)) == "text"
    )


def problems(source: str) -> list[str]:
    found = []
    for node in ast.walk(ast.parse(source)):
        if not _is_text_call(node) or not node.args:
            continue
        arg = node.args[0]
        if not (isinstance(arg, ast.Constant) and isinstance(arg.value, str)):
            found.append(
                f"line {node.lineno}: text() given {type(arg).__name__}, not a plain string"
            )
    return found


def test_no_sql_is_built_from_values():
    offenders = [
        f"{path.relative_to(APP)}: {p}"
        for path in APP.rglob("*.py")
        for p in problems(path.read_text(encoding="utf-8"))
    ]
    assert offenders == []


def test_guard_catches_dangerous_shapes():
    assert problems('text(f"SELECT * FROM t WHERE id = {x}")')
    assert problems('text("SELECT * FROM t WHERE id = " + x)')
    assert problems('text("SELECT {}".format(x))')
    assert problems('sa.text("SELECT %s" % x)')
    assert not problems('text("SELECT * FROM t WHERE id = :id")')
