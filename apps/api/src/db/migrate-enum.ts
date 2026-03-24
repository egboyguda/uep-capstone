import { db } from './index';
import { sql } from 'drizzle-orm';

async function migrateEnum() {
    console.log('Migrating role enum...');
    try {
        await db.execute(sql`ALTER TABLE users MODIFY COLUMN role ENUM('instructor', 'coordinator', 'vice_dean', 'dean', 'vpaa', 'registrar', 'student', 'super_admin') NOT NULL`);
        console.log('Enum migrated successfully!');
        process.exit(0);
    } catch (error) {
        console.error('Migration failed:', error);
        process.exit(1);
    }
}

migrateEnum();
