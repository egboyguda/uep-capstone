import React, { useEffect, useState } from 'react';
import { api } from '../api';

export const InstructorDashboard: React.FC = () => {
    const [grades, setGrades] = useState<any[]>([]);
    const [myStudents, setMyStudents] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    const [newGrade, setNewGrade] = useState({ studentId: '', courseId: '', prelimGrade: '', midtermGrade: '', finalGrade: '', remarks: 'passed' });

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

    const filteredStudents = myStudents.filter(s => 
        (s.studentNumber || '').toLowerCase().includes(searchQuery.toLowerCase()) || 
        `${s.firstName} ${s.lastName}`.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleSubmitGrade = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post('/grades', {
                studentId: parseInt(newGrade.studentId),
                subjectId: parseInt(newGrade.courseId), // API expects subjectId, fixing courseId variable mismatch
                prelimGrade: newGrade.prelimGrade,
                midtermGrade: newGrade.midtermGrade,
                finalGrade: newGrade.finalGrade,
                remarks: newGrade.remarks
            });
            alert('Grade submitted successfully for approval.');
            setNewGrade({ studentId: '', courseId: '', prelimGrade: '', midtermGrade: '', finalGrade: '', remarks: 'passed' });
            fetchDashboardData(); // Refresh list
        } catch (error: any) {
            alert(error.response?.data?.message || 'Failed to submit grade');
        }
    };

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-gray-900">Instructor Dashboard</h1>

            {/* Submit Grade Form */}
            <div className="bg-white shadow rounded-lg p-6">
                <h2 className="text-lg font-medium text-gray-900 mb-4">Submit New Grade</h2>
                <form onSubmit={handleSubmitGrade} className="grid grid-cols-1 gap-4 sm:grid-cols-4 items-end">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Student ID</label>
                        <input
                            type="number"
                            required
                            className="mt-1 flex-1 block w-full rounded-md sm:text-sm border-gray-300 border p-2 focus:border-primary-500"
                            value={newGrade.studentId}
                            onChange={e => setNewGrade({ ...newGrade, studentId: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Course ID</label>
                        <input
                            type="number"
                            required
                            className="mt-1 flex-1 block w-full rounded-md sm:text-sm border-gray-300 border p-2 focus:border-primary-500"
                            value={newGrade.courseId}
                            onChange={e => setNewGrade({ ...newGrade, courseId: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Prelim</label>
                        <input
                            type="number"
                            step="0.1"
                            required
                            className="mt-1 flex-1 block w-full rounded-md sm:text-sm border-gray-300 border p-2 focus:border-primary-500"
                            value={newGrade.prelimGrade}
                            onChange={e => setNewGrade({ ...newGrade, prelimGrade: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Midterm</label>
                        <input
                            type="number"
                            step="0.1"
                            required
                            className="mt-1 flex-1 block w-full rounded-md sm:text-sm border-gray-300 border p-2 focus:border-primary-500"
                            value={newGrade.midtermGrade}
                            onChange={e => setNewGrade({ ...newGrade, midtermGrade: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Final</label>
                        <input
                            type="number"
                            step="0.1"
                            required
                            className="mt-1 flex-1 block w-full rounded-md sm:text-sm border-gray-300 border p-2 focus:border-primary-500"
                            value={newGrade.finalGrade}
                            onChange={e => setNewGrade({ ...newGrade, finalGrade: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Standing</label>
                        <select
                            required
                            className="mt-1 flex-1 block w-full rounded-md sm:text-sm border-gray-300 border p-2 focus:border-primary-500"
                            value={newGrade.remarks}
                            onChange={e => setNewGrade({ ...newGrade, remarks: e.target.value })}
                        >
                            <option value="passed">Passed</option>
                            <option value="failed">Failed</option>
                            <option value="inc">INC</option>
                            <option value="drop">Dropped</option>
                        </select>
                    </div>
                    <div>
                        <button type="submit" className="w-full inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700">
                            Submit Grade
                        </button>
                    </div>
                </form>
            </div>

            {/* Submitted Grades List */}
            <div className="bg-white shadow rounded-lg p-6">
                <h2 className="text-lg font-medium text-gray-900 mb-4">My Submitted Grades</h2>
                {loading ? (
                    <p>Loading...</p>
                ) : grades.length === 0 ? (
                    <p className="text-gray-500">No grades submitted yet.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student ID</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Course ID</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Prelim</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Midterm</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Final</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Average</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Standing</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {grades.map((g, idx) => (
                                    <tr key={idx}>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{g.studentId}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{g.subjectId}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{g.prelimGrade || '-'}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{g.midtermGrade || '-'}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{g.finalGrade || '-'}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">{g.finalCalculatedGrade || '-'}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900 capitalize">{g.remarks || 'Pending'}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm capitalize space-x-2">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${g.status === 'approved' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                                {g.status}
                                            </span>
                                            <button
                                                onClick={async () => {
                                                    const reason = prompt("Enter reason for grade change (correction):");
                                                    if (reason) {
                                                        try {
                                                            await api.post(`/grades/${g.id}/change-requests`, { reason });
                                                            alert('Grade change request submitted!');
                                                        } catch (e: any) {
                                                            alert(e.response?.data?.message || 'Error submitting request');
                                                        }
                                                    }
                                                }}
                                                className="text-primary-600 hover:text-primary-900 text-xs font-medium"
                                            >
                                                Request Change
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
            {/* Enrolled Students List */}
            <div className="bg-white shadow rounded-lg p-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4">
                    <h2 className="text-lg font-medium text-gray-900">My Enrolled Students</h2>
                    <div className="w-full sm:w-64">
                        <input
                            type="search"
                            placeholder="Search by name or number"
                            className="block w-full rounded-md sm:text-sm border-gray-300 border p-2 focus:border-primary-500"
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                        />
                    </div>
                </div>
                {loading ? (
                    <p>Loading...</p>
                ) : myStudents.length === 0 ? (
                    <p className="text-gray-500">No students enrolled in your assigned classes.</p>
                ) : filteredStudents.length === 0 ? (
                    <p className="text-gray-500">No students found matching your search.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student Number</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Program</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Course Code</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {filteredStudents.map((s, idx) => (
                                    <tr key={idx}>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{s.studentNumber || s.studentId}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{`${s.firstName} ${s.lastName}`}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{s.program}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{s.courseCode}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm capitalize">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800`}>
                                                {s.status}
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
    );
};
