"""Read WeChat's local release tags without running its write-producing generator."""
import argparse
import json
import re
import subprocess
from pathlib import Path

DEFAULT = Path(__file__).resolve().parents[5] / "daylily-daily-wechat"
CALVER = re.compile(r"v(\d{4}\.\d{2}\.\d{2})(?:\.(\d+))?", re.ASCII)
LEGACY = {"v0.1.0", "v0.1.2"}


def versions(repo, history):
    def git(*args):
        return subprocess.check_output(
            ["git", "-C", str(repo), *args], text=True
        ).strip()

    # Keep the same order as scripts/gen-display-version.js, including ties.
    tags = git("tag", "--list", "v[0-9]*", "--sort=-creatordate")
    rows = []
    for tag in tags.splitlines():
        match = CALVER.fullmatch(tag)
        if not match and not (history and tag in LEGACY):
            continue
        sha, iso = git("log", "-1", "--format=%H %cI", "refs/tags/" + tag).split()
        version = match[1] if match else tag
        day = iso[:10]
        rows.append(dict(tag=tag, displayVersion=version, releaseDateIso=day,
                         sameDayRev=int(match[2] or 0) if match else None,
                         commit=sha, notionHeader=f'<date start="{day}" /> · {version}'))
        if not history:
            break
    if not rows:
        raise SystemExit("未找到可用的微信版本标签，请检查仓库和本地标签。")
    return rows


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--repo", type=Path, default=DEFAULT)
    parser.add_argument("--all", action="store_true", help="包含历史标签及早期版本")
    parser.add_argument("--check-catalog", action="store_true",
                        help="比对官网已收录的标签和日期，允许新标签尚未收录")
    args = parser.parse_args()
    if args.check_catalog:
        catalog = Path(__file__).resolve().parents[4] / "content/releases/releases.json"
        rows = json.loads(catalog.read_text(encoding="utf-8"))
        tags = {v["tag"]: v["releaseDateIso"] for v in versions(args.repo, True)}
        errors = []
        for row in rows:
            tag = row["version"]
            if tag not in tags:
                errors.append(f"{tag} 未在本地微信仓库找到")
            elif tags[tag] != row["released_at"]:
                errors.append(f"{tag} 日期不一致，标签提交日期为 {tags[tag]}")
        if errors:
            raise SystemExit("\n".join(errors))
        print(f"已核对 {len(rows)} 个收录版本的标签和日期")
        raise SystemExit(0)
    data = versions(args.repo, args.all)
    print(json.dumps(data if args.all else data[0], ensure_ascii=False, indent=2))
