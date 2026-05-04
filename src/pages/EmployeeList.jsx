import { useEffect, useState } from 'react';
import { useNavigate }         from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import API     from '../api/axios';
import { toast } from 'react-toastify';

const LIMIT = 5;

export default function EmployeeList() {
  const [employees, setEmployees] = useState([]);
  const [total,setTotal]= useState(0);
  const [pages, setPages] = useState(1);
  const [search,setSearch] = useState('');
  const [page,setPage]= useState(1);
  const [sort,setSort] = useState('name');
  const [loading,setLoading] = useState(false);
  const [deleting, setDeleting]  = useState(null);

  const [minPay, setMinPay] = useState('')
  const [maxPay, setMaxPay] = useState('')
  const [minExp, setMinExp] = useState('')
  const [maxExp, setMaxExp] = useState('')

  const [deletePopup,  setDeletePopup]  = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const navigate = useNavigate();

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const { data } = await API.get(
        `/employees?search=${search}&page=${page}&limit=${LIMIT}&sort=${sort}&minPay=${minPay}&maxPay=${maxPay}&minExp=${minExp}&maxExp=${maxExp}`
      );
      console.log(' Employees fetched:', data);
      setEmployees(data.employees);
      setTotal(data.total);
      setPages(data.pages);
    } catch (err) {
      console.error(' Fetch employees error:', err);
      toast.error('Failed to fetch employees');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, [search, page, sort, minPay, maxPay, minExp, maxExp]);

  const handleSearch = (e) => {
    console.log('Search:', e.target.value);
    setSearch(e.target.value);
    setPage(1);
  };

  const openDeletePopup = (id, name) => {
    setDeleteTarget({ id, name })
    setDeletePopup(true)
  }

  const closeDeletePopup = () => {
    setDeletePopup(false)
    setDeleteTarget(null)
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(deleteTarget.id)
    try {
      await API.delete(`/employees/${deleteTarget.id}`)
      toast.success(`${deleteTarget.name} deleted successfully 🗑️`)
      closeDeletePopup()
      fetchEmployees()
    } catch (err) {
      toast.error('Failed to delete employee')
    } finally {
      setDeleting(null)
    }
  }

  const clearFilters = () => {
    setMinPay(''); setMaxPay('')
    setMinExp(''); setMaxExp('')
    setPage(1)
  }

  const isFilterActive = minPay || maxPay || minExp || maxExp

  const getInitials = (name) =>
    name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);

  const avatarColors = ['#1d4ed8', '#7c3aed', '#be185d', '#0f766e', '#b45309'];
  const getAvatarColor = (name) => avatarColors[name.charCodeAt(0) % avatarColors.length];

  return (
    <div style={s.layout}>
      <Sidebar />

      <main style={s.main}>

        <div style={s.header}>
          <div>
            <h1 style={s.heading}>Employees 👥</h1>
            <p style={s.subheading}>
              {loading
                ? 'Loading...'
                : `${total} employee${total !== 1 ? 's' : ''} total`
              }
            </p>
          </div>
          <button
            style={s.addBtn}
            onClick={() => navigate('/employees/create')}
          >
             Add Employee
          </button>
        </div>

        <div style={s.controls}>
          <div style={s.searchWrap}>
            <span style={s.searchIcon}>🔍</span>
            <input
              style={s.searchInput}
              placeholder="Search by name or email..."
              value={search}
              onChange={handleSearch}
            />
          </div>
          <select
            style={s.select}
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
          >
            <option value="name">Sort: Name A-Z</option>
            <option value="date">Sort: Newest First</option>
          </select>
        </div>

        <div style={s.filterRow}>
          <div style={s.filterGroup}>
            <span style={s.filterLabel}>💰 Payroll Range (₹)</span>
            <div style={s.filterInputs}>
              <input
                style={s.filterInput}
                type="number"
                placeholder="Min"
                value={minPay}
                onChange={e => {
                  console.log('💰 Min pay filter:', e.target.value);
                  setMinPay(e.target.value);
                  setPage(1);
                }}
              />
              <span style={s.filterSep}>—</span>
              <input
                style={s.filterInput}
                type="number"
                placeholder="Max"
                value={maxPay}
                onChange={e => {
                  console.log('💰 Max pay filter:', e.target.value);
                  setMaxPay(e.target.value);
                  setPage(1);
                }}
              />
            </div>
          </div>

          <div style={s.filterGroup}>
            <span style={s.filterLabel}>💼 Experience (yrs)</span>
            <div style={s.filterInputs}>
              <input
                style={s.filterInput}
                type="number"
                placeholder="Min"
                value={minExp}
                onChange={e => {
                  console.log('💼 Min exp filter:', e.target.value);
                  setMinExp(e.target.value);
                  setPage(1);
                }}
              />
              <span style={s.filterSep}>—</span>
              <input
                style={s.filterInput}
                type="number"
                placeholder="Max"
                value={maxExp}
                onChange={e => {
                  console.log('💼 Max exp filter:', e.target.value);
                  setMaxExp(e.target.value);
                  setPage(1);
                }}
              />
            </div>
          </div>

          {isFilterActive && (
            <button style={s.clearBtn} onClick={clearFilters}>
               Clear Filters
            </button>
          )}

         
        </div>

        <div style={s.tableWrap}>
          <table style={s.table}>
            <thead>
              <tr>
                <th style={s.th}>Employee</th>
                <th style={s.th}>Email</th>
                <th style={s.th}>Payroll</th>
                <th style={s.th}>Experience</th>
                <th style={s.th}>Joined</th>
                <th style={s.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" style={s.centerCell}>
                    ⏳ Loading employees...
                  </td>
                </tr>
              ) : employees.length === 0 ? (
                <tr>
                  <td colSpan="6" style={s.centerCell}>
                    No employees found
                  </td>
                </tr>
              ) : (
                employees.map((emp) => (
                  <tr key={emp._id} style={s.row}>

                    <td style={s.td}>
                      <div style={s.empWrap}>
                        <div style={{
                          ...s.avatar,
                          background: getAvatarColor(emp.name)
                        }}>
                          {getInitials(emp.name)}
                        </div>
                        <span style={s.empName}>{emp.name}</span>
                      </div>
                    </td>

                    <td style={s.td}>
                      <span style={s.emailText}>{emp.email}</span>
                    </td>

                    <td style={s.td}>
                      <span style={s.payrollBadge}>
                        ₹{Number(emp.payroll).toLocaleString('en-IN')}
                      </span>
                    </td>

                    <td style={s.td}>
                      <span style={emp.experience >= 5 ? s.expHigh : s.expLow}>
                        {emp.experience} yr{emp.experience !== 1 ? 's' : ''}
                      </span>
                    </td>

                    <td style={s.td}>
                      <span style={s.dateText}>
                        {emp.joinDate
                          ? new Date(emp.joinDate).toLocaleDateString('en-IN')
                          : new Date(emp.createdAt).toLocaleDateString('en-IN')
                        }
                      </span>
                    </td>

                    <td style={s.td}>
                      <div style={s.actionWrap}>
                        <button
                          style={s.editBtn}
                          onClick={() => {
                            console.log('✏️ Edit employee:', emp._id);
                            navigate(`/employees/edit/${emp._id}`)
                          }}
                        >
                          ✏️ Edit
                        </button>
                        <button
                          style={s.delBtn}
                          onClick={() => openDeletePopup(emp._id, emp.name)}
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    </td>

                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {!loading && pages > 1 && (
          <div style={s.pagination}>
            <button
              style={page === 1 ? s.pagebtnDisabled : s.pagebtn}
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              ← Prev
            </button>

            {[...Array(pages)].map((_, i) => (
              <button
                key={i}
                style={page === i + 1 ? s.pageActive : s.pagebtn}
                onClick={() => setPage(i + 1)}
              >
                {i + 1}
              </button>
            ))}

            <button
              style={page === pages ? s.pagebtnDisabled : s.pagebtn}
              onClick={() => setPage(p => Math.min(pages, p + 1))}
              disabled={page === pages}
            >
              Next →
            </button>

            <span style={s.pageInfo}>
              Page {page} of {pages}
            </span>
          </div>
        )}

      </main>

      {deletePopup && (
        <div style={s.overlay}>
          <div style={s.popup}>
            <div style={s.popupIcon}>🗑️</div>
            <h3 style={s.popupTitle}>Delete Employee?</h3>
            <p style={s.popupMsg}>
              Are you sure you want to delete
              <strong style={s.popupName}> "{deleteTarget?.name}"</strong>?
              <br />
            </p>
            <div style={s.popupBtns}>
              <button
                style={s.popupCancel}
                onClick={closeDeletePopup}
                disabled={!!deleting}
              >
                Cancel
              </button>
              <button
                style={deleting ? s.popupDelDisabled : s.popupDel}
                onClick={handleDelete}
                disabled={!!deleting}
              >
                {deleting ? ' Deleting...' : '🗑️ Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

const s = {
  layout: { display: 'flex', fontFamily: "'Segoe UI', sans-serif" },
  main: {
    marginLeft: '250px', flex: 1,
    padding: '32px', background: '#f8fafc', minHeight: '100vh',
  },

  header: {
    display: 'flex', justifyContent: 'space-between',
    alignItems: 'flex-start', marginBottom: '24px',
  },
  heading:    { fontSize: '26px', fontWeight: '700', color: '#0f172a', margin: '0 0 4px' },
  subheading: { color: '#64748b', fontSize: '14px', margin: 0 },
  addBtn: {
    padding: '11px 22px', borderRadius: '9px', border: 'none',
    background: '#1d4ed8', color: '#fff',
    cursor: 'pointer', fontSize: '14px', fontWeight: '600',
  },

  controls: { display: 'flex', gap: '12px', marginBottom: '16px' },
  searchWrap: {
    flex: 1, display: 'flex', alignItems: 'center',
    background: '#fff', border: '1.5px solid #e2e8f0',
    borderRadius: '9px', padding: '0 14px',
  },
  searchIcon:  { fontSize: '16px', marginRight: '8px' },
  searchInput: {
    flex: 1, border: 'none', outline: 'none',
    fontSize: '14px', padding: '11px 0',
    background: 'transparent', color: '#0f172a',
  },
  select: {
    padding: '11px 14px', borderRadius: '9px',
    border: '1.5px solid #e2e8f0', fontSize: '14px',
    background: '#fff', color: '#0f172a', cursor: 'pointer',
  },

  filterRow: {
    display: 'flex', gap: '20px', alignItems: 'flex-end',
    background: '#fff', padding: '16px 20px',
    borderRadius: '12px', border: '1px solid #e2e8f0',
    marginBottom: '20px', flexWrap: 'wrap',
  },
  filterGroup:  { display: 'flex', flexDirection: 'column', gap: '6px' },
  filterLabel: {
    fontSize: '11px', fontWeight: '700', color: '#64748b',
    textTransform: 'uppercase', letterSpacing: '0.5px',
  },
  filterInputs: { display: 'flex', alignItems: 'center', gap: '8px' },
  filterInput: {
    width: '100px', padding: '9px 12px', borderRadius: '8px',
    border: '1.5px solid #e2e8f0', fontSize: '13px',
    outline: 'none', color: '#0f172a', background: '#fff',
  },
  filterSep:   { color: '#94a3b8', fontSize: '14px', fontWeight: '600' },
  clearBtn: {
    padding: '9px 18px', borderRadius: '8px',
    border: 'none', background: '#fef2f2',
    color: '#dc2626', cursor: 'pointer',
    fontSize: '13px', fontWeight: '600', alignSelf: 'flex-end',
  },
  filterActive: {
    padding: '9px 14px', borderRadius: '8px',
    background: '#eff6ff', color: '#1d4ed8',
    fontSize: '12px', fontWeight: '600', alignSelf: 'flex-end',
  },

  tableWrap: {
    background: '#fff', borderRadius: '14px',
    border: '1px solid #e2e8f0', overflow: 'hidden', marginBottom: '20px',
  },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: {
    padding: '13px 16px', textAlign: 'left',
    background: '#f8fafc', color: '#64748b',
    fontSize: '12px', fontWeight: '700',
    textTransform: 'uppercase', letterSpacing: '0.5px',
    borderBottom: '1px solid #e2e8f0',
  },
  td:         { padding: '14px 16px', borderTop: '1px solid #f1f5f9', verticalAlign: 'middle' },
  row:        {},
  centerCell: { padding: '40px', textAlign: 'center', color: '#94a3b8', fontSize: '14px' },

  empWrap: { display: 'flex', alignItems: 'center', gap: '10px' },
  avatar: {
    width: '36px', height: '36px', borderRadius: '50%',
    color: '#fff', display: 'flex', alignItems: 'center',
    justifyContent: 'center', fontWeight: '700', fontSize: '13px', flexShrink: 0,
  },
  empName:   { fontSize: '14px', fontWeight: '600', color: '#0f172a' },
  emailText: { fontSize: '13px', color: '#64748b' },

  payrollBadge: {
    fontSize: '13px', fontWeight: '600', color: '#1d4ed8',
    background: '#eff6ff', padding: '4px 10px', borderRadius: '6px',
  },
  expHigh: {
    fontSize: '12px', fontWeight: '600',
    background: '#f0fdf4', color: '#15803d',
    padding: '4px 10px', borderRadius: '20px',
  },
  expLow: {
    fontSize: '12px', fontWeight: '600',
    background: '#fefce8', color: '#a16207',
    padding: '4px 10px', borderRadius: '20px',
  },
  dateText: { fontSize: '13px', color: '#94a3b8' },

  actionWrap: { display: 'flex', gap: '8px' },
  editBtn: {
    padding: '7px 16px', borderRadius: '8px', border: 'none',
    background: '#eff6ff', color: '#1d4ed8',
    cursor: 'pointer', fontSize: '13px', fontWeight: '600',
  },
  delBtn: {
    padding: '7px 16px', borderRadius: '8px', border: 'none',
    background: '#fef2f2', color: '#dc2626',
    cursor: 'pointer', fontSize: '13px', fontWeight: '600',
  },

  pagination: { display: 'flex', gap: '8px', alignItems: 'center' },
  pagebtn: {
    padding: '8px 14px', borderRadius: '7px',
    border: '1.5px solid #e2e8f0', background: '#fff',
    color: '#374151', cursor: 'pointer', fontSize: '13px',
  },
  pageActive: {
    padding: '8px 14px', borderRadius: '7px',
    border: '1.5px solid #1d4ed8', background: '#1d4ed8',
    color: '#fff', cursor: 'pointer', fontSize: '13px', fontWeight: '600',
  },
  pagebtnDisabled: {
    padding: '8px 14px', borderRadius: '7px',
    border: '1.5px solid #e2e8f0', background: '#f8fafc',
    color: '#cbd5e1', cursor: 'not-allowed', fontSize: '13px',
  },
  pageInfo: { color: '#64748b', fontSize: '13px', marginLeft: '8px' },

  overlay: {
    position: 'fixed', top: 0, left: 0,
    width: '100vw', height: '100vh',
    background: 'rgba(15, 23, 42, 0.6)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    zIndex: 999, backdropFilter: 'blur(4px)',
  },
  popup: {
    background: '#fff', borderRadius: '20px',
    padding: '40px 36px', maxWidth: '420px', width: '100%',
    boxShadow: '0 20px 60px rgba(0,0,0,0.3)', textAlign: 'center',
  },
  popupIcon:  { fontSize: '52px', marginBottom: '16px' },
  popupTitle: { fontSize: '22px', fontWeight: '700', color: '#0f172a', margin: '0 0 12px' },
  popupMsg: {
    fontSize: '14px', color: '#64748b',
    lineHeight: '1.6', margin: '0 0 28px',
  },
  popupName: { color: '#0f172a' },
  popupWarn: { color: '#dc2626', fontSize: '13px' },
  popupBtns: { display: 'flex', gap: '12px' },
  popupCancel: {
    flex: 1, padding: '13px', borderRadius: '10px',
    border: '1.5px solid #e2e8f0', background: '#fff',
    color: '#374151', fontSize: '14px',
    fontWeight: '600', cursor: 'pointer',
  },
  popupDel: {
    flex: 1, padding: '13px', borderRadius: '10px',
    border: 'none', background: '#dc2626',
    color: '#fff', fontSize: '14px',
    fontWeight: '700', cursor: 'pointer',
  },
  popupDelDisabled: {
    flex: 1, padding: '13px', borderRadius: '10px',
    border: 'none', background: '#fca5a5',
    color: '#fff', fontSize: '14px',
    fontWeight: '700', cursor: 'not-allowed',
  },
}