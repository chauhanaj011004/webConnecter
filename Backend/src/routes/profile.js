const express = require("express");
const router = express.Router();
const { userAuth } = require("../middleware/auth");
const { validteProfileEditData } = require("../utill/signupValidation");

router.get("/profile/view", userAuth, async (req, res) => {
  {
    try {
      const user = req.user;
      const userDetails = user;
      console.log(userDetails);
      res.json(userDetails);
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "can't get profile!!",
        errorMessage: error.message,
      });
    }
  }
});

router.patch("/profile/edit", userAuth, async (req, res) => {
  try {
    if (!validteProfileEditData(req)) {
      throw new Error("Invailid Edit Request");
    }
    
    const loggedInUser = req.user;

    // 1. Update all fields first inside the loop
    Object.keys(req.body).forEach((key) => {
      loggedInUser[key] = req.body[key];
    });

    // 2. Save once AFTER the loop finishes
    await loggedInUser.save();

    // 3. Send ONE response AFTER saving

    return res.status(200).json({
      success: true,
      message: `${loggedInUser.firstName}, your profile updated successfully!`,
      data: loggedInUser,
    });
  } catch (err) {
    return res.status(400).json({
      success: false,
      message: "Invalid edit request" + " " + err.message,
    });
  }
});

module.exports = router;
