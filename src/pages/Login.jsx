import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import { toast } from 'react-toastify';   
import socket from '../socket.js';             


export default function Login() {
  const [form,    setForm]    = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false); 

  const { login } = useAuth();
  const navigate  = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const validate = () => {
    if (!form.email || !form.password) return 'All fields are required';
    if (!/\S+@\S+\.\S+/.test(form.email)) return 'Enter a valid email';
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const err = validate();
    if (err) return toast.error(err);           

    setLoading(true);
    try {
      const { data } = await API.post('/auth/admin-login', form);
      console.log("LOGIN SUCCESS:", data); 
      login(data.token);

         socket.connect(); 
      toast.success('Welcome, Admin! '); 
      navigate('/');
    } catch (err) {
        console.log("LOGIN ERROR:", err.response?.data);
      toast.error(err.response?.data?.message || 'Login failed. Try again.'); 
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>

      <div style={styles.leftPanel}>
        <div style={styles.brandWrap}>
          <h1 style={styles.brandTitle}>Employee Management</h1>
          <p style={styles.brandSub}>Admin Control Panel</p>
        </div>
        <div style={styles.featureList}>
          {['Manage Employees', 'Track Attendance', 'View Payroll', 'Real-time Status'].map((f) => (
            <div key={f} style={styles.featureItem}>
              <span style={styles.featureDot}>✓</span>
              <span>{f}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={styles.rightPanel}>
        <div style={styles.card}>
          <h2 style={styles.title}>Welcome Back</h2>


          <form onSubmit={handleSubmit}>
            <div style={styles.fieldWrap}>
              <label style={styles.label}>Email Address</label>
              <input
                style={styles.input}
                type="email"
                name="email"
                placeholder="Enter your email"
                value={form.email}
                onChange={handleChange}
              />
            </div>

            <div style={styles.fieldWrap}>
              <label style={styles.label}>Password</label>
              <input
                style={styles.input}
                type="password"
                name="password"
                placeholder="Enter your password"
                value={form.password}
                onChange={handleChange}
              />
            </div>

            <button style={loading ? styles.btnDisabled : styles.btn} disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

        </div>
      </div>

    </div>
  );
}

const styles = {
  page: {
    display: 'flex',
    minHeight: '100vh',
    fontFamily: "'Segoe UI', sans-serif",
  },
  leftPanel: {
    flex: 1,
    background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%)',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    padding: '60px',
    color: '#fff',
  },
  brandWrap:  { marginBottom: '48px' },
  brandTitle: { fontSize: '32px', fontWeight: '700', margin: '0 0 8px', color: '#fff' },
  brandSub:   { fontSize: '16px', color: '#93c5fd', margin: 0 },
  featureList: { display: 'flex', flexDirection: 'column', gap: '16px' },
  featureItem: {
    display: 'flex', alignItems: 'center', gap: '12px',
    fontSize: '15px', color: '#cbd5e1',
  },
  featureDot: {
    width: '24px', height: '24px', borderRadius: '50%',
    background: '#1d4ed8', display: 'flex', alignItems: 'center',
    justifyContent: 'center', fontSize: '12px', flexShrink: 0,
  },
  rightPanel: {
    width: '480px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: '#f8fafc',
    padding: '40px',
  },
  card: {
    background: '#fff',
    borderRadius: '16px',
    padding: '40px',
    width: '100%',
    boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
  },
  title: { fontSize: '26px', fontWeight: '700', color: '#0f172a', margin: '0 0 24px', textAlign: 'center' },
  fieldWrap: { marginBottom: '18px' },
  label: {
    display: 'block', fontSize: '13px',
    fontWeight: '600', color: '#374151', marginBottom: '6px',
  },
  input: {
    width: '100%', padding: '12px 14px', borderRadius: '8px',
    border: '1.5px solid #e2e8f0', fontSize: '14px',
    outline: 'none', boxSizing: 'border-box', color: '#0f172a',
  },
  btn: {
    width: '100%', padding: '14px', borderRadius: '8px',
    border: 'none', background: '#1d4ed8', color: '#fff',
    fontSize: '15px', fontWeight: '600', cursor: 'pointer', marginTop: '8px',
  },
  btnDisabled: {
    width: '100%', padding: '14px', borderRadius: '8px',
    border: 'none', background: '#93c5fd', color: '#fff',
    fontSize: '15px', fontWeight: '600', cursor: 'not-allowed', marginTop: '8px',
  },
};