import { Router } from 'express';
import { getStatistics, getFailuresReport, getDashboardStats } from '../controllers/report.controller';
import { authenticateToken, authorizeRoles } from '../middlewares/auth.middleware';

const router = Router();

// Reports are accessed by coordinators, deans, vice_dean, vpaa
const reportViewers = ['coordinator', 'vice_dean', 'dean', 'vpaa'];

// FREQ 10: Statistical BI reports
router.get('/statistics', authenticateToken, authorizeRoles(...reportViewers), getStatistics);

// Dashboard stats with graphs data
router.get('/dashboard-stats', authenticateToken, authorizeRoles(...reportViewers), getDashboardStats);

// FREQ 11: Failures report
router.get('/failures', authenticateToken, authorizeRoles(...reportViewers), getFailuresReport);

export default router;
