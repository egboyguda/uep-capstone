import { Request, Response } from 'express';
import { db } from '../db';
import { academicStandingsTable, gradesTable, studentsTable, subjectsTable, coursesTable, prospectusTable } from '../db/schema';
import { eq, and, sql } from 'drizzle-orm';

// Calculate and fetch GPA & Standings for a specific student for a predefined semester/year
export const getStudentStanding = async (req: Request, res: Response) => {
    try {
        const studentIdContext = req.params.studentId || req.user?.studentId;
        const semester = req.query.semester ? parseInt(req.query.semester as string) : 1;
        const academicYear = req.query.academicYear ? (req.query.academicYear as string) : '2023-2024';

        if (!studentIdContext) {
            return res.status(400).json({ message: 'Student ID is required' });
        }

        const studentId = parseInt(studentIdContext as string);

        // Fetch grades for the particular semester
        const grades = await db.select()
            .from(gradesTable)
            .where(
                and(
                    eq(gradesTable.studentId, studentId),
                    eq(gradesTable.semester, semester),
                    eq(gradesTable.academicYear, academicYear),
                    eq(gradesTable.status, 'submitted') // Or 'approved', depending on when they are included in GPA
                )
            );

        // Calculate automated GPA based on finalCalculatedGrade
        let total = 0;
        let count = 0;
        grades.forEach(g => {
            if (g.finalCalculatedGrade) {
                const val = parseFloat(g.finalCalculatedGrade);
                if (!isNaN(val)) {
                    total += val;
                    count++;
                }
            }
        });

        const calculatedGpa = count > 0 ? (total / count).toFixed(2) : null;

        // See if a standing record exists
        const existingStanding = await db.select().from(academicStandingsTable)
            .where(
                and(
                    eq(academicStandingsTable.studentId, studentId),
                    eq(academicStandingsTable.semester, semester),
                    eq(academicStandingsTable.academicYear, academicYear)
                )
            );

        if (existingStanding.length > 0) {
            // we could automatically update the GPA quietly
            if (calculatedGpa && existingStanding[0].gpa !== calculatedGpa) {
                await db.update(academicStandingsTable)
                    .set({ gpa: calculatedGpa })
                    .where(eq(academicStandingsTable.id, existingStanding[0].id));
                existingStanding[0].gpa = calculatedGpa;
            }
            return res.status(200).json(existingStanding[0]);
        }

        // Return a virtual standing if none exists, or optionally insert one
        return res.status(200).json({
            studentId,
            semester,
            academicYear,
            gpa: calculatedGpa,
            status: 'pending' // Evaluated later by registrar
        });

    } catch (error) {
        console.error('Error fetching academic standing:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

// Evaluate the standing officially (passed, failed, inc, drop)
export const evaluateStanding = async (req: Request, res: Response) => {
    try {
        const { studentId, semester, academicYear, status, gpa } = req.body;
        const evaluatedBy = req.user?.userId;

        if (!studentId || !semester || !academicYear || !status) {
            return res.status(400).json({ message: 'Missing required evaluation fields' });
        }

        const existingStanding = await db.select().from(academicStandingsTable)
            .where(
                and(
                    eq(academicStandingsTable.studentId, parseInt(studentId)),
                    eq(academicStandingsTable.semester, parseInt(semester)),
                    eq(academicStandingsTable.academicYear, academicYear)
                )
            );

        if (existingStanding.length > 0) {
            await db.update(academicStandingsTable)
                .set({ 
                    status,
                    gpa: gpa || existingStanding[0].gpa,
                    evaluatedBy,
                    evaluatedAt: new Date()
                })
                .where(eq(academicStandingsTable.id, existingStanding[0].id));
        } else {
            await db.insert(academicStandingsTable).values({
                studentId: parseInt(studentId),
                semester: parseInt(semester),
                academicYear,
                status,
                gpa: gpa || null,
                evaluatedBy,
                evaluatedAt: new Date()
            });
        }

        return res.status(200).json({ message: 'Academic standing evaluated successfully.' });
    } catch (error) {
        console.error('Error saving academic standing:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

// Fetch full transcript details (all subjects across all semesters for a student)
export const getFullTranscript = async (req: Request, res: Response) => {
    try {
        const studentId = parseInt(req.params.studentId as string);

        const studentProfile = await db.select({
            id: studentsTable.id,
            studentNumber: studentsTable.studentNumber,
            firstName: studentsTable.firstName,
            lastName: studentsTable.lastName,
            program: coursesTable.name
        }).from(studentsTable)
          .innerJoin(coursesTable, eq(studentsTable.courseId, coursesTable.id))
          .where(eq(studentsTable.id, studentId));

        if (studentProfile.length === 0) {
            return res.status(404).json({ message: 'Student not found.' });
        }

        const subjects = await db.select({
            gradeId: gradesTable.id,
            subjectCode: subjectsTable.courseCode,
            subjectName: subjectsTable.name,
            units: subjectsTable.units,
            prelimGrade: gradesTable.prelimGrade,
            midtermGrade: gradesTable.midtermGrade,
            finalGrade: gradesTable.finalGrade,
            finalCalculatedGrade: gradesTable.finalCalculatedGrade,
            semester: gradesTable.semester,
            academicYear: gradesTable.academicYear,
            status: gradesTable.status
        }).from(gradesTable)
          .innerJoin(subjectsTable, eq(gradesTable.subjectId, subjectsTable.id))
          .where(sql`${gradesTable.studentId} = ${studentId} AND ${gradesTable.status} IN ('submitted', 'approved')`);
        
        const standings = await db.select().from(academicStandingsTable).where(eq(academicStandingsTable.studentId, studentId));

        return res.status(200).json({
            student: studentProfile[0],
            grades: subjects,
            standings: standings
        });
    } catch (error) {
        console.error('Error fetching transcript:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

// Fetch progress for student dashboard (Process Tracking)
export const getStudentProgress = async (req: Request, res: Response) => {
    try {
        const studentId = req.user?.studentId;
        if (!studentId) return res.status(400).json({ message: 'Student ID required' });

        const studentProfile = await db.select().from(studentsTable).where(eq(studentsTable.id, studentId));
        if (studentProfile.length === 0) return res.status(404).json({ message: 'Student not found.' });

        const course = await db.select().from(coursesTable).where(eq(coursesTable.id, studentProfile[0].courseId));
        if (course.length === 0) return res.status(404).json({ message: 'Course not found.' });

        const prospectusItems = await db.select().from(prospectusTable).where(eq(prospectusTable.programName, course[0].name));
        const totalSubjects = prospectusItems.length;

        const passedGrades = await db.select().from(gradesTable).where(
            and(
                eq(gradesTable.studentId, studentId),
                eq(gradesTable.remarks, 'passed'),
                eq(gradesTable.status, 'approved')
            )
        );

        const passedSubjectIds = new Set(passedGrades.map(g => g.subjectId));
        const passedSubjectsCount = passedSubjectIds.size;
        const remainingSubjectsCount = Math.max(0, totalSubjects - passedSubjectsCount);

        // Get actual subject details
        const allSubjects = await db.select().from(subjectsTable);
        const subjectMap = new Map(allSubjects.map(s => [s.id, s]));

        // Get prerequisites
        const allPrereqs = await db.select().from(require('../db/schema').prerequisitesTable);
        const prereqMap = new Map<number, number[]>();
        allPrereqs.forEach((p: any) => {
            if (!prereqMap.has(p.subjectId)) prereqMap.set(p.subjectId, []);
            prereqMap.get(p.subjectId)!.push(p.prerequisiteId);
        });

        const passedList = prospectusItems
            .filter(p => passedSubjectIds.has(p.subjectId))
            .map(p => subjectMap.get(p.subjectId));
            
        const remainingList = prospectusItems
            .filter(p => !passedSubjectIds.has(p.subjectId))
            .map(p => {
                const subj = subjectMap.get(p.subjectId);
                const pIds = prereqMap.get(p.subjectId) || [];
                const prereqDetails = pIds.map(id => subjectMap.get(id));
                return { ...subj, prerequisites: prereqDetails.filter(Boolean) };
            });

        return res.status(200).json({
            totalSubjects,
            passedSubjects: passedSubjectsCount,
            remainingSubjects: remainingSubjectsCount,
            percentage: totalSubjects > 0 ? Math.round((passedSubjectsCount / totalSubjects) * 100) : 0,
            passedList: passedList.filter(Boolean),
            remainingList: remainingList.filter(Boolean)
        });
    } catch (error) {
        console.error('Error fetching student progress:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};
