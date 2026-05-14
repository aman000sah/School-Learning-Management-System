const stats = [
  { label: 'Total students', value: '248', delta: '+6 this month', deltaColor: '#16a34a', icon: 'ti-school', iconBg: '#eef2ff', iconColor: '#4f46e5' },
  { label: 'Total staff', value: '32', delta: 'No change', deltaColor: '#9ca3af', icon: 'ti-users', iconBg: '#f0fdf4', iconColor: '#16a34a' },
  { label: 'Present today', value: '219', delta: '88% attendance rate', deltaColor: '#16a34a', icon: 'ti-circle-check', iconBg: '#f0fdf4', iconColor: '#16a34a' },
  { label: 'Absent today', value: '29', delta: '+4 vs yesterday', deltaColor: '#dc2626', icon: 'ti-circle-x', iconBg: '#fef2f2', iconColor: '#dc2626' },
]

const students = [
  { initials: 'RS', name: 'Ram Sharma', meta: 'Grade 10 · Section A · STU-2026-001', status: 'Active', bg: '#eef2ff', color: '#4f46e5', badgeBg: '#f0fdf4', badgeColor: '#16a34a' },
  { initials: 'ST', name: 'Sita Tamang', meta: 'Grade 9 · Section B · STU-2026-002', status: 'Active', bg: '#fef3c7', color: '#d97706', badgeBg: '#f0fdf4', badgeColor: '#16a34a' },
  { initials: 'AK', name: 'Anil KC', meta: 'Grade 10 · Section A · STU-2026-003', status: 'Absent', bg: '#fef2f2', color: '#dc2626', badgeBg: '#fff7ed', badgeColor: '#d97706' },
  { initials: 'PM', name: 'Priya Maharjan', meta: 'Grade 8 · Section C · STU-2026-004', status: 'Active', bg: '#f0fdf4', color: '#16a34a', badgeBg: '#f0fdf4', badgeColor: '#16a34a' },
]

const quickActions = [
  { icon: 'ti-user-plus', iconColor: '#4f46e5', label: 'Add new student', sub: 'Register a student record' },
  { icon: 'ti-calendar-plus', iconColor: '#16a34a', label: 'Mark attendance', sub: "Today's roll call" },
  { icon: 'ti-report', iconColor: '#d97706', label: 'Generate grade sheet', sub: 'Export as PDF' },
]

const exams = [
  { subject: 'Mid-term · Mathematics', meta: 'Grade 10 · May 15, 2026', days: '5 days' },
  { subject: 'Mid-term · Science', meta: 'Grade 9 · May 17, 2026', days: '7 days' },
]

export default function DashboardPage() {
  return (
    <div>
      {/* Page header */}
      <div style={{ marginBottom: 18 }}>
        <h1 style={{ fontSize: 20, fontWeight: 600, color: '#111827' }}>Good morning, Admin</h1>
        <p style={{ fontSize: 13, color: '#6b7280', marginTop: 3 }}>
          {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })} — Here is what is happening at your school today.
        </p>
      </div>

      {/* Alert banner */}
      <div style={{
        display: 'flex', alignItems: 'flex-start', gap: 10,
        background: '#fffbeb', border: '1px solid #fde68a',
        borderRadius: 10, padding: '10px 14px',
        marginBottom: 18, fontSize: 13, color: '#92400e',
      }}>
        <i className="ti ti-alert-triangle" aria-hidden="true" style={{ fontSize: 16, flexShrink: 0, marginTop: 1 }} />
        <div>
          <strong>Exam results pending</strong> — Mid-term results for Grade 10 have not been published yet.{' '}
          <span style={{ textDecoration: 'underline', cursor: 'pointer' }}>Publish now</span>
        </div>
      </div>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 12, marginBottom: 18 }}>
        {stats.map((s) => (
          <div key={s.label} style={{
            background: '#ffffff', border: '1px solid #e5e7eb',
            borderRadius: 12, padding: '14px 16px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <span style={{ fontSize: 12, color: '#6b7280' }}>{s.label}</span>
              <div style={{
                width: 34, height: 34, borderRadius: 9,
                background: s.iconBg, display: 'flex',
                alignItems: 'center', justifyContent: 'center',
              }}>
                <i className={`ti ${s.icon}`} aria-hidden="true" style={{ fontSize: 17, color: s.iconColor }} />
              </div>
            </div>
            <div style={{ fontSize: 26, fontWeight: 600, color: '#111827', lineHeight: 1 }}>{s.value}</div>
            <div style={{ fontSize: 12, color: s.deltaColor, marginTop: 5 }}>{s.delta}</div>
          </div>
        ))}
      </div>

      {/* Bottom row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.5fr) minmax(0, 1fr)', gap: 14 }}>

        {/* Recent students */}
        <div style={{ background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: 12, padding: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: '#111827' }}>Recent students</span>
            <span style={{ fontSize: 12, color: '#4f46e5', cursor: 'pointer' }}>
              View all <i className="ti ti-arrow-right" aria-hidden="true" style={{ fontSize: 12 }} />
            </span>
          </div>
          {students.map((s) => (
            <div key={s.name} style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '8px 0', borderBottom: '1px solid #f3f4f6',
            }}>
              <div style={{
                width: 30, height: 30, borderRadius: '50%',
                background: s.bg, color: s.color,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 11, fontWeight: 600, flexShrink: 0,
              }}>{s.initials}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, color: '#111827', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.name}</div>
                <div style={{ fontSize: 11, color: '#9ca3af' }}>{s.meta}</div>
              </div>
              <span style={{
                fontSize: 11, padding: '3px 9px', borderRadius: 20,
                background: s.badgeBg, color: s.badgeColor, fontWeight: 500,
              }}>{s.status}</span>
            </div>
          ))}
        </div>

        {/* Right column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

          {/* Quick actions */}
          <div style={{ background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: 12, padding: 16 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#111827', marginBottom: 10 }}>Quick actions</div>
            {quickActions.map((q) => (
              <div key={q.label} style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '9px 10px', border: '1px solid #e5e7eb',
                borderRadius: 9, marginBottom: 7, cursor: 'pointer',
                transition: 'all 0.12s',
              }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLDivElement).style.background = '#f9fafb'
                  ;(e.currentTarget as HTMLDivElement).style.borderColor = '#d1d5db'
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLDivElement).style.background = 'transparent'
                  ;(e.currentTarget as HTMLDivElement).style.borderColor = '#e5e7eb'
                }}
              >
                <i className={`ti ${q.icon}`} aria-hidden="true" style={{ fontSize: 17, color: q.iconColor, flexShrink: 0 }} />
                <div>
                  <div style={{ fontSize: 13, color: '#111827', fontWeight: 500 }}>{q.label}</div>
                  <div style={{ fontSize: 11, color: '#9ca3af' }}>{q.sub}</div>
                </div>
                <i className="ti ti-chevron-right" aria-hidden="true" style={{ fontSize: 14, color: '#d1d5db', marginLeft: 'auto' }} />
              </div>
            ))}
          </div>

          {/* Upcoming exams */}
          <div style={{ background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: 12, padding: 16 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#111827', marginBottom: 10 }}>Upcoming exams</div>
            {exams.map((e) => (
              <div key={e.subject} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '7px 0', borderBottom: '1px solid #f3f4f6',
              }}>
                <div>
                  <div style={{ fontSize: 13, color: '#111827', fontWeight: 500 }}>{e.subject}</div>
                  <div style={{ fontSize: 11, color: '#9ca3af' }}>{e.meta}</div>
                </div>
                <span style={{
                  fontSize: 11, padding: '3px 9px', borderRadius: 20,
                  background: '#eef2ff', color: '#4f46e5', fontWeight: 500, whiteSpace: 'nowrap',
                }}>{e.days}</span>
              </div>
            ))}
          </div>

        </div>
      </div>
    </div>
  )
}