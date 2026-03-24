import { Request, Response } from 'express';
import { db } from '../db';
import { classesTable, studentClassesTable, subjectsTable, usersTable, studentsTable, prerequisitesTable, gradesTable } from '../db/schema';
import { eq, or, and } from 'drizzle-orm';

// ---------------------------------------------------------
// 1. CLASS MANAGEMENT (CRUD)
// ---------------------------------------------------------

export const getClasses = async (req: Request, res: Response) => {
    try {
        const classes = await db.select({
            id: classesTable.id,
            subjectId: classesTable.subjectId,
            subjectName: subjectsTable.name,
            subjectCode: subjectsTable.courseCode,
            instructorId: classesTable.instructorId,
            instructorName: usersTable.username,
            advisorId: classesTable.advisorId,
            sectionCode: classesTable.sectionCode,
            room: classesTable.room,
            schedule: classesTable.schedule,
        })
        .from(classesTable)
        .leftJoin(subjectsTable, eq(classesTable.subjectId, subjectsTable.id))
        .leftJoin(usersTable, eq(classesTable.instructorId, usersTable.id));

        // We fetch advisor names in a separate map to avoid complex multiple joins on the same usersTable
        const advisors = await db.select({ id: usersTable.id, username: usersTable.username }).from(usersTable);
        const advisorMap = Object.fromEntries(advisors.map(a => [a.id, a.username]));

        const formattedClasses = classes.map(c => ({
            ...c,
            advisorName: c.advisorId ? advisorMap[c.advisorId] : null
        }));

        return res.status(200).json(formattedClasses);
    } catch (error) {
        console.error('Fetch classes error:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

export const createClass = async (req: Request, res: Response) => {
    try {
        const { subjectId, instructorId, advisorId, sectionCode, room, schedule } = req.body;

        if (!subjectId || !sectionCode) {
            return res.status(400).json({ message: 'Subject and Section Code are required' });
        }

        await db.insert(classesTable).values({
            subjectId: parseInt(subjectId),
            instructorId: instructorId ? parseInt(instructorId) : null,
            advisorId: advisorId ? parseInt(advisorId) : null,
            sectionCode,
            room,
            schedule
        });

        return res.status(201).json({ message: 'Class created successfully' });
    } catch (error) {
        console.error('Create class error:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

export const updateClass = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { subjectId, instructorId, advisorId, sectionCode, room, schedule } = req.body;

        await db.update(classesTable).set({
            subjectId: subjectId ? parseInt(subjectId) : undefined,
            instructorId: instructorId ? parseInt(instructorId) : null,
            advisorId: advisorId ? parseInt(advisorId) : null,
            sectionCode,
            room,
            schedule
        }).where(eq(classesTable.id, parseInt(id as string)));

        return res.status(200).json({ message: 'Class updated successfully' });
    } catch (error) {
        console.error('Update class error:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

export const deleteClass = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const classId = parseInt(id as string);

        // Remove all students enrolled in this class first to prevent FK constraint errors
        await db.delete(studentClassesTable).where(eq(studentClassesTable.classId, classId));
        await db.delete(classesTable).where(eq(classesTable.id, classId));

        return res.status(200).json({ message: 'Class deleted successfully' });
    } catch (error) {
        console.error('Delete class error:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

// ---------------------------------------------------------
// 2. STUDENT ENROLLMENT & PREREQUISITE VALIDATION
// ---------------------------------------------------------

export const getClassStudents = async (req: Request, res: Response) => {
    try {
        const { classId } = req.params;

        const students = await db.select({
            enrollmentId: studentClassesTable.id,
            studentId: studentsTable.id,
            studentNumber: studentsTable.studentNumber,
            firstName: studentsTable.firstName,
            lastName: studentsTable.lastName,
            enrolledAt: studentClassesTable.enrolledAt
        })
        .from(studentClassesTable)
        .innerJoin(studentsTable, eq(studentClassesTable.studentId, studentsTable.id))
        .where(eq(studentClassesTable.classId, parseInt(classId as string)));

        return res.status(200).json(students);
    } catch (error) {
        console.error('Fetch class students error:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

export const assignStudentToClass = async (req: Request, res: Response) => {
    try {
        const { classId, studentId } = req.body;

        if (!classId || !studentId) {
            return res.status(400).json({ message: 'Class ID and Student ID are required' });
        }

        const parsedClassId = parseInt(classId);
        const parsedStudentId = parseInt(studentId);

        // 1. Fetch Class to determine the Target Subject
        const targetClass = await db.select().from(classesTable).where(eq(classesTable.id, parsedClassId));
        if (targetClass.length === 0) return res.status(404).json({ message: 'Class not found' });
        const targetSubjectId = targetClass[0].subjectId;

        // 2. Fetch Prerequisites for the Target Subject
        const prerequisites = await db.select().from(prerequisitesTable).where(eq(prerequisitesTable.subjectId, targetSubjectId));

        // 3. Evaluate Prerequisites against Grades
        if (prerequisites.length > 0) {
            // Find all APPROVED grades for this student
            const studentGrades = await db.select().from(gradesTable).where(
                and(
                    eq(gradesTable.studentId, parsedStudentId),
                    eq(gradesTable.status, 'approved')
                )
            );

            for (const prereq of prerequisites) {
                // Check if the student has a passing grade for this specific prerequisite
                const gradeEntry = studentGrades.find(g => g.subjectId === prereq.prerequisiteId);

                // Assuming passing grades are numerical 1.0 to 3.0, and 5.0 is failing. INC / DRP are also failing.
                // We will do a generic check: Grade must exist and must not be 5.0, INC, or DRP.
                if (!gradeEntry) {
                    return res.status(403).json({ message: 'Enrollment Rejected: Student has not taken a required prerequisite.' });
                }

                const val = parseFloat(gradeEntry.finalCalculatedGrade || '5.0');
                if (isNaN(val) || val > 3.0) { // Fails numeric grades > 3.0 (e.g. 5.0) and non-numeric like 'INC' / 'DRP'
                    return res.status(403).json({ message: `Enrollment Rejected: Student failed or has incomplete grade in a prerequisite subject.` });
                }
            }
        }

        // 4. Enroll Student if Validation Passes
        // Check if already enrolled to prevent duplicates
        const existing = await db.select().from(studentClassesTable).where(
            and(
                eq(studentClassesTable.classId, parsedClassId),
                eq(studentClassesTable.studentId, parsedStudentId)
            )
        );

        if (existing.length > 0) {
            return res.status(400).json({ message: 'Student is already enrolled in this class' });
        }

        await db.insert(studentClassesTable).values({
            classId: parsedClassId,
            studentId: parsedStudentId
        });

        return res.status(201).json({ message: 'Student successfully enrolled in class' });
    } catch (error) {
        console.error('Assign student error:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

export const removeStudentFromClass = async (req: Request, res: Response) => {
    try {
        const { enrollmentId } = req.params;

        await db.delete(studentClassesTable).where(eq(studentClassesTable.id, parseInt(enrollmentId as string)));

        return res.status(200).json({ message: 'Student removed from class successfully' });
    } catch (error) {
        console.error('Remove student error:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};
