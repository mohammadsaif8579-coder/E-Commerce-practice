import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { postJson } from '../api';

function Signup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const result = await postJson('/signup', form);
      navigate('/login', { state: { signupSuccess: result.message } });
    } catch (requestError) {
      setError(requestError.message || 'Unable to create your account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="col-md-4 mx-auto">
      <h2>Signup</h2>
      {error && <p className="alert alert-danger" role="alert">{error}</p>}
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          className="form-control mb-2"
          placeholder="Full Name"
          autoComplete="name"
          value={form.name}
          onChange={(e) => setForm((currentForm) => ({ ...currentForm, name: e.target.value }))}
          required
        />
        <input
          type="email"
          className="form-control mb-2"
          placeholder="Email"
          autoComplete="email"
          value={form.email}
          onChange={(e) => setForm((currentForm) => ({ ...currentForm, email: e.target.value }))}
          required
        />
        <input
          type="password"
          className="form-control mb-2"
          placeholder="Password"
          autoComplete="new-password"
          minLength={8}
          value={form.password}
          onChange={(e) =>
            setForm((currentForm) => ({ ...currentForm, password: e.target.value }))
          }
          required
        />
        <button
          type="submit"
          className="btn btn-primary w-100 mb-2"
          disabled={loading}
        >
          {loading ? 'Creating account...' : 'Signup'}
        </button>
      </form>
      <Link to="/login">Already signed up? Go to Login</Link>
    </div>
  );
}

export default Signup;
