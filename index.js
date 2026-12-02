import express from "express";
import bodyParser from "body-parser";
// import { dirname } from "path";
// import { fileURLToPath } from "url";
import db from "./db/db.js";

// const __dirname = dirname(fileURLToPath(import.meta.url));

const app = express();
const port = 3000;
// ask ai if using try catch here is necessary and is there need for db.disconnect()
db.connect();

// middlewares
app.use(express.static("public"));
app.use(bodyParser.urlencoded({ extended: true }));

// config
app.set("view engine", "ejs"); // might remove this???

// routes
// add a welcome or home page to routes
app.get("/", (req, res) => {
    res.render("welcome.ejs");
});

app.get("/register", (req, res) => {
    res.render("register.ejs");
});

app.get("/login", (req, res) => {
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

// also revalidate username in backend

app.post("/register", async (req, res) => {
    try {
        const { username, password } = req.body;
        //if (isValid) {}
        // check for existence in db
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
            const numOfRecords = (await db.query("SELECT sn from Auth_Table"))
                .rows.length;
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
    } catch (error) {
        console.log(error);
    }
});

app.post("/login", async (req, res) => {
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
    }
});

app.listen(port, () => {
    console.log(`server running on port ${port}`);
});
