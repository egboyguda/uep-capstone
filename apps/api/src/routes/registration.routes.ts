import { Router } from 'express';
import { addStudent, enrollStudent } from '../controllers/registration.controller';
import { authenticateToken, authorizeRoles } from '../middlewares/auth.middleware';

const router = Router();

// Module 6: Registrar only routes
router.post('/students', authenticateToken, authorizeRoles('registrar'), addStudent);
router.post('/enroll', authenticateToken, authorizeRoles('registrar'), enrollStudent);

export default router;
