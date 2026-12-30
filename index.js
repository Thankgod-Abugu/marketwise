import express from "express";
import bodyParser from "body-parser";
import registerRouter from "./routes/register.js";
import loginRouter from "./routes/login.js";
import forgotPassword from "./routes/forgotPassword.js";

const app = express();
const port = 3000;

// middlewares
app.use(bodyParser.urlencoded({ extended: true }));

// config
app.set("view engine", "ejs"); // might remove this???

// ROUTES
app.get("/", (req, res) => {
    res.render("welcome.ejs");
});

app.use("/register", registerRouter);
app.use("/login", loginRouter);
app.use("/forgot-password", forgotPassword);

app.listen(port, () => {
    console.log(`server running on port ${port}`);
});

// add a get /home page that will check if a session is opened
// then in your routes redirect to that instead on render
// remember error handling if someone wants to asses the home page (check angela course for guidelines)

// make successfully signin or login url look like this https://localhost:3000/username
// why can you still go back to a page after you have logged in or enteed verification code

// how long does my session last
