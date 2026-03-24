import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { Calendar, Users, ShieldAlert, Plus, Edit2, Trash2, CheckCircle, XCircle } from 'lucide-react';

interface ClassRecord {
    id: number;
    subjectId: number;
    subjectName: string;
    subjectCode: string;
    instructorId: number | null;
    instructorName: string | null;
    advisorId: number | null;
    advisorName: string | null;
    sectionCode: string;
    room: string;
    schedule: string;
}

interface Subject {
    id: number;
    name: string;
    courseCode: string;
}

interface UserRecord {
    id: number;
    username: string;
}

interface StudentEnrollment {
    enrollmentId: number;
    studentId: number;
    studentNumber: string;
    firstName: string;
    lastName: string;
}

export const SuperAdminScheduling: React.FC = () => {
    const { user } = useAuth();
    
    // Core State
    const [classes, setClasses] = useState<ClassRecord[]>([]);
    const [subjects, setSubjects] = useState<Subject[]>([]);
    const [instructors, setInstructors] = useState<UserRecord[]>([]);
    const [students, setStudents] = useState<any[]>([]); // ALL available students
    
    // Component State
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [successMsg, setSuccessMsg] = useState<string | null>(null);
    
    // Modal & Selection State
    const [isClassModalOpen, setIsClassModalOpen] = useState(false);
    const [editingClassId, setEditingClassId] = useState<number | null>(null);
    const [selectedClassForStudents, setSelectedClassForStudents] = useState<ClassRecord | null>(null);
    const [enrolledStudents, setEnrolledStudents] = useState<StudentEnrollment[]>([]);
    const [studentSearchTerm, setStudentSearchTerm] = useState('');
    const [selectedEnrollStudentId, setSelectedEnrollStudentId] = useState<number | null>(null);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    
    // Forms
    const [classForm, setClassForm] = useState({
        subjectId: 0,
        instructorId: '',
        advisorId: '',
        sectionCode: '',
        room: '',
        schedule: ''
    });

    useEffect(() => {
        if (user?.role === 'super_admin') {
            fetchInitialData();
        }
    }, [user]);

    const fetchInitialData = async () => {
        setIsLoading(true);
        try {
            await Promise.all([
                fetchClasses(),
                fetchSetupData()
            ]);
        } catch (err) {
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchSetupData = async () => {
        const [subjRes, instRes, stuRes] = await Promise.all([
            api.get('/curriculum/subjects'),
            api.get('/auth/users?role=instructor'),
            api.get('/auth/users?role=student') // Fetch all students equipped with studentNumber & demographics
        ]);
        setSubjects(subjRes.data);
        setInstructors(instRes.data);
        setStudents(stuRes.data);
    };

    const fetchClasses = async () => {
        try {
            const res = await api.get('/scheduling/classes');
            setClasses(res.data);
        } catch (err: any) {
            setError('Failed to load classes.');
        }
    };

    // --- CLASS MANAGEMENT ---

    const handleClassSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setSuccessMsg(null);
        try {
            const payload = {
                ...classForm,
                instructorId: classForm.instructorId || null,
                advisorId: classForm.advisorId || null
            };

            if (editingClassId) {
                await api.put(`/scheduling/classes/${editingClassId}`, payload);
                setSuccessMsg('Class updated successfully.');
            } else {
                await api.post('/scheduling/classes', payload);
                setSuccessMsg('Class created successfully.');
            }
            
            setIsClassModalOpen(false);
            fetchClasses();
        } catch (err: any) {
            setError(err.response?.data?.message || 'Operation failed.');
        }
    };

    const handleDeleteClass = async (id: number) => {
        if (!confirm('Are you sure you want to delete this class? All student enrollments within it will also be wiped.')) return;
        try {
            await api.delete(`/scheduling/classes/${id}`);
            setSuccessMsg('Class deleted.');
            fetchClasses();
            if (selectedClassForStudents?.id === id) setSelectedClassForStudents(null);
        } catch (err: any) {
            setError('Failed to delete class.');
        }
    };

    const openCreateClassModal = () => {
        setEditingClassId(null);
        setClassForm({ subjectId: subjects[0]?.id || 0, instructorId: '', advisorId: '', sectionCode: '', room: '', schedule: '' });
        setIsClassModalOpen(true);
    };

    const openEditClassModal = (c: ClassRecord) => {
        setEditingClassId(c.id);
        setClassForm({
            subjectId: c.subjectId,
            instructorId: c.instructorId?.toString() || '',
            advisorId: c.advisorId?.toString() || '',
            sectionCode: c.sectionCode,
            room: c.room || '',
            schedule: c.schedule || ''
        });
        setIsClassModalOpen(true);
    };

    // --- STUDENT ENROLLMENT ---

    const handleSelectClassForStudents = async (c: ClassRecord) => {
        setSelectedClassForStudents(c);
        setError(null);
        setSuccessMsg(null);
        try {
            const res = await api.get(`/scheduling/classes/${c.id}/students`);
            setEnrolledStudents(res.data);
        } catch (err) {
            setError('Failed to fetch class students.');
        }
    };

    const enrollStudent = async (studentId: number) => {
        if (!selectedClassForStudents) return;
        setError(null);
        setSuccessMsg(null);
        try {
            await api.post(`/scheduling/classes/students/assign`, {
                classId: selectedClassForStudents.id,
                studentId: studentId
            });
            setSuccessMsg('Student enrolled successfully.');
            // Refresh list
            handleSelectClassForStudents(selectedClassForStudents);
            setStudentSearchTerm('');
            setSelectedEnrollStudentId(null);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to enroll student. Prerequisite check may have failed.');
        }
    };

    const removeStudent = async (enrollmentId: number) => {
        if (!selectedClassForStudents) return;
        try {
            await api.delete(`/scheduling/classes/students/${enrollmentId}/remove`);
            setSuccessMsg('Student removed from class.');
            handleSelectClassForStudents(selectedClassForStudents);
        } catch (err) {
            setError('Failed to remove student.');
        }
    };


    if (user?.role !== 'super_admin') {
        return (
            <div className="flex flex-col items-center justify-center p-12 text-center text-gray-500">
                <ShieldAlert className="w-16 h-16 text-red-500 mb-4" />
                <h2 className="text-2xl font-bold text-gray-900">Access Denied</h2>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                        <Calendar className="w-7 h-7 text-indigo-600" />
                        Scheduling & Sectioning
                    </h1>
                    <p className="text-gray-500 mt-1">Manage class sections, schedules, advisers, and handle strict student enrollments.</p>
                </div>
                <button 
                    onClick={openCreateClassModal}
                    className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2.5 rounded-xl font-medium hover:bg-indigo-700 transition"
                >
                    <Plus size={18} /> New Class Setup
                </button>
            </div>

            {error && (
                <div className="bg-red-50 text-red-700 p-4 rounded-xl border border-red-200 font-medium flex items-center gap-2">
                    <XCircle size={20} /> {error}
                </div>
            )}

            {successMsg && (
                <div className="bg-emerald-50 text-emerald-700 p-4 rounded-xl border border-emerald-200 font-medium flex items-center gap-2">
                    <CheckCircle size={20} /> {successMsg}
                </div>
            )}

            <div className="grid lg:grid-cols-2 gap-6">
                
                {/* Left Col: Master Classes List */}
                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                    <div className="p-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                        <h2 className="text-lg font-bold text-gray-800">Master Classes List</h2>
                    </div>
                    {isLoading ? (
                        <div className="p-8 text-center text-gray-500">Loading data...</div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                                        <th className="p-4 font-semibold border-b border-gray-200">Class Details</th>
                                        <th className="p-4 font-semibold border-b border-gray-200">Management</th>
                                        <th className="p-4 font-semibold border-b border-gray-200 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="text-sm divide-y divide-gray-100">
                                    {classes.length === 0 ? (
                                        <tr><td colSpan={3} className="p-6 text-center text-gray-500 italic">No classes generated yet.</td></tr>
                                    ) : classes.map(c => (
                                        <tr 
                                            key={c.id} 
                                            className={`hover:bg-indigo-50/50 transition cursor-pointer ${selectedClassForStudents?.id === c.id ? 'bg-indigo-50 border-l-4 border-l-indigo-600' : ''}`}
                                            onClick={() => handleSelectClassForStudents(c)}
                                        >
                                            <td className="p-4">
                                                <div className="font-bold text-gray-900">{c.sectionCode}</div>
                                                <div className="text-xs text-gray-500 max-w-[200px] truncate">{c.subjectCode} - {c.subjectName}</div>
                                                <div className="text-xs text-indigo-600 font-medium mt-1">{c.schedule} | {c.room}</div>
                                            </td>
                                            <td className="p-4">
                                                <div className="text-xs">
                                                    <span className="text-gray-500">Instr:</span> <span className="font-medium text-gray-900">{c.instructorName || 'Unassigned'}</span>
                                                </div>
                                                <div className="text-xs mt-1">
                                                    <span className="text-gray-500">Adv:</span> <span className="font-medium text-gray-900">{c.advisorName || 'Unassigned'}</span>
                                                </div>
                                            </td>
                                            <td className="p-4 text-right space-x-2">
                                                <button onClick={(e) => { e.stopPropagation(); openEditClassModal(c); }} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg"><Edit2 size={16} /></button>
                                                <button onClick={(e) => { e.stopPropagation(); handleDeleteClass(c.id); }} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"><Trash2 size={16} /></button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Right Col: Enrollments for Selected Class */}
                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
                     <div className="p-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                        <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                            <Users size={18} className="text-indigo-600" />
                            Active Sections
                        </h2>
                    </div>
                    {selectedClassForStudents ? (
                         <div className="p-4 flex-1 flex flex-col">
                            <div className="mb-6 p-4 bg-indigo-50 rounded-xl border border-indigo-100">
                                <h3 className="font-bold text-indigo-900">{selectedClassForStudents.sectionCode}</h3>
                                <p className="text-sm text-indigo-700">{selectedClassForStudents.subjectName}</p>
                            </div>

                            {/* Enrollment Action */}
                            <div className="mb-6">
                                <label className="block text-sm font-bold text-gray-700 mb-2">Enroll a Student into this Section</label>
                                <div className="flex gap-2 relative">
                                    <div className="flex-1 relative">
                                        <input
                                            type="text"
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-gray-50 focus:ring-2 focus:ring-indigo-600 outline-none"
                                            placeholder="Enter Student ID or Name to search..."
                                            value={studentSearchTerm}
                                            onChange={(e) => {
                                                setStudentSearchTerm(e.target.value);
                                                setIsDropdownOpen(true);
                                                setSelectedEnrollStudentId(null);
                                            }}
                                            onFocus={() => setIsDropdownOpen(true)}
                                            onBlur={() => setTimeout(() => setIsDropdownOpen(false), 200)}
                                        />
                                        
                                        {/* Autocomplete Suggestions */}
                                        {isDropdownOpen && studentSearchTerm.length > 0 && (
                                            <ul className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                                                {students
                                                    .filter(s => {
                                                        const idMatch = s?.studentNumber?.toLowerCase().includes(studentSearchTerm.toLowerCase());
                                                        const nameMatch1 = `${s?.firstName} ${s?.lastName}`.toLowerCase().includes(studentSearchTerm.toLowerCase());
                                                        const nameMatch2 = `${s?.lastName} ${s?.firstName}`.toLowerCase().includes(studentSearchTerm.toLowerCase());
                                                        return idMatch || nameMatch1 || nameMatch2;
                                                    })
                                                    .slice(0, 15)
                                                    .map(s => (
                                                        <li 
                                                            key={s.id}
                                                            className="px-4 py-2 hover:bg-indigo-50 cursor-pointer text-sm text-gray-700 border-b border-gray-50 last:border-0"
                                                            onMouseDown={() => {
                                                                setStudentSearchTerm(`${s.studentNumber} - ${s.lastName}, ${s.firstName}`);
                                                                setSelectedEnrollStudentId(s.id);
                                                                setIsDropdownOpen(false);
                                                            }}
                                                        >
                                                            <span className="font-mono text-indigo-600 font-medium">{s.studentNumber}</span> - {s.lastName}, {s.firstName}
                                                        </li>
                                                    ))}
                                            </ul>
                                        )}
                                    </div>
                                    <button 
                                        onClick={() => {
                                            if (selectedEnrollStudentId) enrollStudent(selectedEnrollStudentId);
                                            else setError('Please select a valid student from the search suggestions.');
                                        }}
                                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium px-4 py-2 rounded-lg text-sm transition"
                                    >
                                        Enroll
                                    </button>
                                </div>
                                <p className="text-[10px] text-gray-400 mt-1">* Prerequisite blocks strictly apply. Server will reject enrollment if requirements are not met.</p>
                            </div>

                            {/* Roster */}
                            <div className="flex-1 border rounded-xl overflow-hidden shadow-inner">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-gray-100/80">
                                        <tr>
                                            <th className="p-3 font-semibold text-gray-600 border-b">Student Profile</th>
                                            <th className="p-3 font-semibold text-gray-600 border-b text-right">Remove</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {enrolledStudents.length === 0 ? (
                                            <tr><td colSpan={2} className="p-4 text-center text-gray-400 italic">No students enrolled yet.</td></tr>
                                        ) : enrolledStudents.map(es => (
                                            <tr key={es.enrollmentId} className="hover:bg-gray-50">
                                                <td className="p-3">
                                                    <div className="font-medium text-gray-800">{es.lastName}, {es.firstName}</div>
                                                    <div className="text-xs text-indigo-500 font-mono">{es.studentNumber}</div>
                                                </td>
                                                <td className="p-3 text-right">
                                                    <button onClick={() => removeStudent(es.enrollmentId)} className="text-red-500 hover:text-red-700 p-1 bg-red-50 rounded">
                                                        <Trash2 size={14} />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                         </div>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-gray-400">
                            <Calendar className="w-12 h-12 mb-3 opacity-20" />
                            <p>Select a class from the master list to view and manage its roster.</p>
                        </div>
                    )}
                </div>

            </div>

            {/* Class Form Modal */}
            {isClassModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
                        <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                            <h2 className="text-lg font-bold text-gray-900">{editingClassId ? 'Edit Class Setup' : 'Create New Class Setup'}</h2>
                            <button onClick={() => setIsClassModalOpen(false)} className="text-gray-400 hover:text-gray-600"><XCircle size={20} /></button>
                        </div>
                        <form onSubmit={handleClassSubmit} className="p-5 space-y-4">
                            
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Subject <span className="text-red-500">*</span></label>
                                <select 
                                    required
                                    className="w-full px-3 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-600 outline-none text-sm"
                                    value={classForm.subjectId}
                                    onChange={e => setClassForm({...classForm, subjectId: parseInt(e.target.value)})}
                                >
                                    <option value={0} disabled>Select a Subject</option>
                                    {subjects.map(s => <option key={s.id} value={s.id}>{s.courseCode} - {s.name}</option>)}
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1">Section Code <span className="text-red-500">*</span></label>
                                    <input 
                                        required placeholder="e.g. BSCS-1A" type="text"
                                        className="w-full px-3 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-600 outline-none text-sm"
                                        value={classForm.sectionCode} onChange={e => setClassForm({...classForm, sectionCode: e.target.value})}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1">Room / Lab</label>
                                    <input 
                                        placeholder="e.g. Lab 2" type="text"
                                        className="w-full px-3 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-600 outline-none text-sm"
                                        value={classForm.room} onChange={e => setClassForm({...classForm, room: e.target.value})}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Schedule Timeline</label>
                                <input 
                                    placeholder="e.g. MWF 9:00AM-10:00AM" type="text"
                                    className="w-full px-3 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-600 outline-none text-sm"
                                    value={classForm.schedule} onChange={e => setClassForm({...classForm, schedule: e.target.value})}
                                />
                            </div>

                            <div className="p-3 bg-indigo-50 rounded-xl space-y-3 border border-indigo-100 mt-2">
                                <div>
                                    <label className="block text-xs font-bold text-indigo-900 mb-1 uppercase tracking-wider">Instructor (Optional)</label>
                                    <select 
                                        className="w-full px-3 py-2 rounded-lg border border-indigo-200 outline-none text-sm bg-white"
                                        value={classForm.instructorId}
                                        onChange={e => setClassForm({...classForm, instructorId: e.target.value})}
                                    >
                                        <option value="">-- Unassigned --</option>
                                        {instructors.map(i => <option key={i.id} value={i.id}>{i.username}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-indigo-900 mb-1 uppercase tracking-wider">Class Adviser (Optional)</label>
                                    <select 
                                        className="w-full px-3 py-2 rounded-lg border border-indigo-200 outline-none text-sm bg-white"
                                        value={classForm.advisorId}
                                        onChange={e => setClassForm({...classForm, advisorId: e.target.value})}
                                    >
                                        <option value="">-- Unassigned --</option>
                                        {/* Assuming advisers are typically drawn from instructors cache for now */}
                                        {instructors.map(i => <option key={i.id} value={i.id}>{i.username}</option>)}
                                    </select>
                                </div>
                            </div>

                            <div className="pt-4 flex gap-3">
                                <button type="button" onClick={() => setIsClassModalOpen(false)} className="flex-1 py-2.5 px-4 font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl transition">Cancel</button>
                                <button type="submit" className="flex-1 py-2.5 px-4 font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition shadow-sm">Save Setup</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};
