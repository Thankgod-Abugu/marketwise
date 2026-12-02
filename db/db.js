import pg from "pg";

// db connection
const db = new pg.Client({
    user: "postgres",
    host: "localhost",
    database: "marketwise",
    password: "pgemeka123",
    port: 5432,
});

// ask ai if using try catch here is necessary and is there need for db.disconnect()
db.connect();

export default db;