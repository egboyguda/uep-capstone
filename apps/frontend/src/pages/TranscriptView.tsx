import React, { useEffect, useState } from 'react';
import { api } from '../api';
import { useParams, useNavigate } from 'react-router-dom';
import { Printer, ArrowLeft, Loader2, Award } from 'lucide-react';

export const TranscriptView: React.FC = () => {
    const { studentId } = useParams();
    const navigate = useNavigate();
    const [transcript, setTranscript] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchT = async () => {
            try {
                const res = await api.get(`/standings/transcript/${studentId}`);
                setTranscript(res.data);
            } catch (err) {
                console.error(err);
                alert('Failed to load transcript.');
            } finally {
                setLoading(false);
            }
        };
        fetchT();
    }, [studentId]);

    const handlePrint = () => {
        window.print();
    };

    if (loading) return <div className="flex h-screen items-center justify-center"><Loader2 className="animate-spin text-indigo-600 h-10 w-10" /></div>;

    if (!transcript) return <div className="p-8 text-center text-gray-500">No transcript data found.</div>;

    // Group grades by academic year and semester
    const groupedGrades = transcript.grades.reduce((acc: any, grade: any) => {
        const key = `${grade.academicYear} | Semester ${grade.semester}`;
        if (!acc[key]) acc[key] = [];
        acc[key].push(grade);
        return acc;
    }, {});

    return (
        <div className="max-w-5xl mx-auto space-y-6 animate-in fade-in duration-500 p-4">
            {/* Action Bar (hidden when printing) */}
            <div className="flex justify-between items-center bg-white shadow rounded-lg p-4 print:hidden">
                <button onClick={() => navigate(-1)} className="flex items-center text-sm font-medium text-gray-600 hover:text-gray-900">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
                </button>
                <button onClick={handlePrint} className="flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700">
                    <Printer className="mr-2 h-4 w-4" /> Download PDF / Print
                </button>
            </div>

            {/* Official Transcript Sheet */}
            <div className="bg-white shadow-xl rounded-none p-8 sm:p-12 print:shadow-none print:p-0">
                <div className="text-center border-b-4 border-double border-gray-900 pb-6 mb-8">
                    <h1 className="text-3xl font-serif font-bold uppercase tracking-wider text-gray-900">University Transcript of Records</h1>
                    <p className="mt-2 text-md font-serif text-gray-600 italic">Office of the University Registrar</p>
                </div>

                {/* Student Info */}
                <div className="grid grid-cols-2 gap-x-8 gap-y-4 mb-10 text-sm">
                    <div className="flex border-b border-gray-200 pb-2">
                        <span className="font-bold text-gray-700 w-32">Student Name:</span>
                        <span className="font-semibold text-gray-900 uppercase">{transcript.student.lastName}, {transcript.student.firstName}</span>
                    </div>
                    <div className="flex border-b border-gray-200 pb-2">
                        <span className="font-bold text-gray-700 w-32">Student ID:</span>
                        <span className="font-medium text-gray-900">{transcript.student.studentNumber || transcript.student.id}</span>
                    </div>
                    <div className="flex border-b border-gray-200 pb-2">
                        <span className="font-bold text-gray-700 w-32">Program:</span>
                        <span className="font-medium text-gray-900">{transcript.student.program || 'General Bachelor Program'}</span>
                    </div>
                    <div className="flex border-b border-gray-200 pb-2">
                        <span className="font-bold text-gray-700 w-32">Date Issued:</span>
                        <span className="font-medium text-gray-900">{new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric'})}</span>
                    </div>
                </div>

                {/* Grades Table */}
                <div className="space-y-8">
                    {Object.keys(groupedGrades).sort().map(term => {
                        const grades = groupedGrades[term];
                        // Get standing for this term if exists
                        const [acYear, semStr] = term.split(' | Semester ');
                        const standing = transcript.standings.find((s: any) => s.academicYear === acYear && s.semester.toString() === semStr);

                        return (
                            <div key={term} className="border border-gray-300 rounded-sm p-4 print:border-none print:p-0">
                                <h3 className="bg-gray-100 font-bold px-3 py-2 text-sm mb-3 uppercase print:bg-transparent print:border-b border-black">{term}</h3>
                                <table className="min-w-full divide-y divide-gray-300">
                                    <thead>
                                        <tr className="text-left text-xs font-bold text-gray-600 uppercase">
                                            <th className="px-3 py-2 w-1/4">Course Code</th>
                                            <th className="px-3 py-2 w-1/2">Descriptive Title</th>
                                            <th className="px-3 py-2">Units</th>
                                            <th className="px-3 py-2 text-right">Final Grade</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100 font-serif">
                                        {grades.map((g: any, i: number) => (
                                            <tr key={i} className="text-sm">
                                                <td className="px-3 py-2 font-medium">{g.subjectCode}</td>
                                                <td className="px-3 py-2">{g.subjectName}</td>
                                                <td className="px-3 py-2">{g.units || 3}</td>
                                                <td className="px-3 py-2 text-right font-bold">{g.finalCalculatedGrade || 'INC'}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                
                                <div className="mt-4 flex justify-end">
                                    <div className="w-64 bg-gray-50 border border-gray-200 px-4 py-2 text-right text-sm print:border-none">
                                        <p><span className="font-bold text-gray-600 uppercase text-xs mr-2">Term GPA:</span> <span className="font-bold">{standing?.gpa || 'N/A'}</span></p>
                                        <p><span className="font-bold text-gray-600 uppercase text-xs mr-2">Standing:</span> <span className="font-bold italic uppercase">{standing?.status || 'Active'}</span></p>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Footer Signatures */}
                <div className="mt-20 pt-10 border-t-2 border-gray-200 grid grid-cols-2 gap-20 print:break-inside-avoid">
                    <div className="text-center">
                        <div className="border-b border-black w-64 mx-auto mb-2"></div>
                        <p className="text-sm font-bold uppercase">University Registrar</p>
                        <p className="text-xs text-gray-500 italic">Signature over printed name</p>
                    </div>
                    <div className="flex justify-center flex-col items-center opacity-30">
                        <Award className="h-16 w-16 text-black" />
                        <p className="text-[10px] mt-1 uppercase tracking-widest font-bold">Official Seal</p>
                    </div>
                </div>
            </div>
        </div>
    );
};
