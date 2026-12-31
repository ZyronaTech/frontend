// Demo backend: admin and service man read and write the same store as the citizen pages
import store from '../store/store'
import { patchComplaint } from '../store/complaintSlice'
import { compressImage } from '../utils/imageUtils'

const SLA = { High: 24, Medium: 48, Low: 72 }
const DEPT = { 'Garbage dump': 'Sanitation', Pothole: 'Roads', Streetlight: 'Electrical', 'Water leak': 'Water Supply', Other: 'General' }
const men = [{ id: 3, name: 'Ramesh Jadhav' }, { id: 4, name: 'Sunil Kale' }]
const all = () => store.getState().complaints.complaints
const view = c => {
  const category = c.category.replace(' Dump', ' dump').replace(' Leak', ' leak'), severity = c.severity || 'Medium'
  const status = c.status === 'Resolved' ? 'Verified' : c.status
  const due = new Date(new Date(c.createdAt).getTime() + SLA[severity] * 36e5)
  return { id: c.id, code: c.complaintId, category, severity, department: DEPT[category] || 'General', description: c.description,
    area: c.location?.address || 'Not given', lat: c.location?.latitude ?? '', lng: c.location?.longitude ?? '', before_photo: c.image || '',
    after_photo: c.afterImage || null, status, verdict: c.verdict || null, reason: c.reason || null, upvotes: c.supportCount || 0,
    assigned_to: c.assignedTo || null, assigned_name: c.assignedName || null, created_at: c.createdAt, updated_at: c.updatedAt,
    due_at: due.toISOString(), overdue: status !== 'Verified' && due < new Date(), flags: c.flags || [],
    citizen_confirmed: c.verification?.status === 'Verified' ? true : c.verification?.status === 'Not Resolved' ? false : null }
}
const find = id => { const c = all().find(x => x.id === id); if (!c) throw new Error('Complaint not found'); return c }
const change = (id, patch, message) => { store.dispatch(patchComplaint({ id, patch, message })); return { complaint: view(find(id)) } }

export const local = {
  stats: async () => { const list = all().map(view), n = s => list.filter(c => c.status === s).length
    return { total: list.length, pending: n('Pending'), assigned: n('Assigned'), in_progress: n('In Progress'), manual_review: n('Manual Review'), verified: n('Verified'), overdue: list.filter(c => c.overdue).length } },
  complaints: async (q = {}) => ({ items: all().map(view).filter(c => ['category', 'severity', 'status'].every(k => !q[k] || c[k] === q[k])) }),
  complaint: async id => ({ complaint: view(find(id)) }),
  servicemen: async () => ({ items: men }),
  myTasks: async () => ({ items: all().filter(c => c.assignedTo === 3).map(view) }),
  assign: async (id, sid) => { const name = men.find(m => m.id === sid).name; return change(id, { status: 'Assigned', assignedTo: sid, assignedName: name }, `Assigned to ${name}.`) },
  start: async id => change(id, { status: 'In Progress' }, 'Service man started work.'),
  captureToken: async () => ({ token: 'demo' }),
  // No AI in demo mode, so every after photo goes to the admin
  verify: async (id, body) => change(id, { status: 'Manual Review', afterImage: await compressImage(body.get('after_photo')), verdict: 'Manual review', reason: 'AI is not connected in demo mode',
    verification: { status: 'Not Submitted', comment: '', submittedAt: null } }, 'After photo uploaded. Waiting for admin review.'),
  review: async (id, decision, reason) => { const ok = decision === 'approve'
    return change(id, { status: ok ? 'Resolved' : 'In Progress', verdict: ok ? 'Verified' : 'Rejected', reason,
      verification: { status: 'Not Submitted', comment: '', submittedAt: null },
      resolutionProof: ok ? { description: reason, image: find(id).afterImage, resolvedAt: new Date().toISOString() } : null },
      ok ? 'Admin approved the fix.' : `Admin rejected the fix: ${reason}`) },
  timeline: async id => ({ evidence: [], verifications: [], events: (find(id).timeline || []).map(e => ({ event: e.status, note: e.message, created_at: e.date })) }),
}
