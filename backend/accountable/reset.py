"""Reset the database to fresh sample data: `npm run seed` (RUN-5).

Asks for confirmation unless --yes is given, and always saves a backup copy of
the current database in data/backups/ before replacing it.
"""

import shutil
import sys
from pathlib import Path

from . import config, seed
from .db import create_tables, dispose_engines, get_engine

QUESTION = "This replaces all your data with the sample data. A backup is saved first. Continue? (y/N) "


def backup(path: Path) -> Path | None:
    if not path.exists():
        return None
    config.BACKUP_DIR.mkdir(parents=True, exist_ok=True)
    stamp = config.now().strftime("%Y-%m-%d-%H%M%S")
    target = config.BACKUP_DIR / f"accountable-{stamp}.db"
    number = 1
    while target.exists():
        number += 1
        target = config.BACKUP_DIR / f"accountable-{stamp}-{number}.db"
    shutil.copy2(path, target)
    return target


def fresh_database() -> None:
    """Replace the database file with a new one holding the sample data."""
    path = config.db_path()
    dispose_engines()
    for suffix in ("", "-journal", "-wal", "-shm"):
        Path(str(path) + suffix).unlink(missing_ok=True)
    engine = get_engine()
    create_tables(engine)
    with engine.begin() as conn:
        seed.load(conn)


def load_sample_data_if_new() -> bool:
    """On first start, with no database, create one filled with the sample data (RUN-3)."""
    if config.db_path().exists():
        create_tables(get_engine())
        return False
    fresh_database()
    return True


def main(argv: list[str], ask=input) -> int:
    if "--yes" not in argv:
        answer = ask(QUESTION).strip().lower()
        if answer not in ("y", "yes"):
            print("Nothing changed.")
            return 1
    saved = backup(config.db_path())
    fresh_database()
    if saved:
        print(f"Backup saved to {saved}")
    print("The sample data is loaded.")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
