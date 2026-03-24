import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { BookOpen, GraduationCap, Link2, Plus, Trash2, Edit2, X, ShieldAlert, Check } from 'lucide-react';

interface Course {
    id: number;
    code: string;
    name: string;
}

interface Subject {
    id: number;
    courseId: number;
    courseCode: string;
    name: string;
    units: number;
    isProposed: boolean;
}

interface Prerequisite {
    id: number;
    subjectId: number;
    prerequisiteId: number;
}

export const CurriculumManagement: React.FC = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState<'courses' | 'subjects' | 'prerequisites'>('courses');
    
    // Data States
    const [courses, setCourses] = useState<Course[]>([]);
    const [subjects, setSubjects] = useState<Subject[]>([]);
    const [prerequisites, setPrerequisites] = useState<Prerequisite[]>([]);
    
    // UI States
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Modal States
    const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
    const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
    const [courseForm, setCourseForm] = useState({ code: '', name: '' });

    const [isSubjectModalOpen, setIsSubjectModalOpen] = useState(false);
    const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
    const [subjectForm, setSubjectForm] = useState({ courseId: 0, courseCode: '', name: '', units: 3 });
    const [selectedCourseFilterId, setSelectedCourseFilterId] = useState<number>(0);

    const [isPrereqModalOpen, setIsPrereqModalOpen] = useState(false);
    const [prereqForm, setPrereqForm] = useState<{ subjectId: number, prerequisiteIds: number[] }>({ subjectId: 0, prerequisiteIds: [] });

    const fetchData = async () => {
        setIsLoading(true);
        try {
            const [cRes, sRes, pRes] = await Promise.all([
                api.get('/curriculum/courses'),
                api.get('/curriculum/subjects'),
                api.get('/curriculum/prerequisites')
            ]);
            setCourses(cRes.data);
            setSubjects(sRes.data);
            setPrerequisites(pRes.data);
            
            if (cRes.data.length > 0 && selectedCourseFilterId === 0) {
                setSelectedCourseFilterId(cRes.data[0].id);
            }
            
            setError(null);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to load curriculum data');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (user?.role === 'super_admin') {
            fetchData();
        }
    }, [user]);

    // --- COURSE HANDLERS ---
    const handleCourseSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (selectedCourse) {
                await api.put(`/curriculum/courses/${selectedCourse.id}`, courseForm);
            } else {
                await api.post('/curriculum/courses', courseForm);
            }
            setIsCourseModalOpen(false);
            fetchData();
        } catch (err: any) {
            alert(err.response?.data?.message || 'Error saving course');
        }
    };

    const deleteCourse = async (id: number) => {
        if (window.confirm('Delete this degree program? Ensure no subjects are tied to it first.')) {
            try {
                await api.delete(`/curriculum/courses/${id}`);
                fetchData();
            } catch (err: any) {
                alert(err.response?.data?.message || 'Error deleting course');
            }
        }
    };

    // --- SUBJECT HANDLERS ---
    const handleSubjectSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (selectedSubject) {
                await api.put(`/curriculum/subjects/${selectedSubject.id}`, subjectForm);
            } else {
                await api.post('/curriculum/subjects', subjectForm);
            }
            setIsSubjectModalOpen(false);
            fetchData();
        } catch (err: any) {
            alert(err.response?.data?.message || 'Error saving subject');
        }
    };

    const deleteSubject = async (id: number) => {
        if (window.confirm('Delete this subject? This will also remove its prerequisite maps.')) {
            try {
                await api.delete(`/curriculum/subjects/${id}`);
                fetchData();
            } catch (err: any) {
                alert(err.response?.data?.message || 'Error deleting subject');
            }
        }
    };

    // --- PREREQUISITE HANDLERS ---
    const handlePrereqSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post('/curriculum/prerequisites', prereqForm);
            setIsPrereqModalOpen(false);
            fetchData();
        } catch (err: any) {
            alert(err.response?.data?.message || 'Error mapping prerequisite');
        }
    };

    const deletePrereq = async (id: number) => {
        if (window.confirm('Remove this prerequisite mapping?')) {
            try {
                await api.delete(`/curriculum/prerequisites/${id}`);
                fetchData();
            } catch (err: any) {
                alert(err.response?.data?.message || 'Error deleting mapping');
            }
        }
    };

    // Helpers
    const getSubjectInfo = (id: number) => subjects.find(s => s.id === id);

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
        <div className="space-y-6 max-w-7xl mx-auto">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                        <BookOpen className="w-7 h-7 text-indigo-600" />
                        Curriculum Management
                    </h1>
                    <p className="text-gray-500 mt-1">Manage degree programs, subjects, units, and dependencies</p>
                </div>
            </div>

            {error && (
                <div className="bg-red-50 text-red-700 p-4 rounded-xl border border-red-200">
                    {error}
                </div>
            )}

            {/* Tabs */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="border-b border-gray-200 flex overflow-x-auto hide-scrollbar">
                    <button
                        onClick={() => setActiveTab('courses')}
                        className={`flex items-center gap-2 px-6 py-4 font-medium text-sm transition-colors whitespace-nowrap ${
                            activeTab === 'courses' ? 'border-b-2 border-indigo-600 text-indigo-700 bg-indigo-50/50' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
                        }`}
                    >
                        <GraduationCap className="w-4 h-4" />
                        Degree Programs
                    </button>
                    <button
                        onClick={() => setActiveTab('subjects')}
                        className={`flex items-center gap-2 px-6 py-4 font-medium text-sm transition-colors whitespace-nowrap ${
                            activeTab === 'subjects' ? 'border-b-2 border-indigo-600 text-indigo-700 bg-indigo-50/50' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
                        }`}
                    >
                        <BookOpen className="w-4 h-4" />
                        Subjects & Units
                    </button>
                    <button
                        onClick={() => setActiveTab('prerequisites')}
                        className={`flex items-center gap-2 px-6 py-4 font-medium text-sm transition-colors whitespace-nowrap ${
                            activeTab === 'prerequisites' ? 'border-b-2 border-indigo-600 text-indigo-700 bg-indigo-50/50' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
                        }`}
                    >
                        <Link2 className="w-4 h-4" />
                        Prerequisites Map
                    </button>
                </div>

                <div className="p-6">
                    {/* Courses Tab */}
                    {activeTab === 'courses' && (
                        <div>
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-lg font-bold text-gray-900">Manage Programs</h2>
                                <button
                                    onClick={() => {
                                        setSelectedCourse(null);
                                        setCourseForm({ code: '', name: '' });
                                        setIsCourseModalOpen(true);
                                    }}
                                    className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
                                >
                                    <Plus className="w-4 h-4" /> New Program
                                </button>
                            </div>
                            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                                {isLoading ? <p className="text-gray-500">Loading...</p> : courses.length === 0 ? <p className="text-gray-500 col-span-3">No programs found.</p> : courses.map(c => (
                                    <div key={c.id} className="border border-gray-200 rounded-xl p-5 hover:border-indigo-300 transition-colors bg-white shadow-sm flex flex-col">
                                        <div className="flex justify-between items-start mb-2">
                                            <span className="bg-indigo-100 text-indigo-800 text-xs font-bold px-2.5 py-1 rounded-md">{c.code}</span>
                                            <div className="flex gap-2">
                                                <button onClick={() => { setSelectedCourse(c); setCourseForm({ code: c.code, name: c.name }); setIsCourseModalOpen(true); }} className="text-gray-400 hover:text-indigo-600 transition"><Edit2 className="w-4 h-4" /></button>
                                                <button onClick={() => deleteCourse(c.id)} className="text-gray-400 hover:text-red-600 transition"><Trash2 className="w-4 h-4" /></button>
                                            </div>
                                        </div>
                                        <h3 className="font-semibold text-gray-900 line-clamp-2 leading-snug">{c.name}</h3>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Subjects Tab */}
                    {activeTab === 'subjects' && (
                        <div>
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                                <div className="flex items-center gap-3">
                                    <h2 className="text-lg font-bold text-gray-900">Manage Subjects</h2>
                                    <select 
                                        value={selectedCourseFilterId} 
                                        onChange={(e) => setSelectedCourseFilterId(parseInt(e.target.value))}
                                        className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block p-2"
                                    >
                                        <option value={0} disabled>Select Program...</option>
                                        {courses.map(c => <option key={`filter-${c.id}`} value={c.id}>{c.code}</option>)}
                                    </select>
                                </div>
                                <button
                                    onClick={() => {
                                        if (selectedCourseFilterId === 0) {
                                            alert("Please select a degree program first");
                                            return;
                                        }
                                        setSelectedSubject(null);
                                        setSubjectForm({ courseId: selectedCourseFilterId, courseCode: '', name: '', units: 3 });
                                        setIsSubjectModalOpen(true);
                                    }}
                                    className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
                                >
                                    <Plus className="w-4 h-4" /> New Subject
                                </button>
                            </div>
                            <div className="overflow-x-auto rounded-xl border border-gray-200">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Code</th>
                                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Descriptive Title</th>
                                            <th className="px-6 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Units</th>
                                            <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {isLoading ? <tr><td colSpan={4} className="p-6 text-center text-gray-500">Loading...</td></tr> : subjects.filter(s => s.courseId === selectedCourseFilterId).length === 0 ? <tr><td colSpan={4} className="p-6 text-center text-gray-500">No subjects found for this program.</td></tr> : subjects.filter(s => s.courseId === selectedCourseFilterId).map(s => (
                                            <tr key={s.id} className="hover:bg-gray-50">
                                                <td className="px-6 py-4 whitespace-nowrap font-medium text-indigo-700">{s.courseCode}</td>
                                                <td className="px-6 py-4 text-gray-900 font-medium">{s.name}</td>
                                                <td className="px-6 py-4 text-center">
                                                    <span className="bg-gray-100 text-gray-800 text-xs font-bold px-2.5 py-1 rounded-md border border-gray-200">{s.units} Units</span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                                                    <div className="flex items-center justify-end gap-3">
                                                        <button onClick={() => { setSelectedSubject(s); setSubjectForm({ courseId: s.courseId, courseCode: s.courseCode, name: s.name, units: s.units }); setIsSubjectModalOpen(true); }} className="text-indigo-600 hover:text-indigo-900 p-1.5 bg-indigo-50 rounded-lg hover:bg-indigo-100"><Edit2 className="w-4 h-4" /></button>
                                                        <button onClick={() => deleteSubject(s.id)} className="text-red-600 hover:text-red-900 p-1.5 bg-red-50 rounded-lg hover:bg-red-100"><Trash2 className="w-4 h-4" /></button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* Prerequisites Tab */}
                    {activeTab === 'prerequisites' && (
                        <div>
                            <div className="flex flex-col sm:flex-row justify-between items-start mb-6">
                                <div className="mb-4 sm:mb-0">
                                    <div className="flex items-center gap-3">
                                        <h2 className="text-lg font-bold text-gray-900">Logic & Prerequisites Map</h2>
                                        <select 
                                            value={selectedCourseFilterId} 
                                            onChange={(e) => setSelectedCourseFilterId(parseInt(e.target.value))}
                                            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm font-normal rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block p-1.5"
                                        >
                                            <option value={0} disabled>Select Program...</option>
                                            {courses.map(c => <option key={`pr-filter-${c.id}`} value={c.id}>{c.code}</option>)}
                                        </select>
                                    </div>
                                    <p className="text-sm text-gray-500 mt-1">Define which subjects act as blockers (prerequisites) before a student can take another target subject.</p>
                                </div>
                                <button
                                    onClick={() => {
                                        const defaultSub = subjects.find(s => s.courseId === selectedCourseFilterId);
                                        if (!defaultSub) {
                                            alert("Please create subjects for this program first.");
                                            return;
                                        }
                                        setPrereqForm({ subjectId: defaultSub.id, prerequisiteIds: [] });
                                        setIsPrereqModalOpen(true);
                                    }}
                                    className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition whitespace-nowrap shrink-0"
                                >
                                    <Link2 className="w-4 h-4" /> Map Dependency
                                </button>
                            </div>
                            
                            <div className="grid gap-4">
                                {isLoading ? <p className="text-gray-500">Loading...</p> : prerequisites.length === 0 ? <div className="text-center p-12 border border-dashed border-gray-300 rounded-2xl"><Link2 className="w-12 h-12 text-gray-300 mx-auto mb-3"/><p className="text-gray-500 font-medium">No prerequisites mapped yet.</p></div> : prerequisites.filter(p => {
                                    const targetSub = getSubjectInfo(p.subjectId);
                                    return targetSub && targetSub.courseId === selectedCourseFilterId;
                                }).map(p => {
                                    const targetSub = getSubjectInfo(p.subjectId);
                                    const prereqSub = getSubjectInfo(p.prerequisiteId);
                                    if (!targetSub || !prereqSub) return null;

                                    return (
                                        <div key={p.id} className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-xl shadow-sm hover:border-indigo-300 transition-colors">
                                            <div className="flex items-center gap-4 flex-1">
                                                <div className="hidden sm:flex flex-col items-center">
                                                    <span className="bg-red-50 text-red-700 text-xs font-bold px-2.5 py-1 rounded-md border border-red-200 w-24 text-center truncate" title={prereqSub.name}>{prereqSub.courseCode}</span>
                                                    <span className="text-[10px] text-gray-400 mt-1 uppercase font-bold tracking-wider">Required First</span>
                                                </div>
                                                <div className="text-gray-400 px-2 hidden sm:block">
                                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <span className="bg-emerald-50 text-emerald-700 text-xs font-bold px-2 py-0.5 rounded border border-emerald-200 shrink-0">{targetSub.courseCode}</span>
                                                        <span className="text-sm font-semibold text-gray-900 truncate">{targetSub.name}</span>
                                                    </div>
                                                    <div className="text-xs text-gray-500 sm:hidden">
                                                        Requires: <span className="font-semibold">{prereqSub.courseCode}</span> ({prereqSub.name})
                                                    </div>
                                                </div>
                                            </div>
                                            <button onClick={() => deletePrereq(p.id)} className="ml-4 p-2 text-red-600 hover:text-red-900 bg-red-50 hover:bg-red-100 rounded-lg transition-colors shrink-0" title="Remove Mapping">
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* MODALS */}
            
            {/* 1. Course Modal */}
            {isCourseModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-xl border border-gray-200">
                        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                            <h3 className="text-xl font-bold text-gray-900">{selectedCourse ? 'Edit Degree Program' : 'New Degree Program'}</h3>
                            <button onClick={() => setIsCourseModalOpen(false)} className="text-gray-400 hover:bg-gray-100 p-1.5 rounded-xl transition"><X className="w-5 h-5" /></button>
                        </div>
                        <form onSubmit={handleCourseSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Program Code</label>
                                <input type="text" required value={courseForm.code} onChange={e => setCourseForm({...courseForm, code: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-600 outline-none" placeholder="e.g. BSCS" />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Descriptive Name</label>
                                <input type="text" required value={courseForm.name} onChange={e => setCourseForm({...courseForm, name: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-600 outline-none" placeholder="Bachelor of Science in..." />
                            </div>
                            <button type="submit" className="w-full bg-indigo-600 text-white font-bold py-3 rounded-xl hover:bg-indigo-700 transition mt-2">Save Program</button>
                        </form>
                    </div>
                </div>
            )}

            {/* 2. Subject Modal */}
            {isSubjectModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-xl border border-gray-200">
                        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                            <h3 className="text-xl font-bold text-gray-900">{selectedSubject ? 'Edit Subject' : 'New Subject'}</h3>
                            <button onClick={() => setIsSubjectModalOpen(false)} className="text-gray-400 hover:bg-gray-100 p-1.5 rounded-xl transition"><X className="w-5 h-5" /></button>
                        </div>
                        <form onSubmit={handleSubjectSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Subject Code</label>
                                <input type="text" required value={subjectForm.courseCode} onChange={e => setSubjectForm({...subjectForm, courseCode: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-600 outline-none" placeholder="e.g. CS101" />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Descriptive Title</label>
                                <input type="text" required value={subjectForm.name} onChange={e => setSubjectForm({...subjectForm, name: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-600 outline-none" placeholder="Programming 1" />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Units Assessment</label>
                                <input type="number" min="1" max="10" required value={subjectForm.units} onChange={e => setSubjectForm({...subjectForm, units: parseInt(e.target.value)})} className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-600 outline-none" />
                            </div>
                            <button type="submit" className="w-full bg-indigo-600 text-white font-bold py-3 rounded-xl hover:bg-indigo-700 transition mt-2">Save Subject</button>
                        </form>
                    </div>
                </div>
            )}

            {/* 3. Prerequisite Modal */}
            {isPrereqModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-xl border border-gray-200">
                        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                            <h3 className="text-xl font-bold text-gray-900">Map Dependency</h3>
                            <button onClick={() => setIsPrereqModalOpen(false)} className="text-gray-400 hover:bg-gray-100 p-1.5 rounded-xl transition"><X className="w-5 h-5" /></button>
                        </div>
                        <form onSubmit={handlePrereqSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-emerald-700 mb-1">Target Subject (The Next Step)</label>
                                <select value={prereqForm.subjectId} onChange={e => setPrereqForm({...prereqForm, subjectId: parseInt(e.target.value)})} className="w-full px-4 py-2.5 rounded-xl border border-emerald-300 bg-emerald-50 focus:ring-2 focus:ring-emerald-600 outline-none font-medium">
                                    {subjects.filter(s => s.courseId === selectedCourseFilterId).map(s => <option key={`target-${s.id}`} value={s.id}>{s.courseCode} - {s.name}</option>)}
                                </select>
                            </div>
                            <div className="flex justify-center -my-2 relative z-10">
                                <div className="bg-white p-1 rounded-full border border-gray-200">
                                    <svg className="w-5 h-5 text-gray-400 rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                                </div>
                            </div>
                            <div className="mt-0">
                                <label className="block text-sm font-bold text-red-700 mb-2">Required Prerequisites (Check all blockers)</label>
                                <div className="max-h-48 overflow-y-auto border border-red-200 rounded-xl bg-red-50 p-3 space-y-2">
                                    {subjects
                                        .filter(s => s.courseId === selectedCourseFilterId && s.id !== prereqForm.subjectId)
                                        .map(s => (
                                            <label key={`check-${s.id}`} className="flex items-center gap-3 p-2 bg-white rounded-lg border border-red-100 cursor-pointer hover:border-red-300 transition-colors">
                                                <input 
                                                    type="checkbox" 
                                                    checked={prereqForm.prerequisiteIds.includes(s.id)}
                                                    onChange={(e) => {
                                                        const isChecked = e.target.checked;
                                                        setPrereqForm(prev => {
                                                            const newIds = isChecked 
                                                                ? [...prev.prerequisiteIds, s.id]
                                                                : prev.prerequisiteIds.filter(id => id !== s.id);
                                                            return { ...prev, prerequisiteIds: newIds };
                                                        });
                                                    }}
                                                    className="w-4 h-4 text-red-600 border-gray-300 rounded focus:ring-red-500"
                                                />
                                                <span className="text-sm font-medium text-gray-900">{s.courseCode} - {s.name}</span>
                                            </label>
                                        ))}
                                    {subjects.filter(s => s.courseId === selectedCourseFilterId && s.id !== prereqForm.subjectId).length === 0 && (
                                        <p className="text-xs text-gray-500 text-center py-2">No other subjects available to map.</p>
                                    )}
                                </div>
                            </div>
                            <button type="submit" className="w-full bg-indigo-600 text-white font-bold py-3 rounded-xl hover:bg-indigo-700 transition mt-6 pt-2" disabled={prereqForm.prerequisiteIds.length === 0}>Link Dependency</button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};
