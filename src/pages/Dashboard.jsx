import { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import API from '../api/axios';
import { toast } from 'react-toastify'; // ✅ add பண்ணு

export default function Dashboard() {
  const [stats,   setStats]   = useState({ total: 0, working: 0, completed: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data: empData }  = await API.get('/employees?limit=1');
        const { data: timeData } = await API.get('/time/all');

        const working   = timeData.filter((t) => t.status === 'Working').length;
        const completed = timeData.filter((t) => t.status === 'Completed').length;

        setStats({ total: empData.total, working, completed });
      } catch (err) {
        toast.error('Failed to load dashboard data'); 
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const cards = [
    { label: 'Total Employees',   value: stats.total,     color: '#1d4ed8', bg: '#eff6ff'},
    { label: 'Currently Working', value: stats.working,   color: '#15803d', bg: '#f0fdf4' },
    { label: 'Completed Today',   value: stats.completed, color: '#b45309', bg: '#fffbeb' },
  ];

  return (
    <div style={styles.layout}>
      <Sidebar />

      <main style={styles.main}>
        <div style={styles.header}>
          <div>
            <h1 style={styles.heading}>Dashboard </h1>
            <p style={styles.subheading}>
              {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
        </div>

        {loading ? (
          <div style={styles.loader}>Loading stats...</div>
        ) : (
          <div style={styles.cardGrid}>
            {cards.map(({ label, value, color, bg, icon }) => (
              <div key={label} style={{ ...styles.card, background: bg }}>
                <div style={{ ...styles.cardIcon, color }}>{icon}</div>
                <div style={{ ...styles.cardValue, color }}>{value}</div>
                <div style={styles.cardLabel}>{label}</div>
              </div>
            ))}
          </div>
        )}

        <div style={styles.infoGrid}>
          <div style={styles.infoCard}>
            <h3 style={styles.infoTitle}> Actions</h3>
            <div style={styles.actionList}>
              {[
                { label: 'Add New Employee',   path: '/employees/create' },
                { label: 'View All Employees', path: '/employees'        },
                { label: 'Check Time Logs',    path: '/time-tracking'   },
              ].map(({ label, path }) => (
                <a key={path} href={path} style={styles.actionLink}>
                  {label} 
                </a>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

const styles = {
  layout: { display: 'flex', fontFamily: "'Segoe UI', sans-serif" },
  main: {
    marginLeft: '250px',
    flex: 1,
    padding: '32px',
    background: '#f8fafc',
    minHeight: '100vh',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '28px',
  },
  heading:    { fontSize: '26px', fontWeight: '700', color: '#0f172a', margin: '0 0 4px' },
  subheading: { color: '#64748b', fontSize: '14px', margin: 0 },
  loader:     { color: '#64748b', padding: '40px 0', textAlign: 'center' },

  cardGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '20px',
    marginBottom: '28px',
  },
  card:       { borderRadius: '14px', padding: '28px 24px', border: '1px solid #e2e8f0' },
  cardIcon:   { fontSize: '28px', marginBottom: '12px' },
  cardValue:  { fontSize: '40px', fontWeight: '700', margin: '0 0 4px' },
  cardLabel:  { color: '#64748b', fontSize: '14px' },

  infoGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '20px',
  },
  infoCard: {
    background: '#fff',
    borderRadius: '14px',
    padding: '24px',
    border: '1px solid #e2e8f0',
  },
  infoTitle:   { fontSize: '16px', fontWeight: '700', color: '#0f172a', margin: '0 0 16px' },
  actionList:  { display: 'flex', flexDirection: 'column', gap: '10px' },
  actionLink: {
    color: '#1d4ed8', textDecoration: 'none',
    fontSize: '14px', padding: '10px 14px',
    background: '#eff6ff', borderRadius: '8px', fontWeight: '500',
  },
  infoRow: {
    display: 'flex', justifyContent: 'space-between',
    padding: '10px 0', borderBottom: '1px solid #f1f5f9',
  },
  infoKey: { color: '#64748b', fontSize: '13px' },
  infoVal: { color: '#0f172a', fontSize: '13px', fontWeight: '500' },
};