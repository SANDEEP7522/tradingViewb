import * as nfoService from '../services/nfoService.js'

export function getData(req, res, next) {
  try {
    const { name, symbol, type, expiry, strike, from, to, limit, offset } = req.query
    res.json(
      nfoService.getData({ name, symbol, type, expiry, strike, from, to, limit, offset })
    )
  } catch (err) {
    next(err)
  }
}

export function getBySymbol(req, res, next) {
  try {
    const rows = nfoService.getBySymbol(req.params.symbol, {
      limit: req.query.limit,
    })
    if (!rows.length) {
      return res.status(404).json({ message: `No data for symbol ${req.params.symbol}` })
    }
    res.json({ symbol: req.params.symbol, count: rows.length, rows })
  } catch (err) {
    next(err)
  }
}

export function getNames(_req, res, next) {
  try {
    res.json(nfoService.getNames())
  } catch (err) {
    next(err)
  }
}

export function getSymbols(req, res, next) {
  try {
    res.json(nfoService.getSymbols({ name: req.query.name, limit: req.query.limit }))
  } catch (err) {
    next(err)
  }
}

export function getExpiries(req, res, next) {
  try {
    res.json(nfoService.getExpiries({ name: req.query.name }))
  } catch (err) {
    next(err)
  }
}

export function getOptionChain(req, res, next) {
  try {
    const { name, expiry, time } = req.query
    if (!name || !expiry) {
      return res
        .status(400)
        .json({ message: 'name aur expiry dono required hain (?name=NIFTY&expiry=2026-06-30)' })
    }
    res.json(nfoService.getOptionChain({ name, expiry, time }))
  } catch (err) {
    next(err)
  }
}

export function getStats(_req, res, next) {
  try {
    res.json(nfoService.getStats())
  } catch (err) {
    next(err)
  }
}
