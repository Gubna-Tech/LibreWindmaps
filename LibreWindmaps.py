#!/usr/bin/env python3
import sys
from pathlib import Path

sys.dont_write_bytecode = True


def main():

    if sys.stdout is None or sys.stderr is None:
        try:
            folder = Path.home() / ".librewindmaps"
            folder.mkdir(parents=True, exist_ok=True)
            log = (folder / "launcher.log").open("w", encoding="utf-8", buffering=1)
            if sys.stdout is None:
                sys.stdout = log
            if sys.stderr is None:
                sys.stderr = log
        except OSError:
            pass
    if len(sys.argv) > 1 and sys.argv[1] == "--manage":
        del sys.argv[1]
        from librewindmaps.manage import main as manage

        return manage()
    from librewindmaps.server import main as serve

    return serve()


if __name__ == "__main__":
    sys.exit(main())
