const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: true,
      minlength: 2,
      maxlength: 50,
    },
    lastName: {
      type: String,
    },
    emailId: {
      type: String,
      required: true,
      unique: true,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      lowercase: true,
    },
    age: {
      type: Number,
      min: 0,
      max: 100,
    },
    password: {
      type: String,
    },
    gender: {
      type: String,
      enum:["Male","Female","Other"]
    },
    description: {
      type: [String],
      validate: [
        {
          validator: (value) => value.length <= 10,
          message: "Maximum 10 descriptions allowed!",
        },
        {
          validator: (value) =>
            value.every((item) => item.length >= 2 && item.length <= 25),
          message: "Each description must be 2 to 25 characters!",
        },
      ],
    },

    photoUrl: {
      type: String,
      default:"https://img.icons8.com/nolan/1200/user-default.jpg",
    },
    about:{
          type:String,
          default:"Passionate software developer focused on building scalable, efficient, and user-friendly applications. Skilled in problem-solving, modern technologies, full-stack development, and continuously learning new tools to create impactful software solutions.",
         
    },
  },
  {
    timestamps: true,
  },
);

userSchema.index({ firstName: 1, lastName: 1 });
userSchema.methods.getJWT = async function () {
  const user = this;

  const token = jwt.sign(
    { _id: user._id },
    process.env.JWT_SECRET || "Ajay@123",
    { expiresIn: "8h" }
  );

  return token;
};

const userModel = mongoose.model("User", userSchema);
module.exports = userModel;
