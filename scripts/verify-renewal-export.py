"""Check the static export without deploying it or contacting analytics."""

import argparse
import re
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit
from xml.etree import ElementTree


ORIGIN = "https://montessoris.net"
HOST = urlsplit(ORIGIN).netloc


class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.canonicals = []
        self.links = []
        self.headings = 0
        self.robots = ""

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if tag == "a" and attrs.get("href"):
            self.links.append(attrs["href"])
        if tag == "h1":
            self.headings += 1
        if tag == "link" and attrs.get("rel") == "canonical":
            self.canonicals.append(attrs.get("href"))
        if tag == "meta" and attrs.get("name") == "robots":
            self.robots = attrs.get("content", "")


def canonical_path(url):
    parsed = urlsplit(url)
    if parsed.scheme != "https" or parsed.netloc != HOST or parsed.query or parsed.fragment:
        raise ValueError(f"정규 URL을 확인하세요 {url}")
    return unquote(parsed.path or "/")


def urls(root):
    return [canonical_path(item.text or "") for item in root.findall(".//{*}loc")]


def verify(directory):
    sitemap = ElementTree.parse(directory / "sitemap.xml").getroot()
    paths = urls(sitemap)
    published_paths = set(paths)
    errors = []
    if len(paths) != len(published_paths):
        errors.append("사이트맵에 중복 URL이 있습니다.")

    posts = Path(__file__).resolve().parents[1] / "src" / "posts"
    post_paths = {f"/blog/{post.stem}/" for post in posts.iterdir() if post.suffix in {".md", ".mdx"}}
    required = {"/", "/blog/", "/montessori/", "/privacy/", "/terms/", "/programs/", "/benefits/",
                "/counsel/", "/experience/", "/experience/pink-tower/",
                "/experience/brown-stair/", "/experience/number-rods/"}
    for missing in sorted((post_paths | required) - published_paths):
        errors.append(f"사이트맵 URL 누락 {missing}")

    index_links = set()
    for path in paths:
        entry = (directory / path.lstrip("/") / "index.html").resolve()
        if not entry.is_relative_to(directory) or not entry.is_file():
            errors.append(f"정적 HTML 누락 {path}")
            continue
        doc = Page()
        doc.feed(entry.read_text(encoding="utf-8"))
        try:
            if len(doc.canonicals) != 1 or canonical_path(doc.canonicals[0] or "") != path:
                errors.append(f"자체 canonical 불일치 {path}")
        except ValueError as error:
            errors.append(str(error))
        if doc.headings != 1:
            errors.append(f"H1 개수 {path} {doc.headings}")
        if "noindex" in doc.robots.lower():
            errors.append(f"색인 대상이 noindex로 표시됨 {path}")
        for href in doc.links:
            parsed = urlsplit(urljoin(ORIGIN + path, href))
            if parsed.scheme not in {"http", "https"} or parsed.netloc != HOST:
                continue
            linked = unquote(parsed.path or "/")
            if linked + "/" in published_paths:
                errors.append(f"정규 URL로 수정할 링크 {path} → {linked}")
            if linked not in published_paths and not (directory / linked.lstrip("/")).is_file():
                errors.append(f"깨진 내부 링크 {path} → {linked}")
            if path == "/blog/" and linked in post_paths:
                index_links.add(linked)
    for missing in sorted(post_paths - index_links):
        errors.append(f"글 목록에서 HTML 링크를 찾을 수 없음 {missing}")

    rss = ElementTree.parse(directory / "rss.xml").getroot()
    feeds = {canonical_path(item.text or "") for item in rss.findall("./channel/item/link")}
    if feeds != post_paths:
        errors.append("RSS 글 목록이 공개 글 목록과 다릅니다.")
    for public_file in ("robots.txt", "ads.txt", "404.html"):
        if not (directory / public_file).is_file():
            errors.append(f"필수 배포 파일 누락 {public_file}")
    robots = (directory / "robots.txt")
    if robots.exists() and not re.search(r"(?im)^sitemap:\s*https://montessoris\.net/sitemap\.xml\s*$", robots.read_text()):
        errors.append("robots.txt의 사이트맵 주소가 올바르지 않습니다.")

    return errors, len(paths), len(post_paths)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", nargs="?", default="out", type=Path)
    args = parser.parse_args()
    errors, pages, posts = verify(args.directory.resolve())
    if errors:
        raise SystemExit("\n".join(dict.fromkeys(errors)))
    print(f"PASS · 정규 HTML {pages}개, 정적 블로그 링크와 RSS {posts}개, robots·ads·404")


if __name__ == "__main__":
    main()
