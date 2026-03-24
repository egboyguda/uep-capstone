import React, { useEffect, useState } from 'react';
import { api } from '../api';

export const CoordinatorDashboard: React.FC = () => {
    const [grades, setGrades] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const [changeRequests, setChangeRequests] = useState<any[]>([]);

    const fetchGrades = async () => {
        try {
            setLoading(true);
            const [gradesRes, requestsRes] = await Promise.all([
                api.get('/grades'),
                api.get('/grades/change-requests')
            ]);
            // Show only pending grades for approval
            setGrades((gradesRes.data || []).filter((g: any) => g.status === 'submitted'));
            // Show only pending change requests
            setChangeRequests((requestsRes.data || []).filter((r: any) => r.status === 'pending'));
        } catch (error) {
            console.error("Failed to fetch pending grades or requests", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchGrades();
    }, []);

    const handleApprove = async (id: number) => {
        try {
            await api.put(`/grades/${id}/approve`, { status: 'approved' });
            alert('Grade approved successfully.');
            fetchGrades();
        } catch (error: any) {
            alert(error.response?.data?.message || 'Failed to approve grade');
        }
    };

    const handleReject = async (id: number) => {
        try {
            await api.put(`/grades/${id}/approve`, { status: 'rejected' });
            alert('Grade rejected.');
            fetchGrades();
        } catch (error: any) {
            alert(error.response?.data?.message || 'Failed to reject grade');
        }
    };

    const resolveChangeRequest = async (id: number, status: 'approved' | 'rejected') => {
        try {
            await api.put(`/grades/change-requests/${id}/resolve`, { status });
            alert(`Change request marked as ${status}`);
            fetchGrades();
        } catch (error: any) {
            alert(error.response?.data?.message || 'Failed to resolve change request');
        }
    };

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-gray-900">Coordinator Dashboard</h1>

            <div className="bg-white shadow rounded-lg p-6">
                <h2 className="text-lg font-medium text-gray-900 mb-4">Pending Grade Approvals</h2>
                {loading ? (
                    <p>Loading...</p>
                ) : grades.length === 0 ? (
                    <p className="text-gray-500">No pending grades require approval.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student ID</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Course ID</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Grade</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {grades.map((g, idx) => (
                                    <tr key={idx}>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{g.id}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{g.studentId}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{g.subjectId}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">{g.gradeValue}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 space-x-2">
                                            <button
                                                onClick={() => handleApprove(g.id)}
                                                className="inline-flex items-center justify-center px-3 py-1 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-green-600 hover:bg-green-700"
                                            >
                                                Approve
                                            </button>
                                            <button
                                                onClick={() => handleReject(g.id)}
                                                className="inline-flex items-center justify-center px-3 py-1 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-red-600 hover:bg-red-700"
                                            >
                                                Reject
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Pending Change Requests Table */}
            <div className="bg-white shadow rounded-lg p-6">
                <h2 className="text-lg font-medium text-gray-900 mb-4">Pending Grade Change Requests (Module 1)</h2>
                {loading ? (
                    <p>Loading...</p>
                ) : changeRequests.length === 0 ? (
                    <p className="text-gray-500">No pending change requests.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Request ID</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Grade ID</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Requested By</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Reason</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {changeRequests.map((r, idx) => (
                                    <tr key={idx}>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{r.id}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{r.gradeId}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">User {r.requestedBy}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{r.reason}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 space-x-2">
                                            <button
                                                onClick={() => resolveChangeRequest(r.id, 'approved')}
                                                className="inline-flex items-center justify-center px-3 py-1 border border-transparent text-xs font-medium rounded shadow-sm text-emerald-700 bg-emerald-100 hover:bg-emerald-200"
                                            >
                                                Approve
                                            </button>
                                            <button
                                                onClick={() => resolveChangeRequest(r.id, 'rejected')}
                                                className="inline-flex items-center justify-center px-3 py-1 border border-transparent text-xs font-medium rounded shadow-sm text-red-700 bg-red-100 hover:bg-red-200"
                                            >
                                                Reject
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            <div className="bg-white shadow rounded-lg p-6">
                <h2 className="text-lg font-medium text-gray-900 mb-4">Manage Proposed Subjects</h2>
                <p className="text-sm text-gray-600 mb-4">Review and configure proposed subjects for the upcoming semester (FREQ 7 & 8).</p>
                <form
                    className="space-y-4"
                    onSubmit={async (e) => {
                        e.preventDefault();
                        const target = e.target as typeof e.target & {
                            studentId: { value: string };
                            subjectId: { value: string };
                            action: { value: string };
                        };

                        try {
                            await api.post('/courses/subjects/proposed', {
                                studentId: parseInt(target.studentId.value),
                                subjectId: parseInt(target.subjectId.value),
                                action: target.action.value // 'added', 'removed', 'force_added'
                            });
                            alert('Subject action applied successfully');
                            target.studentId.value = '';
                            target.subjectId.value = '';
                        } catch (error: any) {
                            alert(error.response?.data?.message || 'Failed to process subject action');
                        }
                    }}
                >
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Student ID</label>
                            <input name="studentId" type="number" required className="mt-1 block w-full rounded-md sm:text-sm border-gray-300 border p-2 focus:border-primary-500" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Subject ID</label>
                            <input name="subjectId" type="number" required className="mt-1 block w-full rounded-md sm:text-sm border-gray-300 border p-2 focus:border-primary-500" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Action</label>
                            <select name="action" required className="mt-1 block w-full bg-white rounded-md sm:text-sm border-gray-300 border p-2 focus:border-primary-500">
                                <option value="added">Add</option>
                                <option value="removed">Remove</option>
                                <option value="force_added">Force Add</option>
                            </select>
                        </div>
                    </div>
                    <button type="submit" className="w-full sm:w-auto inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700">
                        Apply Subject Action
                    </button>
                </form>
            </div>
        </div>
    );
};
