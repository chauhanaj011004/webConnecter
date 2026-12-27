const express = require("express");
const userRouter = express.Router();
const { userAuth } = require("../middleware/auth");
const ConnectionRequest = require("../model/connectionRequest");
const User = require("../model/user");


const USER_SAFE_DATA = "firstName lastName age gender photoUrl about";

//get all the pending request

userRouter.get("/user/request/received", userAuth, async (req, res) => {
  try {
    //get user from req that you have send during the Auth
    const loggedInUser = req.user;

    //find the connection request that you thave send or you have receive from db(connectionnRequest)
    const connectionRequest = await ConnectionRequest.find({
      receiver: loggedInUser._id,
      status: "interested",
    }).populate("sender", USER_SAFE_DATA);
    console.log(connectionRequest);

    res.status(200).json({
      success: true,
      message: "Get interested Data",
      data: connectionRequest,
    });
  } catch (err) {
    res.status(500).json("ERROR : ", err.message);
  }
});

userRouter.get("/user/connection", userAuth, async (req, res) => {
  try {
    //get logged in user
    const loggedInUser = req.user;

    //find. get all connection request that ststus has accepted in connectionRequest module using $or query and and populate SafeUserSafe data
    const connectionRequest = await ConnectionRequest.find({
      $or: [
        { sender: loggedInUser._id, status: "accepted" },
        { receiver: loggedInUser._id, status: "accepted" },
      ],
    })
      .populate("sender", USER_SAFE_DATA)
      .populate("receiver", USER_SAFE_DATA);

    const data = connectionRequest.map((row) => {
      if (row.sender._id.toString() === loggedInUser._id.toString()) {
        return row.receiver;
      }
      return row.sender;
    });
    return res
      .status(200)
      .json({ success: true, message: "Data fetch sucessfully! Jay", data });
  } catch (err) {
    res.status(400).send({ message: err.message });
  }
});

userRouter.get("/feed", userAuth, async (req, res) => {
  try {
    const loggedInUser = req.user;

    const page = parseInt(req.query.page) || 1;
    let limit =parseInt(req.query.limit) || 10;

    limit  = limit >50 ? 50:limit;
    const skip = (page-1)*limit;

    //find all (send and recieved) req from user
    const connectionRequest = await ConnectionRequest.find({
      $or: [
        { sender: loggedInUser._id },
        { receiver: loggedInUser._id },
      ],
    }).select("sender receiver");
    const hiddenUser = new Set();
    connectionRequest.forEach((req) => {
      hiddenUser.add(req.sender.toString());
      hiddenUser.add(req.receiver.toString());
    });
    const users = await User.find({
        $and:[{_id:{$nin:Array.from(hiddenUser)}},{_id:{$ne:loggedInUser._id}}]
    }).select(USER_SAFE_DATA).skip(skip).limit(limit)
    
    // console.log(user)
    res.send(users);
  } catch (err) {
    res.status(400).send({ message: err.message });
  }
});
module.exports = userRouter;
