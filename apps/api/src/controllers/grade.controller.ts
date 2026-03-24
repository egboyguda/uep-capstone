import { Request, Response } from 'express';
import { db } from '../db';
import { gradesTable, studentsTable } from '../db/schema';
import { eq, and } from 'drizzle-orm';

// FREQ 1: Instructors submit grade
export const submitGrade = async (req: Request, res: Response) => {
    try {
        const instructorId = req.user?.userId;
        const { studentId, subjectId, prelimGrade, midtermGrade, finalGrade, remarks } = req.body;

        if (!studentId || !subjectId || !prelimGrade || !midtermGrade || !finalGrade) {
            return res.status(400).json({ message: 'Missing required fields' });
        }

        const prelim = parseFloat(prelimGrade);
        const midterm = parseFloat(midtermGrade);
        const final = parseFloat(finalGrade);
        
        let finalCalculatedGrade = '0.0';
        if (!isNaN(prelim) && !isNaN(midterm) && !isNaN(final)) {
            finalCalculatedGrade = ((prelim + midterm + final) / 3).toFixed(1);
        }

        const existing = await db.select()
            .from(gradesTable)
            .where(
                and(
                    eq(gradesTable.studentId, studentId),
                    eq(gradesTable.subjectId, subjectId)
                )
            );

        if (existing.length > 0) {
            // Update
            await db.update(gradesTable)
                .set({
                    prelimGrade,
                    midtermGrade,
                    finalGrade,
                    finalCalculatedGrade,
                    instructorId: instructorId as number
                })
                .where(eq(gradesTable.id, existing[0].id));
            return res.status(200).json({ message: 'Grade updated successfully' });
        }

        // Insert new
        const newGrade = await db.insert(gradesTable).values({
            studentId,
            subjectId,
            instructorId: instructorId as number,
            prelimGrade,
            midtermGrade,
            finalGrade,
            finalCalculatedGrade,
            remarks: remarks || '',
            status: 'submitted'
        });

        return res.status(201).json({ message: 'Grade submitted successfully', gradeId: newGrade[0].insertId });
    } catch (error) {
        console.error('Error submitting grade:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

// FREQ 2: Instructors view submitted grades and status
export const getInstructorGrades = async (req: Request, res: Response) => {
    try {
        const instructorId = req.user?.userId;

        const grades = await db.select({
            id: gradesTable.id,
            studentId: gradesTable.studentId,
            studentNumber: studentsTable.studentNumber,
            firstName: studentsTable.firstName,
            lastName: studentsTable.lastName,
            subjectId: gradesTable.subjectId,
            prelimGrade: gradesTable.prelimGrade,
            midtermGrade: gradesTable.midtermGrade,
            finalGrade: gradesTable.finalGrade,
            finalCalculatedGrade: gradesTable.finalCalculatedGrade,
            remarks: gradesTable.remarks,
            status: gradesTable.status
        })
        .from(gradesTable)
        .leftJoin(studentsTable, eq(gradesTable.studentId, studentsTable.id))
        .where(eq(gradesTable.instructorId, instructorId as number));

        return res.status(200).json(grades);
    } catch (error) {
        console.error('Error fetching instructor grades:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

// FREQ 3: Higher-ups approve grades
export const approveGrade = async (req: Request, res: Response) => {
    try {
        const idParam = req.params.id as string;

        await db.update(gradesTable)
            .set({
                status: 'approved',
                approvedAt: new Date()
            })
            .where(eq(gradesTable.id, parseInt(idParam)));

        return res.status(200).json({ message: 'Grade approved successfully' });
    } catch (error) {
        console.error('Error approving grade:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

// FREQ 4: Higher-ups view all student grades
export const getAllGrades = async (req: Request, res: Response) => {
    try {
        const grades = await db.select().from(gradesTable);
        return res.status(200).json(grades);
    } catch (error) {
        console.error('Error fetching all grades:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

// FREQ 5: Students view their own grades
export const getStudentGrades = async (req: Request, res: Response) => {
    try {
        const studentId = req.user?.studentId;

        if (!studentId) {
            return res.status(400).json({ message: 'Student ID not found in token' });
        }

        // Usually students should only see 'approved' grades
        const grades = await db.select({
            id: gradesTable.id,
            studentId: gradesTable.studentId,
            subjectId: gradesTable.subjectId,
            subjectName: require('../db/schema').subjectsTable.name,
            prelimGrade: gradesTable.prelimGrade,
            midtermGrade: gradesTable.midtermGrade,
            finalGrade: gradesTable.finalGrade,
            finalCalculatedGrade: gradesTable.finalCalculatedGrade,
            status: gradesTable.status,
            remarks: gradesTable.remarks
        })
            .from(gradesTable)
            .leftJoin(require('../db/schema').subjectsTable, eq(gradesTable.subjectId, require('../db/schema').subjectsTable.id))
            .where(
                and(
                    eq(gradesTable.studentId, studentId),
                    eq(gradesTable.status, 'approved')
                )
            );

        return res.status(200).json(grades);
    } catch (error) {
        console.error('Error fetching student grades:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

// Module 1: Grade Change Requests (Student or Instructor)
export const requestGradeChange = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.userId;
        const gradeIdParam = req.params.id as string;
        const { reason } = req.body;

        if (!reason) {
            return res.status(400).json({ message: 'Reason for grade change is required' });
        }

        await db.insert(require('../db/schema').gradeChangeRequestsTable).values({
            gradeId: parseInt(gradeIdParam),
            requestedBy: userId as number,
            reason: reason,
            status: 'pending'
        });

        return res.status(201).json({ message: 'Grade change request submitted successfully' });
    } catch (error) {
        console.error('Error submitting grade change request:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

// Module 1: Coordinators/Deans reviewing grade change requests
export const getGradeChangeRequests = async (req: Request, res: Response) => {
    try {
        const requests = await db.select().from(require('../db/schema').gradeChangeRequestsTable);
        return res.status(200).json(requests);
    } catch (error) {
        console.error('Error fetching grade change requests:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

// Module 1: Coordinators/Deans resolving a grade change request
export const resolveGradeChangeRequest = async (req: Request, res: Response) => {
    try {
        const idParam = req.params.id as string;
        const { status } = req.body;

        if (!['approved', 'rejected'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status. Must be approved or rejected.' });
        }

        await db.update(require('../db/schema').gradeChangeRequestsTable)
            .set({
                status: status,
                resolvedAt: new Date()
            })
            .where(eq(require('../db/schema').gradeChangeRequestsTable.id, parseInt(idParam)));

        // Optionally, if 'approved', we might want to also update the actual grade value.
        // For now, tracking the request resolution is sufficient.

        return res.status(200).json({ message: `Grade change request ${status} successfully` });
    } catch (error) {
        console.error('Error resolving grade change request:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};
