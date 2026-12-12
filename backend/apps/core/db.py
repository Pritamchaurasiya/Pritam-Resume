"""Database connection tuning for ultra-fast local SQLite WAL and safe integrity."""

from __future__ import annotations

from typing import Any


def configure_sqlite_connection(sender: Any, connection: Any, **kwargs: Any) -> None:
    """Apply high-throughput SQLite PRAGMAs whenever a new SQLite connection opens."""
    if connection.vendor != "sqlite":
        return

    db_name = str(connection.settings_dict.get("NAME", ""))
    is_memory = db_name == ":memory:" or db_name.startswith("file::memory:")

    with connection.cursor() as cursor:
        cursor.execute("PRAGMA foreign_keys = ON;")
        cursor.execute("PRAGMA temp_store = MEMORY;")
        cursor.execute("PRAGMA cache_size = -64000;")  # ~64 MiB page cache
        if not is_memory:
            cursor.execute("PRAGMA journal_mode = WAL;")
            cursor.execute("PRAGMA synchronous = NORMAL;")
            cursor.execute("PRAGMA mmap_size = 268435456;")  # 256 MiB mmap
            cursor.execute("PRAGMA busy_timeout = 5000;")
