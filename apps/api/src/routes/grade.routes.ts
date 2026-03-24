import { Router } from 'express';
import { submitGrade, getInstructorGrades, approveGrade, getAllGrades, getStudentGrades, requestGradeChange, getGradeChangeRequests, resolveGradeChangeRequest } from '../controllers/grade.controller';
import { authenticateToken, authorizeRoles } from '../middlewares/auth.middleware';

const router = Router();

// Endpoints for Instructors (FREQ 1, 2)
router.post('/', authenticateToken, authorizeRoles('instructor'), submitGrade);
router.get('/instructor', authenticateToken, authorizeRoles('instructor'), getInstructorGrades);

// Endpoints for Higher-ups (FREQ 3, 4)
// Allowed roles: coordinator, vice_dean, dean, vpaa
const higherUps = ['coordinator', 'vice_dean', 'dean', 'vpaa'];
router.put('/:id/approve', authenticateToken, authorizeRoles(...higherUps), approveGrade);
router.get('/', authenticateToken, authorizeRoles(...higherUps), getAllGrades);

// Endpoint for Students (FREQ 5)
router.get('/student', authenticateToken, authorizeRoles('student'), getStudentGrades);

// Endpoints for Grade Change Requests (Module 1 additions)
router.post('/:id/change-requests', authenticateToken, authorizeRoles('student', 'instructor'), requestGradeChange);
router.get('/change-requests', authenticateToken, authorizeRoles(...higherUps), getGradeChangeRequests);
router.put('/change-requests/:id/resolve', authenticateToken, authorizeRoles(...higherUps), resolveGradeChangeRequest);

export default router;
