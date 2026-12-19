"""Verify the named test references in the user guide with no build dependencies."""

import re
from pathlib import Path


GUIDE = Path(__file__).resolve().parents[1] / "docs" / "guide"
LINK = re.compile(r"\[`([^`]+)`\]\(([^)]+)\)")
PAGES = ("program-tests.md", "suggestion-tests.md", "category-tests.md", "library-tests.md")


def has_test(path, name):
    if not path.is_relative_to(GUIDE.parents[1]) or not path.is_file():
        return False
    source = path.read_text(encoding="utf-8")
    title = re.escape(name)
    if path.suffix == ".rs":
        pattern = (
            r"#\[(?:tokio::)?test(?:\([^\]]*\))?\]\s*"
            rf"(?:#\[[^\]]+\]\s*)*(?:async\s+)?fn\s+{title}\s*\("
        )
    elif path.name.endswith(".spec.ts"):
        # Match the source template for parameterized Playwright cases.
        pattern = rf"""\btest\(\s*(['"`]){title}\1\s*,"""
    else:
        return False
    return re.search(pattern, source) is not None


def main():
    inventory = (GUIDE / "coverage.md").read_text(encoding="utf-8")
    errors = []
    tests = set()
    outcomes = 0
    sections = set()
    for filename in PAGES:
        page = GUIDE / filename
        if f"({page.name})" not in inventory:
            errors.append(f"coverage.md does not link to {page.name}")
        rows = 0
        section = None
        for number, line in enumerate(page.read_text(encoding="utf-8").splitlines(), 1):
            if line.startswith("## "):
                heading = re.sub(r"\[([^]]+)\]\([^)]+\)", r"\1", line[3:])
                section = f"{filename}#{heading.lower().replace(' ', '-')}"
            if not line.startswith("| ") or line.startswith(("| ---", "| Expected result |")):
                continue
            rows += 1
            if section is None:
                errors.append(f"{page.name}:{number} missing section heading")
            else:
                sections.add(section)
            links = LINK.findall(line)
            if not links:
                errors.append(f"{page.name}:{number} missing test")
            for name, file in links:
                path = (GUIDE / file).resolve()
                if not has_test(path, name):
                    errors.append(f"{page.name}:{number} missing {name} in {file}")
                tests.add((path, name))
        if not rows:
            errors.append(f"{page.name} has no outcomes")
        outcomes += rows
    table = inventory.split("## Browser feature inventory", 1)[-1].split("\n## ", 1)[0]
    features = 0
    for line in table.splitlines():
        if not line.startswith("| ") or line.startswith(("| ---", "| Feature and boundary |")):
            continue
        features += 1
        if not sections.intersection(re.findall(r"\]\(([^)]+)\)", line)):
            errors.append(f"Missing test section for {line.split('|')[1].strip()}")
    if not features:
        errors.append("No browser features in coverage.md")
    if errors:
        raise SystemExit("\n".join(errors))
    print(f"Verified {outcomes} guide outcomes linked to {len(tests)} distinct test definitions.")


if __name__ == "__main__":
    main()
