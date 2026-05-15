import React, { useState, useMemo } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { studentApi, Student, StudentRequest } from '../../api/studentApi'
import { showToast } from '../../utils/toast'

const avatarColors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2']

function avatarColor(id: number) { return avatarColors[id % avatarColors.length] }
function initials(f: string, l: string) { return `${f[0] ?? ''}${l[0] ?? ''}`.toUpperCase() }

const emptyForm: StudentRequest = {
  firstName: '', lastName: '', dateOfBirth: '', dateOfBirthBS: '', gender: '', grade: '', bloodGroup: '', address: '', phone: ''
}

const GRADE_OPTIONS = ['Play Group', 'Nursery', 'L.K.G', 'U.K.G', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten']
const FILTER_OPTIONS = ['Name A - Z', ...GRADE_OPTIONS]

export function StudentsPage() {
  const [showAdd, setShowAdd] = useState(false)
  const [form, setForm] = useState<StudentRequest>(emptyForm)
  const [formError, setFormError] = useState('')
  const [editingId, setEditingId] = useState<number | null>(null)
  const [inlineEdits, setInlineEdits] = useState<Record<number, Partial<StudentRequest>>>({})
  const [deleteTarget, setDeleteTarget] = useState<number | null>(null)
  const [importPreview, setImportPreview] = useState<StudentRequest[] | null>(null)
  const [importError, setImportError] = useState('')
  const [globalEditMode, setGlobalEditMode] = useState(false)
  const [filterOpen, setFilterOpen] = useState(false)
  const [selectedFilter, setSelectedFilter] = useState<string>('All Students')

  const qc = useQueryClient()
  const { data: students = [], isLoading } = useQuery({
    queryKey: ['students'],
    queryFn: () => studentApi.getAll()
  })

  const addMutation = useMutation({
    mutationFn: (data: StudentRequest) => studentApi.create(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['students'] }); closeAdd(); showToast('Student added successfully') },
    onError: (e: any) => setFormError(e?.response?.data?.message ?? 'Failed to save.'),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: StudentRequest }) => studentApi.update(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['students'] }); setEditingId(null); setInlineEdits({}); showToast('Student updated') },
    onError: (e: any) => showToast(e?.response?.data?.message ?? 'Failed to update.'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => studentApi.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['students'] }); setDeleteTarget(null); showToast('Student deleted') },
    onError: () => showToast('Failed to delete'),
  })

  const importMutation = useMutation({
    mutationFn: async (rows: StudentRequest[]) => {
      for (const r of rows) await studentApi.create(r)
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['students'] }); setImportPreview(null); showToast(`Imported successfully`) },
    onError: (e: any) => setImportError(e?.response?.data?.message ?? 'Import failed.'),
  })

  function closeAdd() { setShowAdd(false); setForm(emptyForm); setFormError('') }

  const filteredStudents = useMemo(() => {
    if (selectedFilter === 'All Students') return students
    if (selectedFilter === 'Name A - Z') return [...students].sort((a, b) => a.firstName.localeCompare(b.firstName))
    return students.filter(s => s.grade === selectedFilter)
  }, [students, selectedFilter])

  const handleSaveAll = async () => {
    for (const [id, edits] of Object.entries(inlineEdits)) {
      const sid = parseInt(id)
      const student = students.find(s => s.id === sid)
      if (student) {
        await updateMutation.mutateAsync({ id: sid, data: { ...student, ...edits } })
      }
    }
    setGlobalEditMode(false)
    setInlineEdits({})
  }

  if (isLoading) return <div className="flex items-center justify-center min-h-screen"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div></div>

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col gap-4 mb-6">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold text-slate-900">Students</h1>
            <div className="flex gap-3">
              <button
                onClick={() => setShowAdd(true)}
                className="px-6 py-2.5 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg font-semibold hover:shadow-lg transition-all duration-300"
              >
                + Add Student
              </button>
              <button
                onClick={() => setGlobalEditMode(!globalEditMode)}
                className="px-6 py-2.5 bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-lg font-semibold hover:shadow-lg transition-all duration-300"
              >
                {globalEditMode ? 'Cancel Edit' : 'Edit Students'}
              </button>
            </div>
          </div>

          {/* Filter Dropdown */}
          <div className="relative w-48">
            <button
              onClick={() => setFilterOpen(!filterOpen)}
              className="w-full px-4 py-2.5 bg-white border-2 border-slate-200 rounded-lg font-semibold text-slate-700 hover:border-orange-400 transition-all flex items-center justify-between"
            >
              <span className="truncate">{selectedFilter}</span>
              <svg className={`w-5 h-5 transition-transform ${filterOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
              </svg>
            </button>

            {filterOpen && (
              <div className="absolute top-full mt-2 w-full bg-white border-2 border-slate-200 rounded-lg shadow-xl z-50 max-h-80 overflow-y-auto">
                <button
                  onClick={() => { setSelectedFilter('All Students'); setFilterOpen(false) }}
                  className={`w-full text-left px-4 py-3 hover:bg-orange-50 border-b border-slate-100 transition-colors font-semibold ${selectedFilter === 'All Students' ? 'bg-orange-50 text-orange-600' : 'text-slate-700'}`}
                >
                  ✓ All Students
                </button>
                {FILTER_OPTIONS.map(option => (
                  <button
                    key={option}
                    onClick={() => { setSelectedFilter(option); setFilterOpen(false) }}
                    className={`w-full text-left px-4 py-3 hover:bg-orange-50 border-b border-slate-100 transition-colors font-semibold ${selectedFilter === option ? 'bg-orange-50 text-orange-600' : 'text-slate-700'}`}
                  >
                    {selectedFilter === option ? '✓' : '○'} {option}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Save All Button for Global Edit */}
        {globalEditMode && (
          <div className="mb-4 flex gap-3">
            <button
              onClick={handleSaveAll}
              disabled={Object.keys(inlineEdits).length === 0}
              className="px-6 py-2.5 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg font-semibold disabled:opacity-50 hover:shadow-lg transition-all"
            >
              Save All Changes
            </button>
          </div>
        )}

        {/* Table */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-slate-800 to-slate-900 text-white">
              <tr>
                <th className="px-6 py-4 text-left font-bold">Name</th>
                <th className="px-6 py-4 text-left font-bold">Grade</th>
                <th className="px-6 py-4 text-left font-bold">Date of Birth</th>
                <th className="px-6 py-4 text-left font-bold">Gender</th>
                <th className="px-6 py-4 text-left font-bold">Phone</th>
                <th className="px-6 py-4 text-center font-bold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map((student, idx) => (
                <tr 
                  key={student.id} 
                  className={`border-b border-slate-200 hover:bg-slate-50 transition-colors ${globalEditMode && inlineEdits[student.id] ? 'bg-purple-50 border-l-4 border-l-purple-500' : ''}`}
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm" style={{ backgroundColor: avatarColor(student.id) }}>
                        {initials(student.firstName, student.lastName)}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900">{student.firstName} {student.lastName}</p>
                        <p className="text-sm text-slate-500">{student.bloodGroup}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {globalEditMode && inlineEdits[student.id] ? (
                      <select
                        value={inlineEdits[student.id]?.grade || student.grade}
                        onChange={(e) => setInlineEdits(prev => ({
                          ...prev,
                          [student.id]: { ...prev[student.id], grade: e.target.value }
                        }))}
                        className="px-3 py-2 border-2 border-purple-300 rounded-lg font-semibold text-slate-700 focus:outline-none focus:border-purple-500"
                      >
                        {GRADE_OPTIONS.map(g => <option key={g}>{g}</option>)}
                      </select>
                    ) : (
                      <p className="font-semibold text-slate-700">{student.grade}</p>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-slate-700">
                      <span className="font-bold">{student.dateOfBirth}</span>
                      {student.dateOfBirthBS && <span className="ml-2 text-slate-600">{student.dateOfBirthBS}</span>}
                    </p>
                  </td>
                  <td className="px-6 py-4"><p className="text-slate-700">{student.gender}</p></td>
                  <td className="px-6 py-4"><p className="text-slate-700">{student.phone}</p></td>
                  <td className="px-6 py-4 text-center">
                    <div className="flex gap-2 justify-center">
                      <button
                        onClick={() => setEditingId(editingId === student.id ? null : student.id)}
                        className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors text-sm font-semibold"
                      >
                        {editingId === student.id ? '✓' : 'Edit'}
                      </button>
                      <button
                        onClick={() => deleteMutation.mutate(student.id)}
                        className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 transition-colors text-sm font-semibold"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Add Student Modal */}
        {showAdd && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 animate-slideIn">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">Add New Student</h2>
              {formError && <p className="text-red-600 font-semibold mb-4">{formError}</p>}
              <div className="space-y-3 max-h-96 overflow-y-auto">
                <input type="text" placeholder="First Name" value={form.firstName} onChange={(e) => setForm({...form, firstName: e.target.value})} className="w-full px-3 py-2 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-orange-400" />
                <input type="text" placeholder="Last Name" value={form.lastName} onChange={(e) => setForm({...form, lastName: e.target.value})} className="w-full px-3 py-2 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-orange-400" />
                <input type="date" placeholder="Date of Birth (AD)" value={form.dateOfBirth} onChange={(e) => setForm({...form, dateOfBirth: e.target.value})} className="w-full px-3 py-2 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-orange-400" />
                <input type="date" placeholder="Date of Birth (BS)" value={form.dateOfBirthBS} onChange={(e) => setForm({...form, dateOfBirthBS: e.target.value})} className="w-full px-3 py-2 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-orange-400" />
                <select value={form.gender} onChange={(e) => setForm({...form, gender: e.target.value})} className="w-full px-3 py-2 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-orange-400">
                  <option>Select Gender</option>
                  <option>Male</option>
                  <option>Female</option>
                </select>
                <select value={form.grade} onChange={(e) => setForm({...form, grade: e.target.value})} className="w-full px-3 py-2 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-orange-400">
                  <option>Select Grade</option>
                  {GRADE_OPTIONS.map(g => <option key={g}>{g}</option>)}
                </select>
                <input type="text" placeholder="Blood Group" value={form.bloodGroup} onChange={(e) => setForm({...form, bloodGroup: e.target.value})} className="w-full px-3 py-2 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-orange-400" />
                <input type="text" placeholder="Address" value={form.address} onChange={(e) => setForm({...form, address: e.target.value})} className="w-full px-3 py-2 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-orange-400" />
                <input type="tel" placeholder="Phone" value={form.phone} onChange={(e) => setForm({...form, phone: e.target.value})} className="w-full px-3 py-2 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-orange-400" />
              </div>
              <div className="flex gap-3 mt-6">
                <button onClick={closeAdd} className="flex-1 px-4 py-2.5 bg-slate-200 text-slate-800 rounded-lg font-semibold hover:bg-slate-300 transition-colors">Cancel</button>
                <button onClick={() => addMutation.mutate(form)} disabled={addMutation.isPending} className="flex-1 px-4 py-2.5 bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-lg font-semibold disabled:opacity-50 hover:shadow-lg transition-all">Save</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
