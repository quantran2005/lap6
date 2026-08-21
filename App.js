import { Navigate, Route, Routes } from 'react-router-dom';
import Login from './components/Login';
import SubjectDetail from './components/SubjectDetail';
import Syllabus from './components/Syllabus';
import './App.css';

function App() {
    return (
        <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/syllabus" element={<Syllabus />} />
            <Route path="/subject/:id" element={<SubjectDetail />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
    );
}

export default App;
