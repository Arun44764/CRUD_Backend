const mysql = require("mysql2/promise");

async function connected() {
    try {
        const db = await mysql.createConnection({
            host: "127.0.0.1",
            port: 3307,
            user: "root",
            password: "",
            database: "testdb"
        });
        console.log("Connection Successfully!!!");
        return db;

    } catch (error) {
        console.error("Connection Failed", error.message);
        process.exit(1);
    }
}

module.exports = connected;
