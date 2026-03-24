import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';
import { Users, UserCheck, BookOpen, UserCog, GraduationCap, Clock, AlertCircle, ChevronRight, Info } from 'lucide-react';

export const DashboardHome: React.FC = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState({
        totalStudents: 0,
        totalInstructors: 0,
        totalCoordinators: 0,
        totalStaff: 0,
        totalSubjects: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user?.role === 'registrar') {
            const fetchStats = async () => {
                try {
                    const res = await api.get('/auth/stats');
                    setStats(prev => ({ ...prev, ...res.data }));
                } catch (error) {
                    console.error("Failed to fetch registrar stats", error);
                } finally {
                    setLoading(false);
                }
            };
            fetchStats();
        } else if (user?.role === 'instructor') {
            const fetchInstructorStats = async () => {
                try {
                    const res = await api.get('/courses/instructor-stats');
                    setStats(prev => ({
                        ...prev,
                        totalStudents: res.data.totalStudents,
                        totalSubjects: res.data.totalSubjects
                    }));
                } catch (error) {
                    console.error("Failed to fetch instructor stats", error);
                } finally {
                    setLoading(false);
                }
            };
            fetchInstructorStats();
        } else {
            setLoading(false);
        }
    }, [user]);

    let statCards: any[] = [];
    if (user?.role === 'registrar') {
        statCards = [
            {
                title: 'Total Students',
                value: stats.totalStudents,
                icon: Users,
                color: 'text-blue-600',
                bg: 'bg-blue-50'
            },
            {
                title: 'Total Instructors',
                value: stats.totalInstructors,
                icon: UserCheck,
                color: 'text-green-600',
                bg: 'bg-green-50'
            },
            {
                title: 'Total Coordinators',
                value: stats.totalCoordinators,
                icon: BookOpen,
                color: 'text-purple-600',
                bg: 'bg-purple-50'
            },
            {
                title: 'Total Administrative Staff',
                value: stats.totalStaff,
                icon: UserCog,
                color: 'text-orange-600',
                bg: 'bg-orange-50'
            }
        ];
    } else if (user?.role === 'instructor') {
        statCards = [
            {
                title: 'Total Enrolled Students',
                value: stats.totalStudents,
                icon: Users,
                color: 'text-blue-600',
                bg: 'bg-blue-50'
            },
            {
                title: 'Subjects Handled',
                value: stats.totalSubjects,
                icon: BookOpen,
                color: 'text-purple-600',
                bg: 'bg-purple-50'
            }
        ];
    }

    return (
        <div className="space-y-8 animate-in fade-in duration-500 max-w-7xl mx-auto pb-10">
            {/* Header / Welcome Section */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 shadow-lg mt-4">
                <div className="absolute top-0 right-0 -mt-4 -mr-4 w-32 h-32 bg-white opacity-10 rounded-full blur-2xl"></div>
                <div className="absolute bottom-0 left-0 -mb-4 -ml-4 w-40 h-40 bg-blue-400 opacity-20 rounded-full blur-2xl"></div>
                
                <div className="relative p-8 sm:p-10 flex flex-col sm:flex-row items-center justify-between text-white">
                    <div>
                        <h1 className="text-3xl font-extrabold tracking-tight mb-2">Welcome back, {user?.username}!</h1>
                        <p className="text-blue-100 text-lg max-w-xl">
                            Here is an overview of your academic operations. You are currently logged in as a <span className="font-bold underline decoration-indigo-400 decoration-2 capitalize">{user?.role}</span>.
                        </p>
                    </div>
                    <div className="mt-6 sm:mt-0 bg-white/20 p-4 rounded-xl backdrop-blur-sm border border-white/10 flex items-center gap-4">
                        <div className="bg-white/90 p-3 rounded-full text-indigo-700 shadow-inner">
                            {user?.role === 'student' ? <GraduationCap size={32} /> : <UserCog size={32} />}
                        </div>
                        <div>
                            <p className="text-sm font-medium text-blue-100">System Status</p>
                            <p className="text-xl font-bold">Online & Active</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Content Area */}
                <div className="lg:col-span-2 space-y-8">
                    
                    {['registrar', 'instructor'].includes(user?.role || '') && (
                        <div>
                            <div className="flex justify-between items-center mb-4">
                                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                                    <BookOpen className="text-indigo-600" size={20} />
                                    System Overview
                                </h2>
                            </div>
                            
                            {loading ? (
                                <div className="flex justify-center items-center h-48 bg-white border border-gray-100 shadow-sm rounded-2xl">
                                    <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                    {statCards.map((stat, idx) => {
                                        const Icon = stat.icon;
                                        return (
                                            <div key={idx} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex items-center hover:shadow-md transition-shadow duration-300 group">
                                                <div className={`w-14 h-14 ${stat.bg} rounded-full flex items-center justify-center ${stat.color} mr-5 group-hover:scale-110 transition-transform`}>
                                                    <Icon size={28} />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-medium text-gray-500 mb-1">{stat.title}</p>
                                                    <h3 className="text-3xl font-bold text-gray-900">{stat.value}</h3>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Quick Access or Summary */}
                    <div className="bg-white shadow-sm border border-gray-100 rounded-2xl overflow-hidden">
                        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                            <h2 className="text-xl font-bold text-gray-900">Recent Activity</h2>
                            <button className="text-sm font-medium text-indigo-600 hover:text-indigo-800 flex items-center">
                                View Full Log <ChevronRight size={16} />
                            </button>
                        </div>
                        <div className="p-12 text-center flex flex-col items-center">
                            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center text-gray-300 mb-4 border border-gray-100">
                                <Clock size={32} />
                            </div>
                            <h3 className="text-lg font-medium text-gray-900">No Recent Activity</h3>
                            <p className="text-gray-500 mt-1 max-w-sm">When you perform actions in the system, they will appear here as a rapid timeline.</p>
                        </div>
                    </div>
                </div>

                {/* Sidebar Content */}
                <div className="space-y-6">
                    {/* Action Card */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden relative group">
                        <div className="absolute top-0 w-full h-1 bg-gradient-to-r from-blue-400 to-indigo-500"></div>
                        <div className="p-6">
                            <h2 className="text-xl font-bold text-gray-900 mb-2 flex items-center gap-2">
                                <AlertCircle className="text-blue-500" size={20} />
                                Navigate Modules
                            </h2>
                            <p className="text-sm text-gray-500 mb-6 leading-relaxed">
                                Use the sidebar on the left to navigate to your specific operational modules such as Graded Data, Curriculum, and User Management.
                            </p>
                            
                            <div className="bg-indigo-50 rounded-xl p-4 mb-6 border border-indigo-100">
                                <p className="text-xs font-bold text-indigo-800 uppercase tracking-wider mb-1">Tip of the Day</p>
                                <p className="text-sm text-indigo-900 font-medium">Keep your workspace organized by logging off on shared devices to ensure tight data security.</p>
                            </div>

                            <button
                                className="w-full flex justify-center items-center gap-2 px-4 py-3 border border-gray-200 text-sm font-semibold rounded-xl text-gray-700 bg-white hover:bg-gray-50 shadow-sm transition-all active:scale-[0.98]"
                            >
                                Contact Support
                                <Info size={18} />
                            </button>
                        </div>
                    </div>

                    {/* Announcements Placeholder */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-bold text-gray-900 mb-4">University Bulletin</h2>
                        <div className="space-y-4">
                            <div className="border-l-4 border-indigo-500 pl-4 py-1">
                                <p className="text-sm font-medium text-gray-900">System Scheduled Maintenance</p>
                                <p className="text-xs text-gray-500 mt-1">The system will undergo periodic updates this coming Saturday night starting 11:00 PM.</p>
                            </div>
                            <div className="border-l-4 border-green-500 pl-4 py-1">
                                <p className="text-sm font-medium text-gray-900">Midterms Documentation Deadline</p>
                                <p className="text-xs text-gray-500 mt-1">All instructors are required to finalize midterms within the 7 day grace period.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
