import dotenv from 'dotenv'
import jwt from 'jsonwebtoken'

import getToken from './get-token.js'

dotenv.config()

const secret = process.env.JWT_SECRET

// middleware to validate token
const checkToken = (req, res, next) => {

    if(!req.headers.authorization){
        return res.status(401).json({message: "Acesso Negado!"})
    }

    const token = getToken(req)

    if(!token){
        return res.status(401).json({message: "Acesso Negado!"})
    }

    try {
        const verified = jwt.verify(token, secret)
        req.user = verified
        next()

    } catch(err){
        return res.status(400).json({message: "Token inválido!"})
    }
}

export default checkToken