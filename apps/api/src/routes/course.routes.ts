import { Router } from 'express';
import { getStudentSubjects, manageProposedSubject, getMyStudents, assignInstructorToSubject, getAllSubjects, getInstructorStats } from '../controllers/course.controller';
import { authenticateToken, authorizeRoles } from '../middlewares/auth.middleware';

const router = Router();

// General Course Fetching
router.get('/', authenticateToken, getAllSubjects);

// FREQ 7 & 8 (Coordinators)
router.get('/student-subjects/:studentId', authenticateToken, authorizeRoles('coordinator'), getStudentSubjects);
router.post('/subjects/proposed', authenticateToken, authorizeRoles('coordinator'), manageProposedSubject);
router.put('/subjects/:subjectId/instructor', authenticateToken, authorizeRoles('coordinator', 'registrar'), assignInstructorToSubject);

// Module 6 (Instructors viewing students)
router.get('/my-students', authenticateToken, authorizeRoles('instructor'), getMyStudents);
router.get('/instructor-stats', authenticateToken, authorizeRoles('instructor'), getInstructorStats);

export default router;
