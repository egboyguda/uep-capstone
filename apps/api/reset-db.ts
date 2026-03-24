import mysql from 'mysql2/promise';

async function reset() {
    try {
        const conn = await mysql.createConnection({
            host: '127.0.0.1',
            user: 'guda',
            password: 'guda',
        });
        await conn.query('DROP DATABASE IF EXISTS capstone_db;');
        await conn.query('CREATE DATABASE capstone_db;');
        await conn.end();
        console.log("Database reset successfully.");
    } catch (e) {
        console.error("Failed to reset DB:", e);
    }
}
reset();
