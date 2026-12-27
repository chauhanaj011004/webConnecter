const express = require("express");
const mongoose = require("mongoose");
const requestRouter = express.Router();

const { userAuth } = require("../middleware/auth");
const ConnectionRequest = require("../model/connectionRequest");
const User = require("../model/user");

requestRouter.post(
  "/request/send/:status/:receiver",
  userAuth,
  async (req, res) => {
    try {
      const senderId = req.user._id;
      const receiverId = req.params.receiver;
      const status = req.params.status;

      const receiverIdExist = await User.findById(receiverId);
      if (!receiverIdExist) {
        return res
          .status(404)
          .json({ message: "receiver id does not exist !" });
      }

      const allowedStatus = ["ignored", "interested"];
      if (!allowedStatus.includes(status)) {
        return res
          .status(400)
          .json({ message: "Invailid message type " + status });
      }

      //check that there is no connection request exist before

      const existingConnectionrequest = await ConnectionRequest.findOne({
        $or: [
          { sender: senderId, receiver: receiverId },
          { sender: receiverId, receiver: senderId },
        ],
      });

      if (existingConnectionrequest) {
        return res
          .status(409)
          .json({ message: "Connection already exist or Invailid type !" });
      }

      const connectionRequest = new ConnectionRequest({
        sender: senderId,
        receiver: receiverId,
        status,
      });

      const data = await connectionRequest.save();
      await data.populate("receiver", "firstName lastName photoUrl");

      res.json({
        message: "Connection Request send sucessfully",
        data,
      });
    } catch (err) {
      res.status(404).send("Error: " + err.message);
    }
  },
);

requestRouter.post(
  "/request/receive/:status/:requestId",
  userAuth,
  async (req, res) => {
    try {
      const loggedInUser = req.user;
      const { status, requestId } = req.params;

      //validate the status

      const allowedStatus = ["accepted", "rejected"];
      if (!allowedStatus.includes(status)) {
        return res.status(400).json({ message: "Status is not allowed" });
      }

      const connectionRequest = await ConnectionRequest.findOne({
        _id: requestId,
        receiver: loggedInUser._id,
        status: "interested",
      });

      if (!connectionRequest) {
        return res
          .status(404)
          .json({ message: "Connection request not found" });
      }
      connectionRequest.status = status;
      const data = await connectionRequest.save();
      res.status(201).json({ message: "connectionRequest", status, data });
    } catch (err) {
      res.status(400).send("Error Last: " + err.message);
    }
  },
);

module.exports = requestRouter;
