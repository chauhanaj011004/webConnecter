const express = require("express");
const router = express.Router();
const User = require("../model/user");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { validateSignup } = require("../utill/signupValidation");


// //original


// router.post("/login", async (req, res) => {
//   try {
//     const { emailId, password } = req.body;

//     //check email exist or not
//     const user = await User.findOne({ emailId: emailId });
//     if (!user) {
//       throw new Error("Invalid Cradential!");
//     }
//     const isPasswordValid = await bcrypt.compare(password, user.password);

//     if (isPasswordValid) {
//       //create json web token
//       const token = await jwt.sign({ _id: user._id }, "Ajay@123", {
//         expiresIn: "1h",
//       });
//       console.log(token);

//       res.cookie("token", token, {
//         httpOnly: true,
//         sameSite: "lax",
//         secure: false, // set true in production with HTTPS
//         maxAge: 60 * 60 * 1000,
//       });
//       res.send(`${user.firstName}  ${user.lastName}login successfully!!`);
//     } else {
//       throw new Error("Invalid Cradentail!");
//     }
//   } catch (error) {
//     return res.status(401).json({
//       success: false,
//       message: "Can't create user please try again!",
//       massageError: error.message,
//     });
//   }
// });

// ai

router.post("/login", async (req, res) => {
  try {
    const { emailId, password } = req.body;

    const user = await User.findOne({ emailId });
    if (!user) {
      throw new Error("Invalid Credentials!");
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new Error("Invalid Credentials!");
    }

    const token = jwt.sign({ _id: user._id }, process.env.JWT_SECRET || "Ajay@123", {
      expiresIn: "1h",
    });

    res.cookie("token", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: false, // set true in production with HTTPS
      maxAge: 60 * 60 * 1000,
    });

    res.json({
      success: true,
      message: `${user.firstName} ${user.lastName} logged in successfully!`,
      user,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});
router.post("/signup", async (req, res) => {
  try {
    // const { firstName, lastName, emailId, password, description,age,photoUrl } = req.body;
    // testing
    const { firstName, lastName, emailId, password,gender } = req.body;

    //Validate the data
    validateSignup(req);

    const hashedPassword = await bcrypt.hash(password, 11);

    const user = new User({
      firstName: firstName,
      lastName: lastName,
      emailId: emailId,
      password: hashedPassword,
      // description: description|| " ",
      // age:age || 18,
      // photoUrl:photoUrl ,
      gender:gender,
    });

    const savedUser = await user.save();
    const token=jwt.sign(
      { _id: savedUser._id },
      "Ajay@123",
      { expiresIn: "1h" }
    );
    res.cookie("token",token,{
      expires:new Date(Date.now()+8*3600000),
    })
    return res.status(201).json({
      success:true,
      message:"User created sucessfully!",
      data:savedUser,
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Can't create user please try again !" + error.message ,
    });
  }
});
router.post("/logout", (req, res) => {
  res.cookie("token",null,{
    expires: new Date(Date.now())
  })
  return res.status(200).json({
    success: true,
    message: "Logout successfully"
  },);
});

module.exports = router;
