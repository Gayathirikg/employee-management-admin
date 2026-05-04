import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import { toast } from "react-toastify";
import Sidebar from "../components/Sidebar";

export default function CreateEmployee() {
  const navigate = useNavigate();

  const today = new Date().toISOString().split("T")[0];

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    payroll: "",
    experience: "",
    joinDate: today,
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const validate = () => {
    if (
      !form.name ||
      !form.email ||
      !form.password ||
      !form.payroll ||
      !form.experience
    )
      return "All fields are required";
    if (!/\S+@\S+\.\S+/.test(form.email)) return "Invalid email format";
    if (form.password.length < 6)
      return "Password must be at least 6 characters";
    if (isNaN(form.payroll) || Number(form.payroll) <= 0)
      return "Payroll must be a valid number";
    if (isNaN(form.experience) || Number(form.experience) < 0)
      return "Experience must be a valid number";
    if (!form.joinDate) return "Join date is required";
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = validate();
    if (err) return toast.error(err);

    console.log("form:", form);

    setLoading(true);
    try {
      const res = await API.post("/employees", {
        name: form.name,
        email: form.email,
        password: form.password,
        payroll: Number(form.payroll),
        experience: Number(form.experience),
        joinDate: form.joinDate,
      });

      console.log("Created employee:", res.data); 
      setLoading(false);
      toast.success("Employee created successfully!");

      navigate("/employees");
    } catch (err) {
      console.log("ERROR FRONTEND:", err);
      toast.error(err.response?.data?.message || "Something went wrong");

      setLoading(false);
    }
  };

  return (
    <div style={s.layout}>
      <Sidebar />

      <div style={s.overlay}>
        <div style={s.modal}>
          <div style={s.modalHeader}>
            <div style={s.headerLeft}>
              <div>
                <h2 style={s.modalTitle}>Create Employee</h2>
              </div>
            </div>
            <button style={s.closeBtn} onClick={() => navigate("/employees")}>
              ✕
            </button>
          </div>

          <div style={s.divider} />

          <form onSubmit={handleSubmit}>
            <div style={s.fieldWrap}>
              <label style={s.label}>Full Name</label>
              <input
                style={s.input}
                type="text"
                name="name"
                placeholder="Enter your name"
                value={form.name}
                onChange={handleChange}
              />
            </div>

            <div style={s.fieldWrap}>
              <label style={s.label}>Email Address</label>
              <input
                style={s.input}
                type="email"
                name="email"
                placeholder="Enter your email"
                value={form.email}
                onChange={handleChange}
              />
            </div>

            <div style={s.fieldWrap}>
              <label style={s.label}>Password</label>
              <input
                style={s.input}
                type="password"
                name="password"
                placeholder="Enter your password"
                value={form.password}
                onChange={handleChange}
              />
            </div>

            <div style={s.rowFields}>
              <div style={{ ...s.fieldWrap, flex: 1 }}>
                <label style={s.label}>Payroll (₹/month)</label>
                <input
                  style={s.input}
                  type="number"
                  name="payroll"
                  placeholder="e.g. 50000"
                  value={form.payroll}
                  onChange={handleChange}
                />
              </div>
              <div style={{ ...s.fieldWrap, flex: 1 }}>
                <label style={s.label}>Experience (yrs)</label>
                <input
                  style={s.input}
                  type="number"
                  name="experience"
                  placeholder="e.g. 1"
                  value={form.experience}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div style={s.fieldWrap}>
              <label style={s.label}>📅 Joining Date</label>
              <input
                style={s.dateInput}
                type="date"
                name="joinDate"
                value={form.joinDate}
                onChange={handleChange}
                max={today}
              />
            </div>

            <div style={s.btnRow}>
              <button
                type="button"
                style={s.cancelBtn}
                onClick={() => navigate("/employees")}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                style={loading ? s.btnDisabled : s.createBtn}
              >
                {loading ? "Creating..." : " Create Employee"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

const s = {
  layout: { display: "flex", fontFamily: "'Segoe UI', sans-serif" },

  overlay: {
    marginLeft: "250px",
    flex: 1,
    minHeight: "100vh",
    background: "rgba(15, 23, 42, 0.6)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backdropFilter: "blur(4px)",
    padding: "20px",
  },

  modal: {
    background: "#fff",
    borderRadius: "20px",
    padding: "32px",
    width: "100%",
    maxWidth: "500px",
    boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
    maxHeight: "90vh",
    overflowY: "auto",
  },

  modalHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "20px",
  },
  headerLeft: { display: "flex", alignItems: "center", gap: "14px" },
  headerIcon: {
    width: "48px",
    height: "48px",
    borderRadius: "12px",
    background: "linear-gradient(135deg, #1d4ed8, #0369a1)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "22px",
  },
  modalTitle: {
    fontSize: "20px",
    fontWeight: "700",
    color: "#0f172a",
    margin: 0,
  },
  modalSub: { fontSize: "13px", color: "#64748b", margin: "2px 0 0" },
  closeBtn: {
    width: "34px",
    height: "34px",
    borderRadius: "50%",
    border: "none",
    background: "#f1f5f9",
    color: "#64748b",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "700",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  divider: { height: "1px", background: "#f1f5f9", margin: "0 0 24px" },

  rowFields: { display: "flex", gap: "16px" },
  fieldWrap: { marginBottom: "16px" },
  label: {
    display: "block",
    fontSize: "13px",
    fontWeight: "600",
    color: "#374151",
    marginBottom: "6px",
  },
  defaultNote: {
    fontWeight: "400",
    color: "#94a3b8",
    fontSize: "12px",
  },
  input: {
    width: "100%",
    padding: "11px 14px",
    borderRadius: "9px",
    border: "1.5px solid #e2e8f0",
    fontSize: "14px",
    outline: "none",
    boxSizing: "border-box",
    color: "#0f172a",
    background: "#fff",
  },

  dateInput: {
    width: "100%",
    padding: "11px 14px",
    borderRadius: "9px",
    border: "1.5px solid #0369a1",
    fontSize: "14px",
    outline: "none",
    boxSizing: "border-box",
    color: "#0f172a",
    background: "#f0f9ff",
    cursor: "pointer",
  },

  datePreview: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    background: "#f0fdf4",
    border: "1px solid #86efac",
    borderRadius: "10px",
    padding: "12px 16px",
    marginBottom: "16px",
  },
  datePreviewIcon: { fontSize: "18px" },
  datePreviewText: { fontSize: "13px", color: "#15803d" },

  btnRow: { display: "flex", gap: "12px", marginTop: "8px" },
  cancelBtn: {
    flex: 1,
    padding: "13px",
    borderRadius: "9px",
    border: "1.5px solid #e2e8f0",
    background: "#fff",
    color: "#374151",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer",
  },
  createBtn: {
    flex: 2,
    padding: "13px",
    borderRadius: "9px",
    border: "none",
    background: "#1d4ed8",
    color: "#fff",
    fontSize: "14px",
    fontWeight: "700",
    cursor: "pointer",
  },
  btnDisabled: {
    flex: 2,
    padding: "13px",
    borderRadius: "9px",
    border: "none",
    background: "#93c5fd",
    color: "#fff",
    fontSize: "14px",
    fontWeight: "700",
    cursor: "not-allowed",
  },
};
