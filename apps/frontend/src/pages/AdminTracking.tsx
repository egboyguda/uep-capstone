import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { Search, Loader, BookOpen, CheckCircle, Clock, Award } from 'lucide-react';

export const AdminTracking: React.FC = () => {
    const [students, setStudents] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedStudent, setSelectedStudent] = useState<any>(null);
    const [detailedStudent, setDetailedStudent] = useState<any>(null);

    const fetchAllStudents = async () => {
        try {
            setLoading(true);
            const res = await api.get('/superadmin/users');
            const data = (res.data || []).filter((u: any) => u.role === 'student');
            setStudents(data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAllStudents();
    }, []);

    const handleSelectStudent = async (student: any) => {
        setSelectedStudent(student);
        setDetailedStudent(null);
        try {
            setLoading(true);
            const detail = await api.get(`/superadmin/users/${student.id}`);
            setDetailedStudent(detail.data);
        } catch (e: any) {
            alert('Could not fetch detailed student info.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6 animate-in slide-in-from-bottom-2 fade-in duration-300 max-w-7xl mx-auto">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <div className="h-12 w-12 bg-indigo-100 rounded-xl flex items-center justify-center text-indigo-600">
                        <BookOpen size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Student Process Tracking</h1>
                        <p className="text-gray-500 text-sm mt-1">Review academic progress and program completion for any student</p>
                    </div>
                </div>
                <div className="w-full md:w-72">
                    <div className="relative rounded-md shadow-sm">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Search className="h-4 w-4 text-gray-400" />
                        </div>
                        <input
                            type="text"
                            className="bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 block w-full pl-10 sm:text-sm border-gray-200 rounded-xl border p-2.5 transition-colors"
                            placeholder="Search by name or ID"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1 bg-white shadow-sm border border-gray-100 rounded-2xl overflow-hidden flex flex-col h-[700px]">
                    <div className="px-5 py-4 border-b border-gray-100 bg-gray-50/50">
                        <h3 className="text-sm font-bold text-gray-600 uppercase tracking-wider">Students Directory</h3>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4 space-y-2">
                        {students.filter(s => s.username?.toLowerCase().includes(searchQuery.toLowerCase())).map((student) => (
                            <div 
                                key={student.id} 
                                onClick={() => handleSelectStudent(student)}
                                className={`p-4 rounded-xl border cursor-pointer transition-all ${selectedStudent?.id === student.id ? 'bg-indigo-50 border-indigo-200 shadow-sm ring-1 ring-indigo-500' : 'border-gray-100 hover:border-indigo-100 hover:bg-gray-50'}`}
                            >
                                <div className="flex items-center gap-3">
                                    <div className="h-10 w-10 shrink-0 bg-indigo-100 text-indigo-700 rounded-full flex items-center justify-center font-bold">
                                        {student.username.charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                        <p className="font-bold text-gray-900">{student.username}</p>
                                        <p className="text-xs text-gray-500 font-medium tracking-wide">User ID: {student.id}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                        {students.length === 0 && !loading && <p className="text-sm text-gray-500 p-4 text-center">No students found.</p>}
                        {loading && <div className="flex justify-center p-8"><Loader className="animate-spin text-indigo-500 h-8 w-8" /></div>}
                    </div>
                </div>

                <div className="lg:col-span-2 space-y-6">
                    {selectedStudent ? (
                        <>
                            {loading && !detailedStudent ? (
                                <div className="bg-white shadow-sm border border-gray-100 rounded-2xl p-12 flex justify-center items-center h-[700px]">
                                    <Loader className="animate-spin text-indigo-500 h-10 w-10" />
                                </div>
                            ) : detailedStudent?.progress ? (
                                <div className="space-y-6">
                                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex justify-between items-center">
                                        <div className="flex items-center gap-4">
                                            <div className="h-16 w-16 bg-indigo-100 text-indigo-700 rounded-full flex items-center justify-center font-bold text-2xl border-4 border-white shadow-sm">
                                                {selectedStudent.username.charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <h3 className="text-2xl font-bold text-gray-900">{selectedStudent.username}</h3>
                                                <p className="text-sm font-medium text-indigo-600 mt-1">{detailedStudent.courseName || 'No Course Enrolled'}</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Student Num</p>
                                            <p className="text-lg font-bold text-gray-800">{detailedStudent.studentNumber}</p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-indigo-100 flex flex-col justify-center items-center">
                                            <div className="text-5xl font-black text-indigo-600 mb-2">{detailedStudent.progress.percentage}%</div>
                                            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Program Completed</p>
                                            <div className="w-full bg-gray-100 rounded-full h-3 mt-4 overflow-hidden">
                                                <div 
                                                    className="bg-indigo-600 h-full rounded-full transition-all duration-1000" 
                                                    style={{ width: `${detailedStudent.progress.percentage}%` }}
                                                ></div>
                                            </div>
                                        </div>

                                        <div className="bg-green-50 p-6 rounded-2xl shadow-sm border border-green-100 flex flex-col justify-center items-center">
                                            <CheckCircle size={32} className="text-green-500 mb-2" />
                                            <p className="text-4xl font-black text-green-700">{detailedStudent.progress.passedSubjects}</p>
                                            <p className="text-xs font-bold text-green-800 uppercase tracking-wider mt-1">Passed Subjects</p>
                                        </div>

                                        <div className="bg-orange-50 p-6 rounded-2xl shadow-sm border border-orange-100 flex flex-col justify-center items-center">
                                            <Clock size={32} className="text-orange-500 mb-2" />
                                            <p className="text-4xl font-black text-orange-700">{detailedStudent.progress.remainingSubjects}</p>
                                            <p className="text-xs font-bold text-orange-800 uppercase tracking-wider mt-1">Remaining Subjects</p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-[400px]">
                                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col h-full">
                                            <div className="bg-green-600 text-white px-5 py-3 flex items-center gap-2">
                                                <CheckCircle size={18} />
                                                <h3 className="text-sm font-bold uppercase tracking-wider">Completed Subjects</h3>
                                            </div>
                                            <div className="flex-1 overflow-y-auto p-3 space-y-2">
                                                {detailedStudent.progress.passedList?.map((s: any, i: number) => (
                                                    <div key={i} className="px-4 py-3 bg-gray-50 rounded-lg border border-gray-100 flex flex-col">
                                                        <span className="text-sm font-bold text-gray-900">{s.courseCode}</span>
                                                        <span className="text-xs text-gray-500">{s.name}</span>
                                                    </div>
                                ))}
                                                {!detailedStudent.progress.passedList?.length && <p className="text-xs text-gray-400 text-center mt-6">No passed subjects.</p>}
                                            </div>
                                        </div>

                                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col h-full">
                                            <div className="bg-orange-500 text-white px-5 py-3 flex items-center gap-2">
                                                <Clock size={18} />
                                                <h3 className="text-sm font-bold uppercase tracking-wider">Remaining Subjects</h3>
                                            </div>
                                            <div className="flex-1 overflow-y-auto p-3 space-y-2">
                                                {detailedStudent.progress.remainingList?.map((s: any, i: number) => (
                                                    <div key={i} className="px-4 py-3 bg-gray-50 rounded-lg border border-gray-100 flex flex-col">
                                                        <span className="text-sm font-bold text-gray-900">{s.courseCode}</span>
                                                        <span className="text-xs text-gray-500">{s.name}</span>
                                                        {s.prerequisites && s.prerequisites.length > 0 && (
                                                            <div className="mt-2 pt-2 border-t border-gray-200 flex flex-wrap gap-1 items-center">
                                                                <span className="text-[10px] font-bold text-orange-600 uppercase">Requires:</span>
                                                                {s.prerequisites.map((pReq: any, pIndex: number) => (
                                                                    <span key={pIndex} className="text-[10px] font-medium bg-orange-100 text-orange-800 px-1.5 py-0.5 rounded">
                                                                        {pReq.courseCode}
                                                                    </span>
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>
                                                ))}
                                                {!detailedStudent.progress.remainingList?.length && <p className="text-xs text-gray-400 text-center mt-6">No remaining subjects!</p>}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="bg-white shadow-sm border border-gray-100 rounded-2xl p-12 text-center h-[700px] flex flex-col justify-center items-center">
                                    <h3 className="text-lg font-bold text-gray-900">Tracking Unavailable</h3>
                                    <p className="text-gray-500 text-sm mt-2">This student does not have any trackable prospectus data. They may not be properly enrolled in a course.</p>
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="bg-white shadow-sm border border-gray-100 rounded-2xl p-12 text-center flex flex-col items-center justify-center h-[700px]">
                            <Award className="h-16 w-16 text-gray-200 mb-4" />
                            <h3 className="text-xl font-bold text-gray-900">No Student Selected</h3>
                            <p className="mt-2 text-sm text-gray-500 max-w-sm">Select a student from the directory on the left to review their complete academic progress tracking.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
