import { migrate } from "drizzle-orm/mysql2/migrator";
import { db } from "./index";
import mysql from "mysql2/promise";
import * as dotenv from "dotenv";

dotenv.config();

async function main() {
    console.log("Migration started...");

    const connection = await mysql.createConnection(process.env.DATABASE_URL!);

    // This will run migrations on the database, skipping the ones already applied
    try {
        const dbMigrator = require("drizzle-orm/mysql2").drizzle(connection);
        await migrate(dbMigrator, { migrationsFolder: "./src/db/migrations" });
        console.log("Migration completed successfully!");
    } catch (error) {
        console.error("Migration failed!", error);
        process.exit(1);
    } finally {
        await connection.end();
        process.exit(0);
    }
}

main();
