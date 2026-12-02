import express from "express";
import db from "../db/db.js";

const router = express.Router();

// GET /login
router.get("/", (req, res) => {
    res.render("login.ejs");
});

// revalidating username in backend
// remember you used username1 not username
/** 
let isValid = false; // pgemeka123 pg password
let username1 = 123;
const rules = {
    isEmpty: "",
    hasSpaces: " ",
    validLength: /^.{8,16}$/,
    hasLowercase: /[a-z]/,
    hasUppercase: /[A-Z]/,
    hasNumber: /\d/,
    hasSymbol: /[^A-Za-z0-9]/,
};
// check if data type is string
if (username1 === rules.isEmpty) {
    console.log("username is empty");
    isValid = false;
} else if (typeof username1 !== "string") {
    console.log("username is not a string, it is " + typeof username1);
    isValid = false;
} else if (username1.includes(rules.hasSpaces)) {
    console.log("username contains spaces");
    isValid = false;
} else if (!rules.validLength.test(username1)) {
    console.log("username is less than 8 or more than 16 characters");
    isValid = false;
} else if (!rules.hasLowercase.test(username1)) {
    console.log("username does not contain lower case letter");
    isValid = false;
} else if (!rules.hasUppercase.test(username1)) {
    console.log("username does not contain upper case letter");
    isValid = false;
} else if (!rules.hasNumber.test(username1)) {
    console.log("username does not contain any number");
    isValid = false;
} else if (!rules.hasSymbol.test(username1)) {
    console.log("username does not contain any symbol or special character");
    isValid = false;
} else {
    console.log("username is valid");
    isValid = true;
}*/

// also revalidate password in backend

// POST /login
router.post("/", async (req, res) => {
    try {
        const { username, password } = req.body;
        // if isValid = true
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
    } catch (error) {
        console.log(error);
        res.status(500).send("Something went wrong. Please try again.");
    }
});

export default router;
