const getToken = (req) => {

    const authHraer = req.headers.authorization
    const token = authHraer.split(' ')[1]

    return token
}

export default getToken