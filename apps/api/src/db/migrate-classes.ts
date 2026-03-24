import { db } from './index';
import { sql } from 'drizzle-orm';

async function migrate() {
    console.log('Starting manual classes tables migration...');
    try {
        await db.execute(sql`SET FOREIGN_KEY_CHECKS = 0;`);
        
        await db.execute(sql`
            CREATE TABLE IF NOT EXISTS classes (
                id INT AUTO_INCREMENT PRIMARY KEY,
                subject_id INT NOT NULL,
                instructor_id INT,
                advisor_id INT,
                section_code VARCHAR(50) NOT NULL,
                room VARCHAR(100),
                schedule VARCHAR(255),
                FOREIGN KEY (subject_id) REFERENCES subjects(id),
                FOREIGN KEY (instructor_id) REFERENCES users(id),
                FOREIGN KEY (advisor_id) REFERENCES users(id)
            );
        `);

        await db.execute(sql`
            CREATE TABLE IF NOT EXISTS student_classes (
                id INT AUTO_INCREMENT PRIMARY KEY,
                student_id INT NOT NULL,
                class_id INT NOT NULL,
                enrolled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (student_id) REFERENCES students(id),
                FOREIGN KEY (class_id) REFERENCES classes(id)
            );
        `);
        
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
