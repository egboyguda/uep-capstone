import { Request, Response } from 'express';
import { db } from '../db';
import { coursesTable, subjectsTable, prerequisitesTable } from '../db/schema';
import { eq } from 'drizzle-orm';

// --- COURSES ---

export const getCourses = async (req: Request, res: Response) => {
    try {
        const courses = await db.select().from(coursesTable);
        res.status(200).json(courses);
    } catch (error) {
        console.error('Fetch courses error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const createCourse = async (req: Request, res: Response) => {
    try {
        const { code, name } = req.body;
        if (!code || !name) return res.status(400).json({ message: 'Code and name are required' });

        await db.insert(coursesTable).values({ code, name });
        res.status(201).json({ message: 'Course created successfully' });
    } catch (error) {
        console.error('Create course error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const updateCourse = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { code, name } = req.body;
        
        await db.update(coursesTable)
            .set({ code, name })
            .where(eq(coursesTable.id, parseInt(id as string)));
            
        res.status(200).json({ message: 'Course updated' });
    } catch (error) {
        console.error('Update course error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const deleteCourse = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        await db.delete(coursesTable).where(eq(coursesTable.id, parseInt(id as string)));
        res.status(200).json({ message: 'Course deleted' });
    } catch (error) {
        console.error('Delete course error:', error);
        res.status(500).json({ message: 'Internal server error. Ensure no subjects rely on this course.' });
    }
};

// --- SUBJECTS ---

export const getSubjects = async (req: Request, res: Response) => {
    try {
        const subjects = await db.select().from(subjectsTable);
        res.status(200).json(subjects);
    } catch (error) {
        console.error('Fetch subjects error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const createSubject = async (req: Request, res: Response) => {
    try {
        const { courseId, courseCode, name, units } = req.body;
        if (!courseId || !courseCode || !name || units === undefined) {
            return res.status(400).json({ message: 'courseId, courseCode, name, and units are required' });
        }

        await db.insert(subjectsTable).values({ courseId, courseCode, name, units });
        res.status(201).json({ message: 'Subject created successfully' });
    } catch (error) {
        console.error('Create subject error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const updateSubject = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { courseId, courseCode, name, units } = req.body;
        
        await db.update(subjectsTable)
            .set({ courseId, courseCode, name, units })
            .where(eq(subjectsTable.id, parseInt(id as string)));
            
        res.status(200).json({ message: 'Subject updated' });
    } catch (error) {
        console.error('Update subject error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const deleteSubject = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        // Need to delete prerequisites reliant on this subject first
        await db.delete(prerequisitesTable).where(eq(prerequisitesTable.subjectId, parseInt(id as string)));
        await db.delete(prerequisitesTable).where(eq(prerequisitesTable.prerequisiteId, parseInt(id as string)));
        
        await db.delete(subjectsTable).where(eq(subjectsTable.id, parseInt(id as string)));
        res.status(200).json({ message: 'Subject deleted' });
    } catch (error) {
        console.error('Delete subject error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// --- PREREQUISITES ---

export const getPrerequisites = async (req: Request, res: Response) => {
    try {
        // Here we could join to get names, but letting frontend match IDs to subjects list works too.
        const prerequisites = await db.select().from(prerequisitesTable);
        res.status(200).json(prerequisites);
    } catch (error) {
        console.error('Fetch prerequisites error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const addPrerequisite = async (req: Request, res: Response) => {
    try {
        const { subjectId, prerequisiteIds } = req.body;
        
        if (!subjectId || !Array.isArray(prerequisiteIds) || prerequisiteIds.length === 0) {
            return res.status(400).json({ message: 'subjectId and prerequisiteIds (array) are required' });
        }
        
        if (prerequisiteIds.includes(parseInt(subjectId as string))) {
            return res.status(400).json({ message: 'A subject cannot be its own prerequisite' });
        }

        const existing = await db.select().from(prerequisitesTable)
            .where(eq(prerequisitesTable.subjectId, parseInt(subjectId as string)));
            
        const existingIds = existing.map(p => p.prerequisiteId);

        const newPrereqs = prerequisiteIds.filter(id => !existingIds.includes(id));
        
        if (newPrereqs.length > 0) {
            const valuesToInsert = newPrereqs.map(pId => ({
                subjectId: parseInt(subjectId as string),
                prerequisiteId: pId
            }));
            await db.insert(prerequisitesTable).values(valuesToInsert);
        }

        res.status(201).json({ message: 'Prerequisites mapped successfully' });
    } catch (error) {
        console.error('Add prerequisite error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const removePrerequisite = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        await db.delete(prerequisitesTable).where(eq(prerequisitesTable.id, parseInt(id as string)));
        res.status(200).json({ message: 'Prerequisite unmapped' });
    } catch (error) {
        console.error('Remove prerequisite error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};


