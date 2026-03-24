import mysql from 'mysql2/promise';

async function createDatabase() {
    try {
        // Connect without a specific database to create it
        const connection = await mysql.createConnection({
            host: '127.0.0.1',
            port: 3306,
            user: 'guda',
            password: 'guda',
        });

        console.log("Connected to MySQL server");
        await connection.query("CREATE DATABASE IF NOT EXISTS capstone_db;");
        console.log("Database 'capstone_db' created or already exists");

        await connection.end();
    } catch (err) {
        console.error("Error creating database:", err);
    }
}

createDatabase();
