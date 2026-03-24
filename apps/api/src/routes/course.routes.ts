import { Router } from 'express';
import { addProspectus, getStudentSubjects, manageProposedSubject, submitSelfAssessment, getMyStudents, assignInstructorToSubject, getAllSubjects, getInstructorStats } from '../controllers/course.controller';
import { authenticateToken, authorizeRoles } from '../middlewares/auth.middleware';

const router = Router();

// General Course Fetching
router.get('/', authenticateToken, getAllSubjects);

// FREQ 6 (Registrar)
router.post('/prospectus', authenticateToken, authorizeRoles('registrar'), addProspectus);

// FREQ 7 & 8 (Coordinators)
router.get('/student-subjects/:studentId', authenticateToken, authorizeRoles('coordinator'), getStudentSubjects);
router.post('/subjects/proposed', authenticateToken, authorizeRoles('coordinator'), manageProposedSubject);
router.put('/subjects/:subjectId/instructor', authenticateToken, authorizeRoles('coordinator', 'registrar'), assignInstructorToSubject);

// FREQ 9 (Students)
router.post('/self-assessments', authenticateToken, authorizeRoles('student'), submitSelfAssessment);

// Module 6 (Instructors viewing students)
router.get('/my-students', authenticateToken, authorizeRoles('instructor'), getMyStudents);
router.get('/instructor-stats', authenticateToken, authorizeRoles('instructor'), getInstructorStats);

export default router;
