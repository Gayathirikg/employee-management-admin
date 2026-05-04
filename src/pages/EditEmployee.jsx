import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import API from "../api/axios";
import { toast } from 'react-toastify';
import Sidebar from "../components/Sidebar";

export default function EditEmployee() {
  const { id } = useParams();
  const navigate= useNavigate();

  const [form, setForm] = useState({
    name: "", email: "", payroll: "", experience: ""
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchEmployee = async () => {
      try {
        const { data } = await API.get(`/employees/${id}`);
        setForm({
          name:data.name,
          email:data.email,
          payroll:data.payroll,
          experience: data.experience,
        });
      } catch (err) {
        toast.error("Failed to load employee data");
      }
    };
    fetchEmployee();
  }, [id]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const validate = () => {
    if (!form.name || !form.payroll || !form.experience)
      return "All fields are required";
    if (isNaN(form.payroll) || Number(form.payroll) <= 0)
      return "Payroll must be a valid number";
    if (isNaN(form.experience) || Number(form.experience) < 0)
      return "Experience must be a valid number";
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = validate();
    if (err) return toast.error(err);

    setLoading(true);
    try {
      await API.put(`/employees/${id}`, {
        name: form.name,
        payroll:Number(form.payroll),
        experience: Number(form.experience),
      });
      toast.success("Employee updated successfully! ");
      navigate("/employees");
    } catch (err) {
      toast.error(err.response?.data?.message || "Update failed");
    } finally {
      setLoading(false);
    }
  };

  const getInitials = (name = '') =>
    name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)

  return (
    <div style={s.layout}>
      <Sidebar />

      <div style={s.overlay}>

        <div style={s.modal}>

          <div style={s.modalHeader}>
            <div style={s.headerLeft}>
              <div style={s.avatar}>{getInitials(form.name)}</div>
              <div>
                <h2 style={s.modalTitle}>Edit Employee</h2>
              </div>
            </div>
      
            <button
              style={s.closeBtn}
              onClick={() => navigate('/employees')}
            >
              ✕
            </button>
          </div>

          <div style={s.divider} />

          <form onSubmit={handleSubmit} style={s.form}>

            <div style={s.fieldWrap}>
              <label style={s.label}>Full Name</label>
              <input
                type="text"
                name="name"
                placeholder="Enter employee name"
                value={form.name}
                onChange={handleChange}
                style={s.input}
              />
            </div>

            <div style={s.fieldWrap}>
              <label style={s.label}>
                Email Address
                <span style={s.readOnly}> (read-only)</span>
              </label>
              <input
                type="email"
                value={form.email}
                disabled
                style={s.inputDisabled}
              />
            </div>

            <div style={s.rowFields}>
              <div style={{ ...s.fieldWrap, flex: 1 }}>
                <label style={s.label}>Payroll (₹/month)</label>
                <input
                  type="number"
                  name="payroll"
                  placeholder="e.g. 50000"
                  value={form.payroll}
                  onChange={handleChange}
                  style={s.input}
                />
              </div>
              <div style={{ ...s.fieldWrap, flex: 1 }}>
                <label style={s.label}>Experience (yrs)</label>
                <input
                  type="number"
                  name="experience"
                  placeholder="e.g. 3"
                  value={form.experience}
                  onChange={handleChange}
                  style={s.input}
                />
              </div>
            </div>

            <div style={s.btnRow}>
              <button
                type="button"
                style={s.cancelBtn}
                onClick={() => navigate('/employees')}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                style={loading ? s.btnDisabled : s.saveBtn}
              >
                {loading ? ' Saving...' : 'Save Changes'}
              </button>
            </div>

          </form>
        </div>
      </div>
    </div>
  );
}

const s = {
  layout: { display: 'flex', fontFamily: "'Segoe UI', sans-serif" },

  overlay: {
    marginLeft: '250px',
    flex: 1,
    minHeight: '100vh',
    background: 'rgba(15, 23, 42, 0.6)', 
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backdropFilter: 'blur(4px)',         
    padding: '20px',
  },

  modal: {
    background: '#fff',
    borderRadius: '20px',
    padding: '32px',
    width: '100%',
    maxWidth: '500px',
    boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
    animation: 'fadeIn 0.2s ease',
  },

  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
  },
  headerLeft: {
    display: 'flex', alignItems: 'center', gap: '14px',
  },
  avatar: {
    width: '48px', height: '48px', borderRadius: '50%',
    background: 'linear-gradient(135deg, #1d4ed8, #7c3aed)',
    color: '#fff', display: 'flex', alignItems: 'center',
    justifyContent: 'center', fontWeight: '700', fontSize: '18px',
  },
  modalTitle: { fontSize: '20px', fontWeight: '700', color: '#0f172a', margin: 0 },
  modalSub:   { fontSize: '13px', color: '#64748b', margin: '2px 0 0' },

  closeBtn: {
    width: '32px', height: '32px', borderRadius: '50%',
    border: 'none', background: '#f1f5f9',
    color: '#64748b', cursor: 'pointer',
    fontSize: '14px', fontWeight: '700',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },

  divider: {
    height: '1px', background: '#f1f5f9', margin: '0 0 24px',
  },

  form:{ display: 'flex', flexDirection: 'column', gap: '0' },
  rowFields: { display: 'flex', gap: '16px' },
  fieldWrap: { marginBottom: '18px' },

  label: {
    display: 'block', fontSize: '13px',
    fontWeight: '600', color: '#374151', marginBottom: '6px',
  },
  readOnly: { fontWeight: '400', color: '#94a3b8', fontSize: '12px' },

  input: {
    width: '100%', padding: '11px 14px', borderRadius: '9px',
    border: '1.5px solid #e2e8f0', fontSize: '14px',
    outline: 'none', boxSizing: 'border-box', color: '#0f172a',
    background: '#fff',
  },
  inputDisabled: {
    width: '100%', padding: '11px 14px', borderRadius: '9px',
    border: '1.5px solid #e2e8f0', fontSize: '14px',
    boxSizing: 'border-box', background: '#f8fafc',
    color: '#94a3b8', cursor: 'not-allowed',
  },

  btnRow: {
    display: 'flex', gap: '12px', marginTop: '8px',
  },
  cancelBtn: {
    flex: 1, padding: '13px', borderRadius: '9px',
    border: '1.5px solid #e2e8f0', background: '#fff',
    color: '#374151', fontSize: '14px',
    fontWeight: '600', cursor: 'pointer',
  },
  saveBtn: {
    flex: 2, padding: '13px', borderRadius: '9px',
    border: 'none', background: '#1d4ed8',
    color: '#fff', fontSize: '14px',
    fontWeight: '700', cursor: 'pointer',
  },
  btnDisabled: {
    flex: 2, padding: '13px', borderRadius: '9px',
    border: 'none', background: '#93c5fd',
    color: '#fff', fontSize: '14px',
    fontWeight: '700', cursor: 'not-allowed',
  },
}