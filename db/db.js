import pg from "pg";

// db connection
const db = new pg.Client({
    user: "postgres",
    host: "localhost",
    database: "marketwise",
    password: "pgemeka123",
    port: 5432,
});

export default db;