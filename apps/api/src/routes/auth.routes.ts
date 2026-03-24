import { Router } from 'express';
import { login, getUsersByRole, getStats } from '../controllers/auth.controller';
import rateLimit from 'express-rate-limit';

const router = Router();

// Rate limiting for the login endpoint specifically
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 10, // Limit each IP to 10 login requests per windowMs
    message: 'Too many login attempts from this IP, please try again after 15 minutes',
});

router.post('/login', loginLimiter, login);
router.get('/users', getUsersByRole);
router.get('/stats', getStats);

export default router;
