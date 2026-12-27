const express = require("express");
const { dbConnect } = require("./config/database");
const cookie_parser = require("cookie-parser");
const app = express();
const cors = require("cors");

app.use(cors({ origin:"http://localhost:5173", credentials: true }));
const authRouter = require("./routes/auth");
const profileRoter = require("./routes/profile");
const requestRouter = require("./routes/request")
const userRouter = require("./routes/user")

app.use(express.json());
app.use(cookie_parser());

app.use("/", authRouter);
app.use("/", profileRoter);
app.use("/",requestRouter);
app.use("/",userRouter);

dbConnect()
  .then(() => {
    console.log("db connected sucessfully!");
    app.listen(777, () => {
      console.log("App is running on port number 777");
    });
  })
  .catch((err) => {
    console.log("Database cannot connected there is problem");
  });
