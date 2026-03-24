import { Router } from 'express';
import { 
    getClasses, 
    createClass, 
    updateClass, 
    deleteClass,
    getClassStudents,
    assignStudentToClass,
    removeStudentFromClass
} from '../controllers/scheduling.controller';

const router = Router();

// Class Management (Super Admin only - secured via middleware downstream if necessary)
router.get('/classes', getClasses);
router.post('/classes', createClass);
router.put('/classes/:id', updateClass);
router.delete('/classes/:id', deleteClass);

// Student Assignment within Classes
router.get('/classes/:classId/students', getClassStudents);
router.post('/classes/students/assign', assignStudentToClass);
router.delete('/classes/students/:enrollmentId/remove', removeStudentFromClass);

export default router;
