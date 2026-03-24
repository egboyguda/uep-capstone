import React, { useEffect, useState } from 'react';
import { api } from '../api';
import { BookOpen, GraduationCap, Clock, Award, AlertCircle, ChevronRight, CheckCircle, Info } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const StudentDashboard: React.FC = () => {
    const { user } = useAuth();
    const [grades, setGrades] = useState<any[]>([]);
    const [progress, setProgress] = useState<any>(null);
    const [standing, setStanding] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [gradesRes, progressRes, standingRes] = await Promise.all([
                    api.get('/grades/student'),
                    api.get('/standings/my-progress').catch(() => ({ data: null })),
                    api.get('/standings/my-standing').catch(() => ({ data: null }))
                ]);
                setGrades(gradesRes.data);
                if (progressRes.data) setProgress(progressRes.data);
                if (standingRes.data) setStanding(standingRes.data);
            } catch (error) {
                console.error("Failed to fetch student dashboard data", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    const submitSelfAssessment = async () => {
        try {
            await api.post('/courses/self-assessments', {
                courseId: 1,
                assessmentScore: 85,
                notes: 'Self assessed'
            });
            alert('Self assessment submitted successfully');
        } catch (error) {
            alert('Failed to submit self assessment');
        }
    };

    const totalCourses = grades.length;
    const completedCourses = grades.filter(g => g.status === 'approved').length;
    const pendingCourses = totalCourses - completedCourses;

    return (
        <div className="space-y-8 animate-in fade-in duration-500 max-w-7xl mx-auto pb-10">
            {/* Header / Welcome Section */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 shadow-lg mt-4">
                <div className="absolute top-0 right-0 -mt-4 -mr-4 w-32 h-32 bg-white opacity-10 rounded-full blur-2xl"></div>
                <div className="absolute bottom-0 left-0 -mb-4 -ml-4 w-40 h-40 bg-blue-400 opacity-20 rounded-full blur-2xl"></div>
                
                <div className="relative p-8 sm:p-10 flex flex-col sm:flex-row items-center justify-between text-white">
                    <div>
                        <h1 className="text-3xl font-extrabold tracking-tight mb-2">Welcome back, Student!</h1>
                        <p className="text-blue-100 text-lg max-w-xl">
                            Here is an overview of your academic progress. Keep up the great work and stay on top of your subjects.
                        </p>
                    </div>
                    <div className="mt-6 sm:mt-0 bg-white/20 p-4 rounded-xl backdrop-blur-sm border border-white/10 flex items-center gap-4">
                        <div className="bg-white/90 p-3 rounded-full text-indigo-700 shadow-inner">
                            <GraduationCap size={32} />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-blue-100">Academic Standing</p>
                            <p className="text-xl font-bold">Good Standing</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Academic Standing Alert */}
            {standing && (standing.status === 'failed' || (standing.gpa && parseFloat(standing.gpa) > 3.0)) && (
                <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-xl shadow-sm animate-pulse">
                    <div className="flex items-center">
                        <AlertCircle className="text-red-500 mr-3" size={28} />
                        <div>
                            <h3 className="text-red-800 font-bold text-lg">Academic Probation Alert</h3>
                            <p className="text-red-700 text-sm mt-1">
                                Your academic standing is currently marked as <span className="font-bold uppercase">{standing.status}</span> with a GPA of <span className="font-bold">{standing.gpa}</span>. Please consult your academic advisor immediately for intervention.
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Process Tracking Section */}
            {progress && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 group hover:shadow-md transition-shadow duration-300">
                    <div className="flex justify-between items-end mb-2">
                        <div>
                            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                                <GraduationCap className="text-indigo-600" size={24} />
                                Program Completion Tracking
                            </h2>
                            <p className="text-gray-500 mt-1 text-sm">Track your progress toward completing your curriculum based on passed subjects.</p>
                        </div>
                        <div className="text-right">
                            <span className="text-3xl font-extrabold text-indigo-600">{progress.percentage}%</span>
                            <span className="text-gray-500 block text-xs font-bold uppercase tracking-wider">Completed</span>
                        </div>
                    </div>
                    
                    <div className="w-full bg-gray-100 rounded-full h-3 mt-5 overflow-hidden border border-gray-200 relative">
                        <div 
                            className="bg-indigo-600 h-full rounded-full transition-all duration-1000 ease-out shadow-inner" 
                            style={{ width: `${progress.percentage}%` }}
                        ></div>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-4 mt-6">
                        <div className="bg-blue-50/50 rounded-xl p-4 text-center border border-blue-100 hover:bg-blue-50 transition-colors cursor-default">
                            <p className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">Total Required</p>
                            <p className="text-2xl font-bold text-gray-900 mt-1">{progress.totalSubjects}</p>
                        </div>
                        <div className="bg-green-50/50 rounded-xl p-4 text-center border border-green-100 hover:bg-green-50 transition-colors cursor-default">
                            <p className="text-[10px] font-bold text-green-600 uppercase tracking-wider">Passed Subjects</p>
                            <p className="text-2xl font-bold text-green-700 mt-1">{progress.passedSubjects}</p>
                        </div>
                        <div className="bg-orange-50/50 rounded-xl p-4 text-center border border-orange-100 hover:bg-orange-50 transition-colors cursor-default">
                            <p className="text-[10px] font-bold text-orange-600 uppercase tracking-wider">Remaining Subjects</p>
                            <p className="text-2xl font-bold text-orange-600 mt-1">{progress.remainingSubjects}</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Quick Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex items-center hover:shadow-md transition-shadow duration-300 group">
                    <div className="w-14 h-14 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 mr-5 group-hover:scale-110 transition-transform">
                        <BookOpen size={28} />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-500 mb-1">Total Subjects</p>
                        <h3 className="text-3xl font-bold text-gray-900">{loading ? '-' : totalCourses}</h3>
                    </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex items-center hover:shadow-md transition-shadow duration-300 group">
                    <div className="w-14 h-14 rounded-full bg-green-50 flex items-center justify-center text-green-600 mr-5 group-hover:scale-110 transition-transform">
                        <Award size={28} />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-500 mb-1">Approved Grades</p>
                        <h3 className="text-3xl font-bold text-gray-900">{loading ? '-' : completedCourses}</h3>
                    </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex items-center hover:shadow-md transition-shadow duration-300 group">
                    <div className="w-14 h-14 rounded-full bg-orange-50 flex items-center justify-center text-orange-600 mr-5 group-hover:scale-110 transition-transform">
                        <Clock size={28} />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-500 mb-1">Pending / Submitted</p>
                        <h3 className="text-3xl font-bold text-gray-900">{loading ? '-' : pendingCourses}</h3>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Content: Grades Table */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                                <BookOpen className="text-indigo-600" size={20} />
                                My Grades
                            </h2>
                            <Link to={`/transcript/${user?.studentId}`} className="text-sm font-medium text-indigo-600 hover:text-indigo-800 flex items-center">
                                View Full Transcript <ChevronRight size={16} />
                            </Link>
                        </div>
                        
                        {loading ? (
                            <div className="p-10 text-center flex flex-col items-center">
                                <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mb-4"></div>
                                <p className="text-gray-500 font-medium">Loading your grades...</p>
                            </div>
                        ) : grades.length === 0 ? (
                            <div className="p-12 text-center flex flex-col items-center bg-gray-50/50">
                                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center text-gray-400 mb-4">
                                    <Info size={32} />
                                </div>
                                <h3 className="text-lg font-medium text-gray-900">No Grades Yet</h3>
                                <p className="text-gray-500 mt-1 max-w-sm">You do not have any grades recorded for the current semester.</p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead>
                                        <tr className="bg-gray-50 text-left text-xs font-semibold text-gray-500 tracking-wider">
                                            <th className="px-6 py-4 uppercase">Course Code</th>
                                            <th className="px-6 py-4 uppercase">Grade</th>
                                            <th className="px-6 py-4 uppercase">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-100">
                                        {grades.map((g, idx) => (
                                            <tr key={idx} className="hover:bg-blue-50/30 transition-colors duration-150">
                                                <td className="px-6 py-5 whitespace-nowrap">
                                                    <div className="flex items-center">
                                                        <div className="w-8 h-8 rounded bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold text-xs mr-3">
                                                            {g.subjectId}
                                                        </div>
                                                        <span className="text-sm font-medium text-gray-900">{g.subjectName || `Course ${g.subjectId}`}</span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-5 whitespace-nowrap">
                                                    <span className="text-lg font-extrabold text-gray-900">{g.finalCalculatedGrade || '-'}</span>
                                                </td>
                                                <td className="px-6 py-5 whitespace-nowrap">
                                                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded-full ${
                                                        g.status === 'approved' 
                                                        ? 'bg-green-100 text-green-800 border border-green-200' 
                                                        : 'bg-yellow-100 text-yellow-800 border border-yellow-200'
                                                    }`}>
                                                        {g.status === 'approved' ? <CheckCircle size={14} /> : <AlertCircle size={14} />}
                                                        <span className="capitalize">{g.status}</span>
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>

                {/* Sidebar Content */}
                <div className="space-y-6">
                    {/* Self Assessment Card */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden relative group">
                        <div className="absolute top-0 w-full h-1 bg-gradient-to-r from-blue-400 to-indigo-500"></div>
                        <div className="p-6">
                            <h2 className="text-xl font-bold text-gray-900 mb-2 flex items-center gap-2">
                                <AlertCircle className="text-orange-500" size={20} />
                                Self Assessment
                            </h2>
                            <p className="text-sm text-gray-500 mb-6 leading-relaxed">
                                Self assessments help instructors gauge your understanding of the current modules. Regular submissions improve your tailored learning experience.
                            </p>
                            
                            <div className="bg-blue-50 rounded-xl p-4 mb-6 border border-blue-100">
                                <p className="text-xs font-bold text-blue-800 uppercase tracking-wider mb-1">Current Active Cycle</p>
                                <p className="text-sm text-blue-900 font-medium">Midterm Evaluations</p>
                                <p className="text-xs text-blue-600 mt-2">Closes in 5 Days</p>
                            </div>

                            <button
                                onClick={submitSelfAssessment}
                                className="w-full flex justify-center items-center gap-2 px-4 py-3 border border-transparent text-sm font-semibold rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 shadow-md hover:shadow-lg transition-all active:scale-[0.98]"
                            >
                                Submit New Assessment
                                <ChevronRight size={18} />
                            </button>
                        </div>
                    </div>

                    {/* Announcements Placeholder */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-bold text-gray-900 mb-4">Announcements</h2>
                        <div className="space-y-4">
                            <div className="border-l-4 border-indigo-500 pl-4 py-1">
                                <p className="text-sm font-medium text-gray-900">Final Examinations Schedule Released</p>
                                <p className="text-xs text-gray-500 mt-1">Check your portal for the latest exam schedules distributed by the Registrar.</p>
                            </div>
                            <div className="border-l-4 border-green-500 pl-4 py-1">
                                <p className="text-sm font-medium text-gray-900">Enrollment Phase 2 Opens Next Week</p>
                                <p className="text-xs text-gray-500 mt-1">Prepare your prospectus for academic advising coming Tuesday.</p>
                            </div>
                        </div>
                    </div>

                    {/* Document Requests Section */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden group">
                        <div className="h-1 bg-indigo-600"></div>
                        <div className="p-6">
                            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                <BookOpen className="text-indigo-600" size={18} />
                                Document Requests
                            </h2>
                            <p className="text-sm text-gray-500 mb-4 leading-relaxed">
                                Need official documents? Request them here for pickup at the registrar.
                            </p>
                            <div className="space-y-3">
                                <button className="w-full text-left px-4 py-3 bg-gray-50 hover:bg-indigo-50 border border-gray-200 hover:border-indigo-200 rounded-xl transition-colors flex justify-between items-center group/btn" onClick={() => alert('Certificate of Enrollment requested successfully!')}>
                                    <span className="text-sm font-medium text-gray-700 group-hover/btn:text-indigo-700">Certificate of Enrollment</span>
                                    <ChevronRight size={16} className="text-gray-400 group-hover/btn:text-indigo-600" />
                                </button>
                                <button className="w-full text-left px-4 py-3 bg-gray-50 hover:bg-indigo-50 border border-gray-200 hover:border-indigo-200 rounded-xl transition-colors flex justify-between items-center group/btn" onClick={() => alert('Good Moral Certificate requested successfully!')}>
                                    <span className="text-sm font-medium text-gray-700 group-hover/btn:text-indigo-700">Good Moral Certificate</span>
                                    <ChevronRight size={16} className="text-gray-400 group-hover/btn:text-indigo-600" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
