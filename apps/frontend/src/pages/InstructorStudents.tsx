import React, { useEffect, useState } from 'react';
import { api } from '../api';

export const InstructorStudents: React.FC = () => {
    const [myStudents, setMyStudents] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    const fetchStudents = async () => {
        try {
            setLoading(true);
            const studentsRes = await api.get('/courses/my-students');
            setMyStudents(studentsRes.data || []);
        } catch (error) {
            console.error("Failed to fetch dashboard data", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStudents();
    }, []);

    const filteredStudents = myStudents.filter(s => 
        (s.studentNumber || '').toLowerCase().includes(searchQuery.toLowerCase()) || 
        `${s.firstName} ${s.lastName}`.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-gray-900">Enrolled Students</h1>
            
            <div className="bg-white shadow rounded-lg p-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4">
                    <h2 className="text-lg font-medium text-gray-900">My Students</h2>
                    <div className="w-full sm:w-64">
                        <input
                            type="search"
                            placeholder="Search by name or number"
                            className="block w-full rounded-md sm:text-sm border-gray-300 border p-2 focus:border-indigo-500"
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
                                    <tr key={idx} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{s.studentNumber || s.studentId}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">{`${s.firstName} ${s.lastName}`}</td>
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
