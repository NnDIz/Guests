from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[1]


class AssetParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.assets = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "script" and attrs.get("src"):
            self.assets.append(attrs["src"])
        elif tag == "link" and attrs.get("href"):
            self.assets.append(attrs["href"])
        elif tag == "img" and attrs.get("src"):
            self.assets.append(attrs["src"])


def main():
    missing = []
    for page in ("index.html", "mainMenu.html", "game.html"):
        parser = AssetParser()
        parser.feed((ROOT / page).read_text(encoding="utf-8"))
        for asset in parser.assets:
            parsed = urlparse(asset)
            if parsed.scheme or asset.startswith("//"):
                continue
            local_path = (ROOT / parsed.path).resolve()
            if not local_path.is_relative_to(ROOT) or not local_path.is_file():
                missing.append(f"{page}: {asset}")

    if missing:
        raise SystemExit("Missing or unsafe local assets:\n" + "\n".join(missing))
    print("HTML asset references are valid.")


if __name__ == "__main__":
    main()
