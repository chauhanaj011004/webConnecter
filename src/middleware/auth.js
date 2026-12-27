const User =require("../model/user")
const jwt =require("jsonwebtoken");
 const userAuth = async (req,res,next)=>{
   try{
    const {token} =req.cookies;
    if(!token)
    {
      return res.status(401).send("Please logIn")
    }
    const decodedObj =  jwt.verify(token,"Ajay@123");
    const {_id} = decodedObj;
    const user = await User.findById(_id);
    if(!user){
        throw new Error("user not founnd!!Aj ")
    }
    req.user=user;
    
    next()
   }
   catch(e){
      return res.status(501).json({
        success:false,
        message:"auth middlse problem",
        errorMessage:e.message,
      })
   }
}

module.exports = {userAuth}