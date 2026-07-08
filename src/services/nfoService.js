import db from '../db/index.js'

const TABLE = 'nfo_data'

// paginated + filtered rows
// filters: name, symbol, type, expiry, strike, from, to (date/time range)
export function getData({
  name,
  symbol,
  type,
  expiry,
  strike,
  from,
  to,
  limit = 50,
  offset = 0,
} = {}) {
  const where = []
  const params = {}

  if (name) {
    where.push('name = @name')
    params.name = name
  }
  if (symbol) {
    where.push('symbol = @symbol')
    params.symbol = symbol
  }
  if (type) {
    where.push('instrument_type = @type')
    params.type = type
  }
  if (expiry) {
    where.push('expiry = @expiry')
    params.expiry = expiry
  }
  if (strike) {
    where.push('strike = @strike')
    params.strike = Number(strike)
  }
  // date/time range — stored format ke pehle 19 chars par compare (TZ suffix hata ke)
  if (from) {
    where.push('substr(date, 1, 19) >= @from')
    params.from = from
  }
  if (to) {
    where.push('substr(date, 1, 19) <= @to')
    params.to = to
  }

  const clause = where.length ? `WHERE ${where.join(' AND ')}` : ''

  const total = db
    .prepare(`SELECT COUNT(*) AS n FROM ${TABLE} ${clause}`)
    .get(params).n

  const rows = db
    .prepare(
      `SELECT * FROM ${TABLE} ${clause} ORDER BY date LIMIT @limit OFFSET @offset`
    )
    .all({ ...params, limit: Number(limit), offset: Number(offset) })

  return { total, count: rows.length, limit: Number(limit), offset: Number(offset), rows }
}

// ek symbol ka pura time-series
export function getBySymbol(symbol, { limit = 500 } = {}) {
  return db
    .prepare(
      `SELECT date, open, high, low, close, volume, oi
       FROM ${TABLE} WHERE symbol = @symbol ORDER BY date LIMIT @limit`
    )
    .all({ symbol, limit: Number(limit) })
}

// unique index names + row counts
export function getNames() {
  return db
    .prepare(
      `SELECT name, COUNT(*) AS rows FROM ${TABLE} GROUP BY name ORDER BY rows DESC`
    )
    .all()
}

// unique symbols (optionally kisi name ke)
export function getSymbols({ name, limit = 100 } = {}) {
  if (name) {
    return db
      .prepare(
        `SELECT DISTINCT symbol FROM ${TABLE} WHERE name = @name ORDER BY symbol LIMIT @limit`
      )
      .all({ name, limit: Number(limit) })
      .map((r) => r.symbol)
  }
  return db
    .prepare(`SELECT DISTINCT symbol FROM ${TABLE} ORDER BY symbol LIMIT @limit`)
    .all({ limit: Number(limit) })
    .map((r) => r.symbol)
}

// kisi name ki available expiry dates
export function getExpiries({ name } = {}) {
  if (name) {
    return db
      .prepare(
        `SELECT DISTINCT expiry FROM ${TABLE} WHERE name = @name ORDER BY expiry`
      )
      .all({ name })
      .map((r) => r.expiry)
  }
  return db
    .prepare(`SELECT DISTINCT expiry FROM ${TABLE} ORDER BY expiry`)
    .all()
    .map((r) => r.expiry)
}

// option chain: name + expiry ke liye strike-wise CE/PE
// time diya ho to us minute ka snapshot, warna har symbol ka latest row
export function getOptionChain({ name, expiry, time } = {}) {
  const params = { name, expiry }
  let timeClause

  if (time) {
    // exact minute snapshot (YYYY-MM-DD HH:MM)
    timeClause = 'substr(t.date, 1, 16) = @time'
    params.time = time
  } else {
    // har symbol ka aakhri available row
    timeClause = 't.date = (SELECT MAX(x.date) FROM ' + TABLE + ' x WHERE x.symbol = t.symbol)'
  }

  const rows = db
    .prepare(
      `SELECT strike, instrument_type AS type, date, open, high, low, close, volume, oi, symbol
       FROM ${TABLE} t
       WHERE name = @name AND expiry = @expiry
         AND instrument_type IN ('CE', 'PE')
         AND ${timeClause}
       ORDER BY strike`
    )
    .all(params)

  // strike ke hisaab se CE/PE ko ek row me pivot karo
  const byStrike = new Map()
  for (const r of rows) {
    if (!byStrike.has(r.strike)) {
      byStrike.set(r.strike, { strike: r.strike, ce: null, pe: null })
    }
    const leg = {
      symbol: r.symbol,
      ltp: r.close,
      open: r.open,
      high: r.high,
      low: r.low,
      volume: r.volume,
      oi: r.oi,
      date: r.date,
    }
    if (r.type === 'CE') byStrike.get(r.strike).ce = leg
    else byStrike.get(r.strike).pe = leg
  }

  return {
    name,
    expiry,
    snapshot: time || 'latest',
    strikes: [...byStrike.values()],
  }
}

// dataset ka overview
export function getStats() {
  const total = db.prepare(`SELECT COUNT(*) AS n FROM ${TABLE}`).get().n
  const byName = getNames()
  const byType = db
    .prepare(
      `SELECT instrument_type AS type, COUNT(*) AS rows FROM ${TABLE} GROUP BY instrument_type ORDER BY rows DESC`
    )
    .all()
  const range = db
    .prepare(`SELECT MIN(date) AS start, MAX(date) AS end FROM ${TABLE}`)
    .get()
  return { total, range, byName, byType }
}
