import { db } from './index';
import { usersTable, studentsTable, coursesTable } from './schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

async function seedStudents() {
    console.log('Seeding Dummy Students...');

    try {
        const courses = await db.select().from(coursesTable);
        if (courses.length === 0) {
            console.log('No courses found! Please run seed-curriculum.ts first to populate the degree programs.');
            process.exit(1);
        }

        const bscsId = courses.find(c => c.code === 'BSCS')?.id || courses[0].id;
        const bsitId = courses.find(c => c.code === 'BSIT')?.id || courses[0].id;

        const studentsToSeed = [
            {
                firstName: 'Juan',
                lastName: 'Dela Cruz',
                courseId: bscsId,
                dateOfBirth: '2001-05-14',
                gender: 'male' as const,
                contactNumber: '+63 912 345 6789',
                address: '123 Rizal St, Manila'
            },
            {
                firstName: 'Maria',
                lastName: 'Clara',
                courseId: bsitId,
                dateOfBirth: '2002-08-22',
                gender: 'female' as const,
                contactNumber: '+63 998 765 4321',
                address: '456 Bonifacio Ave, Quezon City'
            },
            {
                firstName: 'Jose',
                lastName: 'Rizal',
                courseId: bscsId,
                dateOfBirth: '1999-12-30',
                gender: 'male' as const,
                contactNumber: '+63 917 111 2222',
                address: '789 Luna St, Calamba'
            }
        ];

        console.log(`Preparing to seed ${studentsToSeed.length} students...`);
        const hashedPassword = await bcrypt.hash('student123', 10);
        const year = new Date().getFullYear();

        for (const s of studentsToSeed) {
            const usernameBase = `${s.firstName.toLowerCase()}.${s.lastName.toLowerCase()}`.replace(/\s+/g, '');
            let finalUsername = usernameBase;
            
            // Check if username exists
            const existingUser = await db.select().from(usersTable).where(eq(usersTable.username, finalUsername));
            if (existingUser.length > 0) continue; // Skip to next if user already seeded to prevent duplicates on multiple runs

            // Generate Student Number
            const randStr = Math.floor(1000 + Math.random() * 9000).toString();
            const studentNumber = `STU-${year}-${randStr}`;

            console.log(`Registering account for ${s.firstName} ${s.lastName}...`);
            
            const insertUser = await db.insert(usersTable).values({
                username: finalUsername,
                passwordHash: hashedPassword,
                role: 'student'
            });
            
            const userId = insertUser[0].insertId;

            await db.insert(studentsTable).values({
                userId,
                studentNumber,
                firstName: s.firstName,
                lastName: s.lastName,
                courseId: s.courseId,
                dateOfBirth: new Date(s.dateOfBirth),
                gender: s.gender,
                contactNumber: s.contactNumber,
                address: s.address
            });
            
            console.log(` => Success! Username: ${finalUsername} | Student ID: ${studentNumber}`);
        }

        console.log('Students Seeding Complete!');
        process.exit(0);
    } catch (error) {
        console.error('Failed to seed students:', error);
        process.exit(1);
    }
}

seedStudents();
