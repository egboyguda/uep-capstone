import { Router } from 'express';
import { 
    getCourses, createCourse, updateCourse, deleteCourse,
    getSubjects, createSubject, updateSubject, deleteSubject,
    getPrerequisites, addPrerequisite, removePrerequisite
} from '../controllers/curriculum.controller';

const router = Router();

// Courses
router.get('/courses', getCourses);
router.post('/courses', createCourse);
router.put('/courses/:id', updateCourse);
router.delete('/courses/:id', deleteCourse);

// Subjects
router.get('/subjects', getSubjects);
router.post('/subjects', createSubject);
router.put('/subjects/:id', updateSubject);
router.delete('/subjects/:id', deleteSubject);

// Prerequisites
router.get('/prerequisites', getPrerequisites);
router.post('/prerequisites', addPrerequisite);
router.delete('/prerequisites/:id', removePrerequisite);

export default router;
