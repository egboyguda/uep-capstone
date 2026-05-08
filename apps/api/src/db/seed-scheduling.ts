import { db } from './index';
import { usersTable, studentsTable, subjectsTable, studentClassesTable } from './schema';
import { eq, and, isNull } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

async function seedScheduling() {
    console.log('Seeding Dummy Scheduling and Sectioning Data...');

    try {
        // 1. Fetch dependencies: Subjects, Existing Students
        const subjects = await db.select().from(subjectsTable);
        const students = await db.select().from(studentsTable);
        
        if (subjects.length === 0 || students.length === 0) {
            console.log('Missing dependencies. Please ensure `seed-curriculum.ts` and `seed-students.ts` have run first.');
            process.exit(1);
        }

        // 2. Create Dummy Instructors
        const hashedPassword = await bcrypt.hash('instructor123', 10);
        
        const instructorsToSeed = [
            { username: 'prof.smith', role: 'instructor' as const },
            { username: 'prof.johnson', role: 'instructor' as const }
        ];

        let instructorIds: number[] = [];

        for (const inst of instructorsToSeed) {
            const existing = await db.select().from(usersTable).where(eq(usersTable.username, inst.username));
            if (existing.length === 0) {
                console.log(`Creating dummy instructor: ${inst.username}`);
                const insertRes = await db.insert(usersTable).values({
                    username: inst.username,
                    passwordHash: hashedPassword,
                    role: inst.role
                });
                instructorIds.push(insertRes[0].insertId);
            } else {
                instructorIds.push(existing[0].id);
            }
        }

        const [profSmithId, profJohnsonId] = instructorIds;

        // 3. Create Class Templates (studentId = NULL) directly in student_classes
        const classesToSeed = [
            {
                studentId: null as any,
                subjectId: subjects[0].id,
                instructorId: profSmithId,
                advisorId: profJohnsonId,
                sectionCode: 'BSCS-1A',
                room: 'Lab 1',
                schedule: 'MWF 9:00AM-10:00AM'
            },
            {
                studentId: null as any,
                subjectId: subjects[1].id,
                instructorId: profJohnsonId,
                advisorId: profSmithId,
                sectionCode: 'BSIT-1A',
                room: 'Room 302',
                schedule: 'TTH 1:00PM-2:30PM'
            }
        ];

        let templateIds: number[] = [];
        for (const cls of classesToSeed) {
            // Check existing template by section code to prevent duplicates on re-seed
            const existing = await db.select().from(studentClassesTable).where(
                and(
                    eq(studentClassesTable.sectionCode, cls.sectionCode),
                    isNull(studentClassesTable.studentId)
                )
            );
            if(existing.length === 0) {
                console.log(`Creating Class Section Template: ${cls.sectionCode}`);
                const insertRes = await db.insert(studentClassesTable).values(cls);
                templateIds.push(insertRes[0].insertId);
            } else {
                templateIds.push(existing[0].id);
            }
        }

        // 4. Enroll Dummy Students into the generated classes
        const [template1Id, template2Id] = templateIds;
        
        if (students.length >= 2) {
            const enrollmentsToSeed = [
                { ...classesToSeed[0], studentId: students[0].id },
                { ...classesToSeed[1], studentId: students[1].id },
            ];

            for (const enr of enrollmentsToSeed) {
                const existing = await db.select().from(studentClassesTable).where(
                    and(
                        eq(studentClassesTable.studentId, enr.studentId),
                        eq(studentClassesTable.sectionCode, enr.sectionCode)
                    )
                );
                if(existing.length === 0) {
                     console.log(`Enrolling Student ID ${enr.studentId} into Section ${enr.sectionCode}`);
                     await db.insert(studentClassesTable).values(enr);
                }
            }
        }

        console.log('✅ Scheduling & Sectioning Seed Data successfully populated!');
        process.exit(0);
    } catch (error) {
        console.error('Failed to seed scheduling data:', error);
        process.exit(1);
    }
}

seedScheduling();
