const express = require('express');
const app = express();
app.disable('etag');

require('dotenv').config();

const cors = require('cors');
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true
}));
const main = require('./config/db')
const cookieParser = require('cookie-parser');
const problemRouter = require("./routes/problemCreator");   
const authRouter = require("./routes/userAuth")
const redisClient = require('./config/redis')
const submitRouter = require("./routes/submit")
const discussionRouter = require("./routes/discussion");
const commentRouter = require("./routes/comment");
const adminRouter = require("./routes/admin");

 

app.use(express.json());
app.use(cookieParser());


app.use('/user', authRouter);
app.use("/problem", problemRouter);   //app.use('/user',authRouter)
app.use('/submission', submitRouter);
app.use("/discussion", discussionRouter);
app.use("/comment", commentRouter);
app.use("/admin", adminRouter);


const InitalizeConnection = async ()=>{

    try{
        await Promise.all([main(), redisClient.connect()]);
        console.log("DB Connected");

        app.listen(process.env.PORT, ()=>{
         console.log("Server Listening at port number : " + process.env.PORT);
    });
}

    catch(err){
        console.log("Error : " + err);
    }
}

InitalizeConnection (); 

// main()
// .then(async ()=>{
//     app.listen(process.env.PORT, ()=>{
//          console.log("Server Listening att port number : " + process.env.PORT);
//     })

// })
// .catch(err=> console.log("Error Occured : " + err));
