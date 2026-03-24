import express, { Express, Request, Response } from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import authRoutes from './routes/auth.routes';
import gradeRoutes from './routes/grade.routes';
import courseRoutes from './routes/course.routes';
import reportRoutes from './routes/report.routes';
import registrationRoutes from './routes/registration.routes';
import superadminRoutes from './routes/superadmin.routes';
import curriculumRoutes from './routes/curriculum.routes';
import schedulingRoutes from './routes/scheduling.routes';
import standingRoutes from './routes/standing.routes';

dotenv.config();

const app: Express = express();
const port = process.env.PORT || 5000;

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/auth', authRoutes);
app.use('/api/grades', gradeRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/registration', registrationRoutes);
app.use('/api/superadmin', superadminRoutes);
app.use('/api/curriculum', curriculumRoutes);
app.use('/api/scheduling', schedulingRoutes);
app.use('/api/standings', standingRoutes);

app.get('/', (req: Request, res: Response) => {
    res.send('Automated Student Academic Record Management API is running');
});

app.listen(port, () => {
    console.log(`[server]: Server is running at http://localhost:${port}`);
});
