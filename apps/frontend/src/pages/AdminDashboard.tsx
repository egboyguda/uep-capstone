import React, { useEffect, useState } from 'react';
import { api } from '../api';
import { Users, GraduationCap, CheckCircle, XCircle, AlertCircle, BookOpen, TrendingDown, UserX, UserCheck, Clock, MinusCircle } from 'lucide-react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
    PieChart, Pie, Cell
} from 'recharts';

interface DashboardStats {
    totalInstructors: number;
    totalStudents: number;
    totalPassed: number;
    totalFailed: number;
    totalInc: number;
    totalDrop: number;
    enrolledNow: number;
    notEnrolledNow: number;
    subjectFailures: { subjectId: number; courseCode: string; subjectName: string; failCount: number }[];
    subjectPassFail: { courseCode: string; subjectName: string; passed: number; failed: number; inc: number; drop: number }[];
}

const COLORS = ['#6366f1', '#f43f5e', '#22c55e', '#f59e0b', '#3b82f6', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316', '#64748b'];

export const AdminDashboard: React.FC = () => {
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [legacyStats, setLegacyStats] = useState<any>(null);
    const [failures, setFailures] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [academicYear, setAcademicYear] = useState('2025-2026');
    const [semester, setSemester] = useState('1');

    const fetchData = async () => {
        try {
            setLoading(true);
            const [dashRes, statsRes, failsRes] = await Promise.all([
                api.get(`/reports/dashboard-stats?academicYear=${academicYear}&semester=${semester}`),
                api.get('/reports/statistics'),
                api.get('/reports/failures')
            ]);
            setStats(dashRes.data.data);
            setLegacyStats(statsRes.data.data);
            setFailures(failsRes.data.data);
        } catch (error) {
            console.error("Failed to fetch admin reports", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [academicYear, semester]);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    const gradeDistPieData = [
        { name: 'Passed', value: stats?.totalPassed || 0 },
        { name: 'Failed', value: stats?.totalFailed || 0 },
        { name: 'INC', value: stats?.totalInc || 0 },
        { name: 'Drop', value: stats?.totalDrop || 0 },
    ];
    const GRADE_PIE_COLORS = ['#22c55e', '#f43f5e', '#f59e0b', '#6b7280'];

    const enrollmentPieData = [
        { name: 'Enrolled', value: stats?.enrolledNow || 0 },
        { name: 'Not Enrolled', value: stats?.notEnrolledNow || 0 },
    ];
    const ENROLLMENT_PIE_COLORS = ['#3b82f6', '#e5e7eb'];

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <h1 className="text-2xl font-bold text-gray-900">Executive Reports Dashboard</h1>
                <div className="flex items-center gap-3">
                    <select
                        id="filter-academic-year"
                        value={academicYear}
                        onChange={(e) => setAcademicYear(e.target.value)}
                        className="rounded-lg border-gray-300 shadow-sm text-sm focus:ring-indigo-500 focus:border-indigo-500 px-3 py-2"
                    >
                        <option value="2023-2024">2023-2024</option>
                        <option value="2024-2025">2024-2025</option>
                        <option value="2025-2026">2025-2026</option>
                    </select>
                    <select
                        id="filter-semester"
                        value={semester}
                        onChange={(e) => setSemester(e.target.value)}
                        className="rounded-lg border-gray-300 shadow-sm text-sm focus:ring-indigo-500 focus:border-indigo-500 px-3 py-2"
                    >
                        <option value="1">1st Semester</option>
                        <option value="2">2nd Semester</option>
                    </select>
                </div>
            </div>

            {/* Summary Cards Row 1 */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {/* Total Instructors */}
                <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 overflow-hidden shadow-lg rounded-xl text-white">
                    <div className="p-5">
                        <div className="flex items-center">
                            <div className="flex-shrink-0 bg-white/20 rounded-lg p-3">
                                <GraduationCap className="h-6 w-6 text-white" />
                            </div>
                            <div className="ml-5 w-0 flex-1">
                                <dl>
                                    <dt className="text-sm font-medium text-indigo-100 truncate">Total Instructors</dt>
                                    <dd className="text-3xl font-bold">{stats?.totalInstructors || 0}</dd>
                                </dl>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Total Students */}
                <div className="bg-gradient-to-br from-blue-500 to-blue-600 overflow-hidden shadow-lg rounded-xl text-white">
                    <div className="p-5">
                        <div className="flex items-center">
                            <div className="flex-shrink-0 bg-white/20 rounded-lg p-3">
                                <Users className="h-6 w-6 text-white" />
                            </div>
                            <div className="ml-5 w-0 flex-1">
                                <dl>
                                    <dt className="text-sm font-medium text-blue-100 truncate">Total Students</dt>
                                    <dd className="text-3xl font-bold">{stats?.totalStudents || 0}</dd>
                                </dl>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Enrolled Now */}
                <div className="bg-gradient-to-br from-cyan-500 to-cyan-600 overflow-hidden shadow-lg rounded-xl text-white">
                    <div className="p-5">
                        <div className="flex items-center">
                            <div className="flex-shrink-0 bg-white/20 rounded-lg p-3">
                                <UserCheck className="h-6 w-6 text-white" />
                            </div>
                            <div className="ml-5 w-0 flex-1">
                                <dl>
                                    <dt className="text-sm font-medium text-cyan-100 truncate">Enrolled This Sem</dt>
                                    <dd className="text-3xl font-bold">{stats?.enrolledNow || 0}</dd>
                                </dl>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Not Enrolled */}
                <div className="bg-gradient-to-br from-slate-500 to-slate-600 overflow-hidden shadow-lg rounded-xl text-white">
                    <div className="p-5">
                        <div className="flex items-center">
                            <div className="flex-shrink-0 bg-white/20 rounded-lg p-3">
                                <UserX className="h-6 w-6 text-white" />
                            </div>
                            <div className="ml-5 w-0 flex-1">
                                <dl>
                                    <dt className="text-sm font-medium text-slate-100 truncate">Not Enrolled This Sem</dt>
                                    <dd className="text-3xl font-bold">{stats?.notEnrolledNow || 0}</dd>
                                </dl>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Summary Cards Row 2 */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {/* Total Passed */}
                <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 overflow-hidden shadow-lg rounded-xl text-white">
                    <div className="p-5">
                        <div className="flex items-center">
                            <div className="flex-shrink-0 bg-white/20 rounded-lg p-3">
                                <CheckCircle className="h-6 w-6 text-white" />
                            </div>
                            <div className="ml-5 w-0 flex-1">
                                <dl>
                                    <dt className="text-sm font-medium text-emerald-100 truncate">Total Passed</dt>
                                    <dd className="text-3xl font-bold">{stats?.totalPassed || 0}</dd>
                                </dl>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Total Failed */}
                <div className="bg-gradient-to-br from-rose-500 to-rose-600 overflow-hidden shadow-lg rounded-xl text-white">
                    <div className="p-5">
                        <div className="flex items-center">
                            <div className="flex-shrink-0 bg-white/20 rounded-lg p-3">
                                <XCircle className="h-6 w-6 text-white" />
                            </div>
                            <div className="ml-5 w-0 flex-1">
                                <dl>
                                    <dt className="text-sm font-medium text-rose-100 truncate">Total Failed</dt>
                                    <dd className="text-3xl font-bold">{stats?.totalFailed || 0}</dd>
                                </dl>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Total INC */}
                <div className="bg-gradient-to-br from-amber-500 to-amber-600 overflow-hidden shadow-lg rounded-xl text-white">
                    <div className="p-5">
                        <div className="flex items-center">
                            <div className="flex-shrink-0 bg-white/20 rounded-lg p-3">
                                <Clock className="h-6 w-6 text-white" />
                            </div>
                            <div className="ml-5 w-0 flex-1">
                                <dl>
                                    <dt className="text-sm font-medium text-amber-100 truncate">Total INC</dt>
                                    <dd className="text-3xl font-bold">{stats?.totalInc || 0}</dd>
                                </dl>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Total Drop */}
                <div className="bg-gradient-to-br from-gray-500 to-gray-600 overflow-hidden shadow-lg rounded-xl text-white">
                    <div className="p-5">
                        <div className="flex items-center">
                            <div className="flex-shrink-0 bg-white/20 rounded-lg p-3">
                                <MinusCircle className="h-6 w-6 text-white" />
                            </div>
                            <div className="ml-5 w-0 flex-1">
                                <dl>
                                    <dt className="text-sm font-medium text-gray-100 truncate">Total Drop</dt>
                                    <dd className="text-3xl font-bold">{stats?.totalDrop || 0}</dd>
                                </dl>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Grade Distribution Pie Chart */}
                <div className="bg-white shadow-lg rounded-xl p-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4">Grade Distribution</h2>
                    <ResponsiveContainer width="100%" height={280}>
                        <PieChart>
                            <Pie
                                data={gradeDistPieData}
                                cx="50%"
                                cy="50%"
                                innerRadius={55}
                                outerRadius={95}
                                paddingAngle={4}
                                dataKey="value"
                                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                            >
                                {gradeDistPieData.map((_, index) => (
                                    <Cell key={`cell-${index}`} fill={GRADE_PIE_COLORS[index % GRADE_PIE_COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip />
                        </PieChart>
                    </ResponsiveContainer>
                </div>

                {/* Enrollment Status Pie Chart */}
                <div className="bg-white shadow-lg rounded-xl p-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4">Enrollment Status</h2>
                    <ResponsiveContainer width="100%" height={280}>
                        <PieChart>
                            <Pie
                                data={enrollmentPieData}
                                cx="50%"
                                cy="50%"
                                innerRadius={55}
                                outerRadius={95}
                                paddingAngle={4}
                                dataKey="value"
                                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                            >
                                {enrollmentPieData.map((_, index) => (
                                    <Cell key={`cell-enroll-${index}`} fill={ENROLLMENT_PIE_COLORS[index % ENROLLMENT_PIE_COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip />
                        </PieChart>
                    </ResponsiveContainer>
                </div>

                {/* Summary Numbers Card */}
                <div className="bg-white shadow-lg rounded-xl p-6 flex flex-col justify-center">
                    <h2 className="text-lg font-semibold text-gray-900 mb-6">At a Glance</h2>
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">Pass Rate</span>
                            <span className="text-lg font-bold text-emerald-600">
                                {stats && (stats.totalPassed + stats.totalFailed + stats.totalInc + stats.totalDrop > 0)
                                    ? ((stats.totalPassed / (stats.totalPassed + stats.totalFailed + stats.totalInc + stats.totalDrop)) * 100).toFixed(1)
                                    : '0'}%
                            </span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">Fail Rate</span>
                            <span className="text-lg font-bold text-rose-600">
                                {stats && (stats.totalPassed + stats.totalFailed + stats.totalInc + stats.totalDrop > 0)
                                    ? ((stats.totalFailed / (stats.totalPassed + stats.totalFailed + stats.totalInc + stats.totalDrop)) * 100).toFixed(1)
                                    : '0'}%
                            </span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">INC Rate</span>
                            <span className="text-lg font-bold text-amber-600">
                                {stats && (stats.totalPassed + stats.totalFailed + stats.totalInc + stats.totalDrop > 0)
                                    ? ((stats.totalInc / (stats.totalPassed + stats.totalFailed + stats.totalInc + stats.totalDrop)) * 100).toFixed(1)
                                    : '0'}%
                            </span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">Drop Rate</span>
                            <span className="text-lg font-bold text-gray-600">
                                {stats && (stats.totalPassed + stats.totalFailed + stats.totalInc + stats.totalDrop > 0)
                                    ? ((stats.totalDrop / (stats.totalPassed + stats.totalFailed + stats.totalInc + stats.totalDrop)) * 100).toFixed(1)
                                    : '0'}%
                            </span>
                        </div>
                        <hr className="my-2" />
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">Enrollment Rate</span>
                            <span className="text-lg font-bold text-blue-600">
                                {stats && stats.totalStudents > 0
                                    ? ((stats.enrolledNow / stats.totalStudents) * 100).toFixed(1)
                                    : '0'}%
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Subject Performance Bar Chart */}
            <div className="bg-white shadow-lg rounded-xl p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Performance by Subject</h2>
                {stats?.subjectPassFail && stats.subjectPassFail.length > 0 ? (
                    <ResponsiveContainer width="100%" height={350}>
                        <BarChart data={stats.subjectPassFail} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                            <XAxis dataKey="courseCode" tick={{ fontSize: 11 }} angle={-35} textAnchor="end" height={70} />
                            <YAxis allowDecimals={false} />
                            <Tooltip
                                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                formatter={(value: number, name: string) => [value, name.charAt(0).toUpperCase() + name.slice(1)]}
                            />
                            <Legend />
                            <Bar dataKey="passed" fill="#22c55e" radius={[4, 4, 0, 0]} name="Passed" />
                            <Bar dataKey="failed" fill="#f43f5e" radius={[4, 4, 0, 0]} name="Failed" />
                            <Bar dataKey="inc" fill="#f59e0b" radius={[4, 4, 0, 0]} name="INC" />
                            <Bar dataKey="drop" fill="#6b7280" radius={[4, 4, 0, 0]} name="Drop" />
                        </BarChart>
                    </ResponsiveContainer>
                ) : (
                    <div className="flex items-center justify-center h-[280px] text-gray-400">
                        No data available for the selected period.
                    </div>
                )}
            </div>

            {/* Highest Failure Subjects */}
            <div className="bg-white shadow-lg rounded-xl p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <TrendingDown className="h-5 w-5 text-rose-500" />
                    Subjects with Highest Failure Rate
                </h2>
                {stats?.subjectFailures && stats.subjectFailures.length > 0 ? (
                    <div className="space-y-3">
                        {stats.subjectFailures.map((s, idx) => {
                            const maxFail = stats.subjectFailures[0].failCount;
                            const pct = maxFail > 0 ? (s.failCount / maxFail) * 100 : 0;
                            return (
                                <div key={s.subjectId} className="flex items-center gap-4">
                                    <span className="text-sm font-bold text-gray-500 w-6 text-right">#{idx + 1}</span>
                                    <div className="flex-1">
                                        <div className="flex items-center justify-between mb-1">
                                            <span className="text-sm font-medium text-gray-700">
                                                {s.courseCode} — {s.subjectName}
                                            </span>
                                            <span className="text-sm font-bold text-rose-600">{s.failCount} failed</span>
                                        </div>
                                        <div className="w-full bg-gray-100 rounded-full h-2.5">
                                            <div
                                                className="h-2.5 rounded-full transition-all duration-500"
                                                style={{
                                                    width: `${pct}%`,
                                                    backgroundColor: COLORS[idx % COLORS.length],
                                                }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <p className="text-gray-400 text-sm">No failure data available for the selected period.</p>
                )}
            </div>

            {/* Failure Reports Table */}
            <div className="bg-white shadow-lg rounded-xl p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Failure Reports</h2>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student ID</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Course ID</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Grade</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {failures.slice(0, 20).map((f, idx) => (
                                <tr key={idx} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{f.studentId}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{f.courseId}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-red-600">{f.grade}</td>
                                </tr>
                            ))}
                            {failures.length === 0 && (
                                <tr>
                                    <td colSpan={3} className="px-6 py-4 text-center text-sm text-gray-500">No recent failures found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};
