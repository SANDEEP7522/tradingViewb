# Backend — NFO Index Data API

Express + SQLite (better-sqlite3) API jo NSE F&O (NFO) index options/futures ka
1-minute intraday data serve karta hai.

Data source: `2026-06-19-index-nfo-data.feather` (418,573 rows, 19 Jun 2026).

---

## Tech Stack

- **Node.js** (ES Modules) + **Express 5**
- **better-sqlite3** — synchronous SQLite driver
- **apache-arrow** — feather schema read
- **Python + pyarrow** — compressed feather ko SQLite me load karne ke liye (one-time)

---

## Project Structure

```
backend/
├── server.js                 # entry point (server start)
├── .env                      # PORT, DB_PATH
├── 2026-06-19-index-nfo-data.feather
├── src/
│   ├── app.js                # express app + routes mount
│   ├── db/index.js           # SQLite connection (WAL mode)
│   ├── routes/nfoRoutes.js   # /api/nfo endpoints
│   ├── controllers/nfoController.js
│   ├── services/nfoService.js  # saari SQL queries
│   ├── data/app.db           # SQLite DB (gitignored)
│   └── scripts/
│       ├── load_feather_to_sqlite.py  # feather → SQLite loader
│       └── view_feather.py            # feather ko terminal me dekho
└── .venv/                    # python venv (gitignored)
```

---

## Setup

### 1. Node dependencies
```bash
npm install
```

### 2. Data ko SQLite me load karo (one-time)
Feather file **compressed** hai — JS (`apache-arrow`) ise decode nahi karta,
isliye Python (`pyarrow`) se load karte hain.

```bash
python3 -m venv .venv
./.venv/bin/pip install pyarrow pandas
./.venv/bin/python src/scripts/load_feather_to_sqlite.py
```
Isse `src/data/app.db` me `nfo_data` table ban jayegi (418k rows + indexes).

### 3. Server chalao
```bash
npm run dev     # nodemon (auto-reload)
npm start       # normal
```
Server default port **5000** par chalega.

---

## Environment (`.env`)

```
PORT=5000
NODE_ENV=development
DB_PATH=src/data/app.db
```

---

## Database

Table: **`nfo_data`**

| Column | Type | Description |
|---|---|---|
| date | TEXT | timestamp (IST +05:30), 1-min candle |
| open, high, low, close | REAL | OHLC price |
| volume | INTEGER | traded volume |
| oi | INTEGER | open interest |
| symbol | TEXT | e.g. `BANKNIFTY26JUN49500PE` |
| name | TEXT | NIFTY / BANKNIFTY / FINNIFTY / MIDCPNIFTY / NIFTYNXT50 |
| expiry | TEXT | expiry date (YYYY-MM-DD) |
| strike | REAL | strike price |
| instrument_type | TEXT | CE / PE / FUT |

Indexes: `symbol`, `name`, `date`.

---

## API Endpoints

Base URL: `http://localhost:5000/api`

### Health
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | server up check |
| GET | `/api/health/db` | SQLite connection check |

### NFO Data
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/nfo/stats` | dataset overview (total, date range, name/type counts) |
| GET | `/api/nfo/names` | unique index names + row counts |
| GET | `/api/nfo/symbols?name=&limit=` | unique symbols (name optional) |
| GET | `/api/nfo/expiries?name=` | available expiry dates |
| GET | `/api/nfo/option-chain?name=&expiry=&time=` | strike-wise CE/PE |
| GET | `/api/nfo/symbol/:symbol?limit=` | ek symbol ki time-series (OHLC) |
| GET | `/api/nfo?...` | filtered + paginated rows |

#### `GET /api/nfo` — filters (sab optional)
| Param | Example | Description |
|---|---|---|
| `name` | `NIFTY` | index name |
| `symbol` | `BANKNIFTY26JUN49500PE` | exact symbol |
| `type` | `CE` / `PE` / `FUT` | instrument type |
| `expiry` | `2026-06-30` | expiry date |
| `strike` | `49500` | strike price |
| `from` | `2026-06-19 09:15:00` | start time (YYYY-MM-DD HH:MM:SS) |
| `to` | `2026-06-19 10:00:00` | end time |
| `limit` | `50` | rows per page (default 50) |
| `offset` | `0` | pagination offset |

**Example:**
```
GET /api/nfo?name=BANKNIFTY&strike=49500&type=PE&expiry=2026-06-30&from=2026-06-19 09:15:00&to=2026-06-19 10:00:00
```

#### `GET /api/nfo/option-chain`
- `name` + `expiry` **required**
- `time` optional (`YYYY-MM-DD HH:MM`) — us minute ka snapshot; na do to har symbol ka **latest** row

**Example:**
```
GET /api/nfo/option-chain?name=BANKNIFTY&expiry=2026-06-30
GET /api/nfo/option-chain?name=NIFTY&expiry=2026-06-30&time=2026-06-19 09:30
```

**Response shape:**
```json
{
  "name": "BANKNIFTY",
  "expiry": "2026-06-30",
  "snapshot": "latest",
  "strikes": [
    {
      "strike": 49500,
      "ce": { "symbol": "...", "ltp": 8360.6, "oi": 660, "volume": 0, "high": ..., "low": ... },
      "pe": { "symbol": "...", "ltp": 4.9, "oi": 73770, "volume": 570, "high": ..., "low": ... }
    }
  ]
}
```

---

## Utility Scripts

Feather file ka data seedha terminal me dekhne ke liye (SQLite ki zaroorat nahi):
```bash
./.venv/bin/python src/scripts/view_feather.py 20   # first 20 rows
```

---

## Notes

- Saari user input **parameterized queries** se jaati hai → SQL injection safe.
- SQLite **WAL mode** on hai (better concurrency).
- `app.db`, `.env`, `.venv`, `node_modules` gitignored hain.
