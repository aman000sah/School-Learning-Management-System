import { NavLink, useLocation } from 'react-router-dom'
import { useState } from 'react'

const sections = [
  {
    label: 'Main',
    items: [
      { label: 'Dashboard', path: '/', icon: 'ti-layout-dashboard' },
      { label: 'Students', path: '/students', icon: 'ti-school' },
      { label: 'Staff', path: '/staff', icon: 'ti-users' },
      { label: 'Attendance', path: '/attendance', icon: 'ti-calendar-check' },
    ],
  },
  {
    label: 'Academics',
    items: [
      { label: 'Examinations', path: '/exams', icon: 'ti-file-description' },
      { label: 'Grade sheet', path: '/gradesheet', icon: 'ti-report-analytics' },
      { label: 'Ledger', path: '/ledger', icon: 'ti-book-2' },
    ],
  },
  {
    label: 'System',
    items: [
      { label: 'Settings', path: '/settings', icon: 'ti-settings' },
    ],
  },
]

const S: Record<string, React.CSSProperties> = {
  aside: {
    width: 220,
    minHeight: '100vh',
    background: '#ffffff',
    borderRight: '1px solid #e5e7eb',
    display: 'flex',
    flexDirection: 'column',
    flexShrink: 0,
    position: 'sticky',
    top: 0,
    height: '100vh',
  },
  logo: {
    padding: '18px 16px 14px',
    borderBottom: '1px solid #f0f0f0',
  },
  logoName: {
    fontSize: 15,
    fontWeight: 600,
    color: '#111827',
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  logoSub: {
    fontSize: 11,
    color: '#9ca3af',
    marginTop: 3,
    letterSpacing: '0.3px',
  },
  nav: {
    flex: 1,
    padding: '8px 8px',
    overflowY: 'auto',
  },
  sectionLabel: {
    fontSize: 10,
    fontWeight: 600,
    color: '#9ca3af',
    letterSpacing: '0.8px',
    textTransform: 'uppercase' as const,
    padding: '12px 10px 4px',
  },
  user: {
    padding: '12px 14px',
    borderTop: '1px solid #f0f0f0',
    display: 'flex',
    alignItems: 'center',
    gap: 10,
  },
  userAvatar: {
    width: 30,
    height: 30,
    borderRadius: '50%',
    background: '#eef2ff',
    color: '#4f46e5',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 12,
    fontWeight: 600,
    flexShrink: 0,
  },
  userName: {
    fontSize: 13,
    fontWeight: 500,
    color: '#111827',
  },
  userRole: {
    fontSize: 11,
    color: '#9ca3af',
  },
}

export default function Sidebar() {
  const [hovered, setHovered] = useState<string | null>(null)
  const location = useLocation()

  return (
    <aside style={S.aside}>
      <div style={S.logo}>
        <div style={S.logoName}>
          <i className="ti ti-building-community" aria-hidden="true" style={{ fontSize: 17, color: '#4f46e5' }} />
          EduCore SLMS
        </div>
        <div style={S.logoSub}>School Management System</div>
      </div>

      <nav style={S.nav}>
        {sections.map((section) => (
          <div key={section.label}>
            <div style={S.sectionLabel}>{section.label}</div>
            {section.items.map((item) => {
              const isActive = item.path === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(item.path)
              const isHovered = hovered === item.path

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onMouseEnter={() => setHovered(item.path)}
                  onMouseLeave={() => setHovered(null)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '8px 10px',
                    borderRadius: 8,
                    fontSize: 13,
                    fontWeight: isActive ? 500 : 400,
                    textDecoration: 'none',
                    marginBottom: 1,
                    border: '1px solid transparent',
                    transition: 'all 0.13s ease',
                    background: isActive
                      ? '#eef2ff'
                      : isHovered
                      ? '#f9fafb'
                      : 'transparent',
                    color: isActive
                      ? '#4f46e5'
                      : isHovered
                      ? '#374151'
                      : '#6b7280',
                    borderColor: isActive
                      ? '#e0e7ff'
                      : isHovered
                      ? '#f0f0f0'
                      : 'transparent',
                    transform: isHovered && !isActive ? 'translateX(3px)' : 'none',
                  }}
                >
                  <i
                    className={`ti ${item.icon}`}
                    aria-hidden="true"
                    style={{ fontSize: 16, flexShrink: 0 }}
                  />
                  {item.label}
                </NavLink>
              )
            })}
          </div>
        ))}
      </nav>

      <div style={S.user}>
        <div style={S.userAvatar}>AD</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={S.userName}>Admin</div>
          <div style={S.userRole}>Administrator</div>
        </div>
        <i className="ti ti-chevron-down" aria-hidden="true" style={{ fontSize: 14, color: '#9ca3af' }} />
      </div>
    </aside>
  )
}