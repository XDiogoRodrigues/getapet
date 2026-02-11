import dotenv from 'dotenv'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'

import User from '../models/User.js'

// helpers
import createUserToken from '../helpers/create-user-token.js'
import getToken from '../helpers/get-token.js'
import getUserByToken from '../helpers/get-user-by-token.js'

dotenv.config()

const secret = process.env.JWT_SECRET

class UserController {

    static async register(req, res){
        
        const {name, email, fone, password, confirmPassword} = req.body

        if(!name){
            return res.status(400).json({message: "O nome é obrigatório!"})
        }

        if(!email){
            return res.status(400).json({message: "O e-mail é obrigatório!"})
        }

        if(!fone){
            return res.status(400).json({message: "O telefone é obrigatório!"})
        }

        if(!password){
            return res.status(400).json({message: "O password é obrigatório!"})
        }

        if(!confirmPassword){
            return res.status(400).json({message: "A confirmação de password é obrigatório!"})
        }

        if(confirmPassword !== password){
            return res.status(400).json({message: "A senha e a confirmação de senha precisam ser iguais!"})
        }

        try {
            const searhEmail = await User.findOne({email: email})

            if(searhEmail){
                return res.status(409).json({message: "E-mail já cadastrado!"})
            }

            const salt = await bcrypt.genSalt(12)
            const passwordHash = await bcrypt.hash(password, salt)

            const user = new User({
                name,
                email,
                fone,
                password: passwordHash
            })

            const newUser = await user.save()

            await createUserToken(newUser, req, res)

        } catch (err){
            return res.status(500).json({message: `Erro: ${err}`})
        }       
    }

    static async login(req, res){

        const {email, password} = req.body

        if(!email){
            return res.status(400).json({message: "Campo e-mail é obrigatório!"})
        }

        if(!password){
            return res.status(400).json({message: "Campo senha é obrigatório!"})
        }

        try {

            const searchUser = await User.findOne({email: email})

            if(!searchUser){
                return res.status(404).json({message: "E-mail não cadastrado!"})
            }

            const checkPassword = await bcrypt.compare(password, searchUser.password)


            if(checkPassword){
                await createUserToken(searchUser, req, res)
            } else {
                return res.status(401).json({message: "Senha inválida!"})
            }

        } catch(err){
            return res.status(500).json({message: `Erro: ${err}`})
        }

    }

    static async checkUser(req, res){

        let currentUser;

        if(req.headers.authorization){

            const token = getToken(req)
            const decoded = jwt.verify(token, secret)

            currentUser = await User.findById(decoded.id).select('-password')

        } else {
            currentUser = null
        }

        return res.status(200).send(currentUser)
    }

    static async getUserbyId(req, res){

        const id = req.params.id

        const user = await User.findById(id).select('-password')

        if(!user){
            return res.status(404).json({message: "Usuário não encontrado!"})
        }

        return res.status(200).json({user})

    }

    static async editUser(req, res) {
        const token = getToken(req)

        const user = await getUserByToken(token)

        const {name, email, fone, password, confirmPassword} = req.body

        if (req.file) {
            user.image = req.file.filename
        }

        // validations
        if (!name) {
            return res.status(400).json({ message: 'O nome é obrigatório!' })
        }

        user.name = name

        if (!email) {
            return res.status(400).json({ message: 'O e-mail é obrigatório!' })
        }

        // check if user exists
        const userExists = await User.findOne({ email: email })

        if (user.email !== email && userExists) {
            return res.status(400).json({ message: 'Por favor, utilize outro e-mail!' })
        }

        user.email = email

        if (!fone) {
            return res.status(400).json({ message: 'O telefone é obrigatório!' })
        }

        user.fone = fone

        // check if password match
        if (password != confirmPassword) {
            return res.status(400).json({ error: 'As senhas não conferem.' })

        // change password
        } else if (password == confirmPassword && password != null) {
            // creating password
            const salt = await bcrypt.genSalt(12)
            const reqPassword = req.body.password

            const passwordHash = await bcrypt.hash(reqPassword, salt)

            user.password = passwordHash
        }

        try {
            // returns updated data
            const updatedUser = await User.findOneAndUpdate(
                { _id: user._id },
                { $set: user },
                { new: true },
            ).select('-password')

            return res.json({
                message: 'Usuário atualizado com sucesso!',
                data: updatedUser,
            })
        } catch (error) {
            return res.status(500).json({ message: error })
        }
    }
}
 
export default UserController