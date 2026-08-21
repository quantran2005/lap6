import { useEffect, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { API_URL, SESSION_KEY } from '../constants';

function SubjectDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [subject, setSubject] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [error, setError] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        async function loadSubject() {
            try {
                const response = await fetch(`${API_URL}/subjects/${id}`);
                if (!response.ok) {
                    throw new Error('Subject not found.');
                }
                const data = await response.json();
                setSubject({ ...data, preRequisites: data.preRequisites.join(', ') });
            } catch (requestError) {
                setError(requestError.message || 'Không thể tải thông tin môn học');
            }
        }

        loadSubject();
    }, [id]);

    function handleFieldChange(event) {
        const { name, value } = event.target;
        setSubject((currentSubject) => ({ ...currentSubject, [name]: value }));
    }

    async function handleSave(event) {
        event.preventDefault();
        setError('');
        setIsSaving(true);

        const updatedSubject = {
            ...subject,
            semester: Number(subject.semester),
            credits: Number(subject.credits),
            preRequisites: subject.preRequisites
                .split(',')
                .map((item) => item.trim())
                .filter(Boolean)
        };

        try {
            const response = await fetch(`${API_URL}/subjects/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updatedSubject)
            });

            if (!response.ok) {
                throw new Error('Unable to save subject changes.');
            }

            const savedSubject = await response.json();
            setSubject({
                ...savedSubject,
                preRequisites: savedSubject.preRequisites.join(', ')
            });
            setIsEditing(false);
        } catch (requestError) {
            setError(requestError.message || 'Không thể lưu thông tin môn học');
        } finally {
            setIsSaving(false);
        }
    }

    async function handleDelete() {
        if (!window.confirm('Are you sure you want to delete this subject?')) {
            return;
        }

        setError('');
        try {
            const response = await fetch(`${API_URL}/subjects/${id}`, { method: 'DELETE' });
            if (!response.ok) {
                throw new Error('Unable to delete subject.');
            }
            navigate('/syllabus', { replace: true });
        } catch (requestError) {
            setError(requestError.message || 'Không thể xóa môn học');
        }
    }

    if (!localStorage.getItem(SESSION_KEY)) {
        return <Navigate to="/login" replace />;
    }

    return (
        <main className="syllabus-page">
            <header className="portal-header">
                <h1>Subject Detail Management</h1>
                <button className="back-button" type="button" onClick={() => navigate('/syllabus')}>Back to list</button>
            </header>
            {error && <p className="error-message" role="alert">{error}</p>}
            {subject && (
                <form className="subject-detail" onSubmit={handleSave}>
                    <div className="subject-detail-toolbar">
                        <h2>Subject Information</h2>
                    </div>
                    <div className="subject-fields">
                        <label htmlFor="subject-code">Code</label>
                        <input id="subject-code" name="code" value={subject.code} onChange={handleFieldChange} readOnly={!isEditing} required />
                        <label htmlFor="subject-name">Name</label>
                        <input id="subject-name" name="name" value={subject.name} onChange={handleFieldChange} readOnly={!isEditing} required />
                        <label htmlFor="subject-curriculum">Curriculum</label>
                        <input id="subject-curriculum" name="curriculum" value={subject.curriculum} onChange={handleFieldChange} readOnly={!isEditing} required />
                        <label htmlFor="subject-semester">Semester</label>
                        <input id="subject-semester" name="semester" type="number" value={subject.semester} onChange={handleFieldChange} readOnly={!isEditing} required />
                        <label htmlFor="subject-credits">Credits</label>
                        <input id="subject-credits" name="credits" type="number" value={subject.credits} onChange={handleFieldChange} readOnly={!isEditing} required />
                        <label htmlFor="subject-prerequisites">Pre-requisites (cách nhau bởi dấu phẩy)</label>
                        <input id="subject-prerequisites" name="preRequisites" value={subject.preRequisites} onChange={handleFieldChange} readOnly={!isEditing} />
                        <label htmlFor="subject-description">Description</label>
                        <textarea id="subject-description" name="description" value={subject.description} onChange={handleFieldChange} readOnly={!isEditing} required />
                    </div>
                    <div className="subject-actions subject-actions-bottom">
                        {!isEditing && <button type="button" onClick={() => setIsEditing(true)}>Edit</button>}
                        {isEditing && <button type="submit" disabled={isSaving}>{isSaving ? 'Saving...' : 'Save'}</button>}
                        <button className="delete-button" type="button" onClick={handleDelete}>Delete</button>
                    </div>
                </form>
            )}
        </main>
    );
}

export default SubjectDetail;
