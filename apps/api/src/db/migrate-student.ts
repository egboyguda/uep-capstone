import { db } from './index';
import { sql } from 'drizzle-orm';

async function migrate() {
    console.log('Starting manual student table migration...');
    try {
        await db.execute(sql`SET FOREIGN_KEY_CHECKS = 0;`);
        
        // Clear dummy data since schema is mutating non-null relations
        await db.execute(sql`TRUNCATE TABLE student_subjects;`);
        await db.execute(sql`TRUNCATE TABLE grade_change_requests;`);
        await db.execute(sql`TRUNCATE TABLE grades;`);
        await db.execute(sql`TRUNCATE TABLE self_assessments;`);
        await db.execute(sql`TRUNCATE TABLE students;`);
        
        // Alter students table
        await db.execute(sql`ALTER TABLE students DROP COLUMN program;`);
        await db.execute(sql`ALTER TABLE students ADD COLUMN course_id INT NOT NULL;`);
        await db.execute(sql`ALTER TABLE students ADD CONSTRAINT fk_students_course_id FOREIGN KEY (course_id) REFERENCES courses(id);`);
        await db.execute(sql`ALTER TABLE students ADD COLUMN date_of_birth TIMESTAMP;`);
        await db.execute(sql`ALTER TABLE students ADD COLUMN gender ENUM('male', 'female', 'other');`);
        await db.execute(sql`ALTER TABLE students ADD COLUMN contact_number VARCHAR(50);`);
        await db.execute(sql`ALTER TABLE students ADD COLUMN address VARCHAR(500);`);
        
        await db.execute(sql`SET FOREIGN_KEY_CHECKS = 1;`);
        console.log("Migration completed successfully.");
        process.exit(0);
    } catch (error) {
        console.error("Migration failed:", error);
        await db.execute(sql`SET FOREIGN_KEY_CHECKS = 1;`);
        process.exit(1);
    }
}

migrate();
