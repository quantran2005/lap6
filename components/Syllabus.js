import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { API_URL, SESSION_KEY } from '../constants';

function Syllabus() {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
    const [subjects, setSubjects] = useState([]);
    const [filteredSubjects, setFilteredSubjects] = useState([]);
    const [searchBy, setSearchBy] = useState('code');
    const [keyword, setKeyword] = useState('');
    const [error, setError] = useState('');

    function handleLogout() {
        localStorage.removeItem(SESSION_KEY);
        navigate('/login', { replace: true });
    }

    useEffect(() => {
        async function loadSubjects() {
            try {
                const response = await fetch(`${API_URL}/subjects`);
                if (!response.ok) {
                    throw new Error('Unable to load subjects.');
                }
                const data = await response.json();
                setSubjects(data);
                setFilteredSubjects(data);
            } catch (requestError) {
                setError(requestError.message || 'Không thể tải danh sách môn học');
            }
        }

        loadSubjects();
    }, []);

    function handleSearch(event) {
        event.preventDefault();
        const normalizedKeyword = keyword.trim().toLowerCase();
        if (!normalizedKeyword) {
            setFilteredSubjects(subjects);
            return;
        }

        setFilteredSubjects(subjects.filter((subject) =>
            String(subject[searchBy]).toLowerCase().includes(normalizedKeyword)
        ));
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return (
        <main className="syllabus-page">
            <header className="portal-header">
                <h1>FPT Education Learning Materials Portal</h1>
                <div className="user-actions">
                    <p>Hello, {user.fullName} ({user.role})</p>
                    <button className="logout-button" type="button" onClick={handleLogout}>Logout</button>
                </div>
            </header>
            <section className="syllabus-content" aria-labelledby="syllabus-title">
                <h2 id="syllabus-title">Syllabus Management</h2>
                <form className="search-form" onSubmit={handleSearch}>
                    <label htmlFor="search-by">Search by:</label>
                    <select id="search-by" value={searchBy} onChange={(event) => setSearchBy(event.target.value)}>
                        <option value="code">Code</option>
                        <option value="name">Name</option>
                    </select>
                    <input
                        id="keyword"
                        type="search"
                        placeholder="Enter keyword"
                        value={keyword}
                        onChange={(event) => setKeyword(event.target.value)}
                    />
                    <button type="submit">Search</button>
                </form>
                {error && <p className="error-message" role="alert">{error}</p>}
                <p className="result-count"><strong>Subject List</strong></p>
                <div className="table-wrapper">
                    <table>
                        <thead>
                            <tr>
                                <th>Code</th>
                                <th>Name</th>
                                <th>Curriculum</th>
                                <th>Semester</th>
                                <th>Credits</th>
                                <th>Pre-requisites</th>
                                <th>Description</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredSubjects.map((subject) => (
                                <tr key={subject.id}>
                                    <td><Link to={`/subject/${subject.id}`}>{subject.code}</Link></td>
                                    <td>{subject.name}</td>
                                    <td>{subject.curriculum}</td>
                                    <td>{subject.semester}</td>
                                    <td>{subject.credits}</td>
                                    <td>{subject.preRequisites.length ? subject.preRequisites.join(', ') : 'None'}</td>
                                    <td>{subject.description}</td>
                                </tr>
                            ))}
                            {!filteredSubjects.length && (
                                <tr><td className="empty-state" colSpan="7">No subjects found.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </section>
        </main>
    );
}

export default Syllabus;
