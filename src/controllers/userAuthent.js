const User = require('../models/user')
const validate = require('../utils/validate')
const bcrypt = require("bcrypt")
const jwt = require('jsonwebtoken')

const register = async (req, res) => {

    try {
        // valitete the data
        validate(req.body);

        const { firstName, emailId, password } = req.body;

        req.body.password = await bcrypt.hash(password, 10);

        // 
        const user = await User.create(req.body);

        const token = jwt.sign({ _id: user._id, emailId: emailId }, process.env.JWT_KEY, { expiresIn: 3600 });
        res.cookie('token', token, { maxAge: 60 * 60 * 1000 });

        res.status(201).send("User Registered Successfully");
    }
    catch (err) {
        res.status(400).send("Error: " + err);
    }
}

const login = async (req, res) => {
    try {
        const { emailId, password } = req.body;

        if (!emailId)
            throw new Error("Invalid Credentials")
        if (!password)
            throw new Error("Invalid Credentials")

        const user = User.findOne({ emailId });

        const match = bcrypt.compare(password, user.password);

        if (!match)
            throw new Error("Invalid Credentials")

        const token = jwt.sign({ _id: user._id, emailId: emailId }, process.env.JWT_KEY, { expiresIn: 3600 });
        res.cookie('token', token, { maxAge: 60 * 60 * 1000 });
        res.status(200).send("Logged In Successfully")
    }
    catch (err) {
        req.status(401).send("Error : " + err);
    }
}

// log out
const logout = async(req,res)=>{
    try{

    }
    catch(err){

    }
}


















//  ye emailID already exist to nehi karti system me
// const ans = User.exists({emailId});