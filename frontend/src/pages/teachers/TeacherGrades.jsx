import React, { useState, useEffect } from 'react';
import axiosClient from '../../services/axios';
import toast from 'react-hot-toast';

export default function TeacherGrades() {
    const [classes, setClasses] = useState([]);
    const [selectedClass, setSelectedClass] = useState('');
    const [subjects, setSubjects] = useState([]);
    const [selectedSubject, setSelectedSubject] = useState('');
    const [students, setStudents] = useState([]);
    const [grades, setGrades] = useState({});
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchClasses();
    }, []);

    const fetchClasses = async () => {
        try {
            const response = await axiosClient.get('/teacher/classes');
            setClasses(response.data);
        } catch (error) {
            console.error(error);
            toast.error('Erreur');
        }
    };

    const fetchSubjects = async (classId) => {
        try {
            const response = await axiosClient.get(`/teacher/classes/${classId}/subjects`);
            setSubjects(response.data);
        } catch (error) {
            console.error(error);
            toast.error('Erreur');
        }
    };

    const fetchStudents = async (classId, subjectId) => {
        setLoading(true);
        try {
            const response = await axiosClient.get(`/teacher/classes/${classId}/subjects/${subjectId}/students`);
            setStudents(response.data);
            // Initialiser les notes existantes
            const initialGrades = {};
            response.data.forEach(student => {
                initialGrades[student.id] = student.grade || '';
            });
            setGrades(initialGrades);
        } catch (error) {
            console.error(error);
            toast.error('Erreur');
        } finally {
            setLoading(false);
        }
    };

    const handleClassChange = (e) => {
        const classId = e.target.value;
        setSelectedClass(classId);
        setSelectedSubject('');
        setStudents([]);
        if (classId) fetchSubjects(classId);
    };

    const handleSubjectChange = (e) => {
        const subjectId = e.target.value;
        setSelectedSubject(subjectId);
        if (selectedClass && subjectId) {
            fetchStudents(selectedClass, subjectId);
        }
    };

    const handleGradeChange = (studentId, value) => {
        setGrades({ ...grades, [studentId]: value });
    };

    const saveGrades = async () => {
        try {
            await axiosClient.post('/teacher/grades', {
                class_id: selectedClass,
                subject_id: selectedSubject,
                grades: Object.entries(grades).map(([studentId, grade]) => ({
                    student_id: studentId,
                    grade
                }))
            });
            toast.success('Notes enregistrées');
        } catch (error) {
            console.error(error);
            toast.error('Erreur');
        }
    };

    return (
        <div className="container mx-auto p-4">
            <h1 className="text-2xl font-bold mb-6">Gestion des notes</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <select className="select select-bordered" value={selectedClass} onChange={handleClassChange}>
                    <option value="">Choisir une classe</option>
                    {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>

                <select className="select select-bordered" value={selectedSubject} onChange={handleSubjectChange} disabled={!selectedClass}>
                    <option value="">Choisir une matière</option>
                    {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
            </div>

            {loading && <div>Chargement...</div>}

            {students.length > 0 && (
                <>
                    <div className="overflow-x-auto">
                        <table className="table table-zebra">
                            <thead>
                                <tr>
                                    <th>Élève</th>
                                    <th>Note (/20)</th>
                                </tr>
                            </thead>
                            <tbody>
                                {students.map(student => (
                                    <tr key={student.id}>
                                        <td>{student.name}</td>
                                        <td>
                                            <input
                                                type="number"
                                                min="0"
                                                max="20"
                                                step="0.25"
                                                className="input input-bordered w-24"
                                                value={grades[student.id] || ''}
                                                onChange={(e) => handleGradeChange(student.id, e.target.value)}
                                            />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <button className="btn btn-primary mt-4" onClick={saveGrades}>
                        Enregistrer les notes
                    </button>
                </>
            )}
        </div>
    );
}