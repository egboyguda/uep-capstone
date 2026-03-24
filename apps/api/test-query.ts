import { db } from './src/db';
import { gradesTable, studentsTable } from './src/db/schema';
import { eq } from 'drizzle-orm';

async function testQuery() {
    const grades = await db.select({
        studentNum: studentsTable.studentNumber,
        firstName: studentsTable.firstName,
        lastName: studentsTable.lastName,
        subjectId: gradesTable.subjectId
    })
    .from(gradesTable)
    .leftJoin(studentsTable, eq(gradesTable.studentId, studentsTable.id))
    .limit(5);

    console.log(grades);
    process.exit(0);
}

testQuery();
