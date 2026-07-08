import sqlite3
from pathlib import Path
import pyarrow.feather as feather

ROOT = Path(__file__).resolve().parents[2]          # backend/
FEATHER = ROOT / "2026-06-19-index-nfo-data.feather"
DB = ROOT / "src" / "data" / "app.db"
TABLE = "nfo_data"

df = feather.read_table(FEATHER).to_pandas()

# date/expiry ko string me convert (SQLite me store ke liye)
df["date"] = df["date"].astype(str)
df["expiry"] = df["expiry"].astype(str)

DB.parent.mkdir(parents=True, exist_ok=True)
con = sqlite3.connect(DB)

df.to_sql(TABLE, con, if_exists="replace", index=False)

# fast lookups ke liye indexes
cur = con.cursor()
cur.execute(f"CREATE INDEX IF NOT EXISTS idx_{TABLE}_symbol ON {TABLE}(symbol)")
cur.execute(f"CREATE INDEX IF NOT EXISTS idx_{TABLE}_name   ON {TABLE}(name)")
cur.execute(f"CREATE INDEX IF NOT EXISTS idx_{TABLE}_date   ON {TABLE}(date)")
con.commit()

count = cur.execute(f"SELECT COUNT(*) FROM {TABLE}").fetchone()[0]
print(f"Loaded {count:,} rows into '{TABLE}'  ({DB})")

con.close()
