import { Request, Response } from 'express';
import { db } from '../db';
import { usersTable, studentsTable, coursesTable, prospectusTable, gradesTable } from '../db/schema';
import { eq, and } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

// Get all users in the system
export const getAllUsers = async (req: Request, res: Response) => {
    try {
        const users = await db.select({
            id: usersTable.id,
            username: usersTable.username,
            role: usersTable.role,
            createdAt: usersTable.createdAt,
            loginAttempts: usersTable.loginAttempts
        }).from(usersTable);
        
        return res.status(200).json(users);
    } catch (error) {
        console.error('Fetch all users error:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

// Get single user details (including student info if applicable)
export const getUserById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const userId = parseInt(id as string);

        const user = await db.select({
            id: usersTable.id,
            username: usersTable.username,
            role: usersTable.role,
            createdAt: usersTable.createdAt,
            loginAttempts: usersTable.loginAttempts,
        }).from(usersTable).where(eq(usersTable.id, userId));

        if (user.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }

        const userData: any = { ...user[0] };

        // Fetch student specifics if role is student
        if (userData.role === 'student') {
            const studentInfo = await db.select({
                studentId: studentsTable.id,
                studentNumber: studentsTable.studentNumber,
                courseName: coursesTable.name
            })
            .from(studentsTable)
            .leftJoin(coursesTable, eq(studentsTable.courseId, coursesTable.id))
            .where(eq(studentsTable.userId, userId));

            if (studentInfo.length > 0) {
                userData.studentNumber = studentInfo[0].studentNumber;
                userData.courseName = studentInfo[0].courseName;

                try {
                    const prospectusItems = await db.select().from(prospectusTable).where(eq(prospectusTable.programName, studentInfo[0].courseName!));
                    const totalSubjects = prospectusItems.length;

                    const passedGrades = await db.select().from(gradesTable).where(
                        and(
                            eq(gradesTable.studentId, studentInfo[0].studentId),
                            eq(gradesTable.remarks, 'passed'),
                            eq(gradesTable.status, 'approved')
                        )
                    );

                    const passedSubjectIds = new Set(passedGrades.map(g => g.subjectId));
                    const passedSubjectsCount = passedSubjectIds.size;
                    const remainingSubjectsCount = Math.max(0, totalSubjects - passedSubjectsCount);

                    // Get actual subject details
                    const allSubjects = await db.select().from(require('../db/schema').subjectsTable);
                    const subjectMap = new Map(allSubjects.map((s: any) => [s.id, s]));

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

                    userData.progress = {
                        totalSubjects,
                        passedSubjects: passedSubjectsCount,
                        remainingSubjects: remainingSubjectsCount,
                        percentage: totalSubjects > 0 ? Math.round((passedSubjectsCount / totalSubjects) * 100) : 0,
                        passedList: passedList.filter(Boolean),
                        remainingList: remainingList.filter(Boolean)
                    };
                } catch (e) {
                    console.error('Error fetching student progress for admin', e);
                }
            }
        }

        return res.status(200).json(userData);
    } catch (error) {
        console.error('Fetch user by ID error:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

// Create a new user account directly via the Super Admin
export const createUser = async (req: Request, res: Response) => {
    try {
        const { username, password, role } = req.body;

        if (!username || !password || !role) {
            return res.status(400).json({ message: 'Username, password and role are required' });
        }

        const existingUser = await db.select().from(usersTable).where(eq(usersTable.username, username));
        if (existingUser.length > 0) {
            return res.status(400).json({ message: 'Username already exists' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await db.insert(usersTable).values({
            username,
            passwordHash: hashedPassword,
            role
        });

        return res.status(201).json({ message: 'User created successfully' });
    } catch (error) {
        console.error('Create user error:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

// Update an existing user
export const updateUser = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { username, password, role } = req.body;
        
        const updateData: any = {};
        if (username) updateData.username = username;
        if (role) updateData.role = role;
        if (password) {
            updateData.passwordHash = await bcrypt.hash(password, 10);
        }

        await db.update(usersTable)
            .set(updateData)
            .where(eq(usersTable.id, parseInt(id as string)));

        return res.status(200).json({ message: 'User updated successfully' });
    } catch (error) {
        console.error('Update user error:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

// Delete a user
export const deleteUser = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const userId = parseInt(id as string);

        // Optional logic: Protect super_admin from being easily deleted 
        const userToDelete = await db.select().from(usersTable).where(eq(usersTable.id, userId));
        if (userToDelete.length > 0 && userToDelete[0].role === 'super_admin') {
             return res.status(403).json({ message: 'Cannot delete super_admin accounts here.' });
        }

        // Before deleting the user, we must delete any foreign key constraints relying on usersTable
        await db.delete(studentsTable).where(eq(studentsTable.userId, userId));
        await db.delete(usersTable).where(eq(usersTable.id, userId));

        return res.status(200).json({ message: 'User deleted successfully' });
    } catch (error) {
        console.error('Delete user error:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

// Register a new student
export const registerStudent = async (req: Request, res: Response) => {
    try {
        const { firstName, lastName, courseId, dateOfBirth, gender, contactNumber, address } = req.body;

        if (!firstName || !lastName || !courseId) {
            return res.status(400).json({ message: 'First Name, Last Name, and Course are required' });
        }

        // Generate a unique student number: STU-YYYY-[Random 4-digits]
        const year = new Date().getFullYear();
        const randStr = Math.floor(1000 + Math.random() * 9000).toString();
        const studentNumber = `STU-${year}-${randStr}`;

        // Create base user account (username config: firstname.lastname)
        const usernameBase = `${firstName.toLowerCase()}.${lastName.toLowerCase()}`.replace(/\s+/g, '');
        const hashedPassword = await bcrypt.hash('student123', 10);
        
        let finalUsername = usernameBase;
        const existingUsers = await db.select().from(usersTable).where(eq(usersTable.username, finalUsername));
        if (existingUsers.length > 0) {
            finalUsername = `${usernameBase}${Math.floor(10 + Math.random() * 90)}`;
        }

        const insertUser = await db.insert(usersTable).values({
            username: finalUsername,
            passwordHash: hashedPassword,
            role: 'student'
        });
        
        const userId = insertUser[0].insertId;

        await db.insert(studentsTable).values({
            userId,
            studentNumber,
            firstName,
            lastName,
            courseId: parseInt(courseId),
            dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
            gender: gender || null,
            contactNumber: contactNumber || null,
            address: address || null
        });

        return res.status(201).json({ 
            message: 'Student registered successfully', 
            studentNumber, 
            username: finalUsername,
            defaultPassword: 'student123'
        });
    } catch (error) {
        console.error('Register student error:', error);
        return res.status(500).json({ message: 'Internal server error. Registration failed.' });
    }
};
