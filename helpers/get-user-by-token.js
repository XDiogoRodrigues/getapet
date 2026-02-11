import dotenv from 'dotenv'
import jwt from 'jsonwebtoken'

import User from '../models/User.js'

dotenv.config()

const secret = process.env.JWT_SECRET

// get user by jwt token
const getUserByToken = async (token) => {
  if (!token){
    return res.status(401).json({ message: "Acesso negado!" });
  } 

  // find user
  const decoded = jwt.verify(token, secret);

  const userId = decoded.id;

  const user = await User.findOne({ _id: userId });

  return user;
};

export default getUserByToken