import {Router} from 'express'

import {getAlbums, getAlbumById} from '../controllers/album.controller.js'
import {createAlbum, deleteAlbum} from '../controllers/admin.controller.js'
import {protectRoute, requireAdmin} from '../middleware/auth.middleware.js'

const router = Router()

router.use(protectRoute)

router.get('/', getAlbums);
router.get('/:id', getAlbumById);
router.post('/', requireAdmin, createAlbum);
router.delete('/:id', requireAdmin, deleteAlbum);

export default router