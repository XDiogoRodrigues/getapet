import express from 'express'
import cors from 'cors'

import UserRoutes from './routers/UserRoutes.js'
import PetRoutes from './routers/PetRoutes.js'

const app = express()

// Config JSON response
app.use(express.json())

// Solve Cors
app.use(cors({credentials: true, origin: 'http://localhost:5173'}))

// Public folder for images
app.use(express.static('public'))

// Routes
app.use('/users', UserRoutes)
app.use('/pets', PetRoutes)


app.listen(5000)