
const mongoose = require("mongoose")
const User =require("./user")


const connectionRequest = new mongoose.Schema({

    sender:{
        type:mongoose.Schema.Types.ObjectId,
        required:true,
        ref:"User"
    },
    receiver:{
        type:mongoose.Schema.Types.ObjectId,
        required:true,
        ref:"User"
    },
    status:{
        type:String,
        required:true,
        enum:{
            values:["ignored","accepted","rejected","interested"],
            message:`{VALUE} is incorrected type`
        }
    }
},{ timestamps: true })

connectionRequest.index({sender:1,receiver:1});


connectionRequest.pre("save", function(){
    const connectionRequest = this;
    //check sender == reciever

    if(connectionRequest.sender.equals(connectionRequest.receiver))
    {
        throw new Error ("You can not send connection request to yourself !!")
    }
    
})

module.exports = mongoose.model("ConnectionRequest",connectionRequest)