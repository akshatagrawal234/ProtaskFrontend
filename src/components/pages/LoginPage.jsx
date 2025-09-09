import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

// --- Styles ---
const pageStyle = { display: 'flex', height: '100vh', width: '100vw', alignItems: 'center', justifyContent: 'center' };
const logoContainerStyle = { flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f0f2f5', height: '100%' };
const formContainerStyle = { flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', backgroundColor: 'white' };
const formStyle = { display: 'flex', flexDirection: 'column', padding: '2rem', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)', width: '380px' };
const inputStyle = { marginBottom: '1rem', padding: '0.75rem', borderRadius: '4px', border: '1px solid #ccc', fontSize: '1rem' };
const buttonStyle = { padding: '0.75rem', border: 'none', borderRadius: '4px', backgroundColor: '#007bff', color: 'white', cursor: 'pointer', fontSize: '1rem', fontWeight: 'bold' };

function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const response = await fetch('http://localhost:5166/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });

            if (!response.ok) {
                throw new Error('Login failed. Please check your credentials.');
            }

            const data = await response.json();
            login(data.token);
            navigate('/dashboard');
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div style={pageStyle}>
            <div style={logoContainerStyle}>
                <img src="https://placehold.co/400x200/007bff/white?text=Your+Logo" alt="Company Logo" />
            </div>
            <div style={formContainerStyle}>
                <form style={formStyle} onSubmit={handleSubmit}>
                    <h2 style={{ textAlign: 'center', marginBottom: '2rem' }}>Login to ProTask</h2>
                    {error && <p style={{ color: 'red', textAlign: 'center' }}>{error}</p>}
                    <input style={inputStyle} type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                    <input style={inputStyle} type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                    <button style={buttonStyle} type="submit">Log In</button>
                    <p style={{ textAlign: 'center', marginTop: '1rem' }}>
                        Don't have an account? <Link to="/register">Register</Link>
                    </p>
                </form>
            </div>
        </div>
    );
}

export default LoginPage;

