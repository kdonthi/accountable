from datetime import datetime
from .store import database_path, initialize

if __name__ == "__main__":
    path = database_path()
    if path.exists():
        backup = path.with_suffix(f".{datetime.now():%Y%m%d-%H%M%S-%f}.db")
        path.rename(backup)
        print(f"Previous database kept at {backup}")
    initialize(path).dispose()
    print(f"Sample design ready at {path}")
