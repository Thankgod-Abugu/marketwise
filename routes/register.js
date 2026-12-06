import express from "express";
import db from "../db/db.js";

const router = express.Router();

// GET /register
router.get("/", (req, res) => {
    // err message
    res.render("register.ejs");
});
// also create a db for most used password and do not allow user to use them

// POST /register
router.post("/", async (req, res) => {
    try {
        const { username, password } = req.body;
        // revalidating username and password in backend
        let validUsername = false;
        let validPassword = false;
        const userNameRules = {
            isEmpty: "",
            hasSpaces: " ",
            validLength: /^.{8,16}$/,
            hasLowercase: /[a-z]/,
            hasNumber: /\d/,
            hasSymbol: /[^A-Za-z0-9]/,
        };
        const passwordRules = {
            isEmpty: "",
            hasSpaces: " ",
            validLength: /^.{8,24}$/,
            hasLowercase: /[a-z]/,
            hasUppercase: /[A-Z]/,
            hasNumber: /\d/,
            hasSymbol: /[^A-Za-z0-9]/,
        };
        // revalidating username
        if (username === userNameRules.isEmpty) {
            //console.log("username is empty");
        } else if (typeof username !== "string") {
            //console.log("username is not a string, it is " + typeof username);
        } else if (username.includes(userNameRules.hasSpaces)) {
            //console.log("username contains spaces");
        } else if (!userNameRules.validLength.test(username)) {
            //console.log("username is less than 8 or more than 16 characters");
        } else if (!userNameRules.hasLowercase.test(username)) {
            //console.log("username does not contain lower case letter");
        } else if (!userNameRules.hasNumber.test(username)) {
            //console.log("username does not contain any number");
        } else if (userNameRules.hasSymbol.test(username)) {
            //console.log("username contains symbol or special character");
        } else {
            //console.log("username is valid");
            validUsername = true;
        }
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
        if (validUsername && validPassword) {
            // check for user existence in db
            const findUser = await db.query(
                "SELECT username FROM Auth_Table WHERE username = $1",
                [username],
            );
            // check user existence
            const userExist = findUser.rows.length === 1;
            if (userExist) {
                const errMsg = "user already exists";
                // redirect to register page and add errMsg
                res.redirect(`/register`);
            } else {
                // create user id for new user
                const numOfRecords = (
                    await db.query("SELECT sn from Auth_Table")
                ).rows.length;
                const newRecordNum = numOfRecords + 1;
                const newUserId = "usr" + newRecordNum;
                // insert user data into table
                await db.query(
                    "INSERT INTO Auth_Table (user_id, username, password) VALUES ($1, $2, $3)",
                    [newUserId, username, password],
                );
                // sign in user and render home page
                res.render("home.ejs");
            }
        } else {
            console.log("wrong data input");
            return res.redirect("/register");
        }
    } catch (error) {
        console.error(error.message);
        res.status(500).send("Something went wrong. Please try again.");
    }
});

export default router;
