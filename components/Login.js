import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_URL, SESSION_KEY } from '../constants';

function Login() {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    async function handleSubmit(event) {
        event.preventDefault();
        setError('');
        setIsSubmitting(true);

        try {
            const response = await fetch(
                `${API_URL}/accounts?email=${encodeURIComponent(email.trim())}&password=${encodeURIComponent(password)}`
            );

            if (!response.ok) {
                throw new Error('Unable to reach the authentication service.');
            }

            const accounts = await response.json();
            const account = accounts[0];

            if (!account) {
                setError('Email hoặc mật khẩu không đúng');
            } else if (account.status === 'Inactive') {
                setError('Tài khoản bị khóa');
            } else if (account.role !== 'Student' && account.role !== 'Lecturer') {
                setError('Tài khoản đã bị khóa');
            } else {
                localStorage.setItem(SESSION_KEY, JSON.stringify(account));
                navigate('/syllabus', { replace: true });
            }
        } catch (requestError) {
            setError(requestError.message || 'Không thể đăng nhập lúc này');
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <main className="auth-page">
            <section className="login-card" aria-labelledby="login-title">
                <h1 id="login-title">Login</h1>
                <form onSubmit={handleSubmit}>
                    <label htmlFor="email">Email</label>
                    <input
                        id="email"
                        type="email"
                        placeholder="email of student or lecture"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        required
                    />
                    <label htmlFor="password">Password</label>
                    <input
                        id="password"
                        type="password"
                        placeholder="Enter password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        required
                    />
                    {error && <p className="error-message" role="alert">{error}</p>}
                    <button type="submit" disabled={isSubmitting}>
                        {isSubmitting ? 'Signing in...' : 'Login'}
                    </button>
                </form>
            </section>
        </main>
    );
}

export default Login;
