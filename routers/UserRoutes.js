import expressRouter from 'express'

const router = expressRouter.Router()

import UserController from '../controllers/UserController.js'


// middleware
import verifyToken from '../helpers/verify-token.js'
import imageUpload from '../helpers/image-upload.js'

router.post('/register', UserController.register)
router.post('/login', UserController.login)
router.get('/checkuser', UserController.checkUser)
router.get('/:id', UserController.getUserbyId)
router.patch('/edit/:id', verifyToken, imageUpload.single("image"), UserController.editUser)

export default router