import crypto from "node:crypto";

const passwordValid = true;
const emailvalid = true;

if (emailvalid && passwordValid) {
    // send user email to verification table
    await db.query("INSERT INTO Email_Verification (email) VALUES ($1)",
        [email]
    );
    // generate code
    const code = crypto.randomInt(0, 1000000);
    // hash code and store in db
    await db.query("INSERT INTO Email_Verification (code_hash) VALUES ($1)",
        [code]
    );
    // redirect user to email verification page
    res.send("verifyEmail.ejs");
    // set time for expiry of code
        // get time created
    const result = await db.query("SELECT EXTRACT(EPOCH FROM created_at)::BIGINT AS created_at_seconds FROM Email_Verification WHERE email = $1",
  [email]
);
// 
if (result.rows.length > 0) {
  const createdAtSeconds = Number(result.rows[0].created_at_seconds);
  console.log(createdAtSeconds); // Output: 1797178425 (as a number)
}
        // add ten minutes to time created
        const expiryTime = createdAtSeconds + 600;
        
        // and be checking if time elapses and code is not yet correct (use loop if needed)
            // delete record permanentely
            // auto redirect to register route
    // get users code ----(maybe use a loop)
        // check if it matches code_hash
        // else update attempts
        // if attempts upto 5 and yet incorrect
            // delete record permanentely
            // auto redirect to register route
    // if code is correct
        // send data to auth_table
        // sign in user
        // change status to verified
        // delete expiry time and hash

// if any error delete record
}