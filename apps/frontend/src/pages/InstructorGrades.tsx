import React, { useEffect, useState } from 'react';
import { api } from '../api';

export const InstructorGrades: React.FC = () => {
    const [grades, setGrades] = useState<any[]>([]);
    const [myStudents, setMyStudents] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;
    const [newGrade, setNewGrade] = useState({ studentId: '', courseId: '', prelimGrade: '', midtermGrade: '', finalGrade: '' });
    const [isEditing, setIsEditing] = useState(false);
    const [studentSearch, setStudentSearch] = useState('');
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            const [gradesRes, studentsRes] = await Promise.all([
                api.get('/grades/instructor'),
                api.get('/courses/my-students')
            ]);
            setGrades(gradesRes.data || []);
            setMyStudents(studentsRes.data || []);
        } catch (error) {
            console.error("Failed to fetch dashboard data", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const handleSubmitGrade = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post('/grades', {
                studentId: parseInt(newGrade.studentId),
                subjectId: parseInt(newGrade.courseId),
                prelimGrade: newGrade.prelimGrade,
                midtermGrade: newGrade.midtermGrade,
                finalGrade: newGrade.finalGrade
            });
            alert(isEditing ? 'Grade updated successfully.' : 'Grade submitted successfully.');
            setNewGrade({ studentId: '', courseId: '', prelimGrade: '', midtermGrade: '', finalGrade: '' });
            setIsEditing(false);
            fetchDashboardData();
        } catch (error: any) {
            alert(error.response?.data?.message || 'Failed to submit grade');
        }
    };

    const totalPages = Math.ceil(grades.length / itemsPerPage);
    const currentGrades = grades.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    const handleEditClick = (g: any) => {
        setNewGrade({
            studentId: g.studentId.toString(),
            courseId: g.subjectId.toString(),
            prelimGrade: g.prelimGrade || '',
            midtermGrade: g.midtermGrade || '',
            finalGrade: g.finalGrade || ''
        });
        setIsEditing(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const uniqueStudents = Array.from(new Map(myStudents.map(s => [s.studentId, s])).values());
    const filteredStudents = uniqueStudents.filter((s: any) => 
        `${s.firstName} ${s.lastName} ${s.studentNumber}`.toLowerCase().includes(studentSearch.toLowerCase())
    );
    const selectedStudent = uniqueStudents.find((s: any) => s.studentId.toString() === newGrade.studentId);
    const displayStudentName = selectedStudent ? `${selectedStudent.firstName} ${selectedStudent.lastName} (${selectedStudent.studentNumber})` : '';

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-gray-900">{isEditing ? 'Edit Grade' : 'Grade Entry Form'}</h1>

            <div className="bg-white shadow rounded-lg p-6">
                <h2 className="text-lg font-medium text-gray-900 mb-4">{isEditing ? 'Update Existing Grade (1.0 - 5.0 Scale)' : 'Submit New Grade (1.0 - 5.0 Scale)'}</h2>
                <form onSubmit={handleSubmitGrade} className="grid grid-cols-1 gap-4 sm:grid-cols-4 items-end">
                    <div className="relative">
                        <label className="block text-sm font-medium text-gray-700">Search & Select Student</label>
                        {!isEditing ? (
                            <div className="relative mt-1">
                                <input
                                    type="text"
                                    className="flex-1 block w-full rounded-md sm:text-sm border-gray-300 border p-2 focus:border-indigo-500"
                                    placeholder="Search by name or number..."
                                    value={isDropdownOpen ? studentSearch : displayStudentName}
                                    onClick={() => setIsDropdownOpen(true)}
                                    onBlur={() => setTimeout(() => setIsDropdownOpen(false), 200)}
                                    onChange={(e) => {
                                        setStudentSearch(e.target.value);
                                        setIsDropdownOpen(true);
                                        if (e.target.value === '') setNewGrade({ ...newGrade, studentId: '' });
                                    }}
                                />
                                {isDropdownOpen && (
                                    <div className="absolute z-10 mt-1 w-full bg-white shadow-lg max-h-60 rounded-md py-1 text-base ring-1 ring-black ring-opacity-5 overflow-auto focus:outline-none sm:text-sm">
                                        {filteredStudents.length > 0 ? (
                                            filteredStudents.map((s: any) => (
                                                <div 
                                                    key={s.studentId} 
                                                    className="cursor-pointer select-none relative py-2 pl-3 pr-9 hover:bg-indigo-600 hover:text-white"
                                                    onClick={() => {
                                                        setNewGrade({ ...newGrade, studentId: s.studentId.toString(), courseId: '' });
                                                        setStudentSearch('');
                                                        setIsDropdownOpen(false);
                                                    }}
                                                >
                                                    <span className="block truncate font-normal">
                                                        {s.firstName} {s.lastName} ({s.studentNumber})
                                                    </span>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="cursor-default select-none relative py-2 pl-3 pr-9 text-gray-500">
                                                No matches found
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        ) : (
                            <input disabled className="mt-1 flex-1 block w-full rounded-md sm:text-sm border-gray-300 border p-2 bg-gray-100" value={displayStudentName} />
                        )}
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Select Subject</label>
                        <select required disabled={isEditing || !newGrade.studentId} className="mt-1 flex-1 block w-full rounded-md sm:text-sm border-gray-300 border p-2 focus:border-indigo-500 disabled:bg-gray-100" value={newGrade.courseId} onChange={e => setNewGrade({ ...newGrade, courseId: e.target.value })}>
                            <option value="">-- Choose Subject --</option>
                            {myStudents.filter(s => s.studentId === parseInt(newGrade.studentId)).map((s: any) => (
                                <option key={s.subjectId} value={s.subjectId}>{s.courseCode}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Prelim (1.0-5.0)</label>
                        <input type="number" step="0.01" required className="mt-1 flex-1 block w-full rounded-md sm:text-sm border-gray-300 border p-2 focus:border-indigo-500" value={newGrade.prelimGrade} onChange={e => setNewGrade({ ...newGrade, prelimGrade: e.target.value })} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Midterm (1.0-5.0)</label>
                        <input type="number" step="0.01" required className="mt-1 flex-1 block w-full rounded-md sm:text-sm border-gray-300 border p-2 focus:border-indigo-500" value={newGrade.midtermGrade} onChange={e => setNewGrade({ ...newGrade, midtermGrade: e.target.value })} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Final (1.0-5.0)</label>
                        <input type="number" step="0.01" required className="mt-1 flex-1 block w-full rounded-md sm:text-sm border-gray-300 border p-2 focus:border-indigo-500" value={newGrade.finalGrade} onChange={e => setNewGrade({ ...newGrade, finalGrade: e.target.value })} />
                    </div>
                    <div>
                        <button type="submit" className={`w-full inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white hover:bg-opacity-90 ${isEditing ? 'bg-amber-600' : 'bg-indigo-600'}`}>
                            {isEditing ? 'Save Update' : 'Submit Grade'}
                        </button>
                    </div>
                </form>
            </div>

            <div className="bg-white shadow rounded-lg p-6">
                <h2 className="text-lg font-medium text-gray-900 mb-4">My Submitted Grades</h2>
                {loading ? <p>Loading...</p> : grades.length === 0 ? <p className="text-gray-500">No grades submitted yet.</p> : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student Number</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Subject ID</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Prelim</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Midterm</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Final</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Average</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {currentGrades.map((g, idx) => (
                                    <tr key={idx} className={isEditing && newGrade.studentId === g.studentId.toString() && newGrade.courseId === g.subjectId.toString() ? 'bg-amber-50' : ''}>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{g.studentNumber || g.studentId}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{g.firstName ? `${g.firstName} ${g.lastName}` : '-'}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{g.subjectId}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{g.prelimGrade || '-'}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{g.midtermGrade || '-'}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{g.finalGrade || '-'}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">{g.finalCalculatedGrade || '-'}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-medium">
                                            <button onClick={() => handleEditClick(g)} className="text-indigo-600 hover:text-indigo-900 bg-indigo-50 px-3 py-1 rounded">Edit</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        
                        {/* Pagination Controls */}
                        {totalPages > 1 && (
                            <div className="flex items-center justify-between border-t border-gray-200 bg-white px-4 py-3 sm:px-6 mt-4">
                                <div className="flex flex-1 justify-between sm:hidden">
                                    <button onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))} disabled={currentPage === 1} className="relative inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50">Previous</button>
                                    <button onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))} disabled={currentPage === totalPages} className="relative ml-3 inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50">Next</button>
                                </div>
                                <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
                                    <div>
                                        <p className="text-sm text-gray-700">
                                            Showing <span className="font-medium">{((currentPage - 1) * itemsPerPage) + 1}</span> to <span className="font-medium">{Math.min(currentPage * itemsPerPage, grades.length)}</span> of <span className="font-medium">{grades.length}</span> results
                                        </p>
                                    </div>
                                    <div>
                                        <nav className="isolate inline-flex -space-x-px rounded-md shadow-sm" aria-label="Pagination">
                                            <button onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))} disabled={currentPage === 1} className="relative inline-flex items-center rounded-l-md px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20 focus:outline-offset-0 disabled:opacity-50">
                                                <span className="sr-only">Previous</span>
                                                &larr;
                                            </button>
                                            <span className="relative inline-flex items-center px-4 py-2 text-sm font-semibold text-gray-900 ring-1 ring-inset ring-gray-300 focus:outline-offset-0">
                                                Page {currentPage} of {totalPages}
                                            </span>
                                            <button onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))} disabled={currentPage === totalPages} className="relative inline-flex items-center rounded-r-md px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20 focus:outline-offset-0 disabled:opacity-50">
                                                <span className="sr-only">Next</span>
                                                &rarr;
                                            </button>
                                        </nav>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};
