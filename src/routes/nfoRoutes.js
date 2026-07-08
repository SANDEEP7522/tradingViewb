import { Router } from 'express'
import * as nfo from '../controllers/nfoController.js'

const router = Router()

router.get('/stats', nfo.getStats)             // dataset overview
router.get('/names', nfo.getNames)             // unique index names + counts
router.get('/symbols', nfo.getSymbols)         // unique symbols (?name= optional)
router.get('/expiries', nfo.getExpiries)       // expiry dates (?name= optional)
router.get('/option-chain', nfo.getOptionChain) // strike-wise CE/PE (?name=&expiry=&time=)
router.get('/symbol/:symbol', nfo.getBySymbol) // ek symbol ki time-series
router.get('/', nfo.getData)                   // filtered + paginated rows

export default router
