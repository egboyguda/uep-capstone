import { db } from './index';
import { sql } from 'drizzle-orm';

async function migrateCourseId() {
    console.log('Adding course_id to subjects table...');
    try {
        // We know course 1 exists (BSCS) from our original seeding.
        await db.execute(sql`ALTER TABLE subjects ADD COLUMN course_id INT NOT NULL DEFAULT 1;`);
        await db.execute(sql`ALTER TABLE subjects ADD CONSTRAINT fk_course FOREIGN KEY (course_id) REFERENCES courses(id);`);
        console.log('Migration successful!');
        process.exit(0);
    } catch (error) {
        console.error('Migration failed:', error);
        // Sometimes it fails if the column already exists
        process.exit(1);
    }
}

migrateCourseId();
