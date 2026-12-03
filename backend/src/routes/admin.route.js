import {Router} from 'express'
import {protectRoute, requireAdmin} from '../middleware/auth.middleware.js'
import {createSong, deleteSong, checkAdmin} from '../controllers/admin.controller.js'
const router = Router()

router.use(protectRoute)

router.get('/check', checkAdmin)
router.post('/', requireAdmin, createSong)
router.delete('/:id', requireAdmin, deleteSong)

export default router