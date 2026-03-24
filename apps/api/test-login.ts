import { db } from './src/db';
import { usersTable, studentsTable, coursesTable } from './src/db/schema';
import { eq } from 'drizzle-orm';
import { getStudentProgress } from './src/controllers/standing.controller';

async function run() {
    // 1. Simulate finding student1
    const userResult = await db.select().from(usersTable).where(eq(usersTable.username, 'student1'));
    if (userResult.length === 0) {
        console.log("student1 user not found in usersTable");
        process.exit(1);
    }
    const user = userResult[0];
    console.log("Found user:", user.id);

    // 2. Fetch student profile
    const studentResult = await db.select().from(studentsTable).where(eq(studentsTable.userId, user.id));
    if (studentResult.length === 0) {
        console.log("No student profile found for user:", user.id);
        process.exit(1);
    }
    const studentId = studentResult[0].id;
    console.log("Found student profile id:", studentId);

    // 3. Run the controller logic manually
    const req = {
        user: { studentId }
    } as any;
    
    let statusCode = 0;
    let responseData: any = {};
    const res = {
        status: (code: number) => {
            statusCode = code;
            return res;
        },
        json: (data: any) => {
            responseData = data;
            console.log("Controller returned:", code, data);
            return res;
        }
    } as any;

    try {
        await getStudentProgress(req, res);
    } catch(e) {
        console.error("Crash!", e);
    }
    
    process.exit(0);
}

run().catch(e => console.error(e));
