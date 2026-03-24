import { Request, Response } from 'express';
import { db } from '../db';
import { gradesTable, subjectsTable, studentsTable, usersTable } from '../db/schema';
import { eq, sql, and } from 'drizzle-orm';

// FREQ 10: Statistical reports for coordinators/deans (BI Decision Support)
export const getStatistics = async (req: Request, res: Response) => {
    try {
        const totalStudentsRes = await db.select({ count: sql<number>`COUNT(*)` }).from(studentsTable);
        const totalEnrollmentsRes = await db.select({ count: sql<number>`COUNT(*)` }).from(gradesTable);
        const totalFailuresRes = await db.select({ count: sql<number>`COUNT(*)` })
            .from(gradesTable)
            .where(sql`${gradesTable.finalCalculatedGrade} > '3.0' OR ${gradesTable.finalCalculatedGrade} = '5.0' OR ${gradesTable.finalCalculatedGrade} = 'INC'`);
        const pendingApprovalsRes = await db.select({ count: sql<number>`COUNT(*)` })
            .from(gradesTable)
            .where(eq(gradesTable.status, 'submitted'));

        return res.status(200).json({
            data: {
                totalStudents: Number(totalStudentsRes[0].count),
                totalCourseEnrollments: Number(totalEnrollmentsRes[0].count),
                totalFailures: Number(totalFailuresRes[0].count),
                totalPendingApprovals: Number(pendingApprovalsRes[0].count)
            }
        });
    } catch (error) {
        console.error('Error fetching statistics:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

// Dashboard statistics for Dean: instructors, students, passed, failed, INC, drop, enrollment status
export const getDashboardStats = async (req: Request, res: Response) => {
    try {
        const { academicYear, semester } = req.query;

        // Total instructors
        const totalInstructorsRes = await db.select({ count: sql<number>`COUNT(*)` })
            .from(usersTable)
            .where(eq(usersTable.role, 'instructor'));

        // Total students
        const totalStudentsRes = await db.select({ count: sql<number>`COUNT(*)` })
            .from(studentsTable);

        // Build filter for grades
        const filters: any[] = [];
        if (academicYear) {
            filters.push(eq(gradesTable.academicYear, academicYear as string));
        }
        if (semester) {
            filters.push(eq(gradesTable.semester, parseInt(semester as string)));
        }
        const gradeFilter = filters.length > 0 ? and(...filters) : undefined;

        // Total passed
        const totalPassedRes = await db.select({ count: sql<number>`COUNT(*)` })
            .from(gradesTable)
            .where(gradeFilter
                ? and(eq(gradesTable.remarks, 'passed'), gradeFilter)
                : eq(gradesTable.remarks, 'passed'));

        // Total failed
        const totalFailedRes = await db.select({ count: sql<number>`COUNT(*)` })
            .from(gradesTable)
            .where(gradeFilter
                ? and(eq(gradesTable.remarks, 'failed'), gradeFilter)
                : eq(gradesTable.remarks, 'failed'));

        // Total INC
        const totalIncRes = await db.select({ count: sql<number>`COUNT(*)` })
            .from(gradesTable)
            .where(gradeFilter
                ? and(eq(gradesTable.remarks, 'inc'), gradeFilter)
                : eq(gradesTable.remarks, 'inc'));

        // Total Drop
        const totalDropRes = await db.select({ count: sql<number>`COUNT(*)` })
            .from(gradesTable)
            .where(gradeFilter
                ? and(eq(gradesTable.remarks, 'drop'), gradeFilter)
                : eq(gradesTable.remarks, 'drop'));

        // Enrolled now: distinct students who have grade records in the selected semester/AY
        const enrolledNowRes = await db.select({ count: sql<number>`COUNT(DISTINCT ${gradesTable.studentId})` })
            .from(gradesTable)
            .where(gradeFilter ? gradeFilter : undefined);

        const totalStudents = Number(totalStudentsRes[0].count);
        const enrolledNow = Number(enrolledNowRes[0].count);
        const notEnrolledNow = totalStudents - enrolledNow;

        // Subjects ranked by failure count (top 10)
        const subjectFailures = await db.select({
            subjectId: subjectsTable.id,
            courseCode: subjectsTable.courseCode,
            subjectName: subjectsTable.name,
            failCount: sql<number>`COUNT(*)`.as('fail_count'),
        })
            .from(gradesTable)
            .innerJoin(subjectsTable, eq(gradesTable.subjectId, subjectsTable.id))
            .where(gradeFilter
                ? and(eq(gradesTable.remarks, 'failed'), gradeFilter)
                : eq(gradesTable.remarks, 'failed'))
            .groupBy(subjectsTable.id, subjectsTable.courseCode, subjectsTable.name)
            .orderBy(sql`fail_count DESC`)
            .limit(10);

        // Passed vs Failed vs INC vs Drop per subject (for bar chart)
        const subjectPassFail = await db.select({
            courseCode: subjectsTable.courseCode,
            subjectName: subjectsTable.name,
            passed: sql<number>`SUM(CASE WHEN ${gradesTable.remarks} = 'passed' THEN 1 ELSE 0 END)`.as('passed'),
            failed: sql<number>`SUM(CASE WHEN ${gradesTable.remarks} = 'failed' THEN 1 ELSE 0 END)`.as('failed'),
            inc: sql<number>`SUM(CASE WHEN ${gradesTable.remarks} = 'inc' THEN 1 ELSE 0 END)`.as('inc'),
            drop: sql<number>`SUM(CASE WHEN ${gradesTable.remarks} = 'drop' THEN 1 ELSE 0 END)`.as('drp'),
        })
            .from(gradesTable)
            .innerJoin(subjectsTable, eq(gradesTable.subjectId, subjectsTable.id))
            .where(gradeFilter ? gradeFilter : undefined)
            .groupBy(subjectsTable.courseCode, subjectsTable.name)
            .orderBy(sql`failed DESC`)
            .limit(15);

        return res.status(200).json({
            data: {
                totalInstructors: Number(totalInstructorsRes[0].count),
                totalStudents,
                totalPassed: Number(totalPassedRes[0].count),
                totalFailed: Number(totalFailedRes[0].count),
                totalInc: Number(totalIncRes[0].count),
                totalDrop: Number(totalDropRes[0].count),
                enrolledNow,
                notEnrolledNow,
                subjectFailures: subjectFailures.map(s => ({
                    ...s,
                    failCount: Number(s.failCount),
                })),
                subjectPassFail: subjectPassFail.map(s => ({
                    ...s,
                    passed: Number(s.passed),
                    failed: Number(s.failed),
                    inc: Number(s.inc),
                    drop: Number(s.drop),
                })),
            }
        });
    } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

// FREQ 11: Standard reports for failing students on specific subjects
export const getFailuresReport = async (req: Request, res: Response) => {
    try {
        const { subjectId } = req.query;

        const failCondition = sql`${gradesTable.finalCalculatedGrade} > '3.0' OR ${gradesTable.finalCalculatedGrade} = '5.0' OR ${gradesTable.finalCalculatedGrade} = 'INC'`;

        let baseQuery = db.select({
            studentId: studentsTable.studentNumber,
            courseId: subjectsTable.courseCode,
            grade: gradesTable.finalCalculatedGrade
        }).from(gradesTable)
            .innerJoin(studentsTable, eq(gradesTable.studentId, studentsTable.id))
            .innerJoin(subjectsTable, eq(gradesTable.subjectId, subjectsTable.id))
            .$dynamic();

        if (subjectId) {
            baseQuery = baseQuery.where(and(failCondition, eq(gradesTable.subjectId, parseInt(subjectId as string))));
        } else {
            baseQuery = baseQuery.where(failCondition);
        }
        const failures = await baseQuery;

        return res.status(200).json({ data: failures });
    } catch (error) {
        console.error('Error fetching failures report:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};
