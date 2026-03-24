import { db } from './index';
import { 
    usersTable, studentsTable, subjectsTable, coursesTable, 
    rolesEnum, classesTable, studentClassesTable, gradesTable,
    studentSubjectsTable, prerequisitesTable, prospectusTable,
    selfAssessmentsTable, gradeChangeRequestsTable, academicStandingsTable
} from './schema';
import bcrypt from 'bcryptjs';
import { eq, not, inArray } from 'drizzle-orm';

// Seeded pseudo-random for reproducible data
let seedRng = 42;
function pseudoRandom() {
    seedRng = (seedRng * 1103515245 + 12345) & 0x7fffffff;
    return (seedRng % 1000) / 1000;
}

function pickRandom<T>(arr: T[]): T {
    return arr[Math.floor(pseudoRandom() * arr.length)];
}

async function seed() {
    console.log('Seeding database...');
    
    // Delete all records from tables in reverse dependency order
    console.log('Clearing existing data (except super admin)...');
    await db.delete(gradeChangeRequestsTable);
    await db.delete(selfAssessmentsTable);
    await db.delete(gradesTable);
    // @ts-ignore
    if (db.delete(academicStandingsTable)) await db.delete(academicStandingsTable).catch(() => {});
    await db.delete(studentClassesTable);
    await db.delete(classesTable);
    await db.delete(studentSubjectsTable);
    await db.delete(prerequisitesTable);
    await db.delete(prospectusTable);
    await db.delete(subjectsTable);
    await db.delete(studentsTable);
    await db.delete(coursesTable);
    
    // Keep super_admin users but delete everyone else
    await db.delete(usersTable).where(not(eq(usersTable.role, 'super_admin')));
    
    // Make sure we have at least one super admin
    const existingAdmins = await db.select().from(usersTable).where(eq(usersTable.role, 'super_admin'));
    const defaultPassword = await bcrypt.hash('password123', 10);

    if (existingAdmins.length === 0) {
        console.log('No super admin found, creating default superadmin...');
        await db.insert(usersTable).values({
            username: 'superadmin',
            passwordHash: defaultPassword,
            role: 'super_admin' as const
        });
    }

    // ========== 1. CREATE USERS ==========
    console.log('Inserting standard role users...');
    const standardUsers = [
        { username: 'instructor', passwordHash: defaultPassword, role: 'instructor' as const },
        { username: 'coordinator', passwordHash: defaultPassword, role: 'coordinator' as const },
        { username: 'registrar', passwordHash: defaultPassword, role: 'registrar' as const },
        { username: 'vicedean', passwordHash: defaultPassword, role: 'vice_dean' as const },
        { username: 'dean', passwordHash: defaultPassword, role: 'dean' as const },
        { username: 'admin', passwordHash: defaultPassword, role: 'vpaa' as const },
    ];
    await db.insert(usersTable).values(standardUsers);

    // Create 120 student users
    console.log('Inserting 120 student users...');
    const studentUsers = [];
    for (let i = 1; i <= 120; i++) {
        studentUsers.push({
            username: `student${i}`,
            passwordHash: defaultPassword,
            role: 'student' as const
        });
    }
    await db.insert(usersTable).values(studentUsers);

    // Create 15 faculty/instructor users
    console.log('Inserting faculty users...');
    const facultyUsers = [];
    for (let i = 1; i <= 15; i++) {
        facultyUsers.push({
            username: `faculty${i}`,
            passwordHash: defaultPassword,
            role: 'instructor' as const
        });
    }
    await db.insert(usersTable).values(facultyUsers);

    // ========== 2. CREATE COURSES ==========
    console.log('Creating courses...');
    const courseRes1 = await db.insert(coursesTable).values({ code: 'BSCS', name: 'BS Computer Science' });
    const courseId1 = courseRes1[0].insertId;
    const courseRes2 = await db.insert(coursesTable).values({ code: 'BSIT', name: 'BS Information Technology' });
    const courseId2 = courseRes2[0].insertId;

    // Fetch the inserted students and faculty
    const allStudentsUsers = await db.select().from(usersTable).where(eq(usersTable.role, 'student'));
    const allFacultyUsers = await db.select().from(usersTable).where(eq(usersTable.role, 'instructor')); 

    // ========== 3. CREATE STUDENT PROFILES ==========
    console.log('Creating 120 student profiles...');
    const firstNames = [
        'Juan', 'Maria', 'Jose', 'Anna', 'Carlos', 'Sofia', 'Miguel', 'Isabella',
        'Rafael', 'Gabriela', 'Diego', 'Valentina', 'Andres', 'Camila', 'Luis',
        'Daniela', 'Marco', 'Patricia', 'Antonio', 'Jessica', 'Fernando', 'Nicole',
        'Ricardo', 'Samantha', 'Eduardo', 'Bianca', 'Gabriel', 'Andrea', 'David', 'Angela'
    ];
    const lastNames = [
        'Santos', 'Reyes', 'Cruz', 'Bautista', 'Del Rosario', 'Garcia', 'Mendoza',
        'Torres', 'Flores', 'Rivera', 'Gonzales', 'Ramos', 'Aquino', 'Castro', 'Villanueva',
        'Mercado', 'Navarro', 'Santiago', 'Pascual', 'Dela Cruz', 'Morales', 'Manalo',
        'Lopez', 'Hernandez', 'Espinosa', 'Aguilar', 'Domingo', 'Salvador', 'Diaz', 'Tan'
    ];

    const studentProfilesToInsert = allStudentsUsers.map((su, index) => ({
        userId: su.id,
        studentNumber: `2024-${String(index + 1).padStart(5, '0')}`,
        firstName: firstNames[index % firstNames.length],
        lastName: lastNames[index % lastNames.length],
        courseId: index % 2 === 0 ? courseId1 : courseId2,
        gender: index % 3 === 0 ? 'male' as const : index % 3 === 1 ? 'female' as const : 'male' as const,
        contactNumber: `09${String(170000000 + index).padStart(9, '0')}`,
        address: `${100 + index} Sample Street, City`
    }));
    await db.insert(studentsTable).values(studentProfilesToInsert);

    // ========== 4. CREATE SUBJECTS (25 total) ==========
    console.log('Creating 25 subjects...');
    const csSubjectsData = [
        { courseCode: 'CS101', name: 'Introduction to Computing', units: 3 },
        { courseCode: 'CS102', name: 'Computer Programming 1', units: 3 },
        { courseCode: 'CS103', name: 'Computer Programming 2', units: 3 },
        { courseCode: 'CS201', name: 'Data Structures', units: 3 },
        { courseCode: 'CS202', name: 'Algorithms and Complexity', units: 3 },
        { courseCode: 'CS203', name: 'Operating Systems', units: 3 },
        { courseCode: 'CS301', name: 'Database Management Systems', units: 3 },
        { courseCode: 'CS302', name: 'Software Engineering', units: 3 },
        { courseCode: 'CS303', name: 'Computer Networks', units: 3 },
        { courseCode: 'CS401', name: 'Artificial Intelligence', units: 3 },
        { courseCode: 'CS402', name: 'Machine Learning', units: 3 },
        { courseCode: 'CS403', name: 'Capstone Project', units: 6 },
    ];
    const itSubjectsData = [
        { courseCode: 'IT101', name: 'Introduction to IT', units: 3 },
        { courseCode: 'IT102', name: 'Web Development 1', units: 3 },
        { courseCode: 'IT103', name: 'Web Development 2', units: 3 },
        { courseCode: 'IT201', name: 'Systems Administration', units: 3 },
        { courseCode: 'IT202', name: 'Network Administration', units: 3 },
        { courseCode: 'IT203', name: 'Information Security', units: 3 },
        { courseCode: 'IT301', name: 'Mobile App Development', units: 3 },
        { courseCode: 'IT302', name: 'Cloud Computing', units: 3 },
        { courseCode: 'IT303', name: 'IT Project Management', units: 3 },
        { courseCode: 'IT401', name: 'Emerging Technologies', units: 3 },
        { courseCode: 'IT402', name: 'Data Analytics', units: 3 },
        { courseCode: 'IT403', name: 'Capstone Research', units: 6 },
        { courseCode: 'IT110', name: 'Multimedia Systems', units: 3 },
    ];

    const subjectsToInsert = [
        ...csSubjectsData.map((s, i) => ({
            courseId: courseId1,
            courseCode: s.courseCode,
            name: s.name,
            units: s.units,
            instructorId: allFacultyUsers[i % allFacultyUsers.length].id,
            isProposed: false
        })),
        ...itSubjectsData.map((s, i) => ({
            courseId: courseId2,
            courseCode: s.courseCode,
            name: s.name,
            units: s.units,
            instructorId: allFacultyUsers[(i + 5) % allFacultyUsers.length].id,
            isProposed: false
        }))
    ];
    await db.insert(subjectsTable).values(subjectsToInsert);

    const allSubjects = await db.select().from(subjectsTable);
    const csSubjects = allSubjects.filter(s => s.courseId === courseId1);
    const itSubjects = allSubjects.filter(s => s.courseId === courseId2);

    // ========== 5. CREATE CLASSES ==========
    console.log('Creating classes for subjects...');
    const classesToInsert = [];
    const schedules = [
        'MWF 7:00AM-8:00AM', 'MWF 8:00AM-9:00AM', 'MWF 9:00AM-10:00AM', 'MWF 10:00AM-11:00AM',
        'TTh 7:30AM-9:00AM', 'TTh 9:00AM-10:30AM', 'TTh 1:00PM-2:30PM', 'TTh 3:00PM-4:30PM',
        'MWF 1:00PM-2:00PM', 'MWF 2:00PM-3:00PM'
    ];
    for (let i = 0; i < allSubjects.length; i++) {
        classesToInsert.push({
            subjectId: allSubjects[i].id,
            instructorId: allFacultyUsers[i % allFacultyUsers.length].id,
            advisorId: allFacultyUsers[(i + 1) % allFacultyUsers.length].id,
            sectionCode: `SEC-${String(i + 1).padStart(2, '0')}`,
            room: `Room ${100 + (i % 20)}`,
            schedule: schedules[i % schedules.length]
        });
    }
    await db.insert(classesTable).values(classesToInsert);
    const allClasses = await db.select().from(classesTable);

    // ========== 6. ENROLL STUDENTS & RECORD GRADES ==========
    // Realistic distribution:
    //   ~55% passed, ~15% failed, ~15% INC, ~15% drop
    // across 3 academic years × 2 semesters
    // Some students will NOT be enrolled in the current semester (2025-2026 Sem 2)
    console.log('Enrolling students & recording grades across multiple semesters...');
    const allStudentProfiles = await db.select().from(studentsTable);

    const enrollments: { studentId: number; classId: number }[] = [];
    const gradesResult: any[] = [];
    const studentSubjectResult: { studentId: number; subjectId: number; status: 'added' | 'removed' | 'force_added' }[] = [];

    const academicYears = ['2023-2024', '2024-2025', '2025-2026'];
    const semesters = [1, 2];
    const passGrades = [1.0, 1.25, 1.5, 1.75, 2.0, 2.25, 2.5, 2.75, 3.0];

    // Track which student-class pairs have been enrolled to avoid duplicates
    const enrolledPairs = new Set<string>();

    for (let i = 0; i < allStudentProfiles.length; i++) {
        const student = allStudentProfiles[i];
        const isBSCS = student.courseId === courseId1;
        const courseSubjects = isBSCS ? csSubjects : itSubjects;

        // Determine if this student is "enrolled now" (current semester: 2025-2026 Sem 2)
        // ~75% of students are enrolled in current semester, ~25% are NOT
        const isEnrolledCurrentSem = pseudoRandom() < 0.75;

        // Each student takes subjects across multiple semesters
        for (const ay of academicYears) {
            for (const sem of semesters) {
                // Skip current semester for students who are "not enrolled"
                if (ay === '2025-2026' && sem === 2 && !isEnrolledCurrentSem) {
                    continue;
                }

                // Each student takes 3-5 subjects per semester
                const numSubjects = 3 + Math.floor(pseudoRandom() * 3);
                const semIndex = academicYears.indexOf(ay) * 2 + (sem - 1); // 0-5

                for (let j = 0; j < numSubjects && j < courseSubjects.length; j++) {
                    // Pick subjects based on semester progression
                    const subjectIndex = (semIndex * 2 + j + i) % courseSubjects.length;
                    const subject = courseSubjects[subjectIndex];

                    // Find a class for this subject
                    const matchingClass = allClasses.find(c => c.subjectId === subject.id);
                    if (!matchingClass) continue;

                    const pairKey = `${student.id}-${matchingClass.id}`;
                    if (enrolledPairs.has(pairKey)) continue;
                    enrolledPairs.add(pairKey);

                    enrollments.push({
                        studentId: student.id,
                        classId: matchingClass.id
                    });

                    studentSubjectResult.push({
                        studentId: student.id,
                        subjectId: subject.id,
                        status: 'added' as const
                    });

                    // Determine grade outcome
                    const roll = pseudoRandom();
                    let remarksStatus: 'passed' | 'failed' | 'inc' | 'drop';
                    let gradeAverage: number;

                    // Current semester grades are mostly still pending (submitted but not approved)
                    const isCurrentSem = ay === '2025-2026' && sem === 2;

                    if (roll < 0.55) {
                        remarksStatus = 'passed';
                        gradeAverage = passGrades[Math.floor(pseudoRandom() * passGrades.length)];
                    } else if (roll < 0.70) {
                        remarksStatus = 'failed';
                        gradeAverage = 5.0;
                    } else if (roll < 0.85) {
                        remarksStatus = 'inc';
                        gradeAverage = 0;
                    } else {
                        remarksStatus = 'drop';
                        gradeAverage = 0;
                    }

                    gradesResult.push({
                        studentId: student.id,
                        subjectId: subject.id,
                        instructorId: matchingClass.instructorId!,
                        prelimGrade: remarksStatus === 'inc' || remarksStatus === 'drop'
                            ? (remarksStatus === 'inc' ? 'INC' : 'DRP')
                            : gradeAverage.toFixed(2),
                        midtermGrade: remarksStatus === 'inc' || remarksStatus === 'drop'
                            ? (remarksStatus === 'inc' ? 'INC' : 'DRP')
                            : gradeAverage.toFixed(2),
                        finalGrade: remarksStatus === 'inc' || remarksStatus === 'drop'
                            ? (remarksStatus === 'inc' ? 'INC' : 'DRP')
                            : gradeAverage.toFixed(2),
                        finalCalculatedGrade: remarksStatus === 'inc'
                            ? 'INC'
                            : remarksStatus === 'drop'
                                ? 'DRP'
                                : gradeAverage.toFixed(2),
                        status: isCurrentSem ? 'submitted' as const : 'approved' as const,
                        remarks: remarksStatus as any,
                        semester: sem,
                        academicYear: ay,
                    });
                }
            }
        }
    }

    // Insert in batches to avoid max packet issues
    console.log(`Inserting ${studentSubjectResult.length} student-subject records...`);
    for (let i = 0; i < studentSubjectResult.length; i += 500) {
        await db.insert(studentSubjectsTable).values(studentSubjectResult.slice(i, i + 500));
    }

    console.log(`Inserting ${enrollments.length} enrollment records...`);
    for (let i = 0; i < enrollments.length; i += 500) {
        await db.insert(studentClassesTable).values(enrollments.slice(i, i + 500));
    }

    console.log(`Inserting ${gradesResult.length} grade records...`);
    for (let i = 0; i < gradesResult.length; i += 500) {
        await db.insert(gradesTable).values(gradesResult.slice(i, i + 500));
    }

    // ========== 7. PROSPECTUS ==========
    console.log('Seeding prospectus...');
    const prospectusData = allSubjects.map(subj => ({
        programName: subj.courseId === courseId1 ? 'BS Computer Science' : 'BS Information Technology',
        subjectId: subj.id
    }));
    await db.insert(prospectusTable).values(prospectusData);

    // ========== 8. PREREQUISITES ==========
    console.log('Seeding prerequisites...');
    const preReqsToInsert = [];
    // CS: 102 requires 101, 103 requires 102, 201 requires 103, etc.
    for (let i = 1; i < csSubjects.length && i < 6; i++) {
        preReqsToInsert.push({ subjectId: csSubjects[i].id, prerequisiteId: csSubjects[i - 1].id });
    }
    // IT: 102 requires 101, 103 requires 102, etc.
    for (let i = 1; i < itSubjects.length && i < 6; i++) {
        preReqsToInsert.push({ subjectId: itSubjects[i].id, prerequisiteId: itSubjects[i - 1].id });
    }
    if (preReqsToInsert.length > 0) {
        await db.insert(prerequisitesTable).values(preReqsToInsert);
    }

    // ========== 9. ACADEMIC STANDINGS ==========
    console.log('Seeding academic standings...');
    const standingsToInsert = [];
    for (const student of allStudentProfiles) {
        for (const ay of academicYears) {
            for (const sem of semesters) {
                const roll = pseudoRandom();
                let standingStatus: 'passed' | 'failed' | 'inc' | 'drop' | 'pending';
                let gpa: string;

                if (ay === '2025-2026' && sem === 2) {
                    standingStatus = 'pending';
                    gpa = '0.00';
                } else if (roll < 0.60) {
                    standingStatus = 'passed';
                    gpa = (1.0 + pseudoRandom() * 2.0).toFixed(2);
                } else if (roll < 0.75) {
                    standingStatus = 'failed';
                    gpa = (3.5 + pseudoRandom() * 1.5).toFixed(2);
                } else if (roll < 0.88) {
                    standingStatus = 'inc';
                    gpa = '0.00';
                } else {
                    standingStatus = 'drop';
                    gpa = '0.00';
                }

                standingsToInsert.push({
                    studentId: student.id,
                    semester: sem,
                    academicYear: ay,
                    gpa,
                    status: standingStatus as any,
                });
            }
        }
    }
    // Insert standings in batches
    for (let i = 0; i < standingsToInsert.length; i += 500) {
        await db.insert(academicStandingsTable).values(
            standingsToInsert.slice(i, i + 500).map(s => ({ ...s, evaluatedBy: undefined }))
        );
    }

    // ========== SUMMARY ==========
    console.log('');
    console.log('=== SEED SUMMARY ===');
    console.log(`Students: ${allStudentProfiles.length}`);
    console.log(`Subjects: ${allSubjects.length} (${csSubjects.length} CS + ${itSubjects.length} IT)`);
    console.log(`Classes: ${allClasses.length}`);
    console.log(`Grade records: ${gradesResult.length}`);
    console.log(`Enrollments: ${enrollments.length}`);
    console.log(`Academic standings: ${standingsToInsert.length}`);
    const passCount = gradesResult.filter(g => g.remarks === 'passed').length;
    const failCount = gradesResult.filter(g => g.remarks === 'failed').length;
    const incCount = gradesResult.filter(g => g.remarks === 'inc').length;
    const dropCount = gradesResult.filter(g => g.remarks === 'drop').length;
    console.log(`Grade breakdown: ${passCount} passed, ${failCount} failed, ${incCount} INC, ${dropCount} drop`);
    console.log('');
    console.log('Seeding complete! Admin/Staff passwords are: password123');
    process.exit(0);
}

import fs from 'fs';

seed().catch((error) => {
    fs.writeFileSync('error.json', error.stack || error.toString());
    console.error('Seeding failed:', error);
    process.exit(1);
});
