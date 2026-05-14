import { useLocation } from 'react-router-dom'

const pageTitles: Record<string, string> = {
  '/': 'Dashboard',
  '/students': 'Students',
  '/staff': 'Staff',
  '/attendance': 'Attendance',
  '/exams': 'Examinations',
  '/gradesheet': 'Grade sheet',
  '/ledger': 'Ledger',
  '/settings': 'Settings',
}

export default function Navbar() {
  const location = useLocation()
  const title = pageTitles[location.pathname] ?? 'Dashboard'

  return (
    <header style={{
      height: 54,
      background: '#ffffff',
      borderBottom: '1px solid #e5e7eb',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 22px',
      flexShrink: 0,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#9ca3af' }}>
        <i className="ti ti-home" aria-hidden="true" style={{ fontSize: 14 }} />
        <i className="ti ti-chevron-right" aria-hidden="true" style={{ fontSize: 12 }} />
        <span style={{ color: '#111827', fontWeight: 500 }}>{title}</span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <button style={{
          display: 'flex', alignItems: 'center', gap: 6,
          height: 32, padding: '0 12px',
          border: '1px solid #e5e7eb', borderRadius: 8,
          background: '#f9fafb', fontSize: 13, color: '#9ca3af',
        }}>
          <i className="ti ti-search" aria-hidden="true" style={{ fontSize: 14 }} />
          Search...
          <span style={{ marginLeft: 8, fontSize: 11, color: '#d1d5db', border: '1px solid #e5e7eb', borderRadius: 4, padding: '1px 5px' }}>⌘K</span>
        </button>

        <button
          aria-label="Notifications"
          style={{
            width: 32, height: 32, borderRadius: 8,
            border: '1px solid #e5e7eb', background: '#f9fafb',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#6b7280', position: 'relative',
          }}>
          <i className="ti ti-bell" style={{ fontSize: 16 }} />
          <span style={{
            position: 'absolute', top: 5, right: 5,
            width: 7, height: 7, borderRadius: '50%',
            background: '#ef4444', border: '1.5px solid white',
          }} />
        </button>

        <div style={{
          width: 30, height: 30, borderRadius: '50%',
          background: '#eef2ff', color: '#4f46e5',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 12, fontWeight: 600, cursor: 'pointer',
        }}>
          AD
        </div>
      </div>
    </header>
  )
}