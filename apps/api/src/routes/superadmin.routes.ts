import { Router } from 'express';
import { getAllUsers, getUserById, createUser, updateUser, deleteUser, registerStudent } from '../controllers/superadmin.controller';

const router = Router();

// Define Super Admin CRUD operations on /api/superadmin/users
router.get('/users', getAllUsers);
router.get('/users/:id', getUserById);
router.post('/users', createUser);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);

// Student Management routes under Super Admin
router.post('/students/register', registerStudent);

export default router;
