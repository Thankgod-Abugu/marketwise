import express from "express";
import db from "../db/db.js";
import validator from "validator";
import crypto from "node:crypto";
import session from "express-session";
import bcrypt from "bcrypt";
import nodemailer from "nodemailer";

const router = express.Router();
const saltRounds = 12;

// nodemailer connection
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});
// session
router.use(
    session({
        secret: process.env.SESSION_SECRET,
        resave: false,
        saveUninitialized: false,
    }),
);

// Get /forgot-password
router.get("/", (req, res) => {
    const errMsg = req.query.errMsg;
    res.render("forgotPassword.ejs", { message: errMsg });
});

// POST /forgot-password
router.post("/", async (req, res) => {
    try {
        // get email and validate
        const email = req.body.email?.trim().toLowerCase() || "";
        let validEmail = validator.isEmail(email);
        if (validEmail) {
            // check if email is registered
            const findUser = await db.query(
                "SELECT email FROM Auth_Table WHERE email = $1",
                [email],
            );
            const userExist = findUser.rows.length === 1;
            if (userExist) {
                // generate code for otp, hash and store in db
                const code = crypto
                    .randomInt(0, 1000000)
                    .toString()
                    .padStart(6, "0");
                const codeHash = await bcrypt.hash(code, saltRounds);
                // send user email and other details to verification table
                // new email: insert it. Email already waiting: replace the old code
                await db.query(
                    "INSERT INTO Email_Verification (email, code_hash, expires_at, attempts) VALUES ($1, $2, NOW() + INTERVAL '10 minutes', 0) ON CONFLICT (email) DO UPDATE SET code_hash = EXCLUDED.code_hash, expires_at = EXCLUDED.expires_at,attempts = 0",
                    [email, codeHash],
                );
                // send code through mail to user
                await transporter.sendMail({
                    from: process.env.EMAIL_USER,
                    to: email,
                    subject: "Your verification code",
                    text: `Your verification code is ${code}. It expires in 10 minutes.`,
                });
                // save email with session
                req.session.pendingEmail = email;
                res.render("verifyEmailForgotPassword.ejs");
            } else {
                const errMsg = "User does not exist, try again.";
                res.redirect(
                    `/forgot-password?errMsg=${encodeURIComponent(errMsg)}`,
                );
            }
        } else {
            console.log("invalid email");
            return res.redirect("/forgot-password");
        }
    } catch (error) {
        console.error(error.message);
        res.status(500).send("Something went wrong. Please try again.");
    }
});
// POST /forgot-pasword/verify-email

// get email
// get password

// verify mail and redirect to change password
router.post("/verify-email", async (req, res) => {
    try {
        const email = req.session.pendingEmail;
        // if session expired
        if (!email) {
            const errMsg = "Session expired, try again.";
            return res.redirect(
                `/forgot-password?errMsg=${encodeURIComponent(errMsg)}`,
            );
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

        // if code expired, delete record
        if (result.rows.length === 0) {
            await db.query("DELETE FROM Email_Verification WHERE email = $1", [
                email,
            ]);
            // redirect user to forgot-password page and send as a errMsg
            // might change this to use resend code instead!!!
            const errMsg = "Verification code expired, try again.";
            return res.redirect(
                `/forgot-password?errMsg=${encodeURIComponent(errMsg)}`,
            );
        }
        // compare the user otp input with the stored hash
        const code = result.rows[0].code_hash;
        const isMatch = await bcrypt.compare(otp, code);
        if (isMatch) {
            // delete record from email verification table
            await db.query("DELETE FROM Email_Verification WHERE email = $1", [
                email,
            ]);
            // clear the data from the session
            // delete req.session.pendingEmail;

            // redirect to change password page
            res.render("changePassword.ejs");
        } else {
            // update attempts and get the new count back
            const updated = await db.query(
                "UPDATE Email_Verification SET attempts = attempts + 1 WHERE email = $1 RETURNING attempts",
                [email],
            );
            const attempts = updated.rows[0].attempts;
            // checked right after the wrong code/otp input
            if (attempts >= 5) {
                // delete record
                await db.query(
                    "DELETE FROM Email_Verification WHERE email = $1",
                    [email],
                );
                // redirect to register page with error message
                const errMsg = "Too many attempts.";
                return res.redirect(
                    `/forgot-password?errMsg=${encodeURIComponent(errMsg)}`,
                );
            }
            const errMsg = "Incorrect code, try again.";
            const attemptsLeft = 5 - attempts;
            // send error message
            res.render("verifyEmailForgotPassword.ejs", {
                error: { errMsg, attemptsLeft },
            });
        }
    } catch (error) {
        console.log(error.message);
        res.status(500).send("Something went wrong. Please try again.");
    }
});

router.post("/change-password", async (req, res) => {
    try {
        // get user detail and update password
        const email = req.session.pendingEmail;
        const newPassword = req.body.password;
        const hashedPassword = await bcrypt.hash(newPassword, saltRounds);
        await db.query("UPDATE Auth_Table SET password = $1 WHERE email = $2", [
            hashedPassword,
            email,
        ]);
        // redirect to login
        res.redirect("/login");
        // clear the data from the session and open login session
        delete req.session.pendingEmail;
    } catch (error) {
        console.log(error.message);
        res.status(500).send("Something went wrong. Please try again.");
    }
});

export default router;
