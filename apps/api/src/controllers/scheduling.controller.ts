import { Request, Response } from 'express';
import { db } from '../db';
import { studentClassesTable, subjectsTable, usersTable, studentsTable } from '../db/schema';
import { eq, and, isNull, isNotNull } from 'drizzle-orm';

// ---------------------------------------------------------
// 1. CLASS MANAGEMENT (CRUD)
// Template rows have studentId = NULL
// ---------------------------------------------------------

export const getClasses = async (req: Request, res: Response) => {
    try {
        // Get only template rows (studentId IS NULL) = class definitions
        const classes = await db.select({
            id: studentClassesTable.id,
            subjectId: studentClassesTable.subjectId,
            subjectName: subjectsTable.name,
            subjectCode: subjectsTable.courseCode,
            instructorId: studentClassesTable.instructorId,
            instructorName: usersTable.username,
            advisorId: studentClassesTable.advisorId,
            sectionCode: studentClassesTable.sectionCode,
            room: studentClassesTable.room,
            schedule: studentClassesTable.schedule,
        })
        .from(studentClassesTable)
        .leftJoin(subjectsTable, eq(studentClassesTable.subjectId, subjectsTable.id))
        .leftJoin(usersTable, eq(studentClassesTable.instructorId, usersTable.id))
        .where(isNull(studentClassesTable.studentId));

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

        // Insert a template row (studentId = null)
        await db.insert(studentClassesTable).values({
            studentId: null,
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

        // First get the template row to find its sectionCode for updating enrollment rows too
        const templateRow = await db.select().from(studentClassesTable).where(eq(studentClassesTable.id, parseInt(id as string)));
        if (templateRow.length === 0) {
            return res.status(404).json({ message: 'Class not found' });
        }
        const oldSectionCode = templateRow[0].sectionCode;

        const updateData: any = {
            instructorId: instructorId ? parseInt(instructorId) : null,
            advisorId: advisorId ? parseInt(advisorId) : null,
            sectionCode,
            room,
            schedule
        };
        if (subjectId) updateData.subjectId = parseInt(subjectId);

        // Update the template row
        await db.update(studentClassesTable).set(updateData)
            .where(eq(studentClassesTable.id, parseInt(id as string)));

        // Also update all enrollment rows that share the old sectionCode
        await db.update(studentClassesTable).set(updateData)
            .where(and(
                eq(studentClassesTable.sectionCode, oldSectionCode),
                isNotNull(studentClassesTable.studentId)
            ));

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

        // Get the template row to find sectionCode
        const templateRow = await db.select().from(studentClassesTable).where(eq(studentClassesTable.id, classId));
        if (templateRow.length === 0) {
            return res.status(404).json({ message: 'Class not found' });
        }

        // Delete ALL rows with this sectionCode (template + enrollments)
        await db.delete(studentClassesTable).where(eq(studentClassesTable.sectionCode, templateRow[0].sectionCode));

        return res.status(200).json({ message: 'Class deleted successfully' });
    } catch (error) {
        console.error('Delete class error:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

// ---------------------------------------------------------
// 2. STUDENT ENROLLMENT
// ---------------------------------------------------------

export const getClassStudents = async (req: Request, res: Response) => {
    try {
        const { classId } = req.params;

        // First find the template row to get its sectionCode
        const templateRow = await db.select().from(studentClassesTable).where(eq(studentClassesTable.id, parseInt(classId as string)));
        if (templateRow.length === 0) {
            return res.status(200).json([]);
        }

        // Get all enrollment rows (studentId IS NOT NULL) with matching sectionCode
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
        .where(and(
            eq(studentClassesTable.sectionCode, templateRow[0].sectionCode),
            isNotNull(studentClassesTable.studentId)
        ));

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

        // Get the template row to copy class config from
        const templateRow = await db.select().from(studentClassesTable).where(
            and(
                eq(studentClassesTable.id, parsedClassId),
                isNull(studentClassesTable.studentId)
            )
        );

        if (templateRow.length === 0) {
            return res.status(404).json({ message: 'Class not found' });
        }

        const classConfig = templateRow[0];

        // Check if already enrolled to prevent duplicates
        const existing = await db.select().from(studentClassesTable).where(
            and(
                eq(studentClassesTable.sectionCode, classConfig.sectionCode),
                eq(studentClassesTable.studentId, parsedStudentId)
            )
        );

        if (existing.length > 0) {
            return res.status(400).json({ message: 'Student is already enrolled in this class' });
        }

        // Copy class config into a new enrollment row with the student's ID
        await db.insert(studentClassesTable).values({
            studentId: parsedStudentId,
            subjectId: classConfig.subjectId,
            instructorId: classConfig.instructorId,
            advisorId: classConfig.advisorId,
            sectionCode: classConfig.sectionCode,
            room: classConfig.room,
            schedule: classConfig.schedule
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
