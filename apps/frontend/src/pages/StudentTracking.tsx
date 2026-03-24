import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { BookOpen, CheckCircle, Clock } from 'lucide-react';

export const StudentTracking: React.FC = () => {
    const { user } = useAuth();
    const [progress, setProgress] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    useEffect(() => {
        const fetchProgress = async () => {
            try {
                const res = await api.get('/standings/my-progress');
                setProgress(res.data);
                setErrorMsg(null);
            } catch (err: any) {
                console.error(err);
                if (err.response?.status === 404) {
                    setErrorMsg("Student record not found. If the database was recently reset, please log out and log back in to refresh your session.");
                } else {
                    setErrorMsg(err.response?.data?.message || err.message || "An error occurred fetching progress data.");
                }
            } finally {
                setLoading(false);
            }
        };

        if (user?.role === 'student') {
            fetchProgress();
        }
    }, [user]);

    if (loading) {
        return <div className="p-8 text-center text-gray-500 font-medium">Loading progress...</div>;
    }

    if (!progress) {
        return (
            <div className="p-8 text-center flex flex-col items-center justify-center">
                <div className="text-gray-500 font-medium mb-4">Could not load progress data.</div>
                {errorMsg && (
                    <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-100 max-w-lg">
                        <p className="font-bold text-sm">Error Details:</p>
                        <p className="text-sm mt-1">{errorMsg}</p>
                    </div>
                )}
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
                <div className="h-12 w-12 bg-indigo-100 rounded-xl flex items-center justify-center text-indigo-600">
                    <BookOpen size={24} />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">My Process Tracking</h1>
                    <p className="text-gray-500 text-sm mt-1">Track your academic progress across your entire program</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-indigo-100 flex flex-col justify-center items-center">
                    <div className="text-5xl font-black text-indigo-600 mb-2">{progress.percentage}%</div>
                    <p className="text-sm font-bold text-gray-500 uppercase tracking-wider">Program Completed</p>
                    <div className="w-full bg-gray-100 rounded-full h-3 mt-4 overflow-hidden">
                        <div 
                            className="bg-indigo-600 h-full rounded-full transition-all duration-1000" 
                            style={{ width: `${progress.percentage}%` }}
                        ></div>
                    </div>
                </div>

                <div className="bg-green-50 p-6 rounded-2xl shadow-sm border border-green-100 flex items-center">
                    <div className="h-16 w-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center shrink-0">
                        <CheckCircle size={32} />
                    </div>
                    <div className="ml-6">
                        <p className="text-sm font-bold text-green-700 uppercase tracking-wider">Passed Subjects</p>
                        <p className="text-4xl font-black text-green-900 mt-1">{progress.passedSubjects}</p>
                    </div>
                </div>

                <div className="bg-orange-50 p-6 rounded-2xl shadow-sm border border-orange-100 flex items-center">
                    <div className="h-16 w-16 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center shrink-0">
                        <Clock size={32} />
                    </div>
                    <div className="ml-6">
                        <p className="text-sm font-bold text-orange-700 uppercase tracking-wider">Remaining Subjects</p>
                        <p className="text-4xl font-black text-orange-900 mt-1">{progress.remainingSubjects}</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col h-[500px]">
                    <div className="bg-green-600 text-white px-6 py-4">
                        <h2 className="text-lg font-bold flex items-center gap-2">
                            <CheckCircle size={20} />
                            Completed Subjects
                        </h2>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4 space-y-3">
                        {progress.passedList?.length > 0 ? (
                            progress.passedList.map((subject: any, idx: number) => (
                                <div key={idx} className="p-3 bg-gray-50 rounded-xl border border-gray-100 flex flex-col">
                                    <span className="font-bold text-gray-900">{subject.courseCode}</span>
                                    <span className="text-sm text-gray-500">{subject.name}</span>
                                </div>
                            ))
                        ) : (
                            <p className="text-gray-500 text-center mt-8">No subjects completed yet.</p>
                        )}
                    </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col h-[500px]">
                    <div className="bg-orange-500 text-white px-6 py-4">
                        <h2 className="text-lg font-bold flex items-center gap-2">
                            <Clock size={20} />
                            Remaining Subjects
                        </h2>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4 space-y-3">
                        {progress.remainingList?.length > 0 ? (
                            progress.remainingList.map((subject: any, idx: number) => (
                                <div key={idx} className="p-3 bg-gray-50 rounded-xl border border-gray-100 flex flex-col">
                                    <span className="font-bold text-gray-900">{subject.courseCode}</span>
                                    <span className="text-sm text-gray-500">{subject.name}</span>
                                    {subject.prerequisites && subject.prerequisites.length > 0 && (
                                        <div className="mt-2 pt-2 border-t border-gray-200 flex flex-wrap gap-1 items-center">
                                            <span className="text-[10px] font-bold text-orange-600 uppercase">Requires:</span>
                                            {subject.prerequisites.map((pReq: any, i: number) => (
                                                <span key={i} className="text-[10px] font-medium bg-orange-100 text-orange-800 px-1.5 py-0.5 rounded">
                                                    {pReq.courseCode}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ))
                        ) : (
                            <p className="text-gray-500 text-center mt-8">All subjects completed!</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
