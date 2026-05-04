import { useEffect, useState } from 'react'
import Sidebar from '../components/Sidebar'
import API from '../api/axios'
import { toast } from 'react-toastify'

const LIMIT = 7 

export default function TimeTracking() {
  const [records,setRecords]= useState([])
  const [loading,setLoading]= useState(false)
  const [lastUpdated, setLastUpdated] = useState(null)
  const [page,setPage]= useState(1) 

  const fetchRecords = async (silent = false) => {
    if (!silent) setLoading(true)
    try {
      const { data } = await API.get('/time/all')
      setRecords(data)
      setLastUpdated(new Date())
    } catch (err) {
      toast.error('Failed to load time records')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRecords()
    const interval = setInterval(() => fetchRecords(true), 10000)
    return () => clearInterval(interval)
  }, [])

  const totalPages = Math.ceil(records.length / LIMIT)
  const paginated  = records.slice((page - 1) * LIMIT, page * LIMIT)

  const fmt = (dt) =>
    dt ? new Date(dt).toLocaleTimeString('en-IN', {
      hour: '2-digit', minute: '2-digit'
    }) : '—'

  const fmtDate = (dt) =>
    dt ? new Date(dt).toLocaleDateString('en-IN') : '—'

  const StatusBadge = ({ status }) => {
    if (status === 'Working')
      return <span style={s.badgeWorking}> Working</span>
    if (status === 'On Break')
      return <span style={s.badgeBreak}> On Break</span>
    if (status === 'Completed')
      return <span style={s.badgeDone}>Completed</span>
    return <span style={s.badgeNone}> Not Started</span>
  }

  const statsData = [
    {
      label: 'Total Employees',
      value: records.length,
      color: '#1d4ed8', bg: '#eff6ff'
    },
    {
      label: ' Working',
      value: records.filter(r => r.status === 'Working').length,
      color: '#15803d', bg: '#f0fdf4'
    },
    {
      label: ' On Break',
      value: records.filter(r => r.status === 'On Break').length,
      color: '#b45309', bg: '#fffbeb'
    },
    {
      label: ' Completed',
      value: records.filter(r => r.status === 'Completed').length,
      color: '#0369a1', bg: '#f0f9ff'
    },
    {
      label: ' Not Started',
      value: records.filter(r => r.status === 'Not Started').length,
      color: '#94a3b8', bg: '#f8fafc'
    },
  ]

  return (
    <div style={s.layout}>
      <Sidebar />
      <main style={s.main}>

        <div style={s.header}>
          <div>
            <h1 style={s.heading}>⏰ Time Management</h1>
            <p style={s.subheading}>
              Today's attendance —
              {lastUpdated && (
                <span style={s.updated}>
                  {' '}Updated: {lastUpdated.toLocaleTimeString('en-IN')}
                </span>
              )}
            </p>
          </div>
          <div style={s.headerRight}>
            <button style={s.refreshBtn} onClick={() => fetchRecords()}>
              Refresh Now
            </button>
          </div>
        </div>

        <div style={s.statsGrid}>
          {statsData.map(({ label, value, color, bg }) => (
            <div key={label} style={{ ...s.statCard, background: bg }}>
              <div style={{ ...s.statNum, color }}>{value}</div>
              <div style={s.statLabel}>{label}</div>
            </div>
          ))}
        </div>

        {loading ? (
          <div style={s.loader}> Loading records...</div>
        ) : (
          <>
            <div style={s.tableWrap}>
              <table style={s.table}>
                <thead>
                  <tr>
                    <th style={s.th}>#</th>
                    <th style={s.th}>Employee</th>
                    <th style={s.th}>Email</th>
                    <th style={s.th}>Date</th>
                    <th style={s.th}>First In</th>
                    <th style={s.th}>Last Out</th>
                    <th style={s.th}>Punches</th>
                    <th style={s.th}>Total Time</th>
                    <th style={s.th}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {paginated.length === 0 ? (
                    <tr>
                      <td colSpan="9" style={s.emptyCell}>
                         No records found
                      </td>
                    </tr>
                  ) : (
                    paginated.map(({ employee, record, status, totalTime, punchCount, clockIn, clockOut }, idx) => (
                      <tr key={employee._id}>

                        <td style={s.td}>
                          <span style={s.indexNum}>
                            {(page - 1) * LIMIT + idx + 1}
                          </span>
                        </td>

                        <td style={s.td}>
                          <div style={s.empWrap}>
                            <div style={{
                              ...s.avatar,
                              background:
                                status === 'Working'   ? '#15803d' :
                                status === 'On Break'  ? '#b45309' :
                                status === 'Completed' ? '#1d4ed8' : '#94a3b8'
                            }}>
                              {employee.name.charAt(0).toUpperCase()}
                            </div>
                            <span style={s.empName}>{employee.name}</span>
                          </div>
                        </td>

                        <td style={s.td}>
                          <span style={s.emailText}>{employee.email}</span>
                        </td>

                        <td style={s.td}>
                          <span style={s.dateText}>
                            {record ? fmtDate(record.clockIn) : '—'}
                          </span>
                        </td>

                        <td style={s.td}>
                          <span style={s.timeIn}>
                            {clockIn ? fmt(clockIn) : '—'}
                          </span>
                        </td>

                        <td style={s.td}>
                          <span style={s.timeOut}>
                            {clockOut ? fmt(clockOut) : '—'}
                          </span>
                        </td>

                        <td style={s.td}>
                          <span style={s.punchBadge}>
                            🔄 {punchCount} punch{punchCount !== 1 ? 'es' : ''}
                          </span>
                        </td>

                        <td style={s.td}>
                          <span style={s.totalTime}>{totalTime}</span>
                        </td>

                        <td style={s.td}>
                          <StatusBadge status={status} />
                        </td>

                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div style={s.pagination}>
                <button
                  style={page === 1 ? s.pgDisabled : s.pg}
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                >
                  ← Prev
                </button>

                {[...Array(totalPages)].map((_, i) => (
                  <button
                    key={i}
                    style={page === i + 1 ? s.pgActive : s.pg}
                    onClick={() => setPage(i + 1)}
                  >
                    {i + 1}
                  </button>
                ))}

                <button
                  style={page === totalPages ? s.pgDisabled : s.pg}
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                >
                  Next →
                </button>

                <span style={s.pgInfo}>
                  Page {page} of {totalPages} — {records.length} employees
                </span>
              </div>
            )}
          </>
        )}

      </main>
    </div>
  )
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
  heading:     { fontSize: '26px', fontWeight: '700', color: '#0f172a', margin: '0 0 4px' },
  subheading:  { color: '#64748b', fontSize: '14px', margin: 0 },
  updated:     { color: '#0369a1', fontWeight: '600' },
  headerRight: { display: 'flex', gap: '10px', alignItems: 'center' },
  autoTag: {
    padding: '8px 14px', borderRadius: '8px',
    background: '#f0fdf4', color: '#15803d',
    fontSize: '13px', fontWeight: '600',
    border: '1px solid #86efac',
  },
  refreshBtn: {
    padding: '10px 20px', borderRadius: '8px', border: 'none',
    background: '#1d4ed8', color: '#fff',
    cursor: 'pointer', fontSize: '14px', fontWeight: '600',
  },

  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(5, 1fr)',
    gap: '16px', marginBottom: '24px',
  },
  statCard: {
    borderRadius: '12px', padding: '20px 24px',
    border: '1px solid #e2e8f0',
  },
  statNum:   { fontSize: '32px', fontWeight: '700', margin: '0 0 4px' },
  statLabel: { fontSize: '13px', color: '#64748b' },

  loader:    { textAlign: 'center', padding: '60px', color: '#64748b' },

  tableWrap: {
    background: '#fff', borderRadius: '14px',
    border: '1px solid #e2e8f0', overflow: 'hidden',
    marginBottom: '20px',
  },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: {
    padding: '13px 16px', textAlign: 'left',
    background: '#f8fafc', color: '#64748b',
    fontSize: '12px', fontWeight: '700',
    textTransform: 'uppercase', letterSpacing: '0.5px',
    borderBottom: '1px solid #e2e8f0',
  },
  td:        { padding: '14px 16px', borderTop: '1px solid #f1f5f9', verticalAlign: 'middle' },
  emptyCell: { padding: '40px', textAlign: 'center', color: '#94a3b8', fontSize: '14px' },
  indexNum:  { fontSize: '13px', color: '#94a3b8', fontWeight: '600' },

  empWrap: { display: 'flex', alignItems: 'center', gap: '10px' },
  avatar: {
    width: '34px', height: '34px', borderRadius: '50%',
    color: '#fff', display: 'flex', alignItems: 'center',
    justifyContent: 'center', fontWeight: '700', fontSize: '13px', flexShrink: 0,
  },
  empName:   { fontSize: '14px', fontWeight: '600', color: '#0f172a' },
  emailText: { fontSize: '13px', color: '#64748b' },
  dateText:  { fontSize: '13px', color: '#94a3b8' },
  timeIn:    { fontSize: '13px', color: '#15803d', fontWeight: '600' },
  timeOut:   { fontSize: '13px', color: '#dc2626', fontWeight: '600' },

  punchBadge: {
    fontSize: '12px', fontWeight: '600',
    background: '#f1f5f9', color: '#475569',
    padding: '4px 10px', borderRadius: '20px',
  },
  totalTime: { fontSize: '13px', color: '#0369a1', fontWeight: '700' },

  badgeWorking: {
    padding: '4px 10px', borderRadius: '20px',
    background: '#f0fdf4', color: '#15803d',
    fontSize: '12px', fontWeight: '600',
  },
  badgeBreak: {
    padding: '4px 10px', borderRadius: '20px',
    background: '#fffbeb', color: '#b45309',
    fontSize: '12px', fontWeight: '600',
  },
  badgeDone: {
    padding: '4px 10px', borderRadius: '20px',
    background: '#eff6ff', color: '#1d4ed8',
    fontSize: '12px', fontWeight: '600',
  },
  badgeNone: {
    padding: '4px 10px', borderRadius: '20px',
    background: '#f1f5f9', color: '#94a3b8',
    fontSize: '12px', fontWeight: '600',
  },

  pagination: {
    display: 'flex', gap: '8px', alignItems: 'center',
  },
  pg: {
    padding: '8px 14px', borderRadius: '7px',
    border: '1.5px solid #e2e8f0', background: '#fff',
    color: '#374151', cursor: 'pointer', fontSize: '13px',
  },
  pgActive: {
    padding: '8px 14px', borderRadius: '7px',
    border: '1.5px solid #1d4ed8', background: '#1d4ed8',
    color: '#fff', cursor: 'pointer', fontSize: '13px', fontWeight: '600',
  },
  pgDisabled: {
    padding: '8px 14px', borderRadius: '7px',
    border: '1.5px solid #e2e8f0', background: '#f8fafc',
    color: '#cbd5e1', cursor: 'not-allowed', fontSize: '13px',
  },
  pgInfo: { color: '#64748b', fontSize: '13px', marginLeft: '8px' },
}