import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Head from 'next/head';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
axios.defaults.withCredentials = true;

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setupDefaultUser();
  }, []);

  const setupDefaultUser = async () => {
    try {
      await axios.post(`${API_BASE}/api/auth/create-with-hash`, {
        email: 'marketing@agenpintar.com',
        password: 'Marketing123@bc',
        name: 'Marketing Admin'
      });
      setEmail('marketing@agenpintar.com');
      setPassword('Marketing123@bc');
    } catch (err) {
      console.log('Setup error:', err.response?.data);
      setEmail('marketing@agenpintar.com');
      setPassword('Marketing123@bc');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await axios.post(`${API_BASE}/api/auth/login`, {
        email,
        password
      });

      console.log('Login response:', response);

      if (response.data.success) {
        console.log('Login success, redirecting...');
        window.location.href = '/';
      } else {
        setError(response.data.error || 'Login failed');
      }
    } catch (err) {
      console.error('Login error:', err);
      console.error('Response:', err.response);
      setError(err.response?.data?.error || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>Login - Marketing Generator</title>
        <meta name="description" content="Login to Marketing Content Generator" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <div className="login-page">
        <div className="login-card">
          <div className="login-header">
            <h1>Marketing Generator</h1>
            <p>AI-powered content creation platform</p>
          </div>

          <form onSubmit={handleSubmit} className="login-form">
            {error && <div className="error-message">{error}</div>}
            
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
              />
            </div>

            <button type="submit" className="btn-login" disabled={loading}>
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>

          <div className="login-footer">
            <p>Default: marketing@agenpintar.com / Marketing123@bc</p>
          </div>
        </div>

        <style jsx global>{`
          html, body {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            margin: 0;
            padding: 0;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
          }
        `}</style>

        <style jsx>{`
          .login-page {
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 1rem;
          }

          .login-card {
            background: #ffffff;
            border-radius: 16px;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
            padding: 2.5rem;
            width: 100%;
            max-width: 400px;
          }

          .login-header {
            text-align: center;
            margin-bottom: 2rem;
          }

          .login-header h1 {
            margin: 0 0 0.5rem 0;
            font-size: 1.5rem;
            font-weight: 700;
            color: #111827;
          }

          .login-header p {
            margin: 0;
            color: #6b7280;
            font-size: 0.9rem;
          }

          .login-form {
            display: flex;
            flex-direction: column;
            gap: 1.25rem;
          }

          .form-group {
            display: flex;
            flex-direction: column;
            gap: 0.5rem;
          }

          .form-group label {
            font-size: 0.85rem;
            font-weight: 600;
            color: #374151;
          }

          .form-group input {
            padding: 0.75rem 1rem;
            border: 1px solid #e5e7eb;
            border-radius: 8px;
            font-size: 0.95rem;
            transition: border-color 0.15s ease, box-shadow 0.15s ease;
          }

          .form-group input:focus {
            outline: none;
            border-color: #6e54d6;
            box-shadow: 0 0 0 3px rgba(110, 84, 214, 0.1);
          }

          .btn-login {
            background: #6e54d6;
            color: white;
            border: none;
            padding: 0.85rem 1.5rem;
            border-radius: 8px;
            font-size: 1rem;
            font-weight: 600;
            cursor: pointer;
            transition: background 0.15s ease;
            margin-top: 0.5rem;
          }

          .btn-login:hover {
            background: #5b44bd;
          }

          .btn-login:disabled {
            background: #9ca3af;
            cursor: not-allowed;
          }

          .error-message {
            background: #fef2f2;
            color: #dc2626;
            padding: 0.75rem 1rem;
            border-radius: 8px;
            font-size: 0.85rem;
            text-align: center;
          }

          .login-footer {
            margin-top: 1.5rem;
            text-align: center;
          }

          .login-footer p {
            margin: 0;
            font-size: 0.75rem;
            color: #9ca3af;
          }
        `}</style>
      </div>
    </>
  );
}