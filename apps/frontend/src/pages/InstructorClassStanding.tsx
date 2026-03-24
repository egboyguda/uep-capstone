import React, { useEffect, useState } from 'react';
import { api } from '../api';
import { Award, UserCheck, AlertOctagon } from 'lucide-react';

export const InstructorClassStanding: React.FC = () => {
    const [grades, setGrades] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchGrades = async () => {
        try {
            setLoading(true);
            const gradesRes = await api.get('/grades/instructor'); // Reusing this endpoint to view grades & standing per student
            setGrades(gradesRes.data || []);
        } catch (error) {
            console.error("Failed to fetch class standing", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchGrades();
    }, []);

    // Filter to calculate aggregate metrics
    const totalGrades = grades.length;
    const passedGrades = grades.filter(g => parseFloat(g.finalCalculatedGrade) <= 3.0).length;
    const failedGrades = grades.filter(g => parseFloat(g.finalCalculatedGrade) > 3.0).length;

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-gray-900">Class Academic Standing</h1>
            <p className="text-gray-500">Monitor your students' computed standing based on the 1.0 (Highest) to 5.0 (Failed) grading scale.</p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white p-6 shadow rounded-lg border-l-4 border-indigo-500">
                    <div className="flex items-center">
                        <Award className="h-8 w-8 text-indigo-500 mr-3" />
                        <div>
                            <p className="text-sm font-medium text-gray-500 uppercase">Evaluations Displayed</p>
                            <p className="text-2xl font-bold text-gray-900">{totalGrades}</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white p-6 shadow rounded-lg border-l-4 border-green-500">
                    <div className="flex items-center">
                        <UserCheck className="h-8 w-8 text-green-500 mr-3" />
                        <div>
                            <p className="text-sm font-medium text-gray-500 uppercase">Passing Average (≤ 3.0)</p>
                            <p className="text-2xl font-bold text-gray-900">{passedGrades}</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white p-6 shadow rounded-lg border-l-4 border-red-500">
                    <div className="flex items-center">
                        <AlertOctagon className="h-8 w-8 text-red-500 mr-3" />
                        <div>
                            <p className="text-sm font-medium text-gray-500 uppercase">Failing Average (&gt; 3.0)</p>
                            <p className="text-2xl font-bold text-red-600">{failedGrades}</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-white shadow rounded-lg overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student ID</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Subject ID</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Computed Average</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Automated Standing</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {loading ? (
                            <tr><td colSpan={5} className="px-6 py-4 text-center">Loading...</td></tr>
                        ) : grades.length === 0 ? (
                            <tr><td colSpan={5} className="px-6 py-4 text-center text-gray-500">No evaluations available. Submit grades first.</td></tr>
                        ) : (
                            grades.map((g, idx) => {
                                const avg = parseFloat(g.finalCalculatedGrade || '0');
                                const isFailing = avg > 3.0;
                                const evaluationText = avg > 0 ? (isFailing ? 'Failed (Average > 3.0)' : 'Passed (Average ≤ 3.0)') : 'Pending';
                                
                                return (
                                    <tr key={idx} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">{g.studentId}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{g.subjectId}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">{avg ? avg.toFixed(2) : '-'}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                                            {avg > 0 ? (
                                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${isFailing ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
                                                    {evaluationText}
                                                </span>
                                            ) : '-'}
                                        </td>
                                    </tr>
                                )
                            })
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};
