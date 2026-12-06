import pg from "pg";
import "dotenv/config";

// db connection
const db = new pg.Pool({
    connectionString: process.env.DATABASE_URL,
});

export default db;