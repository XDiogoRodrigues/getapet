import mongoose from 'mongoose'

async function main(){
    const user = process.env.MONGOODB_USER
    const pass = process.env.MONGOODB_PASS
    const host = process.env.MONGOODB_HOST
    const port = process.env.MONGOODB_PORT
    const db = process.env.MONGOODB_DB

    //mongoose.connect('mongodb://localhost:27017/getapet')

    const uri = `mongodb://${user}:${encodeURIComponent(pass)}@${host}:${port}/${db}?authSource=admin`

    await mongoose.connect(uri)
    console.log("Conectou ao Mongoose!")
}

main().catch((err) => console.log(err))

export default mongoose