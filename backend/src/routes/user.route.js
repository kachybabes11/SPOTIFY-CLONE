import { Router } from 'express'
import {protectRoute} from '../middleware/auth.middleware.js'
import {
  getUsers,
  getMessages,
  getActivityUsers,
  getUserById,
  updateUser,
  deleteUser,
  getSavedLibrary,
  saveSong,
  removeSavedSong,
  saveAlbum,
  removeSavedAlbum,
} from '../controllers/user.controller.js'

const router = Router()

router.use(protectRoute)

router.get('/library', getSavedLibrary);
router.get('/activity', getActivityUsers);
router.put('/library/songs/:songId', saveSong);
router.delete('/library/songs/:songId', removeSavedSong);
router.put('/library/albums/:albumId', saveAlbum);
router.delete('/library/albums/:albumId', removeSavedAlbum);
router.get('/', getUsers);
router.get('/:id', getUserById);
router.put('/:id', updateUser);
router.delete('/:id', deleteUser);
router.get('/messages/:userId', getMessages);

export default router