import React, { useState, useRef } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { studentApi } from '../../api/studentApi'
import type { Student, StudentRequest } from '../../types/student'
import * as XLSX from 'xlsx'

const emptyForm: StudentRequest = {
  firstName: '', lastName: '', gender: '', dateOfBirth: '',
  address: '', phoneNumber: '', email: '',
  guardianName: '', guardianPhone: '', guardianRelation: '',
  className: '', section: '',
}

const avatarColors = [
  { bg: '#eef2ff', color: '#4f46e5' },
  { bg: '#f0fdf4', color: '#16a34a' },
  { bg: '#fff7ed', color: '#d97706' },
  { bg: '#fdf4ff', color: '#9333ea' },
  { bg: '#fef2f2', color: '#dc2626' },
]

function avatarColor(id: number) { return avatarColors[id % avatarColors.length] }
function initials(f: string, l: string) { return `${f[0] ?? ''}${l[0] ?? ''}`.toUpperCase() }
function formatDate(d: string) {
  if (!d) return '—'
  try { return new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) }
  catch { return d }
}

const inp: React.CSSProperties = {
  width: '100%', height: 34, padding: '0 10px',
  border: '1px solid #e5e7eb', borderRadius: 7,
  fontSize: 13, color: '#111827', background: '#fff', outline: 'none',
}
const lbl: React.CSSProperties = {
  fontSize: 11, fontWeight: 600, color: '#6b7280',
  marginBottom: 4, display: 'block', textTransform: 'uppercase', letterSpacing: '0.5px',
}
const btn = (bg: string, color: string, border = bg): React.CSSProperties => ({
  display: 'flex', alignItems: 'center', gap: 6,
  height: 34, padding: '0 14px', borderRadius: 8,
  background: bg, color, border: `1px solid ${border}`,
  fontSize: 13, fontWeight: 500, cursor: 'pointer', whiteSpace: 'nowrap' as const,
})

export default function StudentsPage() {
  const qc = useQueryClient()
  const fileRef = useRef<HTMLInputElement>(null)
  const [search, setSearch] = useState('')
  const [gradeFilter, setGradeFilter] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [inlineEdits, setInlineEdits] = useState<Record<number, Partial<StudentRequest>>>({})
  const [deleteTarget, setDeleteTarget] = useState<Student | null>(null)
  const [form, setForm] = useState<StudentRequest>(emptyForm)
  const [formError, setFormError] = useState('')
  const [importPreview, setImportPreview] = useState<StudentRequest[] | null>(null)
  const [importError, setImportError] = useState('')
  const [toast, setToast] = useState('')

  const showToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(''), 3000)
  }

  const { data: students = [], isLoading, isError } = useQuery({
    queryKey: ['students'],
    queryFn: studentApi.getAll,
  })

  const createMutation = useMutation({
    mutationFn: studentApi.create,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['students'] }); closeAdd(); showToast('Student added successfully') },
    onError: (e: any) => setFormError(e?.response?.data?.message ?? 'Failed to save.'),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: StudentRequest }) => studentApi.update(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['students'] }); setEditingId(null); setInlineEdits({}); showToast('Student updated') },
    onError: (e: any) => showToast(e?.response?.data?.message ?? 'Failed to update.'),
  })

  const deleteMutation = useMutation({
    mutationFn: studentApi.delete,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['students'] }); setDeleteTarget(null); showToast('Student deleted') },
  })

  const bulkCreateMutation = useMutation({
    mutationFn: async (rows: StudentRequest[]) => {
      for (const r of rows) await studentApi.create(r)
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['students'] }); setImportPreview(null); showToast(`Imported successfully`) },
    onError: (e: any) => setImportError(e?.response?.data?.message ?? 'Import failed.'),
  })

  function closeAdd() { setShowAdd(false); setForm(emptyForm); setFormError('') }

  function handleAddSubmit() {
    if (!form.firstName || !form.lastName || !form.className || !form.gender) {
      setFormError('First name, last name, gender and grade are required.')
      return
    }
    setFormError('')
    createMutation.mutate(form)
  }

  function startInlineEdit(s: Student) {
    setEditingId(s.id)
    setInlineEdits({
      [s.id]: {
        firstName: s.firstName, lastName: s.lastName,
        gender: s.gender, dateOfBirth: s.dateOfBirth?.split('T')[0] ?? '',
        address: s.address, phoneNumber: s.phoneNumber, email: s.email,
        guardianName: s.guardianName, guardianPhone: s.guardianPhone,
        guardianRelation: s.guardianRelation, className: s.className, section: s.section,
      }
    })
  }

  function saveInlineEdit(s: Student) {
    const edits = inlineEdits[s.id]
    if (!edits) return
    updateMutation.mutate({
      id: s.id,
      data: { ...s, ...edits, dateOfBirth: edits.dateOfBirth ?? s.dateOfBirth } as StudentRequest,
    })
  }

  function updateInlineField(id: number, field: keyof StudentRequest, value: string) {
    setInlineEdits(prev => ({ ...prev, [id]: { ...prev[id], [field]: value } }))
  }

  function downloadTemplate() {
    const ws = XLSX.utils.aoa_to_sheet([
      ['firstName', 'lastName', 'gender', 'dateOfBirth', 'className', 'section', 'phoneNumber', 'email', 'address', 'guardianName', 'guardianPhone', 'guardianRelation'],
      ['Ram', 'Sharma', 'Male', '2005-03-15', 'Grade 10', 'A', '9801234567', 'ram@example.com', 'Kathmandu', 'Hari Sharma', '9807654321', 'Father'],
    ])
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Students')
    XLSX.writeFile(wb, 'student_import_template.xlsx')
  }

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setImportError('')
    const reader = new FileReader()
    reader.onload = (ev) => {
      try {
        const wb = XLSX.read(ev.target?.result, { type: 'binary' })
        const ws = wb.Sheets[wb.SheetNames[0]]
        const rows = XLSX.utils.sheet_to_json<any>(ws)
        const parsed: StudentRequest[] = rows.map((r: any) => ({
          firstName: r.firstName ?? '', lastName: r.lastName ?? '',
          gender: r.gender ?? '', dateOfBirth: r.dateOfBirth ?? '',
          address: r.address ?? '', phoneNumber: String(r.phoneNumber ?? ''),
          email: r.email ?? '', guardianName: r.guardianName ?? '',
          guardianPhone: String(r.guardianPhone ?? ''), guardianRelation: r.guardianRelation ?? '',
          className: r.className ?? '', section: r.section ?? '',
        }))
        setImportPreview(parsed)
      } catch {
        setImportError('Failed to parse file. Please use the provided template.')
      }
    }
    reader.readAsBinaryString(file)
    e.target.value = ''
  }

  const grades = [...new Set(students.map(s => s.className))].sort()
  const filtered = students.filter(s => {
    const q = search.toLowerCase()
    const matchSearch = !q || `${s.firstName} ${s.lastName} ${s.email} ${s.phoneNumber}`.toLowerCase().includes(q)
    const matchGrade = !gradeFilter || s.className === gradeFilter
    return matchSearch && matchGrade
  })

  const editCell = (id: number, field: keyof StudentRequest, type = 'text') => (
    <input
      type={type}
      tabIndex={0}
      value={(inlineEdits[id]?.[field] as string) ?? ''}
      onChange={e => updateInlineField(id, field, e.target.value)}
      style={{ width: '100%', border: '1px solid #c7d2fe', borderRadius: 5, padding: '3px 6px', fontSize: 12, background: '#fafffe', outline: 'none' }}
    />
  )

  return (
    <div>
      {/* Toast */}
      {toast && (
        <div style={{
          position: 'fixed', bottom: 24, right: 24, zIndex: 100,
          background: '#111827', color: '#fff', padding: '10px 16px',
          borderRadius: 9, fontSize: 13, display: 'flex', alignItems: 'center', gap: 8,
        }}>
          <i className="ti ti-circle-check" aria-hidden="true" style={{ fontSize: 16, color: '#4ade80' }} />
          {toast}
        </div>
      )}

      {/* Page header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 600, color: '#111827' }}>Students</h1>
          <p style={{ fontSize: 13, color: '#6b7280', marginTop: 3 }}>
            {students.length} students enrolled
            {editingId && <span style={{ marginLeft: 10, color: '#4f46e5', fontWeight: 500 }}>
              <i className="ti ti-pencil" aria-hidden="true" style={{ fontSize: 13 }} /> Editing row — press Tab to move between fields
            </span>}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {editingId ? (
            <>
              <button onClick={() => { setEditingId(null); setInlineEdits({}) }} style={btn('#fff', '#374151', '#e5e7eb')}>
                <i className="ti ti-x" aria-hidden="true" style={{ fontSize: 15 }} /> Cancel
              </button>
              <button onClick={() => { const s = students.find(x => x.id === editingId); if (s) saveInlineEdit(s) }} style={btn('#4f46e5', '#fff')}>
                <i className="ti ti-check" aria-hidden="true" style={{ fontSize: 15 }} /> Save changes
              </button>
            </>
          ) : (
            <>
              <button onClick={() => fileRef.current?.click()} style={btn('#fff', '#374151', '#e5e7eb')}>
                <i className="ti ti-file-import" aria-hidden="true" style={{ fontSize: 15 }} /> Import Excel
              </button>
              <input ref={fileRef} type="file" accept=".xlsx,.xls" style={{ display: 'none' }} onChange={handleFileUpload} />
              <button onClick={downloadTemplate} style={btn('#fff', '#374151', '#e5e7eb')}>
                <i className="ti ti-download" aria-hidden="true" style={{ fontSize: 15 }} /> Template
              </button>
              <button onClick={() => setShowAdd(true)} style={btn('#4f46e5', '#fff')}>
                <i className="ti ti-user-plus" aria-hidden="true" style={{ fontSize: 15 }} /> Add student
              </button>
            </>
          )}
        </div>
      </div>

      {/* Tip banner */}
      {!editingId && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14,
          padding: '8px 14px', background: '#f5f3ff', border: '1px solid #e0e7ff',
          borderRadius: 9, fontSize: 12, color: '#4f46e5',
        }}>
          <i className="ti ti-bulb" aria-hidden="true" style={{ fontSize: 15 }} />
          <span><strong>Tip:</strong> Click the edit icon on any row to edit it inline. Use <kbd style={{ background: '#e0e7ff', padding: '1px 6px', borderRadius: 4, fontFamily: 'monospace' }}>Tab</kbd> to jump between fields horizontally.</span>
        </div>
      )}

      {/* Table card */}
      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, overflow: 'hidden' }}>
        {/* Toolbar */}
        <div style={{ padding: '10px 14px', borderBottom: '1px solid #f3f4f6', display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: 200, maxWidth: 300 }}>
            <i className="ti ti-search" aria-hidden="true" style={{ position: 'absolute', left: 9, top: '50%', transform: 'translateY(-50%)', fontSize: 14, color: '#9ca3af' }} />
            <input
              placeholder="Search name, email, phone..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ ...inp, paddingLeft: 30 }}
            />
          </div>
          <select value={gradeFilter} onChange={e => setGradeFilter(e.target.value)} style={{ ...inp, width: 'auto', minWidth: 130 }}>
            <option value="">All grades</option>
            {grades.map(g => <option key={g}>{g}</option>)}
          </select>
          <span style={{ marginLeft: 'auto', fontSize: 12, color: '#9ca3af' }}>
            {filtered.length} of {students.length} students
          </span>
        </div>

        {/* Table */}
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ background: '#f9fafb', borderBottom: '1px solid #f0f0f0' }}>
                {['ID', 'Student', 'Grade', 'Date of birth', 'Phone', 'Guardian', 'Actions'].map(h => (
                  <th key={h} style={{ padding: '9px 12px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading && (
                <tr><td colSpan={7} style={{ padding: 40, textAlign: 'center', color: '#9ca3af' }}>
                  <i className="ti ti-loader" aria-hidden="true" style={{ fontSize: 20 }} /> Loading...
                </td></tr>
              )}
              {isError && (
                <tr><td colSpan={7} style={{ padding: 40, textAlign: 'center', color: '#dc2626' }}>
                  <i className="ti ti-wifi-off" aria-hidden="true" style={{ fontSize: 18 }} /> Cannot connect to server. Is Spring Boot running on port 8080?
                </td></tr>
              )}
              {!isLoading && !isError && filtered.length === 0 && (
                <tr><td colSpan={7} style={{ padding: 40, textAlign: 'center', color: '#9ca3af' }}>
                  No students found.
                </td></tr>
              )}
              {filtered.map((s, idx) => {
                const ac = avatarColor(s.id)
                const isEditing = editingId === s.id
                const rowBg = isEditing ? '#fafffe' : undefined
                return (
                  <tr key={s.id}
                    style={{ borderBottom: '1px solid #f3f4f6', background: rowBg, transition: 'background 0.1s' }}
                    onMouseEnter={e => { if (!isEditing) (e.currentTarget as HTMLTableRowElement).style.background = '#fafafa' }}
                    onMouseLeave={e => { if (!isEditing) (e.currentTarget as HTMLTableRowElement).style.background = 'transparent' }}
                  >
                    {/* ID */}
                    <td style={{ padding: '8px 12px', fontFamily: 'monospace', fontSize: 12, color: '#9ca3af', fontWeight: 600 }}>
                      {String(idx + 1).padStart(2, '0')}
                    </td>

                    {/* Student name */}
                    <td style={{ padding: '8px 12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                        <div style={{ width: 30, height: 30, borderRadius: '50%', background: ac.bg, color: ac.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 600, flexShrink: 0 }}>
                          {initials(s.firstName, s.lastName)}
                        </div>
                        <div style={{ minWidth: 0 }}>
                          {isEditing ? (
                            <div style={{ display: 'flex', gap: 4 }}>
                              {editCell(s.id, 'firstName')}
                              {editCell(s.id, 'lastName')}
                            </div>
                          ) : (
                            <>
                              <div style={{ fontWeight: 500, color: '#111827', whiteSpace: 'nowrap' }}>{s.firstName} {s.lastName}</div>
                              <div style={{ fontSize: 11, color: '#9ca3af' }}>{s.email || '—'}</div>
                            </>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Grade */}
                    <td style={{ padding: '8px 12px' }}>
                      {isEditing ? (
                        <div style={{ display: 'flex', gap: 4 }}>
                          {editCell(s.id, 'className')}
                          <input
                            tabIndex={0}
                            placeholder="Sec"
                            value={(inlineEdits[s.id]?.section as string) ?? ''}
                            onChange={e => updateInlineField(s.id, 'section', e.target.value)}
                            style={{ width: 44, border: '1px solid #c7d2fe', borderRadius: 5, padding: '3px 6px', fontSize: 12, background: '#fafffe', outline: 'none' }}
                          />
                        </div>
                      ) : (
                        <span style={{ fontSize: 12, padding: '3px 8px', borderRadius: 20, background: '#eef2ff', color: '#4f46e5', fontWeight: 500 }}>
                          {s.className}{s.section ? ` · ${s.section}` : ''}
                        </span>
                      )}
                    </td>

                    {/* DOB */}
                    <td style={{ padding: '8px 12px', color: '#374151', whiteSpace: 'nowrap', fontSize: 12 }}>
                      {isEditing ? editCell(s.id, 'dateOfBirth', 'date') : formatDate(s.dateOfBirth)}
                    </td>

                    {/* Phone */}
                    <td style={{ padding: '8px 12px', color: '#374151', fontSize: 12 }}>
                      {isEditing ? editCell(s.id, 'phoneNumber') : (s.phoneNumber || '—')}
                    </td>

                    {/* Guardian */}
                    <td style={{ padding: '8px 12px' }}>
                      {isEditing ? (
                        <div style={{ display: 'flex', gap: 4 }}>
                          {editCell(s.id, 'guardianName')}
                          <select
                            tabIndex={0}
                            value={(inlineEdits[s.id]?.guardianRelation as string) ?? ''}
                            onChange={e => updateInlineField(s.id, 'guardianRelation', e.target.value)}
                            style={{ border: '1px solid #c7d2fe', borderRadius: 5, padding: '3px 4px', fontSize: 11, background: '#fafffe', outline: 'none' }}
                          >
                            <option value="">Relation</option>
                            <option>Father</option><option>Mother</option><option>Guardian</option><option>Sibling</option>
                          </select>
                        </div>
                      ) : (
                        <>
                          <div style={{ color: '#374151', fontSize: 12 }}>{s.guardianName || '—'}</div>
                          <div style={{ fontSize: 11, color: '#9ca3af' }}>{s.guardianRelation}</div>
                        </>
                      )}
                    </td>

                    {/* Actions */}
                    <td style={{ padding: '8px 12px' }}>
                      {isEditing ? (
                        <div style={{ display: 'flex', gap: 5 }}>
                          <button onClick={() => saveInlineEdit(s)} style={{ ...btn('#4f46e5', '#fff'), height: 28, padding: '0 10px', fontSize: 12 }}>
                            <i className="ti ti-check" aria-hidden="true" style={{ fontSize: 13 }} /> Save
                          </button>
                          <button onClick={() => { setEditingId(null); setInlineEdits({}) }} style={{ ...btn('#fff', '#374151', '#e5e7eb'), height: 28, padding: '0 10px', fontSize: 12 }}>
                            <i className="ti ti-x" aria-hidden="true" style={{ fontSize: 13 }} />
                          </button>
                        </div>
                      ) : (
                        <div style={{ display: 'flex', gap: 5 }}>
                          <button
                            onClick={() => startInlineEdit(s)}
                            aria-label={`Edit ${s.firstName}`}
                            style={{ width: 28, height: 28, borderRadius: 7, border: '1px solid #e5e7eb', background: '#f9fafb', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#4f46e5' }}
                          >
                            <i className="ti ti-pencil" style={{ fontSize: 14 }} />
                          </button>
                          <button
                            onClick={() => setDeleteTarget(s)}
                            aria-label={`Delete ${s.firstName}`}
                            style={{ width: 28, height: 28, borderRadius: 7, border: '1px solid #fee2e2', background: '#fef2f2', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#dc2626' }}
                          >
                            <i className="ti ti-trash" style={{ fontSize: 14 }} />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div style={{ padding: '9px 14px', borderTop: '1px solid #f3f4f6', fontSize: 12, color: '#9ca3af', display: 'flex', justifyContent: 'space-between' }}>
          <span>Showing {filtered.length} of {students.length} students</span>
          <span>EduCore SLMS · Student Registry</span>
        </div>
      </div>

      {/* Add Student Modal */}
      {showAdd && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }} onClick={closeAdd}>
          <div style={{ background: '#fff', borderRadius: 14, width: 580, maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.15)' }} onClick={e => e.stopPropagation()}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid #f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: 15, fontWeight: 600, color: '#111827' }}>Add new student</div>
                <div style={{ fontSize: 12, color: '#9ca3af', marginTop: 2 }}>Use <kbd style={{ background: '#f3f4f6', padding: '1px 5px', borderRadius: 4, fontFamily: 'monospace', fontSize: 11 }}>Tab</kbd> to move between fields</div>
              </div>
              <button onClick={closeAdd} style={{ width: 30, height: 30, borderRadius: 8, border: '1px solid #e5e7eb', background: '#f9fafb', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#6b7280' }}>
                <i className="ti ti-x" style={{ fontSize: 15 }} />
              </button>
            </div>

            <div style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: 14 }}>
              {formError && (
                <div style={{ padding: '9px 12px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, fontSize: 13, color: '#dc2626', display: 'flex', gap: 8 }}>
                  <i className="ti ti-alert-circle" aria-hidden="true" style={{ fontSize: 16, flexShrink: 0 }} /> {formError}
                </div>
              )}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div><label style={lbl}>First name *</label><input tabIndex={1} style={inp} value={form.firstName} onChange={e => setForm(f => ({ ...f, firstName: e.target.value }))} placeholder="Ram" /></div>
                <div><label style={lbl}>Last name *</label><input tabIndex={2} style={inp} value={form.lastName} onChange={e => setForm(f => ({ ...f, lastName: e.target.value }))} placeholder="Sharma" /></div>
                <div><label style={lbl}>Gender *</label>
                  <select tabIndex={3} style={inp} value={form.gender} onChange={e => setForm(f => ({ ...f, gender: e.target.value }))}>
                    <option value="">Select</option><option>Male</option><option>Female</option><option>Other</option>
                  </select>
                </div>
                <div><label style={lbl}>Date of birth</label><input tabIndex={4} type="date" style={inp} value={form.dateOfBirth} onChange={e => setForm(f => ({ ...f, dateOfBirth: e.target.value }))} /></div>
                <div><label style={lbl}>Grade *</label><input tabIndex={5} style={inp} value={form.className} onChange={e => setForm(f => ({ ...f, className: e.target.value }))} placeholder="Grade 10" /></div>
                <div><label style={lbl}>Section</label><input tabIndex={6} style={inp} value={form.section} onChange={e => setForm(f => ({ ...f, section: e.target.value }))} placeholder="A" /></div>
                <div><label style={lbl}>Phone</label><input tabIndex={7} style={inp} value={form.phoneNumber} onChange={e => setForm(f => ({ ...f, phoneNumber: e.target.value }))} placeholder="98XXXXXXXX" /></div>
                <div><label style={lbl}>Email</label><input tabIndex={8} type="email" style={inp} value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="student@example.com" /></div>
              </div>
              <div><label style={lbl}>Address</label><input tabIndex={9} style={inp} value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} placeholder="Kathmandu, Nepal" /></div>
              <div style={{ borderTop: '1px solid #f3f4f6', paddingTop: 12 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Guardian</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                  <div><label style={lbl}>Name</label><input tabIndex={10} style={inp} value={form.guardianName} onChange={e => setForm(f => ({ ...f, guardianName: e.target.value }))} placeholder="Hari Sharma" /></div>
                  <div><label style={lbl}>Phone</label><input tabIndex={11} style={inp} value={form.guardianPhone} onChange={e => setForm(f => ({ ...f, guardianPhone: e.target.value }))} placeholder="98XXXXXXXX" /></div>
                  <div><label style={lbl}>Relation</label>
                    <select tabIndex={12} style={inp} value={form.guardianRelation} onChange={e => setForm(f => ({ ...f, guardianRelation: e.target.value }))}>
                      <option value="">Select</option><option>Father</option><option>Mother</option><option>Guardian</option><option>Sibling</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            <div style={{ padding: '14px 20px', borderTop: '1px solid #f3f4f6', display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button tabIndex={13} onClick={closeAdd} style={btn('#fff', '#374151', '#e5e7eb')}>Cancel</button>
              <button tabIndex={14} onClick={handleAddSubmit} disabled={createMutation.isPending} style={btn(createMutation.isPending ? '#a5b4fc' : '#4f46e5', '#fff')}>
                <i className={`ti ${createMutation.isPending ? 'ti-loader' : 'ti-user-plus'}`} aria-hidden="true" style={{ fontSize: 15 }} />
                {createMutation.isPending ? 'Saving...' : 'Add student'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Import Preview Modal */}
      {importPreview && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }} onClick={() => setImportPreview(null)}>
          <div style={{ background: '#fff', borderRadius: 14, width: 680, maxHeight: '85vh', display: 'flex', flexDirection: 'column', boxShadow: '0 20px 60px rgba(0,0,0,0.15)' }} onClick={e => e.stopPropagation()}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid #f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: 15, fontWeight: 600, color: '#111827' }}>Import preview</div>
                <div style={{ fontSize: 12, color: '#9ca3af', marginTop: 2 }}>{importPreview.length} students found in file</div>
              </div>
              <button onClick={() => setImportPreview(null)} style={{ width: 30, height: 30, borderRadius: 8, border: '1px solid #e5e7eb', background: '#f9fafb', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#6b7280' }}>
                <i className="ti ti-x" style={{ fontSize: 15 }} />
              </button>
            </div>
            <div style={{ overflowY: 'auto', flex: 1 }}>
              {importError && (
                <div style={{ margin: 16, padding: '9px 12px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, fontSize: 13, color: '#dc2626' }}>
                  {importError}
                </div>
              )}
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                <thead>
                  <tr style={{ background: '#f9fafb', borderBottom: '1px solid #f0f0f0' }}>
                    {['Name', 'Gender', 'Grade', 'Phone', 'Email', 'Guardian'].map(h => (
                      <th key={h} style={{ padding: '8px 12px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {importPreview.map((r, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid #f3f4f6' }}>
                      <td style={{ padding: '7px 12px', color: '#111827', fontWeight: 500 }}>{r.firstName} {r.lastName}</td>
                      <td style={{ padding: '7px 12px', color: '#6b7280' }}>{r.gender}</td>
                      <td style={{ padding: '7px 12px', color: '#6b7280' }}>{r.className}{r.section ? ` · ${r.section}` : ''}</td>
                      <td style={{ padding: '7px 12px', color: '#6b7280' }}>{r.phoneNumber || '—'}</td>
                      <td style={{ padding: '7px 12px', color: '#6b7280' }}>{r.email || '—'}</td>
                      <td style={{ padding: '7px 12px', color: '#6b7280' }}>{r.guardianName || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{ padding: '14px 20px', borderTop: '1px solid #f3f4f6', display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button onClick={() => setImportPreview(null)} style={btn('#fff', '#374151', '#e5e7eb')}>Cancel</button>
              <button onClick={() => bulkCreateMutation.mutate(importPreview)} disabled={bulkCreateMutation.isPending} style={btn(bulkCreateMutation.isPending ? '#a5b4fc' : '#4f46e5', '#fff')}>
                <i className={`ti ${bulkCreateMutation.isPending ? 'ti-loader' : 'ti-file-import'}`} aria-hidden="true" style={{ fontSize: 15 }} />
                {bulkCreateMutation.isPending ? 'Importing...' : `Import ${importPreview.length} students`}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {deleteTarget && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }} onClick={() => setDeleteTarget(null)}>
          <div style={{ background: '#fff', borderRadius: 14, width: 400, padding: 24, boxShadow: '0 20px 60px rgba(0,0,0,0.15)' }} onClick={e => e.stopPropagation()}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: '#fef2f2', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14 }}>
              <i className="ti ti-trash" aria-hidden="true" style={{ fontSize: 22, color: '#dc2626' }} />
            </div>
            <div style={{ fontSize: 15, fontWeight: 600, color: '#111827', marginBottom: 6 }}>Delete student</div>
            <div style={{ fontSize: 13, color: '#6b7280', marginBottom: 20 }}>
              Are you sure you want to delete <strong>{deleteTarget.firstName} {deleteTarget.lastName}</strong>? This cannot be undone.
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button onClick={() => setDeleteTarget(null)} style={btn('#fff', '#374151', '#e5e7eb')}>Cancel</button>
              <button onClick={() => deleteMutation.mutate(deleteTarget.id)} style={btn('#dc2626', '#fff')}>Delete student</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}