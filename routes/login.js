import express from "express";
import db from "../db/db.js";
import validator from "validator";
import bcrypt from "bcrypt";

const router = express.Router();

// GET /login
router.get("/", (req, res) => {
    const errMsg = req.query.errMsg;
    res.render("login.ejs", { message: errMsg });
});

// POST /login
router.post("/", async (req, res) => {
    try {
        const email = req.body.email?.trim().toLowerCase() || "";
        const password = req.body.password;
        // revalidating email and password in backend
        let validEmail = validator.isEmail(email);
        let validPassword = false;
        const passwordRegex = {
            isEmpty: "",
            hasSpaces: " ",
            validLength: /^.{8,24}$/,
            hasLowercase: /[a-z]/,
            hasUppercase: /[A-Z]/,
            hasNumber: /\d/,
            hasSymbol: /[^A-Za-z0-9]/,
        };
        if (password === passwordRegex.isEmpty) {
        } else if (typeof password !== "string") {
        } else if (password.includes(passwordRegex.hasSpaces)) {
        } else if (!passwordRegex.validLength.test(password)) {
        } else if (!passwordRegex.hasLowercase.test(password)) {
        } else if (!passwordRegex.hasUppercase.test(password)) {
        } else if (!passwordRegex.hasNumber.test(password)) {
        } else if (!passwordRegex.hasSymbol.test(password)) {
        } else {
            validPassword = true;
        }
        if (validEmail && validPassword) {
            // check for user existence in db
            const findUser = await db.query(
                "SELECT email, password from Auth_table WHERE email = $1",
                [email],
            );
            const userExist = findUser.rows.length === 1;
            if (userExist) {
                // check password match
                const passwordHash = findUser.rows[0].password;
                const isMatch = await bcrypt.compare(password, passwordHash);
                if (isMatch) {
                    res.render("home.ejs");
                } else {
                    const errMsg = "Wrong password.";
                    res.redirect(`/login?errMsg=${encodeURIComponent(errMsg)}`);
                }
            } else {
                const errMsg = "User does not exist.";
                res.redirect(`/login?errMsg=${encodeURIComponent(errMsg)}`);
            }
        } else {
            console.log("invalid email and password");
            return res.redirect("/login");
        }
    } catch (error) {
        console.log(error);
        res.status(500).send("Something went wrong. Please try again.");
    }
});

export default router;
// open a session to store number of login attempts and put a rate limit
