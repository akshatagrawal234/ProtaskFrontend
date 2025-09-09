import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

// --- Styles ---
const pageStyle = { display: 'flex', height: '100vh', width: '100vw', alignItems: 'center', justifyContent: 'center' };
const logoContainerStyle = { flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f0f2f5', height: '100%' };
const formContainerStyle = { flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', backgroundColor: 'white' };
const formStyle = { display: 'flex', flexDirection: 'column', padding: '2rem', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)', width: '380px' };
const inputStyle = { marginBottom: '1rem', padding: '0.75rem', borderRadius: '4px', border: '1px solid #ccc', fontSize: '1rem' };
const buttonStyle = { padding: '0.75rem', border: 'none', borderRadius: '4px', backgroundColor: '#28a745', color: 'white', cursor: 'pointer', fontSize: '1rem', fontWeight: 'bold' };

function RegisterPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (password !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        try {
            const response = await fetch('http://localhost:5166/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }), // Send only email and password
            });

            if (!response.ok) {
                const errorData = await response.json();
                const errorMessage = Array.isArray(errorData) ? errorData.map(e => e.description).join(' ') : 'Registration failed.';
                throw new Error(errorMessage);
            }
            navigate('/login');
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div style={pageStyle}>
            <div style={logoContainerStyle}>
                <img src="https://placehold.co/400x200/28a745/white?text=Your+Logo" alt="Company Logo" />
            </div>
            <div style={formContainerStyle}>
                <form style={formStyle} onSubmit={handleSubmit}>
                    <h2 style={{ textAlign: 'center', marginBottom: '2rem' }}>Create Your Account</h2>
                    {error && <p style={{ color: 'red', textAlign: 'center' }}>{error}</p>}
                    {/* Username field is removed */}
                    <input style={inputStyle} type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                    <input style={inputStyle} type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                    <input style={inputStyle} type="password" placeholder="Confirm Password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
                    <button style={buttonStyle} type="submit">Register</button>
                    <p style={{ textAlign: 'center', marginTop: '1rem' }}>
                        Already have an account? <Link to="/login">Login</Link>
                    </p>
                </form>
            </div>
        </div>
    );
}

export default RegisterPage;

