import multer from 'multer'

import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)

const __dirname = path.dirname(__filename)

const imageStorage = multer.diskStorage({
    destination: function (req, file, cb){

        let folder = ""

        if(req.baseUrl.includes("users")){
            folder = "users"
        } else if(req.baseUrl.includes("pets")){
            folder = "pets"
        }
        
        cb(null, `public/images/${folder}`)
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
        cb(null, uniqueSuffix + path.extname(file.originalname))
    }
})

const imageUpload = multer({
    storage: imageStorage,
    fileFilter(req, file, cb){
        if(!file.originalname.match(/\.(png|jpg)$/)) {
            return cb(new Error("Por favor, envie apenas jpg ou png!"))
        }
        cb(undefined, true)
    },
})

export default imageUpload
