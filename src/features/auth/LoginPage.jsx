import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';

import { useGetMeQuery, useLoginMutation } from '../../services/api';
import { storeTokens } from '../../services/authStorage';
import { setCredentials } from './authSlice';

export function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [login, { isLoading, error }] = useLoginMutation();
  const [tokens, setTokens] = useState(null);
  const { data: user } = useGetMeQuery(undefined, { skip: !tokens });
  const [form, setForm] = useState({ email: '', password: '' });

  useEffect(() => {
    if (tokens && user) {
      dispatch(setCredentials({ ...tokens, user }));
      navigate('/dashboard', { replace: true });
    }
  }, [dispatch, navigate, tokens, user]);

  async function handleSubmit(event) {
    event.preventDefault();
    const result = await login(form).unwrap();
    storeTokens(result);
    setTokens(result);
  }

  return (
    <main className="auth-shell">
      <section className="auth-card">
        <p className="eyebrow">Project Management Tool</p>
        <h1>Sign in</h1>
        <form onSubmit={handleSubmit} className="stack">
          <label>
            Email
            <input
              type="email"
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              required
            />
          </label>
          {error ? <p className="error">Unable to sign in. Please check your credentials.</p> : null}
          <button type="submit" disabled={isLoading}>
            {isLoading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
      </section>
    </main>
  );
}
