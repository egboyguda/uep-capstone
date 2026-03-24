import { Request, Response } from 'express';
import { db } from '../db';
import { usersTable, studentsTable, coursesTable } from '../db/schema';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { eq, sql } from 'drizzle-orm';

const MAX_LOGIN_ATTEMPTS = 5;
const LOCK_TIME_MS = 15 * 60 * 1000; // 15 minutes

export const login = async (req: Request, res: Response) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ message: 'Username and password are required' });
        }

        // Find user
        const userResult = await db.select().from(usersTable).where(eq(usersTable.username, username));
        const user = userResult[0];

        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        // Check if account is locked
        if (user.lockedUntil && new Date(user.lockedUntil).getTime() > Date.now()) {
            return res.status(403).json({
                message: 'Account is temporarily locked due to multiple failed login attempts. Please try again later.'
            });
        }

        // Verify password
        const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

        if (!isPasswordValid) {
            const newAttempts = (user.loginAttempts || 0) + 1;
            let updateData: any = { loginAttempts: newAttempts };

            // Lock account if MAX_LOGIN_ATTEMPTS reached (FREQ 13)
            if (newAttempts >= MAX_LOGIN_ATTEMPTS) {
                updateData.lockedUntil = new Date(Date.now() + LOCK_TIME_MS);
            }

            await db.update(usersTable).set(updateData).where(eq(usersTable.id, user.id));

            return res.status(401).json({ message: 'Invalid credentials' });
        }

        // Successful login - reset attempts
        await db.update(usersTable)
            .set({ loginAttempts: 0, lockedUntil: null })
            .where(eq(usersTable.id, user.id));

        // For students, fetch studentId to include in payload
        let studentId = null;
        if (user.role === 'student') {
            const studentResult = await db.select().from(studentsTable).where(eq(studentsTable.userId, user.id));
            if (studentResult.length > 0) {
                studentId = studentResult[0].id;
            }
        }

        // Generate JWT token
        const token = jwt.sign(
            {
                userId: user.id,
                role: user.role,
                studentId: studentId
            },
            process.env.JWT_SECRET as string,
            { expiresIn: '8h' }
        );

        return res.status(200).json({
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                username: user.username,
                role: user.role,
                studentId: studentId
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

// Fetch users by role (for dropdowns)
export const getUsersByRole = async (req: Request, res: Response) => {
    try {
        const { role } = req.query;
        if (!role) {
            return res.status(400).json({ message: 'Role query parameter is required' });
        }

        let users;
        if (role === 'student') {
            // For students we want the student table data primarily
            users = await db.select({
                id: studentsTable.id,
                userId: studentsTable.userId,
                studentNumber: studentsTable.studentNumber,
                firstName: studentsTable.firstName,
                lastName: studentsTable.lastName,
                courseId: studentsTable.courseId,
                program: coursesTable.code,
                role: usersTable.role
            })
                .from(studentsTable)
                .innerJoin(usersTable, eq(studentsTable.userId, usersTable.id))
                .leftJoin(coursesTable, eq(studentsTable.courseId, coursesTable.id));
        } else {
            users = await db.select({
                id: usersTable.id,
                username: usersTable.username,
                role: usersTable.role
            })
                .from(usersTable)
                .where(eq(usersTable.role, role as "student" | "instructor" | "coordinator" | "registrar" | "dean" | "vice_dean" | "vpaa"));
        }

        return res.status(200).json(users);
    } catch (error) {
        console.error('Fetching users error:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

// Fetch system stats
export const getStats = async (req: Request, res: Response) => {
    try {
        const studentCountResult = await db.select({ count: sql`count(*)` }).from(studentsTable);
        const usersCountResult = await db.select({ count: sql`count(*)` }).from(usersTable);
        
        return res.status(200).json({
            students: studentCountResult[0].count,
            users: usersCountResult[0].count,
        });
    } catch (error) {
        console.error('Fetching stats error:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};
