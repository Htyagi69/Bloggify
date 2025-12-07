const { createHmac, randomBytes} = require('crypto');//visit crypto node.js for hashing the passsword
const {Schema ,model} =require('mongoose');
const {createTokenForUser,validateToken }=require('../services/authentication')

const userSchema=new Schema({
 fullName:{
    type:String,
    required:true,
 },
 email:{
    type:String,
    required:true,
    unique:true,
 },
 salt:{
    type:String,
 },
 password:{
    type:String,
    required:true,
 },
 profileImageUrl:{
    type:String,
    required:true,
    default:"/public/images/avatar.png",
 },
 role:{
    type:String,
    enum:["USER","ADMIN"],//this is for ki role keval ye hi ho sakte hai
    default:"USER",
 }
},{timestamps:true})

userSchema.pre("save",function (next){
    const user=this;
    if(!user.isModified("password")) return;
    salt=randomBytes(16).toString();
    const hashedPassword=createHmac('sha256',salt)
    .update(user.password)
    .digest('hex');
    this.salt=salt;
    this.password=hashedPassword;
    next();
})

userSchema.static('matchPasswordAndGenerateToken',async function(email,password){
    const user=await this.findOne({email});
    if(!user) throw new Error("404 User not found");
    const salt=user.salt;
    const hashedPassword=user.password;
    const userProvideHash=createHmac('sha256',salt)
    .update(password)
    .digest('hex');

    if(hashedPassword!==userProvideHash){
        throw new Error('Password is Incorrect');
    }
        // return {...user,password:undefined,salt:undefined}
      const token= createTokenForUser(user);
      return token;
      })

const User=model('user',userSchema);

module.exports=User;