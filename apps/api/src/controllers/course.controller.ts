import { Request, Response } from 'express';
import { db } from '../db';
import { prospectusTable, studentSubjectsTable, subjectsTable, selfAssessmentsTable, studentsTable, coursesTable, classesTable, studentClassesTable } from '../db/schema';
import { eq, and, sql } from 'drizzle-orm';

// FREQ 6: Registrar manage course prospectus
export const addProspectus = async (req: Request, res: Response) => {
    try {
        const { programName, subjectId } = req.body;
        await db.insert(prospectusTable).values({ programName, subjectId });
        return res.status(201).json({ message: 'Prospectus item added successfully' });
    } catch (error) {
        console.error('Error adding to prospectus:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

// Fetch all subjects for dropdowns
export const getAllSubjects = async (req: Request, res: Response) => {
    try {
        const subjects = await db.select().from(subjectsTable);
        return res.status(200).json(subjects);
    } catch (error) {
        console.error('Error fetching subjects:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

// FREQ 7: Coordinators assess student subjects
export const getStudentSubjects = async (req: Request, res: Response) => {
    try {
        const studentIdParam = req.params.studentId as string;
        const subjects = await db.select()
            .from(studentSubjectsTable)
            .where(eq(studentSubjectsTable.studentId, parseInt(studentIdParam)));
        return res.status(200).json(subjects);
    } catch (error) {
        console.error('Error fetching student subjects:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

// FREQ 8: Coordinators add/remove/force add proposed subjects
export const manageProposedSubject = async (req: Request, res: Response) => {
    try {
        const { studentId, subjectId, action } = req.body; // action: 'add', 'remove', 'force_add'

        if (!['added', 'removed', 'force_added'].includes(action)) {
            return res.status(400).json({ message: "Invalid action. Use 'added', 'removed', or 'force_added'." });
        }

        // Check if the subject is proposed
        const subjectResult = await db.select().from(subjectsTable).where(eq(subjectsTable.id, parseInt(subjectId)));

        if (subjectResult.length === 0 || !subjectResult[0].isProposed) {
            return res.status(400).json({ message: 'Subject is not in proposed list' });
        }

        await db.insert(studentSubjectsTable)
            .values({
                studentId: parseInt(studentId),
                subjectId: parseInt(subjectId),
                status: action as "added" | "removed" | "force_added"
            });

        return res.status(200).json({ message: `Subject successfully marked as ${action}` });
    } catch (error) {
        console.error('Error managing subject:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

// FREQ 9: Students submitting self-assessments
export const submitSelfAssessment = async (req: Request, res: Response) => {
    try {
        const studentId = req.user?.studentId;
        const { remarks } = req.body;

        if (!studentId) {
            return res.status(400).json({ message: 'Student ID missing from request' });
        }

        await db.insert(selfAssessmentsTable).values({ studentId, remarks });

        return res.status(201).json({ message: 'Self-assessment submitted successfully' });
    } catch (error) {
        console.error('Error submitting self-assessment:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

// Module 6: Instructors fetching students in their assigned classes
export const getMyStudents = async (req: Request, res: Response) => {
    try {
        const instructorId = req.user?.userId;

        const students = await db.select({
            studentId: studentsTable.id,
            studentNumber: studentsTable.studentNumber,
            firstName: studentsTable.firstName,
            lastName: studentsTable.lastName,
            program: coursesTable.name,
            subjectId: subjectsTable.id,
            courseCode: subjectsTable.courseCode,
            status: sql`'enrolled'`
        })
            .from(studentClassesTable)
            .innerJoin(classesTable, eq(studentClassesTable.classId, classesTable.id))
            .innerJoin(subjectsTable, eq(classesTable.subjectId, subjectsTable.id))
            .innerJoin(studentsTable, eq(studentClassesTable.studentId, studentsTable.id))
            .leftJoin(coursesTable, eq(studentsTable.courseId, coursesTable.id))
            .where(eq(classesTable.instructorId, instructorId as number));

        return res.status(200).json(students);
    } catch (error) {
        console.error('Error fetching my students:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

// Coordinator assigning an instructor to a subject
export const assignInstructorToSubject = async (req: Request, res: Response) => {
    try {
        const subjectIdParam = req.params.subjectId as string;
        const { instructorId } = req.body;

        if (!instructorId) {
            return res.status(400).json({ message: 'Instructor ID is required' });
        }

        await db.update(subjectsTable)
            .set({ instructorId: parseInt(instructorId) })
            .where(eq(subjectsTable.id, parseInt(subjectIdParam)));

        return res.status(200).json({ message: 'Instructor assigned successfully' });
    } catch (error) {
        console.error('Error assigning instructor:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

export const getInstructorStats = async (req: Request, res: Response) => {
    try {
        const instructorId = req.user?.userId;
        
        const classesResult = await db.select({ subjectId: classesTable.subjectId })
            .from(classesTable)
            .where(eq(classesTable.instructorId, instructorId as number));
            
        const uniqueSubjects = new Set(classesResult.map(c => c.subjectId));

        const myStudents = await db.select({
                studentId: studentClassesTable.studentId,
            })
            .from(studentClassesTable)
            .innerJoin(classesTable, eq(studentClassesTable.classId, classesTable.id))
            .where(eq(classesTable.instructorId, instructorId as number));
        
        const uniqueStudents = new Set(myStudents.map(s => s.studentId));

        return res.status(200).json({
            totalSubjects: uniqueSubjects.size,
            totalStudents: uniqueStudents.size
        });
    } catch (error) {
        console.error('Error fetching instructor stats:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};
