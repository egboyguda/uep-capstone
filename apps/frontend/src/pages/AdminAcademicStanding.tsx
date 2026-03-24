import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { useNavigate } from 'react-router-dom';
import { Search, Loader, FileText, Award } from 'lucide-react';

export const AdminAcademicStanding: React.FC = () => {
    const [students, setStudents] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedSemester, setSelectedSemester] = useState(1);
    const [selectedYear, setSelectedYear] = useState('2023-2024');
    
    // For storing standing evaluation state when selecting a student
    const [evaluationData, setEvaluationData] = useState<any>(null);
    const [selectedStudent, setSelectedStudent] = useState<any>(null);
    const [detailedStudent, setDetailedStudent] = useState<any>(null);
    const navigate = useNavigate();

    // The Superadmin controller has getUsers
    const fetchAllStudents = async () => {
        try {
            setLoading(true);
            const res = await api.get('/superadmin/users');
            const data = (res.data.users || []).filter((u: any) => u.role === 'student');
            setStudents(data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchAllStudents();
    }, []);

    const handleSelectStudent = async (student: any) => {
        setSelectedStudent(student);
        setDetailedStudent(null);
        try {
            setLoading(true);
            const [std, detail] = await Promise.all([
                api.get(`/standings/student/${student.id}?semester=${selectedSemester}&academicYear=${selectedYear}`),
                api.get(`/superadmin/users/${student.id}`)
            ]);
            setEvaluationData({
                gpa: std.data.gpa || '',
                status: std.data.status || 'pending'
            });
            setDetailedStudent(detail.data);
        } catch (e: any) {
            alert('Could not fetch student grades/standing.');
        } finally {
            setLoading(false);
        }
    }

    const handleEvaluate = async (status: string) => {
        try {
            await api.post('/standings/evaluate', {
                studentId: selectedStudent.id,
                semester: selectedSemester,
                academicYear: selectedYear,
                status: status,
                gpa: evaluationData.gpa
            });
            alert(`Student successfully marked as ${status.toUpperCase()}`);
            handleSelectStudent(selectedStudent); // refresh
        } catch (e: any) {
            alert('Failed to evaluate standing.');
        }
    }

    return (
        <div className="space-y-6 animate-in slide-in-from-bottom-2 fade-in duration-300">
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Academic Standing Evaluation</h1>
            
            <div className="bg-white shadow rounded-lg p-6 flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700">Academic Year</label>
                    <input 
                        className="mt-1 block w-full rounded-md border-gray-300 border p-2 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                        value={selectedYear} onChange={e => setSelectedYear(e.target.value)}
                    />
                </div>
                <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700">Semester</label>
                    <select 
                        className="mt-1 block w-full rounded-md border-gray-300 border p-2 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                        value={selectedSemester} onChange={e => setSelectedSemester(parseInt(e.target.value))}
                    >
                        <option value={1}>1st Semester</option>
                        <option value={2}>2nd Semester</option>
                        <option value={3}>Summer</option>
                    </select>
                </div>
                <div className="w-full md:w-64">
                    <label className="block text-sm font-medium text-gray-700">Search Students</label>
                    <div className="mt-1 relative rounded-md shadow-sm">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Search className="h-4 w-4 text-gray-400" />
                        </div>
                        <input
                            type="text"
                            className="focus:ring-indigo-500 focus:border-indigo-500 block w-full pl-10 sm:text-sm border-gray-300 rounded-md border p-2"
                            placeholder="Search by name or ID"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1 bg-white shadow rounded-lg overflow-hidden flex flex-col h-[600px]">
                    <div className="px-4 py-5 border-b border-gray-200">
                        <h3 className="text-lg leading-6 font-medium text-gray-900">Students</h3>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4 space-y-2">
                        {students.filter(s => s.username?.toLowerCase().includes(searchQuery.toLowerCase())).map((student) => (
                            <div 
                                key={student.id} 
                                onClick={() => handleSelectStudent(student)}
                                className={`p-3 rounded-lg border cursor-pointer transition-colors ${selectedStudent?.id === student.id ? 'bg-indigo-50 border-indigo-200 shadow-sm' : 'border-gray-200 hover:bg-gray-50'}`}
                            >
                                <p className="font-semibold text-gray-900">{student.username}</p>
                                <p className="text-xs text-gray-500 capitalize">{student.role}</p>
                            </div>
                        ))}
                        {students.length === 0 && !loading && <p className="text-sm text-gray-500">No students found.</p>}
                        {loading && <Loader className="animate-spin text-gray-400 mx-auto" />}
                    </div>
                </div>

                <div className="lg:col-span-2 space-y-6">
                    {selectedStudent ? (
                        <>
                            <div className="bg-white shadow rounded-lg p-6">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h3 className="text-xl font-bold text-gray-900">{selectedStudent.username}</h3>
                                        <p className="text-sm text-gray-500">Student ID: {selectedStudent.id}</p>
                                    </div>
                                    <button 
                                        onClick={() => navigate(`/transcript/${selectedStudent.id}`)}
                                        className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
                                    >
                                        <FileText className="mr-2 h-4 w-4" />
                                        View Full Transcript
                                    </button>
                                </div>

                                {detailedStudent?.progress && (
                                    <div className="mt-6 p-4 bg-indigo-50 rounded-xl border border-indigo-100 shadow-sm">
                                        <div className="flex justify-between items-center mb-2">
                                            <h4 className="text-sm font-bold text-indigo-900">Program Completion Tracking</h4>
                                            <span className="text-xs font-bold text-indigo-600 bg-white px-2 py-1 rounded-full border border-indigo-200">{detailedStudent.progress.percentage}%</span>
                                        </div>
                                        <div className="w-full bg-indigo-200/50 rounded-full h-2 mb-3 overflow-hidden border border-indigo-200">
                                            <div 
                                                className="bg-indigo-600 h-2 rounded-full transition-all" 
                                                style={{ width: `${detailedStudent.progress.percentage}%` }}
                                            ></div>
                                        </div>
                                        <div className="flex justify-between text-xs font-semibold text-indigo-800">
                                            <span className="text-green-700">Passed: {detailedStudent.progress.passedSubjects}</span>
                                            <span className="text-orange-600">Remaining: {detailedStudent.progress.remainingSubjects}</span>
                                            <span>Total Required: {detailedStudent.progress.totalSubjects}</span>
                                        </div>
                                    </div>
                                )}
                                
                                {evaluationData && (
                                    <div className="mt-8">
                                        <h4 className="text-md font-semibold text-gray-900 mb-4 border-b pb-2">Computed Standing</h4>
                                        <div className="grid grid-cols-2 gap-4 mb-6">
                                            <div className="bg-gray-50 p-4 rounded-lg">
                                                <p className="text-sm font-medium text-gray-500">Semester GPA</p>
                                                <p className="mt-1 text-3xl font-bold text-indigo-600">{evaluationData.gpa || 'N/A'}</p>
                                            </div>
                                            <div className="bg-gray-50 p-4 rounded-lg">
                                                <p className="text-sm font-medium text-gray-500">Current Status</p>
                                                <p className="mt-1 text-2xl font-bold text-gray-900 uppercase">
                                                    <span className={`px-3 py-1 inline-flex text-sm leading-5 font-semibold rounded-full ${
                                                        evaluationData.status === 'passed' ? 'bg-green-100 text-green-800' :
                                                        evaluationData.status.includes('fail') ? 'bg-red-100 text-red-800' :
                                                        'bg-yellow-100 text-yellow-800'
                                                    }`}>
                                                        {evaluationData.status}
                                                    </span>
                                                </p>
                                            </div>
                                        </div>

                                        <div className="pt-4 border-t">
                                            <p className="text-sm font-medium text-gray-700 mb-3">Tag Student Evaluation</p>
                                            <div className="flex flex-wrap gap-3">
                                                <button onClick={() => handleEvaluate('passed')} className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:ring-2 focus:ring-green-500">
                                                    Passed
                                                </button>
                                                <button onClick={() => handleEvaluate('failed')} className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 focus:ring-2 focus:ring-red-500">
                                                    Failed
                                                </button>
                                                <button onClick={() => handleEvaluate('inc')} className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-yellow-500 hover:bg-yellow-600 focus:ring-2 focus:ring-yellow-500">
                                                    INC
                                                </button>
                                                <button onClick={() => handleEvaluate('drop')} className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-gray-700 bg-gray-200 hover:bg-gray-300 focus:ring-2 focus:ring-gray-300">
                                                    Dropped
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </>
                    ) : (
                        <div className="bg-white shadow rounded-lg p-12 text-center flex flex-col items-center justify-center">
                            <Award className="h-12 w-12 text-gray-300 mb-4" />
                            <h3 className="text-lg font-medium text-gray-900">No Student Selected</h3>
                            <p className="mt-2 text-sm text-gray-500">Select a student from the sidebar to evaluate their academic standing.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
