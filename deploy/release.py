"""Publish a complete static export to a dedicated release directory."""

import argparse
import fcntl
import hashlib
import os
from pathlib import Path, PurePosixPath
import re
import shlex
import shutil
import subprocess
import sys
import tarfile
import tempfile


PRODUCTION_ROOT = Path("/www/wwwroot/daylily-brand")
SSH_HOST = "root@124.222.58.127"
SSH_KEY = "124.222.58.127_id_ed25519"
RELEASE_NAME = re.compile(r"[A-Za-z0-9][A-Za-z0-9._-]{0,79}")
REQUIRED_FILES = ("index.html", "404.html", "sitemap.xml")
RESERVED_NAMES = {"admin", "api", "map"}


def validate_release(name):
    if not RELEASE_NAME.fullmatch(name):
        raise ValueError(f"无效的版本名：{name}")
    return name


def validate_page_files(site):
    for filename in REQUIRED_FILES:
        path = site / filename
        if not path.is_file() or path.is_symlink() or not path.stat().st_size:
            raise ValueError(f"静态产物缺少有效文件：{path}")


def validate_export_path(path):
    if (
        path.is_absolute()
        or not path.parts
        or ".." in path.parts
        or any(part.startswith(".") for part in path.parts)
        or path.parts[0] in RESERVED_NAMES
    ):
        raise ValueError(f"静态产物包含保留或非法路径：{path}")


def create_archive(site, archive):
    validate_page_files(site)
    with tarfile.open(archive, "w:gz", dereference=True) as bundle:
        for path in sorted(site.rglob("*")):
            relative = path.relative_to(site)
            validate_export_path(relative)
            if path.is_symlink() or not (path.is_file() or path.is_dir()):
                raise ValueError(f"静态产物包含非普通文件：{path}")
            bundle.add(path, relative.as_posix(), recursive=False)


def extract_archive(archive, site):
    site.mkdir(mode=0o755)
    seen = set()
    with tarfile.open(archive, "r:gz") as bundle:
        for member in bundle:
            relative = PurePosixPath(member.name)
            validate_export_path(relative)
            if relative in seen or not (member.isdir() or member.isfile()):
                raise ValueError(f"静态产物归档包含重复路径或非普通文件：{relative}")
            seen.add(relative)
            destination = site / relative
            if member.isdir():
                destination.mkdir(parents=True, exist_ok=True)
            else:
                destination.parent.mkdir(parents=True, exist_ok=True)
                with bundle.extractfile(member) as source, destination.open("xb") as output:
                    shutil.copyfileobj(source, output)
    validate_page_files(site)


def file_sha256(path):
    digest = hashlib.sha256()
    with path.open("rb") as file:
        for chunk in iter(lambda: file.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def read_releases(root):
    releases = root / "releases"
    releases.mkdir(exist_ok=True)
    if releases.is_symlink() or not releases.is_dir():
        raise ValueError(f"版本目录必须是真实目录：{releases}")

    installed = set()
    for path in releases.iterdir():
        validate_release(path.name)
        if path.is_symlink() or not path.is_dir():
            raise ValueError(f"版本目录内存在非版本项目：{path}")
        validate_page_files(path)
        installed.add(path.name)

    current = root / "current"
    active = None
    if current.is_symlink():
        target = Path(os.readlink(current))
        if target.parent != Path("releases") or target.name not in installed:
            raise ValueError(f"current 未指向有效版本：{target}")
        active = target.name
    elif current.exists() or installed:
        raise ValueError("current 不存在或不是版本链接")

    if len(installed) > 2:
        raise ValueError("版本目录超过两个版本，请先核对目录状态")
    return installed, active


def points_to_release(root, release):
    current = root / "current"
    return current.is_symlink() and Path(os.readlink(current)) == Path("releases") / release


def activate(root, staging, release):
    link = staging / "current"
    link.symlink_to(Path("releases") / release)
    os.replace(link, root / "current")


def publish(root, staging, release, active, installed, archive_input, expected_digest):
    if release in installed:
        raise ValueError(f"版本已存在：{release}")

    archive = staging / "export.tar.gz"
    with archive.open("wb") as output:
        shutil.copyfileobj(archive_input, output)
    if file_sha256(archive) != expected_digest:
        raise ValueError("归档 SHA-256 校验失败")
    site = staging / "site"
    extract_archive(archive, site)

    releases = root / "releases"
    destination = releases / release
    retired = None
    standby = next((name for name in installed if name != active), None)
    if standby is not None:
        retired = releases / standby
        retired.rename(staging / "retired")

    try:
        site.rename(destination)
        activate(root, staging, release)
    except (OSError, KeyboardInterrupt):
        if not points_to_release(root, release):
            if destination.exists():
                destination.rename(site)
            if retired is not None:
                (staging / "retired").rename(retired)
        raise

    print(f"当前版本 {release}")
    if active is not None:
        print(f"回滚版本 {active}")
    if standby is not None:
        print(f"已移出过时版本 {standby}")


def run_target(root, action, release, archive_input=None, expected_digest=None):
    validate_release(release)
    if not root.is_absolute() or root == Path("/") or root.resolve() != root:
        raise ValueError("部署目录必须是独立且不经过符号链接的绝对路径")
    os.umask(0o022)
    root.mkdir(parents=True, exist_ok=True)

    with (root / ".release.lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        installed, active = read_releases(root)
        if action == "rollback":
            if release not in installed:
                raise ValueError(f"回滚目标不在保留版本中：{release}")
            if release == active:
                print(f"当前版本已经是 {release}")
                return

        staging = Path(tempfile.mkdtemp(prefix=".stage-", dir=root))
        try:
            if action == "deploy":
                publish(root, staging, release, active, installed, archive_input, expected_digest)
            else:
                activate(root, staging, release)
                print(f"当前版本 {release}")
                print(f"回滚版本 {active}")
        finally:
            if (staging / "retired").is_dir() and not points_to_release(root, release):
                print(f"保留了待恢复的旧版本：{staging / 'retired'}", file=sys.stderr)
            else:
                shutil.rmtree(staging)


def run_remote(repo, action, release, archive=None, digest=None):
    worker = Path(__file__).read_text(encoding="utf-8")
    invocation = ["python3", "-c", worker, "--receiver", action, release]
    if digest is not None:
        invocation.append(digest)
    ssh = [
        "ssh", "-i", str(repo / SSH_KEY), "-o", "IdentitiesOnly=yes",
        "-o", "ConnectTimeout=15", "-o", "StrictHostKeyChecking=yes",
        "-o", "BatchMode=yes", SSH_HOST, shlex.join(invocation),
    ]
    subprocess.run(ssh, check=True, stdin=archive if archive is not None else subprocess.DEVNULL)


def main():
    if sys.argv[1:2] == ["--receiver"]:
        action, release, *digests = sys.argv[2:]
        if action not in {"deploy", "rollback"}:
            raise ValueError("未知部署操作")
        run_target(
            PRODUCTION_ROOT, action, release, sys.stdin.buffer,
            digests[0] if digests else None,
        )
        return

    parser = argparse.ArgumentParser()
    parser.add_argument("action", choices=("deploy", "rollback"))
    parser.add_argument("release", type=validate_release)
    parser.add_argument("--out", type=Path, help="要发布的静态产物目录，默认为仓库的 out/")
    parser.add_argument("--local-root", type=Path, help="只在指定本机目录演练，不使用 SSH")
    args = parser.parse_args()
    repo = Path(__file__).resolve().parent.parent
    root = args.local_root
    if root is not None:
        root = root.resolve()
        if root == PRODUCTION_ROOT or root == repo or root in repo.parents:
            raise ValueError("请为本地演练使用独立的临时目录")
    if args.action == "rollback":
        if args.out is not None:
            parser.error("rollback 不接受 --out")
        if root is None:
            run_remote(repo, args.action, args.release)
        else:
            run_target(root, args.action, args.release)
        return

    with tempfile.TemporaryDirectory(prefix="daylily-brand-export-") as workspace:
        archive = Path(workspace) / "out.tar.gz"
        create_archive(args.out or repo / "out", archive)
        digest = file_sha256(archive)
        with archive.open("rb") as payload:
            if root is None:
                run_remote(repo, args.action, args.release, payload, digest)
            else:
                run_target(root, args.action, args.release, payload, digest)


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, KeyboardInterrupt, tarfile.TarError, subprocess.CalledProcessError) as error:
        print(f"品牌官网发布失败：{error}", file=sys.stderr)
        sys.exit(1)
