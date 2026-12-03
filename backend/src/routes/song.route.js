import {Router} from 'express'
import {getSongs, getSongById, getTrendingSongs, getFeaturedSongs, getMadeForYou} from '../controllers/song.controller.js'
import {protectRoute} from '../middleware/auth.middleware.js'

const router = Router()

router.use(protectRoute)

router.get('/', getSongs);
router.get('/trending', getTrendingSongs);
router.get('/featured', getFeaturedSongs);
router.get('/made-for-you', getMadeForYou);
router.get('/:id', getSongById);

export default router