import express from "express";
import db from "../db/db.js";
import validator from "validator";
import crypto from "node:crypto";
import session from "express-session";
import nodemailer from "nodemailer";

const router = express.Router();

// connection used to send emails
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    }
});
// SESSION
router.use(
    session({
        secret: process.env.SESSION_SECRET, 
        resave: false,
        saveUninitialized: false,
    }),
);

// GET /register
router.get("/", (req, res) => {
    const errMsg = req.query.errMsg;
    res.render("register.ejs", { message: errMsg });
});
// also create a db for most used password and do not allow user to use them

// POST /register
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
        // revalidating password in backend
        if (password === passwordRules.isEmpty) {
        } else if (typeof password !== "string") {
        } else if (password.includes(passwordRules.hasSpaces)) {
        } else if (!passwordRules.validLength.test(password)) {
        } else if (!passwordRules.hasLowercase.test(password)) {
        } else if (!passwordRules.hasUppercase.test(password)) {
        } else if (!passwordRules.hasNumber.test(password)) {
        } else if (!passwordRules.hasSymbol.test(password)) {
        } else {
            validPassword = true;
        }
        // check for valid email and password
        if (validEmail && validPassword) {
            // check for user existence in db
            const findUser = await db.query(
                "SELECT email FROM Auth_Table WHERE email = $1",
                [email],
            );
            const userExist = findUser.rows.length === 1;
            if (userExist) {
                const errMsg = "user already exists";
                res.redirect(`/register?errMsg=${encodeURIComponent(errMsg)}`);
            } else {
                // send user email to verification table
                await db.query(
                    "INSERT INTO Email_Verification (email) VALUES ($1) ON CONFLICT (email) DO NOTHING",
                    [email],
                );
                // generate code for otp
                const code = crypto
                    .randomInt(0, 1000000)
                    .toString()
                    .padStart(6, "0");
                // hash code and store in db, yet to be hashed
                await db.query(
                    "UPDATE Email_Verification SET code_hash = $1, expires_at = NOW() + INTERVAL '10 minutes', attempts = 0 WHERE email = $2",
                    [code, email],
                );
                // send code through mail to user
                await transporter.sendMail({
                    from: process.env.EMAIL_USER,
                    to: email,
                    subject: "Your verification code",
                    text: `Your verification code is ${code}. It expires in 10 minutes.`,
                })
                // save email and password address with session
                // get expiry time send to frontend
                req.session.pendingEmail = email;
                req.session.sessionPassword = password;
                // send user to email verification page
                res.render("verifyemail.ejs");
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

router.post("/verify-email", async (req, res) => {
    try {
        // get email address and password from session
        const email = req.session.pendingEmail;
        const password = req.session.sessionPassword;
        // if session expired
        if (!email || !password) {
            return res.redirect(`/register?errMsg=${encodeURIComponent("Session expired, start again")}`,);
        }
        // get otp from user input
        const otp =
            req.body.otp1 +
            req.body.otp2 +
            req.body.otp3 +
            req.body.otp4 +
            req.body.otp5 +
            req.body.otp6;
        // get code from db, only if not expired
        const result = await db.query(
            "SELECT code_hash, attempts FROM Email_Verification WHERE email = $1 AND expires_at > NOW()",
            [email],
        );
        // return stops the function right there.
        // Without it, the code keeps running after the response is sent.
        // code expiry
        if (result.rows.length === 0) {
            // delete record
            await db.query("DELETE FROM Email_Verification WHERE email = $1", [
                email,
            ]);
            // redirect user to register page and send as a errMsg
            const errMsg = "Code expired, try again";
            return res.redirect(
                `/register?errMsg=${encodeURIComponent(errMsg)}`,
            );
        }
        // compare code
        const code = result.rows[0].code_hash;
        if (code === otp) {
            // terminate session, or migrate to a logged in session cookie
            // send data to auth table

            // create user id for new user
            const numOfRecords = (await db.query("SELECT sn from Auth_Table"))
                .rows.length;
            const newRecordNum = numOfRecords + 1;
            const newUserId = "usr" + newRecordNum;
            // insert user data into table
            await db.query(
                "INSERT INTO Auth_Table (user_id, email, password) VALUES ($1, $2, $3)",
                [newUserId, email, password],
            );
            // delete record
            await db.query("DELETE FROM Email_Verification WHERE email = $1", [
                email,
            ]);
            // NEW: clear the signup data from the session
            delete req.session.pendingEmail;
            delete req.session.sessionPassword;
            // sign in user and render home page
            res.render("home.ejs");
        } else {
            // update attempts and get the new count back
            const updated = await db.query(
                "UPDATE Email_Verification SET attempts = attempts + 1 WHERE email = $1 RETURNING attempts",
                [email],
            );
            const attempts = updated.rows[0].attempts;
            // checked right after the wrong guess
            if (attempts >= 5) {
                // delete record
                await db.query(
                    "DELETE FROM Email_Verification WHERE email = $1",
                    [email],
                );
                // redirect to register page with the message
                const errMsg = "attempts rate limit reached";
                return res.redirect(
                    `/register?errMsg=${encodeURIComponent(errMsg)}`,
                );
            }
            const errMsg = "incorrect code";
            const attemptsLeft = 5 - attempts;
            // send error message
            res.render("verifyemail.ejs", { error: { errMsg, attemptsLeft } });
        }
    } catch (error) {
        console.log(error.message);
        res.status(500).send("Something went wrong. Please try again.");
    }
});

export default router;


// User ID generation is racy. SELECT sn ... .rows.length + 1 can produce duplicates if two signups happen at once, 
// or after a row is deleted. Use a sequence or SERIAL/identity column in Postgres and generate the ID from that (or use crypto.randomUUID()).