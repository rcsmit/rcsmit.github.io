#!/usr/bin/env python3
"""
generate_readme.py
------------------
Generates README.md for rcsmit.github.io from items.csv
(the same file the start page index.html uses).

Usage:
    python generate_readme.py                        # reads items.csv, writes README.md
    python generate_readme.py --csv other.csv        # custom input file
    python generate_readme.py --out docs/README.md   # custom output path
    python generate_readme.py --dry-run              # print to stdout, don't write file
"""

version = "20261209-112723"

import argparse
import csv
import sys
from collections import OrderedDict
from pathlib import Path

# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------

BASE_URL = "https://rcsmit.github.io"

# Category display order and heading — add new categories here to control order.
# Any category found in items.csv but not listed here is appended at the end.
CATEGORY_META: dict[str, str] = {
    "Personal & Featured":            "👤  Personal & Featured",
    "Movement & Body & Spirituality": "🤸  Movement & Body & Spirituality",
    "Geo & Maps":                     "🌍  Geo & Maps",
    "Statistics":                     "📊  Statistics",
    "Music & Visuals":                "🎵  Music & Visuals",
    "People & Profiles":              "👥  People & Profiles",
    "Tools & Apps":                   "💡  Tools & Apps",
    "Coaching & Community":           "🧘  Coaching & Community",
}

HEADER = """\
# René Smit — rcsmit.github.io

Multidisciplinary freelancer working at the intersection of **data, design, and movement**.
Python · Streamlit · Data viz · Web design · Yoga · Acroyoga

🔗 [rene-smit.com](https://rene-smit.com) · [rcsmit.streamlit.app](https://rcsmit.streamlit.app) · [github.com/rcsmit](https://github.com/rcsmit)

---
"""

FOOTER = """\
*Generated from `items.csv` with `generate_readme.py`. Start page: [{base_url}]({base_url})*
""".format(base_url=BASE_URL)


# ---------------------------------------------------------------------------
# Core logic
# ---------------------------------------------------------------------------

def load_items(path: Path) -> list[dict]:
    """Read items.csv (columns: category, directory, description)."""
    with path.open(encoding="utf-8", newline="") as f:
        reader = csv.DictReader(f)
        missing = {"category", "directory", "description"} - set(reader.fieldnames or [])
        if missing:
            sys.exit(f"ERROR: {path} is missing column(s): {', '.join(sorted(missing))}")
        return [row for row in reader if (row.get("directory") or "").strip()]


def group_by_category(entries: list[dict]) -> "OrderedDict[str, list[dict]]":
    """
    Group entries by category, preserving the order defined in CATEGORY_META.
    Unknown categories are appended in the order they first appear in the CSV.
    Duplicate (category, directory) pairs are deduplicated, keeping first occurrence.
    """
    grouped: OrderedDict[str, list[dict]] = OrderedDict((cat, []) for cat in CATEGORY_META)
    seen: set[tuple[str, str]] = set()

    for entry in entries:
        cat = (entry.get("category") or "Uncategorized").strip()
        directory = (entry.get("directory") or "").strip()
        description = (entry.get("description") or "").strip()

        key = (cat, directory)
        if key in seen:
            continue
        seen.add(key)

        grouped.setdefault(cat, []).append({"directory": directory, "description": description})

    return OrderedDict((k, v) for k, v in grouped.items() if v)


def md_cell(text: str) -> str:
    """Make text safe for a Markdown table cell."""
    return text.replace("|", "\\|").replace("\n", " ")


def render_category(cat_name: str, entries: list[dict]) -> str:
    heading = CATEGORY_META.get(cat_name, f"📁  {cat_name}")
    lines = [f"## {heading}", "", "| Project | Description |", "|---|---|"]
    for e in entries:
        d = e["directory"]
        lines.append(f"| [{md_cell(d)}]({BASE_URL}/{d}) | {md_cell(e['description'])} |")
    lines.append("")
    return "\n".join(lines)


def generate(csv_path: Path) -> str:
    grouped = group_by_category(load_items(csv_path))

    sections = [HEADER]
    for cat_name, cat_entries in grouped.items():
        sections.append(render_category(cat_name, cat_entries))
        sections.append("---\n")

    sections.append(FOOTER)
    return "\n".join(sections)


# ---------------------------------------------------------------------------
# CLI
# ---------------------------------------------------------------------------

def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Generate README.md from items.csv.")
    parser.add_argument(
        "--csv", dest="csv_path",
        default=str(Path(__file__).with_name("items.csv")),
        help="Path to items.csv (default: items.csv next to this script)",
    )
    parser.add_argument(
        "--out", dest="out_path",
        default=str(Path(__file__).with_name("README.md")),
        help="Output path for the generated README (default: README.md next to this script)",
    )
    parser.add_argument(
        "--dry-run", action="store_true",
        help="Print output to stdout instead of writing a file",
    )
    return parser.parse_args()


def main() -> None:
    args = parse_args()

    csv_path = Path(args.csv_path)
    if not csv_path.exists():
        sys.exit(f"ERROR: items file not found: {csv_path}")

    readme = generate(csv_path)

    if args.dry_run:
        print(readme)
    else:
        out_path = Path(args.out_path)
        out_path.write_text(readme, encoding="utf-8", newline="\n")
        print(f"✓ Written to {out_path}  ({len(readme):,} characters, "
              f"{readme.count(chr(10))} lines)")


if __name__ == "__main__":
    main()
