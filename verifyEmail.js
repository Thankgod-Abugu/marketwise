import express from "express";
import bodyParser from "body-parser";
import db from "./db/db.js";
import crypto from "node:crypto";
import session from "express-session";

const app = express();
const port = 3000;

app.use(bodyParser.urlencoded({ extended: true }));

app.set("view engine", "ejs"); // might remove this???

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false
}));

app.get("/", (req, res) => {
    res.render("signup.ejs");
});

app.post("/signup", async (req, res) => {
    try {
        const { email, password } = req.body;
        console.log(email);
        // send user email to verification table
        await db.query("INSERT INTO Email_Verification (email) VALUES ($1)", [
            email,
        ]);
        // generate code
        const code = crypto.randomInt(0, 1000000).toString().padStart(6, "0");
        // hash code and store in db
        console.log(code);
        await db.query("UPDATE Email_Verification SET code_hash = $1 WHERE email = $2",
        [code, email]);
        // get email address with session
        req.session.pendingEmail = email; // ADDED

        // redirect user to email verification page
        res.render("verifyemail.ejs");

    } catch (error) {
        console.log(error.message);
    }
});

app.post("/verify-email", async (req, res)=>{
    try {
        // get email address from session
        const email = req.session.pendingEmail;

        // get otp from user input
        const otp = req.body.otp1 + req.body.otp2 + req.body.otp3 + req.body.otp4 + req.body.otp5 + req.body.otp6 ;
        console.log(otp + " " + typeof otp);
        // get code from db
        const code = (await db.query("SELECT code_hash FROM Email_Verification WHERE email = $1", [email])).rows[0].code_hash;
        console.log(code + " " + typeof code);
        // compare code
        if (code === otp) {
            res.render("works.ejs");
        } else {
            // wrong code
        }
    } catch (error) {
        console.log(error.message);
    }
});

app.listen(port, () => {
    console.log(`server running on port ${port}`);
});







// const passwordValid = true;
// const emailvalid = true;

// if (emailvalid && passwordValid) {
//     // send user email to verification table
//     await db.query("INSERT INTO Email_Verification (email) VALUES ($1)", [
//         email,
//     ]);
//     // generate code
//     const code = crypto.randomInt(0, 1000000);
//     // hash code and store in db
//     await db.query("INSERT INTO Email_Verification (code_hash) VALUES ($1)", [
//         code,
//     ]);
//     // redirect user to email verification page
//     res.send("verifyEmail.ejs");
//     // set time for expiry of code
//     // get time created
//     const result = await db.query(
//         "SELECT EXTRACT(EPOCH FROM created_at)::BIGINT AS created_at_seconds FROM Email_Verification WHERE email = $1",
//         [email],
//     );
//     //
//     if (result.rows.length > 0) {
//         const createdAtSeconds = Number(result.rows[0].created_at_seconds);
//         console.log(createdAtSeconds); // Output: 1797178425 (as a number)
//     }
//     // add ten minutes to time created
//     const expiryTime = createdAtSeconds + 600;

//     // and be checking if time elapses and code is not yet correct (use loop if needed)
//     // delete record permanentely
//     // auto redirect to register route
//     // get users code ----(maybe use a loop)
//     // check if it matches code_hash
//     // else update attempts
//     // if attempts upto 5 and yet incorrect
//     // delete record permanentely
//     // auto redirect to register route
//     // if code is correct
//     // send data to auth_table
//     // sign in user
//     // change status to verified
//     // delete expiry time and hash

//     // if any error delete record
// }
 