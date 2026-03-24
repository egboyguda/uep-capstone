import { Request, Response } from 'express';
import { db } from '../db';
import { usersTable, studentsTable, studentSubjectsTable, coursesTable } from '../db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

// Module 6: Registrar adding a new student
export const addStudent = async (req: Request, res: Response) => {
    try {
        const { username, password, firstName, lastName, program } = req.body;
        let { studentNumber } = req.body;

        if (!username || !password || !firstName || !lastName || !program) {
            return res.status(400).json({ message: 'Missing required student fields' });
        }

        // Generate studentNumber if not provided (Format: YYYY-XXXXXX)
        if (!studentNumber) {
            const currentYear = new Date().getFullYear();
            const randomID = Math.floor(100000 + Math.random() * 900000); // 6 digit random
            studentNumber = `${currentYear}-${randomID}`;
        }

        // 1. Create a User record
        const passwordHash = await bcrypt.hash(password, 10);
        const newUserRes = await db.insert(usersTable).values({
            username,
            passwordHash,
            role: 'student'
        });

        const userId = newUserRes[0].insertId;

        // Find or create course for program
        let course = await db.select().from(coursesTable).where(eq(coursesTable.code, program));
        let courseId;
        if (course.length === 0) {
            const courseRes = await db.insert(coursesTable).values({ code: program, name: program });
            courseId = courseRes[0].insertId;
        } else {
            courseId = course[0].id;
        }

        // 2. Create the associated Student profile record
        await db.insert(studentsTable).values({
            userId,
            studentNumber,
            firstName,
            lastName,
            courseId
        });

        return res.status(201).json({ message: 'Student registered successfully' });
    } catch (error: any) {
        console.error('Error adding student:', error);
        // Handle unique constraint violations
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: 'Username or Student Number already exists' });
        }
        return res.status(500).json({ message: 'Internal server error while adding student' });
    }
};

// Module 6: Registrar enrolling a student in a class
export const enrollStudent = async (req: Request, res: Response) => {
    try {
        const { studentId, subjectId } = req.body;

        if (!studentId || !subjectId) {
            return res.status(400).json({ message: 'Student ID and Subject ID are required' });
        }

        await db.insert(studentSubjectsTable).values({
            studentId,
            subjectId,
            status: 'added'
        });

        return res.status(201).json({ message: 'Student enrolled successfully' });
    } catch (error: any) {
        console.error('Error enrolling student:', error);
        return res.status(500).json({ message: 'Internal server error while enrolling' });
    }
};
