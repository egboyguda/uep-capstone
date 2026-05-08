import { db } from './index';
import { sql } from 'drizzle-orm';

async function migrate() {
    console.log('Starting student_classes table migration (merged from classes + student_classes)...');
    try {
        await db.execute(sql`SET FOREIGN_KEY_CHECKS = 0;`);
        
        // Drop old tables if they exist
        await db.execute(sql`DROP TABLE IF EXISTS student_classes;`);
        await db.execute(sql`DROP TABLE IF EXISTS classes;`);

        // Create the new merged student_classes table
        await db.execute(sql`
            CREATE TABLE IF NOT EXISTS student_classes (
                id INT AUTO_INCREMENT PRIMARY KEY,
                student_id INT,
                subject_id INT NOT NULL,
                instructor_id INT,
                advisor_id INT,
                section_code VARCHAR(50) NOT NULL,
                room VARCHAR(100),
                schedule VARCHAR(255),
                enrolled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (student_id) REFERENCES students(id),
                FOREIGN KEY (subject_id) REFERENCES subjects(id),
                FOREIGN KEY (instructor_id) REFERENCES users(id),
                FOREIGN KEY (advisor_id) REFERENCES users(id)
            );
        `);
        
        await db.execute(sql`SET FOREIGN_KEY_CHECKS = 1;`);
        console.log("Migration completed successfully. Old 'classes' table removed, 'student_classes' now holds all data.");
        process.exit(0);
    } catch (error) {
        console.error("Migration failed:", error);
        await db.execute(sql`SET FOREIGN_KEY_CHECKS = 1;`);
        process.exit(1);
    }
}

migrate();
