import { Router } from 'express';
import { getStudentStanding, evaluateStanding, getFullTranscript, getStudentProgress } from '../controllers/standing.controller';
import { authenticateToken, authorizeRoles } from '../middlewares/auth.middleware';

const router = Router();

// Used by Registrar/Dean to fetch or compute automated GPA
router.get('/student/:studentId', authenticateToken, authorizeRoles('registrar', 'dean', 'vpaa', 'super_admin'), getStudentStanding);

// Used by Student to fetch their own GPA
router.get('/my-standing', authenticateToken, authorizeRoles('student'), getStudentStanding);

// Used by Student to fetch overall progress overview
router.get('/my-progress', authenticateToken, authorizeRoles('student'), getStudentProgress);

// Evaluate (Pass, Fail, Inc, Drop)
router.post('/evaluate', authenticateToken, authorizeRoles('registrar', 'dean', 'vpaa', 'super_admin'), evaluateStanding);

// Full Transcript for a specific student
router.get('/transcript/:studentId', authenticateToken, authorizeRoles('registrar', 'dean', 'vpaa', 'super_admin', 'student'), getFullTranscript);

export default router;
