import React, { useState } from 'react';
import { api } from '../api';
import Select from 'react-select';

export const RegistrarAddStudent: React.FC = () => {
    const [loading, setLoading] = useState(false);

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-gray-900">Add New Student</h1>
            <div className="bg-white shadow rounded-lg p-6">
                <form
                    className="space-y-4"
                    onSubmit={async (e) => {
                        e.preventDefault();
                        const target = e.target as typeof e.target & {
                            username: { value: string };
                            password: { value: string };
                            firstName: { value: string };
                            lastName: { value: string };
                            program: { value: string };
                        };
                        try {
                            setLoading(true);
                            await api.post('/registration/students', {
                                username: target.username.value,
                                password: target.password.value,
                                firstName: target.firstName.value,
                                lastName: target.lastName.value,
                                program: target.program.value,
                            });
                            alert('Student added successfully! The Student Number has been automatically generated (YYYY-XXXX).');
                            (e.target as HTMLFormElement).reset();
                        } catch (error: any) {
                            alert(error.response?.data?.message || 'Failed to add student');
                        } finally {
                            setLoading(false);
                        }
                    }}
                >
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Username</label>
                            <input name="username" type="text" required className="mt-1 block w-full rounded-md border-gray-300 border p-2 text-sm" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Password</label>
                            <input name="password" type="password" required className="mt-1 block w-full rounded-md border-gray-300 border p-2 text-sm" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">First Name</label>
                            <input name="firstName" type="text" required className="mt-1 block w-full rounded-md border-gray-300 border p-2 text-sm" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Last Name</label>
                            <input name="lastName" type="text" required className="mt-1 block w-full rounded-md border-gray-300 border p-2 text-sm" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Course / Program (e.g. BSIT)</label>
                            <input name="program" type="text" required className="mt-1 block w-full rounded-md border-gray-300 border p-2 text-sm" />
                        </div>
                    </div>
                    <button type="submit" disabled={loading} className="mt-4 w-full sm:w-auto inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 disabled:opacity-50">
                        {loading ? 'Adding...' : 'Add Student'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export const RegistrarEnrollStudent: React.FC = () => {
    const [loading, setLoading] = useState(false);
    const [students, setStudents] = React.useState<any[]>([]);
    const [subjects, setSubjects] = React.useState<any[]>([]);

    const [selectedStudent, setSelectedStudent] = useState<any>(null);
    const [selectedSubject, setSelectedSubject] = useState<any>(null);

    React.useEffect(() => {
        const fetchData = async () => {
            try {
                const [studentsRes, subjectsRes] = await Promise.all([
                    api.get('/auth/users?role=student'),
                    api.get('/courses')
                ]);

                // Map data for react-select
                setStudents((studentsRes.data || []).map((s: any) => ({
                    value: s.id,
                    label: `${s.studentNumber} - ${s.firstName} ${s.lastName}`
                })));
                setSubjects((subjectsRes.data || []).map((s: any) => ({
                    value: s.id,
                    label: `${s.courseCode} - ${s.descriptiveTitle}`
                })));
            } catch (error) {
                console.error("Failed to fetch dropdown data", error);
            }
        };
        fetchData();
    }, []);

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-gray-900">Enroll Student in Class</h1>
            <div className="bg-white shadow rounded-lg p-6">
                <form
                    className="space-y-4"
                    onSubmit={async (e) => {
                        e.preventDefault();
                        if (!selectedStudent || !selectedSubject) {
                            alert("Please select both a student and a class.");
                            return;
                        }

                        try {
                            setLoading(true);
                            await api.post('/registration/enroll', {
                                studentId: selectedStudent.value,
                                subjectId: selectedSubject.value
                            });
                            alert('Student enrolled successfully!');
                            setSelectedStudent(null);
                            setSelectedSubject(null);
                        } catch (error: any) {
                            alert(error.response?.data?.message || 'Failed to enroll student');
                        } finally {
                            setLoading(false);
                        }
                    }}
                >
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Student</label>
                            <Select
                                value={selectedStudent}
                                onChange={setSelectedStudent}
                                options={students}
                                placeholder="Search student..."
                                isClearable
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Subject/Class</label>
                            <Select
                                value={selectedSubject}
                                onChange={setSelectedSubject}
                                options={subjects}
                                placeholder="Search class..."
                                isClearable
                            />
                        </div>
                    </div>
                    <button type="submit" disabled={loading} className="mt-4 w-full sm:w-auto inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 disabled:opacity-50">
                        {loading ? 'Enrolling...' : 'Enroll Student'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export const RegistrarManageCourse: React.FC = () => {
    const [loading, setLoading] = useState(false);
    const [subjects, setSubjects] = React.useState<any[]>([]);
    const [selectedSubject, setSelectedSubject] = useState<any>(null);

    React.useEffect(() => {
        const fetchSubjects = async () => {
            try {
                const res = await api.get('/courses');
                setSubjects((res.data || []).map((s: any) => ({
                    value: s.id,
                    label: `${s.courseCode} - ${s.descriptiveTitle}`
                })));
            } catch (error) {
                console.error("Failed to fetch subjects", error);
            }
        };
        fetchSubjects();
    }, []);

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-gray-900">Manage Course Prospectus</h1>
            <div className="bg-white shadow rounded-lg p-6">
                <p className="text-sm text-gray-600 mb-4">Assign subjects to specific programs/courses.</p>
                <form
                    className="space-y-4"
                    onSubmit={async (e) => {
                        e.preventDefault();
                        if (!selectedSubject) {
                            alert("Please select a subject.");
                            return;
                        }

                        const target = e.target as typeof e.target & {
                            programName: { value: string };
                        };
                        try {
                            setLoading(true);
                            await api.post('/courses/prospectus', {
                                programName: target.programName.value,
                                subjectId: selectedSubject.value
                            });
                            alert('Added to prospectus successfully!');
                            (e.target as HTMLFormElement).reset();
                            setSelectedSubject(null);
                        } catch (error: any) {
                            alert(error.response?.data?.message || 'Failed to add prospectus');
                        } finally {
                            setLoading(false);
                        }
                    }}
                >
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Course / Program Name (e.g. BSIT)</label>
                            <input name="programName" type="text" required className="mt-1 block w-full rounded-md border-gray-300 border p-2 text-sm" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
                            <Select
                                value={selectedSubject}
                                onChange={setSelectedSubject}
                                options={subjects}
                                placeholder="Search subject..."
                                isClearable
                            />
                        </div>
                    </div>
                    <button type="submit" disabled={loading} className="mt-4 w-full sm:w-auto inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 disabled:opacity-50">
                        {loading ? 'Applying...' : 'Add to Prospectus'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export const RegistrarAssignInstructor: React.FC = () => {
    const [loading, setLoading] = useState(false);
    const [instructors, setInstructors] = React.useState<any[]>([]);
    const [subjects, setSubjects] = React.useState<any[]>([]);

    const [selectedInstructor, setSelectedInstructor] = useState<any>(null);
    const [selectedSubject, setSelectedSubject] = useState<any>(null);

    React.useEffect(() => {
        const fetchData = async () => {
            try {
                const [instructorsRes, subjectsRes] = await Promise.all([
                    api.get('/auth/users?role=instructor'),
                    api.get('/courses')
                ]);

                setInstructors((instructorsRes.data || []).map((i: any) => ({
                    value: i.id,
                    label: i.username
                })));

                setSubjects((subjectsRes.data || []).map((s: any) => ({
                    value: s.id,
                    label: `${s.courseCode} - ${s.descriptiveTitle}`
                })));
            } catch (error) {
                console.error("Failed to fetch dropdown data", error);
            }
        };
        fetchData();
    }, []);

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-gray-900">Assign Instructor to Class</h1>
            <div className="bg-white shadow rounded-lg p-6">
                <p className="text-sm text-gray-600 mb-4">Assign a specific instructor user to a subject/class.</p>
                <form
                    className="space-y-4"
                    onSubmit={async (e) => {
                        e.preventDefault();
                        if (!selectedSubject || !selectedInstructor) {
                            alert("Please select both a subject and an instructor.");
                            return;
                        }

                        try {
                            setLoading(true);
                            await api.put(`/courses/subjects/${selectedSubject.value}/instructor`, {
                                instructorId: selectedInstructor.value
                            });
                            alert('Instructor assigned successfully!');
                            setSelectedSubject(null);
                            setSelectedInstructor(null);
                        } catch (error: any) {
                            alert(error.response?.data?.message || 'Failed to assign instructor');
                        } finally {
                            setLoading(false);
                        }
                    }}
                >
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Subject/Class</label>
                            <Select
                                value={selectedSubject}
                                onChange={setSelectedSubject}
                                options={subjects}
                                placeholder="Search class..."
                                isClearable
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Instructor</label>
                            <Select
                                value={selectedInstructor}
                                onChange={setSelectedInstructor}
                                options={instructors}
                                placeholder="Search instructor..."
                                isClearable
                            />
                        </div>
                    </div>
                    <button type="submit" disabled={loading} className="mt-4 w-full sm:w-auto inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 disabled:opacity-50">
                        {loading ? 'Assigning...' : 'Assign Instructor'}
                    </button>
                </form>
            </div>
        </div>
    );
};
