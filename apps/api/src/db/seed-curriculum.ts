import { db } from './index';
import { coursesTable, subjectsTable, prerequisitesTable } from './schema';
import { eq } from 'drizzle-orm';

async function seedCurriculum() {
    console.log('Seeding Curriculum Data...');

    try {
        console.log('Clearing existing curriculum data to avoid conflicts...');
        await db.delete(prerequisitesTable);
        await db.delete(subjectsTable);
        await db.delete(coursesTable);
        console.log('Previous curriculum data cleared.');

        // 1. Seed Courses (Degree Programs)
        console.log('Inserting default degree programs...');
        
        await db.insert(coursesTable).values([
            { code: 'BSCS', name: 'Bachelor of Science in Computer Science' },
            { code: 'BSIT', name: 'Bachelor of Science in Information Technology' },
            { code: 'BSIS', name: 'Bachelor of Science in Information Systems' },
            { code: 'BSME', name: 'Bachelor of Science in Mechanical Engineering' }
        ]);
        console.log('Programs inserted.');
        
        const programs = await db.select().from(coursesTable);
        const bscsId = programs.find(p => p.code === 'BSCS')?.id || 0;
        const bsitId = programs.find(p => p.code === 'BSIT')?.id || 0;
        const bsmeId = programs.find(p => p.code === 'BSME')?.id || 0;

        // 2. Fetch or create subjects for Programs
        console.log('Inserting default subjects for Programs...');
        await db.insert(subjectsTable).values([
            // BSCS
            { courseId: bscsId, courseCode: 'CS101', name: 'Introduction to Computing', units: 3 },
            { courseId: bscsId, courseCode: 'CS102', name: 'Computer Programming 1', units: 3 },
            { courseId: bscsId, courseCode: 'CS103', name: 'Computer Programming 2', units: 3 },
            { courseId: bscsId, courseCode: 'CS201', name: 'Data Structures and Algorithms', units: 3 },
            // BSIT
            { courseId: bsitId, courseCode: 'IT101', name: 'IT Fundamentals', units: 3 },
            { courseId: bsitId, courseCode: 'IT102', name: 'Networking 1', units: 3 },
            // BSME
            { courseId: bsmeId, courseCode: 'ME101', name: 'Engineering Drawing', units: 2 },
            { courseId: bsmeId, courseCode: 'ME102', name: 'Statics of Rigid Bodies', units: 3 },
            { courseId: bsmeId, courseCode: 'ME201', name: 'Dynamics of Rigid Bodies', units: 3 }
        ]);
        
        const subjects = await db.select().from(subjectsTable);

        // 3. Map prerequisites
        console.log('Setting up prerequisites...');
        
        // BSCS Prereqs
        const cs102 = subjects.find(s => s.courseCode === 'CS102');
        const cs103 = subjects.find(s => s.courseCode === 'CS103');
        const cs201 = subjects.find(s => s.courseCode === 'CS201');

        if (cs102 && cs103 && cs201) {
            await db.insert(prerequisitesTable).values([
                { subjectId: cs201.id, prerequisiteId: cs102.id }, // requires Prog 1
                { subjectId: cs201.id, prerequisiteId: cs103.id }  // requires Prog 2
            ]);
        }

        // BSME Prereqs
        const me102 = subjects.find(s => s.courseCode === 'ME102');
        const me201 = subjects.find(s => s.courseCode === 'ME201');

        if (me102 && me201) {
            await db.insert(prerequisitesTable).values([
                { subjectId: me201.id, prerequisiteId: me102.id } // Dynamics requires Statics
            ]);
        }
        
        console.log('Prerequisites mapped successfully.');

        console.log('Curriculum Seeding complete!');
        process.exit(0);
    } catch (error) {
        console.error('Failed to seed curriculum:', error);
        process.exit(1);
    }
}

seedCurriculum();
