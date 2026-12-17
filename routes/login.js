import express from "express";
import db from "../db/db.js";
import validator from "validator";

const router = express.Router();

// GET /login
router.get("/", (req, res) => {
    res.render("login.ejs");
});

// POST /login
router.post("/", async (req, res) => {
    try {
        const { email, password } = req.body;
        // revalidating email in backend
        let validEmail = validator.isEmail(email);

        let validPassword = false;
        // password regex
        const passwordRules = {
            isEmpty: "",
            hasSpaces: " ",
            validLength: /^.{8,24}$/,
            hasLowercase: /[a-z]/,
            hasUppercase: /[A-Z]/,
            hasNumber: /\d/,
            hasSymbol: /[^A-Za-z0-9]/,
        };
        // revalidating password
        if (password === passwordRules.isEmpty) {
            //console.log("password is empty");
        } else if (typeof password !== "string") {
            //console.log("password is not a string, it is " + typeof password);
        } else if (password.includes(passwordRules.hasSpaces)) {
            //console.log("password contains spaces");
        } else if (!passwordRules.validLength.test(password)) {
            //console.log("password is less than 8 or more than 24 characters");
        } else if (!passwordRules.hasLowercase.test(password)) {
            //console.log("password does not contain lower case letter");
        } else if (!passwordRules.hasUppercase.test(password)) {
            //console.log("password does not contain upper case letter");
        } else if (!passwordRules.hasNumber.test(password)) {
            //console.log("password does not contain any number");
        } else if (!passwordRules.hasSymbol.test(password)) {
            //console.log("password does not contain any special character");
        } else {
            //console.log("password is valid");
            validPassword = true;
        }
        // check for valid username and password
        if (validEmail && validPassword) {
            const findUser = await db.query(
                "SELECT username, password from Auth_table WHERE username = $1",
                [username],
            );
            // check user existence
            const userExist = findUser.rows.length === 1;
            if (userExist) {
                // get password from db
                const dbPassword = findUser.rows[0].password;
                // check password match
                if (password === dbPassword) {
                    res.render("home.ejs");
                } else {
                    res.redirect(`/login`);
                    // send errMsg
                }
            } else {
                // redirect to login page and send err message
                res.redirect(`/login`);
            }
        } else {
            console.log("wrong data input");
            return res.redirect("/login");
        }
    } catch (error) {
        console.log(error);
        res.status(500).send("Something went wrong. Please try again.");
    }
});

export default router;
