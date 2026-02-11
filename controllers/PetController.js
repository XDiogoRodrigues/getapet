import Pet from '../models/Pet.js'

// helpers
import getToken from '../helpers/get-token.js'
import getUserByToken from '../helpers/get-user-by-token.js'
import mongoose from 'mongoose'

const ObjectId = mongoose.Types.ObjectId

class PetController {

    static async create(req, res){

        const {name, age, weight, color} = req.body

        const images = req.files

        const available = true

        if(!name){
            return res.status(400).json({message: "O nome é obrigatório!"})
        }

        if(!age){
            return res.status(400).json({message: "A idade é obrigatória!"})
        }
        
        if(!weight){
            return res.status(400).json({mesage: "O peso é obrigatório!"})
        }

        if(!color){
            return res.status(400).json({message: "A cor é obrigatória!"})
        }

        if(images.length === 0){
            return res.status(400).json({message: "A imagem é obrigatória!"})
        }

        try {

            const token = getToken(req)
            const user = await getUserByToken(token)

            const pet = new Pet({
                name,
                age,
                weight,
                color,
                available,
                images: [],
                user: {
                    _id: user._id,
                    name: user.name,
                    image: user.image,
                    phone: user.fone

                },
            })

            images.map((image) => {
                pet.images.push(image.filename)
            })

            const newPet = await pet.save()

            return res.status(201).json({message: "Pet cadastrado com sucesso!", newPet,})

        } catch(err){
            return res.status(500).json({message: `Houve um erro: ${err}`})

        }
    }

    static async getAll(req, res){

        try {

            const pets = await Pet.find().sort('-createdAt')

            return res.status(200).json({pets: pets})

        } catch(err){
            return res.status(500).json({message: `Houve um erro: ${err}`})
        }
    }

    static async getAllUserPets(req, res){

        const token = getToken(req)

        const user = await getUserByToken(token)

        try {
            const pets = await Pet.find({'user._id': user._id}).sort('-createdAt')

            return res.status(200).json({pets: pets})

        } catch(err){
            return res.status(500).json({message: `Houve um erro: ${err}`})
        }
    }

    static async getAllUserAdoptions(req, res){

        const token = getToken(req)

        const user = await getUserByToken(token)

        try {
            const pets = await Pet.find({'adopter._id': user._id}).sort('-createdAt')

            return res.status(200).json({pets})

        } catch(err){
            return res.status(500).json({message: `Houve um erro: ${err}`})
        }

    }

    static async getPetById(req, res){

        const id = req.params.id

        if(!ObjectId.isValid(id)){
            return res.status(404).json({message: "ID inválido!"})
        }

        try {

            const pet = await Pet.findOne({_id: id})

            if(!pet){
                return res.status(404).json({message: "Pet não encontrado!"})
            }

            return res.status(200).json({pet})

        } catch(err){
            return res.status(500).json({message: `Houve um erro: ${err}`})
        }

    }

    static async removePetById(req, res){

        const id = req.params.id

        if(!ObjectId.isValid(id)){
            return res.status(404).json({message: "ID inválido!"})
        }

        try {
            const pet = await Pet.findOne({_id: id})

            if(!pet){
                return res.status(404).json({message: "Pet não encontrado!"})
            }

            const token = getToken(req)
            const user = await getUserByToken(token)

            if(pet.user._id.toString() !== user._id.toString()){
                return res.status(400).json({message: "Houve um problema em processar a sua solicitação, tente novamente mais tarde!"})
            }

            await Pet.findByIdAndDelete(id)
            
            return res.status(200).json({message: "Pet removido com sucesso!"})

        } catch(err){
            return res.status(500).json({message: `Houve um erro: ${err}`})
        }
    }

    static async updatePet(req, res){

        const id = req.params.id

        const {name, age, weight, color, available} = req.body

        const images = req.files

        const updateData = {}

        if(!ObjectId.isValid(id)){
            return res.status(400).json({message: "ID inválido!"})
        }

        // check if pet exists
        try {
            const pet = await Pet.findOne({_id: id})

            if(!pet){
                return res.status(404).json({message: "Pet não encontrado!"})
            }

            const token = getToken(req)
            const user = await getUserByToken(token)

            if(pet.user._id.toString() !== user._id.toString()){
                return res.status(400).json({message: "Houve um problema em processar a sua solicitação, tente novamente mais tarde!"})
            }

            if(!name){
                return res.status(400).json({message: "O nome é obrigatório!"})
            } else {
                updateData.name = name
            }

            if(!age){
                return res.status(400).json({message: "A idade é obrigatória!"})
            } else {
                updateData.age = age
            }

            if(!weight){
                return res.status(400).json({message: "O peso é obrigatório!"})
            } else {
                updateData.weight = weight
            }

            if(!color){
                return res.status(400).json({message: "A cor é obrigatória!"})
            } else {
                updateData.color = color
            }

            if(images.length > 0){
                updateData.images = []
                images.map((image) => {
                    updateData.images.push(image.filename)
                })
            }

            await Pet.findByIdAndUpdate(id, updateData)
            
            return res.status(200).json({message: "Pet atualizado com sucesso!"})

        } catch(err){
            return res.status(500).json({message: `Houve um erro: ${err}`})           
        }   
    }

    static async schedule(req, res){

        const id = req.params.id

        if(!ObjectId.isValid(id)){
            return res.status(400).json({message: "ID inválido!"})
        }

        try {
            // check if exists
            const pet = await Pet.findById(id)

            if(!pet){
                return res.status(404).json({message: "Pet não encontrado!"})
            }

            // check if user registered the pet
            const token = getToken(req)
            const user = await getUserByToken(token)

            if(pet.user._id.equals(user._id)){
                return res.status(400).json({message: "Você não pode agendar uma visita com o seu próprio Pet!"})
            }

            // check if user has already scheduled a visit
            if(pet.adopter){
                if(pet.adopter._id.equals(user._id)){
                    return res.status(400).json({message: "Você já agendou uma visita para este Pet!"})
                }
            }

            // add user to pet

            pet.adopter = {
                _id: user._id,
                name: user.name,
                image: user.image, 
            }

            await Pet.findByIdAndUpdate(id, pet)

            return res.status(200).json({message:
                `A visita foi agendada com sucesso, entre em contato com ${pet.user.name} pelo telefone: ${pet.user.phone}`})

        } catch(err){
            return res.status(500).json({message: `Houve um erro no servidor: ${err}`})

        }
    }
    
    static async concludeAdoption(req, res){

        const id = req.params.id

        if(!ObjectId.isValid(id)){
            return res.status(400).json({message: "ID inválido!"})
        }

        try {
            // check if pet exists
            const pet = await Pet.findById(id)

            if(!pet){
                return res.status(404).json({message: "Pet não encontrado!"})
            }

            const token = getToken(req)
            const user = await getUserByToken(token)

            if(pet.user._id.toString() !== user._id.toString()){
                return res.status(400).json({message: "Houve um problema em processar a sua solicitação, tente novamente mais tarde!"})
            }

            pet.available = false

            await Pet.findByIdAndUpdate(id, pet)

            return res.status(200).json({message: "Parabéns! O ciclo de adoçao foi finalizado com sucesso!"})

        } catch(err) {

        }
    }
}

export default PetController