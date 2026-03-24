import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { UserPlus, User, ShieldAlert, CheckCircle } from 'lucide-react';

interface Course {
    id: number;
    code: string;
    name: string;
}

export const StudentRegistration: React.FC = () => {
    const { user } = useAuth();
    
    const [courses, setCourses] = useState<Course[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [successData, setSuccessData] = useState<{ studentNumber: string; username: string; defaultPassword: string } | null>(null);
    const [error, setError] = useState<string | null>(null);

    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        dateOfBirth: '',
        gender: '',
        contactNumber: '',
        address: '',
        courseId: 0
    });

    useEffect(() => {
        if (user?.role === 'super_admin') {
            fetchCourses();
        }
    }, [user]);

    const fetchCourses = async () => {
        setIsLoading(true);
        try {
            const res = await api.get('/curriculum/courses');
            setCourses(res.data);
            if (res.data.length > 0) {
                setFormData(prev => ({ ...prev, courseId: res.data[0].id }));
            }
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to load degree programs.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError(null);
        setSuccessData(null);

        try {
            const res = await api.post('/superadmin/students/register', {
                ...formData,
                courseId: parseInt(formData.courseId.toString())
            });
            setSuccessData(res.data);
            
            // Allow them to observe the success state before resetting
            setFormData({
                firstName: '',
                lastName: '',
                dateOfBirth: '',
                gender: '',
                contactNumber: '',
                address: '',
                courseId: courses.length > 0 ? courses[0].id : 0
            });
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to register student.');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (user?.role !== 'super_admin') {
        return (
            <div className="flex flex-col items-center justify-center p-12 text-center text-gray-500">
                <ShieldAlert className="w-16 h-16 text-red-500 mb-4" />
                <h2 className="text-2xl font-bold text-gray-900">Access Denied</h2>
                <p>You do not have permission to view this page.</p>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                    <UserPlus className="w-7 h-7 text-indigo-600" />
                    Student Registration
                </h1>
                <p className="text-gray-500 mt-1">Enroll a new student. Access credentials will be automatically generated upon saving.</p>
            </div>

            {error && (
                <div className="bg-red-50 text-red-700 p-4 rounded-xl border border-red-200 font-medium">
                    {error}
                </div>
            )}

            {successData && (
                <div className="bg-emerald-50 border border-emerald-200 p-6 rounded-2xl shadow-sm">
                    <div className="flex items-start gap-4">
                        <CheckCircle className="w-8 h-8 text-emerald-600 shrink-0 mt-1" />
                        <div>
                            <h3 className="text-lg font-bold text-emerald-800 mb-2">Student Registered Successfully!</h3>
                            <div className="grid sm:grid-cols-2 gap-4 mt-4">
                                <div className="bg-white p-4 rounded-xl border border-emerald-100 shadow-sm">
                                    <p className="text-xs text-emerald-600 font-semibold uppercase tracking-wider mb-1">Generated Student ID</p>
                                    <p className="font-bold text-gray-900 text-lg">{successData.studentNumber}</p>
                                </div>
                                <div className="bg-white p-4 rounded-xl border border-emerald-100 shadow-sm relative">
                                    <p className="text-xs text-emerald-600 font-semibold uppercase tracking-wider mb-1">Initial Login Terminal</p>
                                    <div className="space-y-1">
                                        <p className="text-sm"><span className="text-gray-500">Username:</span> <span className="font-semibold text-gray-900">{successData.username}</span></p>
                                        <p className="text-sm"><span className="text-gray-500">Password:</span> <span className="font-semibold text-gray-900">{successData.defaultPassword}</span></p>
                                    </div>
                                    <p className="text-[10px] text-gray-400 mt-2 italic">* Instruct student to change their password upon first login.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-6">
                
                {/* Academic Section */}
                <div>
                    <h3 className="text-sm font-bold text-indigo-600 uppercase tracking-wider mb-4 border-b border-gray-100 pb-2">Academic Placement</h3>
                    <div className="max-w-md">
                        <label className="block text-sm font-bold text-gray-700 mb-1">Degree Program / Course <span className="text-red-500">*</span></label>
                        <select 
                            required
                            name="courseId"
                            value={formData.courseId}
                            onChange={handleInputChange}
                            className="w-full px-4 py-3 rounded-xl border border-gray-300 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 outline-none transition-colors"
                        >
                            <option disabled value={0}>Select a specific Program...</option>
                            {isLoading ? (
                                <option>Loading...</option>
                            ) : (
                                courses.map(c => <option key={c.id} value={c.id}>{c.code} - {c.name}</option>)
                            )}
                        </select>
                    </div>
                </div>

                {/* Demographics Section */}
                <div>
                    <h3 className="text-sm font-bold text-indigo-600 uppercase tracking-wider mb-4 border-b border-gray-100 pb-2 mt-2">Personal Information</h3>
                    <div className="grid sm:grid-cols-2 gap-5">
                        
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">First Name <span className="text-red-500">*</span></label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <User className="h-5 w-5 text-gray-400" />
                                </div>
                                <input 
                                    type="text" required name="firstName" value={formData.firstName} onChange={handleInputChange}
                                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-600 outline-none" 
                                    placeholder="e.g. Juan" 
                                />
                            </div>
                        </div>
                        
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">Last Name <span className="text-red-500">*</span></label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <User className="h-5 w-5 text-gray-400" />
                                </div>
                                <input 
                                    type="text" required name="lastName" value={formData.lastName} onChange={handleInputChange}
                                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-600 outline-none" 
                                    placeholder="e.g. Dela Cruz" 
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">Date of Birth</label>
                            <input 
                                type="date" name="dateOfBirth" value={formData.dateOfBirth} onChange={handleInputChange}
                                className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-600 outline-none" 
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">Gender</label>
                            <select 
                                name="gender" value={formData.gender} onChange={handleInputChange}
                                className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-600 outline-none"
                            >
                                <option value="">Select Gender...</option>
                                <option value="male">Male</option>
                                <option value="female">Female</option>
                                <option value="other">Other</option>
                            </select>
                        </div>
                        
                        <div className="sm:col-span-2">
                            <label className="block text-sm font-bold text-gray-700 mb-1">Contact Number</label>
                            <input 
                                type="tel" name="contactNumber" value={formData.contactNumber} onChange={handleInputChange}
                                className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-600 outline-none" 
                                placeholder="e.g. +63 912 345 6789" 
                            />
                        </div>

                        <div className="sm:col-span-2">
                            <label className="block text-sm font-bold text-gray-700 mb-1">Residential Address</label>
                            <textarea 
                                name="address" rows={2} value={formData.address} onChange={handleInputChange}
                                className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-600 outline-none resize-none" 
                                placeholder="Full street address, city, province..." 
                            />
                        </div>

                    </div>
                </div>

                <div className="pt-4 flex justify-end">
                    <button 
                        type="submit" 
                        disabled={isSubmitting || isLoading}
                        className="bg-indigo-600 text-white font-bold py-3 px-8 rounded-xl hover:bg-indigo-700 transition disabled:opacity-75 disabled:cursor-not-allowed shadow-sm hover:shadow-md"
                    >
                        {isSubmitting ? 'Registering...' : 'Register Student & Issue Credentials'}
                    </button>
                </div>
            </form>
        </div>
    );
};
