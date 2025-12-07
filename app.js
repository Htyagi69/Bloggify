require('dotenv').config()
const express=require('express');
const app=express();
const path=require("path")
const mongoose=require('mongoose')
const cookieParser=require("cookie-parser")
const userRoute=require('./routes/user');
const blogRoute=require('./routes/blog');
const Blog=require('./models/blog')
const { checkForAuthenticationCookie } = require('./middleware/authentication');


mongoose.connect(process.env.Mongo_URL||'mongodb://127.0.0.1:27017/bloggify')
.then((e)=>console.log('MongoDB connected'))
const PORT=process.env.PORT ||5500;
app.use(express.json());
//middleware
app.use(express.urlencoded({extended:false}))//handles form data
app.use(cookieParser());
app.use(checkForAuthenticationCookie("token"));
app.use(express.static(path.resolve('./public')))//tells server
//means anything in the public folder is served at the root URL (/), not /public.

app.set('view engine',"ejs")
app.set("views",path.resolve("./views"))
app.get('/',async (req,res)=>{
    const allBlogs=await Blog.find({});
    return res.render('home',{
        user:req.user,
        blogs:allBlogs,
    })
})


app.use('/user',userRoute);
app.use('/blog',blogRoute);

app.listen(PORT,()=>console.log(`the server is started at PORT:http://localhost:${PORT}`));