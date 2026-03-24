import React, { useState } from 'react';
import { Outlet, Navigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, Home, User, BookOpen, CheckSquare, BarChart2, UserPlus, Settings, Users, Menu, X, Calendar, Award, Edit3 } from 'lucide-react';

export const Layout: React.FC = () => {
    const { user, isAuthenticated, logout } = useAuth();
    const location = useLocation();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    if (!isAuthenticated || !user) {
        return <Navigate to="/login" replace />;
    }

    const navigation = [
        { name: 'Dashboard', href: '/', icon: Home, roles: ['student', 'instructor', 'coordinator', 'registrar', 'vice_dean', 'dean', 'vpaa', 'super_admin'] },
        // Super Admin
        { name: 'Account Management', href: '/superadmin/dashboard', icon: Users, roles: ['super_admin'] },
        { name: 'Curriculum Management', href: '/superadmin/curriculum', icon: BookOpen, roles: ['super_admin'] },
        { name: 'Student Registration', href: '/superadmin/register-student', icon: UserPlus, roles: ['super_admin'] },
        { name: 'Scheduling & Sectioning', href: '/superadmin/scheduling', icon: Calendar, roles: ['super_admin'] },
        // Student
        { name: 'My Grades', href: '/student/grades', icon: User, roles: ['student'] },
        { name: 'Process Tracking', href: '/student/progress', icon: BarChart2, roles: ['student'] },
        // Instructor
        { name: 'Grade Entry', href: '/instructor/grades', icon: Edit3, roles: ['instructor'] },
        { name: 'Enrolled Students', href: '/instructor/students', icon: Users, roles: ['instructor'] },
        { name: 'Class Standing', href: '/instructor/standing', icon: Award, roles: ['instructor'] },
        // Coordinator
        { name: 'Manage Approvals', href: '/coordinator/approvals', icon: CheckSquare, roles: ['coordinator'] },
        // Registrar
        { name: 'Add Student', href: '/registrar/add-student', icon: UserPlus, roles: ['registrar'] },
        { name: 'Enroll Student', href: '/registrar/enroll', icon: BookOpen, roles: ['registrar'] },
        { name: 'Manage Course', href: '/registrar/manage-course', icon: Settings, roles: ['registrar'] },
        { name: 'Assign Instructor', href: '/registrar/assign-instructor', icon: Users, roles: ['registrar'] },
        // Admin / Dean / VPAA
        { name: 'Reports', href: '/admin/reports', icon: BarChart2, roles: ['vice_dean', 'dean', 'vpaa', 'coordinator'] },
        { name: 'Process Tracking', href: '/admin/progress', icon: BarChart2, roles: ['registrar', 'vice_dean', 'dean', 'vpaa', 'super_admin'] },
        { name: 'Academic Standing', href: '/admin/academic-standing', icon: Award, roles: ['registrar', 'vice_dean', 'dean', 'vpaa', 'super_admin'] },
    ];

    const allowedNav = navigation.filter(nav => nav.roles.includes(user.role));

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row">
            {/* Mobile Header */}
            <div className="md:hidden flex items-center justify-between bg-white border-b border-gray-200 px-4 py-4 w-full shrink-0">
                <span className="text-xl font-bold text-indigo-600">Capstone</span>
                <button 
                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} 
                    className="text-gray-500 hover:text-gray-900 focus:outline-none"
                    aria-label="Toggle menu"
                >
                    {isMobileMenuOpen ? <X size={26} /> : <Menu size={26} />}
                </button>
            </div>

            {/* Sidebar Overlay for Mobile */}
            {isMobileMenuOpen && (
                <div 
                    className="fixed inset-0 z-20 bg-gray-900/50 backdrop-blur-sm md:hidden transition-opacity" 
                    onClick={() => setIsMobileMenuOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside className={`
                fixed inset-y-0 left-0 z-30 w-64 bg-white border-r border-gray-200 flex flex-col transition-transform duration-300 ease-in-out
                md:relative md:translate-x-0 shrink-0
                ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
            `}>
                <div className="h-16 flex items-center px-6 border-b border-gray-200 justify-between">
                    <span className="text-xl font-bold text-indigo-600">Capstone</span>
                    <button 
                        onClick={() => setIsMobileMenuOpen(false)} 
                        className="md:hidden text-gray-400 hover:text-gray-600 focus:outline-none"
                    >
                        <X size={20} />
                    </button>
                </div>
                <nav className="flex-1 overflow-y-auto px-4 py-6 space-y-2">
                    {allowedNav.map((item) => {
                        const active = location.pathname === item.href;
                        return (
                            <Link
                                key={item.name}
                                to={item.href}
                                onClick={() => setIsMobileMenuOpen(false)}
                                className={`flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-colors ${active
                                    ? 'bg-indigo-50 text-indigo-700'
                                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                                    }`}
                            >
                                <item.icon
                                    className={`mr-3 flex-shrink-0 h-5 w-5 ${active ? 'text-indigo-700' : 'text-gray-400 group-hover:text-gray-500'
                                        }`}
                                />
                                {item.name}
                            </Link>
                        );
                    })}
                </nav>
                <div className="p-4 border-t border-gray-200 bg-gray-50/50">
                    <div className="flex items-center px-2 py-2 mb-3">
                        <div className="h-9 w-9 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 mr-3 shadow-sm border border-indigo-200">
                            <User className="h-5 w-5" />
                        </div>
                        <div>
                            <p className="text-sm font-bold text-gray-900 truncate max-w-[130px]">{user.username}</p>
                            <p className="text-xs font-medium text-indigo-600 capitalize">{user.role}</p>
                        </div>
                    </div>
                    <button
                        onClick={logout}
                        className="flex w-full items-center justify-center px-4 py-2.5 text-sm font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors shadow-sm active:scale-95"
                    >
                        <LogOut className="mr-2 h-4 w-4" />
                        Logout
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col min-w-0 overflow-hidden h-screen md:h-auto">
                <div className="flex-1 overflow-y-auto bg-gray-50 p-4 sm:p-6 lg:p-8">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};
