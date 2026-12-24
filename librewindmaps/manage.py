#!/usr/bin/env python3
import argparse
import datetime as dt
import json
import os
from pathlib import Path, PurePosixPath
import re
import shutil
import socket
import stat
import sys
import tempfile
import uuid
import zipfile

from .paths import ROOT

LEGACY_REQUIRED = {
    "LibreWindmaps.py",
    "VERSION",
    "LICENSE",
    "README.md",
    "USER_GUIDE.md",
    "web/app.js",
    "web/styles.css",
    "web/index.html",
    "web/logo.png",
    "web/barbs.png",
}
LEGACY_FILES = LEGACY_REQUIRED | {
    "geosearch.py",
    "geoindex.json.gz",
    "windtools.py",
    "web/advanced.js",
    "manage.py",
    "Start-LibreWindmaps.cmd",
    "Manage-LibreWindmaps.cmd",
    "start.sh",
    "manage.sh",
}
CURRENT_FILES = {
    "LibreWindmaps.py",
    "VERSION",
    "LICENSE",
    "README.md",
    ".gitignore",
    "librewindmaps/__init__.py",
    "librewindmaps/paths.py",
    "librewindmaps/server.py",
    "librewindmaps/geosearch.py",
    "librewindmaps/windtools.py",
    "librewindmaps/manage.py",
    "resources/geography/geoindex.json.gz",
    "resources/geography/citylabels.json.gz",
    "resources/geography/outlines.json.gz",
    "web/index.html",
    "web/js/app.js",
    "web/js/advanced.js",
    "web/js/labels.js",
    "web/js/geography.js",
    "web/css/styles.css",
    "web/images/logo.png",
    "web/images/barbs.png",
    "scripts/windows/Start-LibreWindmaps.cmd",
    "scripts/windows/Manage-LibreWindmaps.cmd",
    "scripts/unix/start.sh",
    "scripts/unix/manage.sh",
    "docs/USER_GUIDE.md",
}
CURRENT_REQUIRED = CURRENT_FILES - {".gitignore"}
FILES = CURRENT_FILES | LEGACY_FILES
BACKUPS = ".librewindmaps-backups"


def within(root, name):
    path = root / name
    if not path.resolve().is_relative_to(root.resolve()):
        raise ValueError("Unsafe application path: " + name)
    return path


def check_stopped(port):
    with socket.socket() as sock:
        sock.settimeout(0.5)
        if sock.connect_ex(("127.0.0.1", port)) == 0:
            raise RuntimeError(
                "Port %d is in use. Stop LibreWindmaps first, and specify its port with --port if different."
                % port
            )


def validate_layout(names, allow_mixed=False):
    if CURRENT_REQUIRED <= names and (allow_mixed or names <= CURRENT_FILES):
        return "organized"
    if LEGACY_REQUIRED <= names <= (LEGACY_FILES | {".gitignore"}):
        if ("geosearch.py" in names) != ("geoindex.json.gz" in names):
            raise ValueError("Incomplete legacy location search files")
        if ("windtools.py" in names) != ("web/advanced.js" in names):
            raise ValueError("Incomplete legacy analysis files")
        return "legacy"
    raise ValueError("Package is incomplete or contains a mixture of application layouts")


def verify_tree(root):
    names = {name for name in FILES if within(root, name).is_file()}
    validate_layout(names, allow_mixed=True)
    version = within(root, "VERSION").read_text(encoding="utf-8").strip()
    if not re.fullmatch(r"\d+\.\d+\.\d+", version):
        raise ValueError("Invalid VERSION")
    return version


def extract_package(archive, stage):
    with zipfile.ZipFile(archive) as z:
        entries = [i for i in z.infolist() if not i.is_dir()]
        if len(entries) > 80 or sum(i.file_size for i in entries) > 100 * 1024 * 1024:
            raise ValueError("Package is unexpectedly large")
        names = set()
        for i in entries:
            name = i.filename
            parts = PurePosixPath(name)
            if (
                name not in FILES
                or parts.is_absolute()
                or ".." in parts.parts
                or "\\" in name
                or stat.S_ISLNK(i.external_attr >> 16)
                or name in names
            ):
                raise ValueError("Unexpected or unsafe package entry: " + name)
            names.add(name)
            dest = within(stage, name)
            dest.parent.mkdir(parents=True, exist_ok=True)
            with z.open(i) as source, dest.open("wb") as out:
                shutil.copyfileobj(source, out)
            if dest.suffix == ".sh":
                dest.chmod(0o755)
        validate_layout(names)
    return verify_tree(stage), names


def backup(target):
    parent = within(target, BACKUPS)
    parent.mkdir(exist_ok=True)
    ident = dt.datetime.now(dt.timezone.utc).strftime("%Y%m%dT%H%M%SZ") + "-" + uuid.uuid4().hex[:6]
    dest = within(parent, ident)
    dest.mkdir()
    names = []
    try:
        for name in sorted(FILES):
            source = within(target, name)
            if source.is_file():
                out = within(dest, name)
                out.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(source, out)
                names.append(name)
        (dest / "manifest.json").write_text(json.dumps({"files": names}, indent=2), encoding="utf-8")
    except Exception:
        shutil.rmtree(dest, ignore_errors=True)
        raise
    return dest


def apply_tree(source, target, names, remove=False):
    for name in sorted(FILES if remove else names):
        dest = within(target, name)
        if name not in names:
            if dest.is_file():
                dest.unlink()
            continue
        src = within(source, name)
        dest.parent.mkdir(parents=True, exist_ok=True)
        temp = dest.with_name(dest.name + ".update-" + uuid.uuid4().hex[:8])
        try:
            shutil.copy2(src, temp)
            os.replace(temp, dest)
        finally:
            if temp.exists():
                temp.unlink()

    if remove:
        old_cache = target / "__pycache__"
        if old_cache.is_dir() and not old_cache.is_symlink():
            for p in old_cache.iterdir():
                if p.is_file() and re.fullmatch(
                    r"(?:LibreWindmaps|manage|geosearch|windtools)\.cpython-\d+(?:\.opt-\d+)?\.pyc",
                    p.name,
                ):
                    p.unlink()
            try:
                old_cache.rmdir()
            except OSError:
                pass
        parents = {parent for name in FILES if name not in names for parent in Path(name).parents} - {
            Path(".")
        }
        for parent in sorted(parents, key=lambda p: len(p.parts), reverse=True):
            p = within(target, str(parent))
            try:
                p.rmdir()
            except OSError:
                pass


def backup_files(path):
    names = json.loads((path / "manifest.json").read_text(encoding="utf-8"))["files"]
    if (
        not isinstance(names, list)
        or not all(isinstance(n, str) for n in names)
        or len(set(names)) != len(names)
        or not set(names) <= FILES
    ):
        raise ValueError("Invalid backup manifest")
    validate_layout(set(names), allow_mixed=True)
    for name in names:
        if not within(path, name).is_file():
            raise ValueError("Backup is incomplete")
    return set(names)


def install(target):
    if target.exists() and (not target.is_dir() or any(target.iterdir())):
        raise ValueError(
            "Install destination must be an empty or new directory. Use upgrade for an existing installation."
        )
    verify_tree(ROOT)
    target.mkdir(parents=True, exist_ok=True)
    names = {name for name in CURRENT_FILES if within(ROOT, name).is_file()}
    apply_tree(ROOT, target, names)
    print("Installed LibreWindmaps %s at %s" % (verify_tree(target), target))


def upgrade(target, archive, port):
    check_stopped(port)
    verify_tree(target)
    with tempfile.TemporaryDirectory(prefix="librewindmaps-update-") as folder:
        stage = Path(folder)
        version, names = extract_package(archive, stage)
        old = backup(target)
        try:
            apply_tree(stage, target, names, remove=True)
            verify_tree(target)
        except Exception:
            apply_tree(old, target, backup_files(old), remove=True)
            raise
        print("Installed LibreWindmaps %s; previous application saved as %s" % (version, old.name))


def rollback(target, ident, port):
    check_stopped(port)
    if not re.fullmatch(r"\d{8}T\d{6}Z-[a-f0-9]{6}", ident):
        raise ValueError("Invalid backup identifier")
    source = within(within(target, BACKUPS), ident)
    names = backup_files(source)
    previous = backup(target)
    try:
        apply_tree(source, target, names, remove=True)
        print(
            "Restored LibreWindmaps %s; replaced application saved as %s"
            % (verify_tree(target), previous.name)
        )
    except Exception:
        apply_tree(previous, target, backup_files(previous), remove=True)
        raise


def status(target, data):
    version = verify_tree(target)
    print("LibreWindmaps %s\nApplication: %s\nData: %s" % (version, target, data))
    for folder in (data, data / "archive"):
        count, size = 0, 0
        for p in folder.glob("wind-??????????.json.gz"):
            if p.is_file() and re.fullmatch(r"wind-\d{10}\.json\.gz", p.name):
                count += 1
                size += p.stat().st_size
        print(
            "%s: %d snapshots, %.1f MiB"
            % ("Archive" if folder.name == "archive" else "Rolling", count, size / 1048576)
        )
    dest = within(target, BACKUPS)
    print("Application backups:")
    for p in sorted(dest.iterdir() if dest.exists() else [], reverse=True):
        if p.is_dir() and (p / "manifest.json").is_file():
            print(" ", p.name)


def main():
    parser = argparse.ArgumentParser(
        description="Install, upgrade, or restore a local LibreWindmaps application. Weather data is not changed."
    )
    parser.add_argument(
        "--target", type=Path, default=ROOT, help="application directory (default: current installation)"
    )
    parser.add_argument("--port", type=int, default=8766, help="port to check before updating")
    parser.add_argument(
        "--data", type=Path, default=Path.home() / ".librewindmaps", help="data directory for status"
    )
    sub = parser.add_subparsers(dest="command")
    create = sub.add_parser("install", help="copy this application to a new location")
    create.add_argument("destination", type=Path)
    up = sub.add_parser("upgrade", help="apply a local LibreWindmaps ZIP")
    up.add_argument("archive", type=Path)
    restore = sub.add_parser("rollback", help="restore an application backup")
    restore.add_argument("backup_id")
    sub.add_parser("status", help="show application, data usage and backup identifiers")
    args = parser.parse_args()
    target = args.target.expanduser().resolve()
    if not 1 <= args.port <= 65535:
        parser.error("Invalid port")
    try:
        command = args.command
        if command is None:
            print(
                "LibreWindmaps Manager\n1  Show status and backups\n2  Install copy\n3  Update from downloaded ZIP\n4  Restore application backup\n5  Exit"
            )
            option = input("Choose: ").strip()
            if option == "1":
                command = "status"
            elif option == "2":
                command = "install"
                args.destination = Path(input("New application folder: ").strip().strip('"'))
            elif option == "3":
                command = "upgrade"
                args.archive = Path(input("Downloaded ZIP path: ").strip().strip('"'))
            elif option == "4":
                status(target, args.data)
                command = "rollback"
                args.backup_id = input("Backup identifier: ").strip()
            else:
                return 0
        if command == "status":
            status(target, args.data.expanduser())
        elif command == "install":
            install(args.destination.expanduser().resolve())
        elif command == "upgrade":
            upgrade(target, args.archive.expanduser().resolve(), args.port)
        elif command == "rollback":
            rollback(target, args.backup_id, args.port)
        return 0
    except (OSError, ValueError, RuntimeError, KeyError, EOFError, zipfile.BadZipFile) as exc:
        print("LibreWindmaps Manager: " + str(exc), file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())
