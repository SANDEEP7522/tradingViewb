import sys
from pathlib import Path
import pyarrow.feather as feather
import pandas as pd

pd.set_option("display.max_columns", None)
pd.set_option("display.width", 220)

# feather file backend/ root me hai
FILE = Path(__file__).resolve().parents[2] / "2026-06-19-index-nfo-data.feather"

df = feather.read_table(FILE).to_pandas()

n = int(sys.argv[1]) if len(sys.argv) > 1 else 10

print(f"File   : {FILE.name}")
print(f"Rows   : {len(df):,}   Columns: {df.shape[1]}")
print("\nColumns:", list(df.columns))
print(f"\n--- First {n} rows ---")
print(df.head(n))
print("\n--- name counts ---")
print(df["name"].value_counts())
print("\n--- instrument_type counts ---")
print(df["instrument_type"].value_counts())



# Total unique names
print("\n--- Unique Names ---")
print(df["name"].unique())

# Total unique symbols
print("\nTotal Symbols:", df["symbol"].nunique())

print("\nFirst 20 Symbols:")
print(df["symbol"].unique()[:20])

# Expiry dates
print("\n--- Expiry Counts ---")
print(df["expiry"].value_counts())

# Date range
print("\n--- Date Range ---")
print("Start:", df["date"].min())
print("End  :", df["date"].max())

# Missing values
print("\n--- Missing Values ---")
print(df.isnull().sum())

# Duplicate rows
print("\nDuplicate Rows:", df.duplicated().sum())

# Sample random rows
print("\n--- Random Sample ---")
print(df.sample(10))



#  ./.venv/bin/python src/scripts/view_feather.py 50