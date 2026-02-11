import dotenv from 'dotenv'
import jwt from 'jsonwebtoken'

dotenv.config()

const secret = process.env.JWT_SECRET;

const createUserToken = async(user, req, res) => {

    const token = jwt.sign({
        name: user.name,
        id: user._id
    }, secret, {expiresIn: '7h'})

    return res.status(200).json({
        message: "Você está autenticado",
        token: token,
        userId: user._id})
}

export default createUserToken