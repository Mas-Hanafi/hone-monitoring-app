import type { SupabaseClient } from '@supabase/supabase-js'
import { addDaysStr, prevMonth, todayWib, weekRange } from './date'
import type { ExportRow } from './report'
import type { Role } from './types'

export interface DemoAccount {
  id: string
  email: string
  full_name: string
  role: Role
  department_id: number
  label: string
  desc: string
}

export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    id: 'demo-mgr-1',
    email: 'manager@hone-ops.id',
    full_name: 'Hendra Wijaya',
    role: 'manager',
    department_id: 1,
    label: 'Manager Operasional',
    desc: 'Ringkasan, Approval Tugas, Rutin, Logbook & Laporan PDF/CSV',
  },
  {
    id: 'demo-spv-1',
    email: 'spv@hone-ops.id',
    full_name: 'Bagus Santoso',
    role: 'supervisor',
    department_id: 1,
    label: 'Supervisor ME',
    desc: 'Buat Tugas, Ubah PIC/Deadline, Rutin, Logbook & Laporan',
  },
  {
    id: 'demo-stf-1',
    email: 'staff@hone-ops.id',
    full_name: 'Rendi Pratama',
    role: 'staff',
    department_id: 1,
    label: 'Staff Teknisi ME',
    desc: 'Update Progres Tugas, Checklist Rutin & Catatan Logbook Shift',
  },
  {
    id: 'demo-dev-1',
    email: 'dev@hone-ops.id',
    full_name: 'Nadia Kusuma',
    role: 'developer',
    department_id: 1,
    label: 'Developer / Admin',
    desc: 'Akses Penuh termasuk Manajemen Pengguna & Audit Ekspor',
  },
]

const DEMO_STORAGE_KEY = 'hone_monitoring_demo_uid_v1'

type AnyRow = Record<string, any>

function buildInitialData() {
  const today = todayWib()
  const week = weekRange(today).start
  const nowIso = new Date().toISOString()
  const hoursAgo = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString()
  const daysAgo = (d: number) => new Date(Date.now() - d * 86_400_000).toISOString()

  const departments = [
    { id: 1, name: 'Engineering (ME)', is_active: true, sort_order: 1 },
    { id: 2, name: 'Housekeeping', is_active: true, sort_order: 2 },
    { id: 3, name: 'F&B Service', is_active: true, sort_order: 3 },
    { id: 4, name: 'Front Office', is_active: true, sort_order: 4 },
    { id: 5, name: 'Security', is_active: true, sort_order: 5 },
  ]

  const deptById = new Map(departments.map((d) => [d.id, d.name]))

  const profiles = [
    ...DEMO_ACCOUNTS.map((a) => ({
      id: a.id,
      full_name: a.full_name,
      role: a.role,
      department_id: a.department_id,
      is_active: true,
      dept: { name: deptById.get(a.department_id) ?? 'Engineering (ME)' },
    })),
    {
      id: 'demo-stf-2',
      full_name: 'Arif Kurniawan',
      role: 'staff' as Role,
      department_id: 1,
      is_active: true,
      dept: { name: 'Engineering (ME)' },
    },
  ]

  const profileById = new Map(profiles.map((p) => [p.id, p]))
  const enrichTask = (t: AnyRow): AnyRow => ({
    ...t,
    pic: { full_name: profileById.get(t.pic_id)?.full_name ?? 'Tim ME' },
    dept: { name: deptById.get(t.pic_department_id) ?? 'Engineering (ME)' },
    req: { name: deptById.get(t.requester_department_id) ?? 'Housekeeping' },
  })

  const tasks: AnyRow[] = [
    enrichTask({
      id: 'task-101',
      task_no: 101,
      title: 'Perbaikan kebocoran pipa air panas Villa 104',
      status: 'in_progress',
      approval: 'pending',
      pic_id: 'demo-stf-1',
      pic_department_id: 1,
      requester_department_id: 2,
      progress: 70,
      is_urgent: true,
      deadline: today,
      original_deadline: today,
      latest_note: 'Seal valve utama sudah diganti, uji tekan 30 menit.',
      last_update_at: hoursAgo(2),
      created_at: daysAgo(1),
      completed_at: null,
    }),
    enrichTask({
      id: 'task-102',
      task_no: 102,
      title: 'Kalibrasi suhu chiller dapur utama restoran',
      status: 'in_progress',
      approval: 'pending',
      pic_id: 'demo-stf-2',
      pic_department_id: 1,
      requester_department_id: 3,
      progress: 45,
      is_urgent: true,
      deadline: addDaysStr(today, -1),
      original_deadline: addDaysStr(today, -1),
      latest_note: 'Menunggu penggantian sensor termostat cadangan.',
      last_update_at: hoursAgo(5),
      created_at: daysAgo(3),
      completed_at: null,
    }),
    enrichTask({
      id: 'task-103',
      task_no: 103,
      title: 'Pengecekan lampu taman koridor pantai timur',
      status: 'not_started',
      approval: 'pending',
      pic_id: 'demo-stf-1',
      pic_department_id: 1,
      requester_department_id: 5,
      progress: 0,
      is_urgent: false,
      deadline: addDaysStr(today, 2),
      original_deadline: addDaysStr(today, 2),
      latest_note: 'Dijadwalkan shift sore setelah pengecekan genset.',
      last_update_at: daysAgo(4),
      created_at: daysAgo(4),
      completed_at: null,
    }),
    enrichTask({
      id: 'task-104',
      task_no: 104,
      title: 'Servis rutin pompa kolam renang infinity utama',
      status: 'done',
      approval: 'pending',
      pic_id: 'demo-stf-2',
      pic_department_id: 1,
      requester_department_id: 2,
      progress: 100,
      is_urgent: false,
      deadline: today,
      original_deadline: today,
      latest_note: 'Filter pasir dibersihkan dan tekanan pompa normal 1.4 bar.',
      last_update_at: hoursAgo(3),
      created_at: daysAgo(2),
      completed_at: hoursAgo(3),
    }),
    enrichTask({
      id: 'task-105',
      task_no: 105,
      title: 'Penggantian kunci smart-lock kamar Deluxe 202',
      status: 'done',
      approval: 'approved',
      pic_id: 'demo-stf-1',
      pic_department_id: 1,
      requester_department_id: 4,
      progress: 100,
      is_urgent: false,
      deadline: addDaysStr(today, -1),
      original_deadline: addDaysStr(today, -1),
      latest_note: 'Baterai dan modul RFID diganti baru, sudah dites FO.',
      last_update_at: daysAgo(1),
      created_at: daysAgo(2),
      completed_at: daysAgo(1),
    }),
    enrichTask({
      id: 'task-106',
      task_no: 106,
      title: 'Pemasangan stabilizer panel audio ruang meeting',
      status: 'on_hold',
      approval: 'hold',
      pic_id: 'demo-spv-1',
      pic_department_id: 1,
      requester_department_id: 4,
      progress: 30,
      is_urgent: false,
      deadline: addDaysStr(today, 5),
      original_deadline: addDaysStr(today, 3),
      latest_note: 'Hold sementara menunggu jadwal kosong ruang meeting.',
      last_update_at: daysAgo(2),
      created_at: daysAgo(5),
      completed_at: null,
    }),
  ]

  const routine_templates = [
    {
      id: 1,
      key: 'genset_panel',
      name: 'Cek Genset & Panel Listrik Utama',
      frequency: 'daily',
      mode: 'whole',
      version: 1,
      subject_noun: 'unit',
      created_by: 'demo-spv-1',
      is_active: true,
      sort: 1,
    },
    {
      id: 2,
      key: 'ac_water_heater',
      name: 'Inspeksi AC & Water Heater Kamar',
      frequency: 'weekly',
      mode: 'per_subject',
      version: 1,
      subject_noun: 'kamar',
      created_by: 'demo-spv-1',
      is_active: true,
      sort: 2,
    },
  ]

  const routine_items = [
    { id: 11, template_id: 1, section: 'Genset', label: 'Tegangan baterai starter', kind: 'number', unit: 'V', scope: 'all', sort: 1, is_active: true },
    { id: 12, template_id: 1, section: 'Genset', label: 'Level solar tangki harian', kind: 'check', unit: null, scope: 'all', sort: 2, is_active: true },
    { id: 13, template_id: 1, section: 'Panel MDP', label: 'Suhu busbar & MCB utama', kind: 'check', unit: null, scope: 'all', sort: 3, is_active: true },
    { id: 21, template_id: 2, section: 'AC Split', label: 'Suhu hembusan indoor', kind: 'number', unit: '°C', scope: 'all', sort: 1, is_active: true },
    { id: 22, template_id: 2, section: 'Water Heater', label: 'Suhu air panas & ELCB', kind: 'check', unit: null, scope: 'all', sort: 2, is_active: true },
  ]

  const routine_subjects = [
    { id: 101, template_id: 2, key: 'kamar_101', label: 'Kamar 101', sort: 1, is_active: true },
    { id: 102, template_id: 2, key: 'kamar_102', label: 'Kamar 102', sort: 2, is_active: true },
    { id: 103, template_id: 2, key: 'kamar_103', label: 'Kamar 103', sort: 3, is_active: true },
    { id: 104, template_id: 2, key: 'kamar_104', label: 'Kamar 104', sort: 4, is_active: true },
  ]

  const routine_runs = [
    {
      id: 501,
      template_id: 1,
      period: today,
      submitted_at: hoursAgo(4),
      inspector_id: 'demo-stf-1',
      ng_count: 0,
      note: 'Genset standby normal, solar 85%.',
      inspector: { full_name: 'Rendi Pratama' },
    },
    {
      id: 502,
      template_id: 2,
      period: week,
      submitted_at: hoursAgo(6),
      inspector_id: 'demo-stf-2',
      ng_count: 1,
      note: 'Kamar 102 filter AC perlu cuci minggu depan.',
      inspector: { full_name: 'Arif Kurniawan' },
    },
  ]

  const routine_run_subjects = [
    { run_id: 502, template_id: 2, period: week, subject_id: 101, subject: { label: 'Kamar 101' } },
    { run_id: 502, template_id: 2, period: week, subject_id: 102, subject: { label: 'Kamar 102' } },
  ]

  const routine_answers = [
    { run_id: 501, item_id: 11, subject_id: null, status: 'ok', num: 24.4, note: null },
    { run_id: 501, item_id: 12, subject_id: null, status: 'ok', num: null, note: null },
    { run_id: 501, item_id: 13, subject_id: null, status: 'ok', num: null, note: null },
    { run_id: 502, item_id: 21, subject_id: 101, status: 'ok', num: 19.5, note: null },
    { run_id: 502, item_id: 22, subject_id: 102, status: 'ng', num: null, note: 'Filter AC mulai kotor' },
  ]

  const logbook_entries: AnyRow[] = [
    {
      id: 901,
      entry_date: today,
      shift: 'morning',
      entry_time: '08:15:00',
      body: 'Pompa booster air bersih blok B sempat berisik; bearing sudah diberi pelumas, mohon pantau di shift sore.',
      status: 'open',
      version: 1,
      created_by: 'demo-stf-1',
      created_at: hoursAgo(5),
      updated_by: null,
      updated_at: null,
      closed_by: null,
      closed_at: null,
    },
    {
      id: 902,
      entry_date: today,
      shift: 'morning',
      entry_time: '09:40:00',
      body: 'Pengecekan tekanan gas LPG dapur restoran selesai, tidak ada kebocoran.',
      status: 'done',
      version: 1,
      created_by: 'demo-stf-2',
      created_at: hoursAgo(3),
      updated_by: null,
      updated_at: null,
      closed_by: 'demo-stf-2',
      closed_at: hoursAgo(3),
    },
    {
      id: 903,
      entry_date: addDaysStr(today, -1),
      shift: 'night',
      entry_time: '23:10:00',
      body: 'Lampu sorot dermaga sisi barat redup, perlu penggantian driver LED 50W.',
      status: 'open',
      version: 1,
      created_by: 'demo-spv-1',
      created_at: daysAgo(1),
      updated_by: null,
      updated_at: null,
      closed_by: null,
      closed_at: null,
    },
  ]

  const notifications = [
    {
      id: 1,
      type: 'approval',
      title: 'Tugas #104 menunggu approval',
      body: 'Servis rutin pompa kolam renang infinity utama telah selesai 100%.',
      created_at: hoursAgo(3),
      read_at: null,
    },
    {
      id: 2,
      type: 'overdue',
      title: 'Tugas #102 melewati deadline',
      body: 'Kalibrasi suhu chiller dapur utama restoran (PIC: Arif Kurniawan).',
      created_at: hoursAgo(5),
      read_at: null,
    },
    {
      id: 3,
      type: 'routine',
      title: 'Checklist harian genset selesai',
      body: 'Cek Genset & Panel Listrik Utama diisi oleh Rendi Pratama (0 NG).',
      created_at: hoursAgo(4),
      read_at: hoursAgo(2),
    },
  ]

  const activity: AnyRow[] = [
    {
      happened_at: hoursAgo(2),
      actor_id: 'demo-stf-1',
      actor_name: 'Rendi Pratama',
      kind: 'task',
      summary: 'Update progres #101 → 70%',
      detail: 'Seal valve utama sudah diganti, uji tekan 30 menit.',
    },
    {
      happened_at: hoursAgo(3),
      actor_id: 'demo-stf-2',
      actor_name: 'Arif Kurniawan',
      kind: 'task',
      summary: 'Menyelesaikan tugas #104 (100%)',
      detail: 'Filter pasir dibersihkan dan tekanan pompa normal 1.4 bar.',
    },
    {
      happened_at: hoursAgo(4),
      actor_id: 'demo-stf-1',
      actor_name: 'Rendi Pratama',
      kind: 'routine',
      summary: 'Mengisi Cek Genset & Panel Listrik Utama',
      detail: '0 temuan NG · Genset standby normal',
    },
    {
      happened_at: hoursAgo(5),
      actor_id: 'demo-stf-1',
      actor_name: 'Rendi Pratama',
      kind: 'logbook',
      summary: 'Catatan Shift Pagi (perlu dilanjutkan)',
      detail: 'Pompa booster air bersih blok B perlu dipantau di shift sore.',
    },
  ]

  const prevMo = prevMonth(today)
  const monthly_snapshots: AnyRow[] = [
    {
      period: prevMo,
      rows: tasks.map((t) => taskToExportRow(t)),
    },
  ]

  const user_presence = profiles.map((p) => ({
    user_id: p.id,
    last_seen_at: nowIso,
  }))

  const attachments: AnyRow[] = [
    {
      id: 'att-101-1',
      task_id: 'task-101',
      storage_path: '/demo-photos/villa-104-valve.svg',
      uploaded_by: 'demo-stf-1',
      created_at: hoursAgo(2),
    },
    {
      id: 'att-102-1',
      task_id: 'task-102',
      storage_path: '/demo-photos/chiller-kitchen.svg',
      uploaded_by: 'demo-stf-2',
      created_at: hoursAgo(5),
    },
    {
      id: 'att-104-1',
      task_id: 'task-104',
      storage_path: '/demo-photos/pool-pump-gauge.svg',
      uploaded_by: 'demo-stf-2',
      created_at: hoursAgo(3),
    },
    {
      id: 'att-105-1',
      task_id: 'task-105',
      storage_path: '/demo-photos/smartlock-202.svg',
      uploaded_by: 'demo-stf-1',
      created_at: daysAgo(1),
    },
  ]

  return {
    departments,
    profiles,
    tasks,
    routine_templates,
    routine_items,
    routine_subjects,
    routine_runs,
    routine_run_subjects,
    routine_answers,
    routine_files: [] as AnyRow[],
    task_photos: [] as AnyRow[],
    attachments,
    logbook_entries,
    logbook_revisions: [] as AnyRow[],
    notifications,
    monthly_snapshots,
    user_presence,
    activity,
    nextTaskNo: 107,
    nextLogbookId: 904,
    nextRunId: 503,
  }
}

function taskToExportRow(t: AnyRow): ExportRow {
  return {
    task_no: t.task_no,
    title: t.title,
    requester: t.req?.name ?? 'Operasional',
    pic: t.pic?.full_name ?? 'Tim ME',
    pic_department: t.dept?.name ?? 'Engineering (ME)',
    status: t.status,
    approval: t.approval,
    urgency: t.is_urgent ? 'Urgent' : 'Normal',
    progress_start: 0,
    progress_end: t.progress,
    original_deadline: t.original_deadline,
    deadline: t.deadline,
    assigned_on: String(t.created_at ?? '').slice(0, 10) || t.deadline,
    started_on: t.progress > 0 ? String(t.created_at ?? '').slice(0, 10) : null,
    completed_on: t.completed_at ? String(t.completed_at).slice(0, 10) : null,
    closed_on: t.approval === 'approved' ? String(t.last_update_at ?? '').slice(0, 10) : null,
    last_update_on: String(t.last_update_at ?? '').slice(0, 10) || null,
    latest_note: t.latest_note ?? null,
  }
}

export function createDemoSupabase(): SupabaseClient {
  const state = buildInitialData()
  const demoBlobUrls = new Map<string, string>()
  let currentUid: string | null = null
  try {
    const saved = sessionStorage.getItem(DEMO_STORAGE_KEY)
    if (saved && DEMO_ACCOUNTS.some((a) => a.id === saved)) currentUid = saved
  } catch {
    // ignore storage restrictions
  }

  const authListeners = new Set<(event: string, session: any) => void>()
  const realtimeListeners = new Map<string, Set<() => void>>()

  const emitTable = (table: string) => {
    const set = realtimeListeners.get(table)
    if (set) set.forEach((fn) => fn())
  }

  const makeSession = (uid: string | null) => {
    if (!uid) return null
    const acc = DEMO_ACCOUNTS.find((a) => a.id === uid)
    if (!acc) return null
    return {
      access_token: `demo-token-${acc.id}`,
      token_type: 'bearer',
      user: { id: acc.id, email: acc.email },
    }
  }

  const currentProfile = () => state.profiles.find((p) => p.id === currentUid) ?? null

  const getTableRows = (table: string): AnyRow[] => {
    const map: Record<string, AnyRow[]> = {
      departments: state.departments,
      profiles: state.profiles,
      tasks: state.tasks,
      routine_templates: state.routine_templates,
      routine_items: state.routine_items,
      routine_subjects: state.routine_subjects,
      routine_runs: state.routine_runs,
      routine_run_subjects: state.routine_run_subjects,
      routine_answers: state.routine_answers,
      routine_files: state.routine_files,
      task_photos: state.task_photos,
      logbook_entries: state.logbook_entries,
      logbook_revisions: state.logbook_revisions,
      notifications: state.notifications,
      monthly_snapshots: state.monthly_snapshots,
      user_presence: state.user_presence,
    }
    return [...(map[table] ?? [])]
  }

  function createQuery(table: string) {
    let rows = getTableRows(table)
    let headOnly = false
    let wantCount = false
    let wantSingle = false
    let wantMaybeSingle = false

    const builder: any = {
      select(_cols?: string, opts?: { count?: string; head?: boolean }) {
        if (opts?.count) wantCount = true
        if (opts?.head) headOnly = true
        return builder
      },
      eq(col: string, val: unknown) {
        rows = rows.filter((r) => r[col] === val)
        return builder
      },
      neq(col: string, val: unknown) {
        rows = rows.filter((r) => r[col] !== val)
        return builder
      },
      in(col: string, vals: unknown[]) {
        rows = rows.filter((r) => vals.includes(r[col]))
        return builder
      },
      lt(col: string, val: any) {
        rows = rows.filter((r) => r[col] != null && r[col] < val)
        return builder
      },
      lte(col: string, val: any) {
        rows = rows.filter((r) => r[col] != null && r[col] <= val)
        return builder
      },
      gt(col: string, val: any) {
        rows = rows.filter((r) => r[col] != null && r[col] > val)
        return builder
      },
      gte(col: string, val: any) {
        rows = rows.filter((r) => r[col] != null && r[col] >= val)
        return builder
      },
      ilike(col: string, pattern: string) {
        const needle = pattern.replace(/%/g, '').toLowerCase()
        rows = rows.filter((r) => String(r[col] ?? '').toLowerCase().includes(needle))
        return builder
      },
      order(col: string, opts?: { ascending?: boolean }) {
        const asc = opts?.ascending !== false
        rows = [...rows].sort((a, b) => {
          const av = a[col]
          const bv = b[col]
          if (av === bv) return 0
          if (av == null) return 1
          if (bv == null) return -1
          return (av < bv ? -1 : 1) * (asc ? 1 : -1)
        })
        return builder
      },
      limit(n: number) {
        rows = rows.slice(0, n)
        return builder
      },
      single() {
        wantSingle = true
        return builder
      },
      maybeSingle() {
        wantMaybeSingle = true
        return builder
      },
      then(resolve: (val: any) => any, reject?: (err: any) => any) {
        const count = wantCount ? rows.length : null
        let data: any = headOnly ? null : rows
        let error: any = null
        if (wantSingle) {
          if (rows.length === 0) error = { message: 'Baris tidak ditemukan' }
          else data = rows[0]
        } else if (wantMaybeSingle) {
          data = rows[0] ?? null
        }
        return Promise.resolve({ data, error, count }).then(resolve, reject)
      },
    }
    return builder
  }

  async function handleRpc(name: string, args: AnyRow = {}) {
    const me = currentProfile()
    const actorName = me?.full_name ?? 'Pengguna Demo'
    const nowIso = new Date().toISOString()

    if (name === 'can_fill_routine') {
      return { data: Boolean(me), error: null }
    }
    if (name === 'can_edit_routine') {
      return { data: me ? ['supervisor', 'manager', 'developer'].includes(me.role) : false, error: null }
    }
    if (name === 'touch_presence' || name === 'save_push_subscription' || name === 'delete_push_subscription') {
      return { data: null, error: null }
    }
    if (name === 'list_people') {
      return { data: state.profiles.map((p) => ({ id: p.id, full_name: p.full_name })), error: null }
    }
    if (name === 'person_names') {
      const ids = Array.isArray(args.p_ids) ? args.p_ids : []
      return {
        data: state.profiles.filter((p) => ids.includes(p.id)).map((p) => ({ id: p.id, full_name: p.full_name })),
        error: null,
      }
    }
    if (name === 'user_last_sign_in') {
      return { data: state.profiles.map((p) => ({ id: p.id, last_sign_in_at: nowIso })), error: null }
    }
    if (name === 'mark_notifications_read') {
      const ids = Array.isArray(args.p_ids) ? args.p_ids : null
      for (const n of state.notifications) {
        if (!ids || ids.includes(n.id)) n.read_at = nowIso
      }
      emitTable('notifications')
      return { data: null, error: null }
    }
    if (name === 'create_task') {
      const pic = state.profiles.find((p) => p.id === args.p_pic_id) ?? state.profiles[2]
      const reqDept = state.departments.find((d) => d.id === Number(args.p_requester_department_id)) ?? state.departments[1]
      const taskNo = state.nextTaskNo++
      const row = {
        id: `task-${taskNo}`,
        task_no: taskNo,
        title: String(args.p_title ?? 'Tugas Baru'),
        status: 'not_started',
        approval: 'pending',
        pic_id: pic.id,
        pic_department_id: pic.department_id,
        requester_department_id: reqDept.id,
        progress: 0,
        is_urgent: Boolean(args.p_is_urgent),
        deadline: String(args.p_deadline ?? todayWib()),
        original_deadline: String(args.p_deadline ?? todayWib()),
        latest_note: args.p_note ? String(args.p_note) : null,
        last_update_at: nowIso,
        created_at: nowIso,
        completed_at: null,
        pic: { full_name: pic.full_name },
        dept: { name: state.departments.find((d) => d.id === pic.department_id)?.name ?? 'Engineering (ME)' },
        req: { name: reqDept.name },
      }
      state.tasks.unshift(row)
      state.activity.unshift({
        happened_at: nowIso,
        actor_id: me?.id ?? null,
        actor_name: actorName,
        kind: 'task',
        summary: `Membuat tugas #${taskNo}: ${row.title}`,
        detail: `PIC: ${pic.full_name} · Deadline: ${row.deadline}`,
      })
      emitTable('tasks')
      return { data: row.id, error: null }
    }
    if (name === 'report_progress') {
      const task = state.tasks.find((t) => t.id === args.p_task_id)
      if (!task) return { data: null, error: { message: 'Tugas tidak ditemukan.' } }
      task.status = String(args.p_status ?? task.status)
      task.progress = Number(args.p_progress ?? task.progress)
      task.latest_note = args.p_note != null ? String(args.p_note) : task.latest_note
      task.last_update_at = nowIso
      if (task.status === 'done' || task.status === 'handover') task.completed_at = nowIso
      state.activity.unshift({
        happened_at: nowIso,
        actor_id: me?.id ?? null,
        actor_name: actorName,
        kind: 'task',
        summary: `Update progres #${task.task_no} → ${task.progress}%`,
        detail: task.latest_note,
      })
      emitTable('tasks')
      return { data: null, error: null }
    }
    if (name === 'set_approval') {
      const task = state.tasks.find((t) => t.id === args.p_task_id)
      if (!task) return { data: null, error: { message: 'Tugas tidak ditemukan.' } }
      task.approval = String(args.p_approval ?? 'approved')
      if (args.p_note) task.latest_note = String(args.p_note)
      task.last_update_at = nowIso
      state.activity.unshift({
        happened_at: nowIso,
        actor_id: me?.id ?? null,
        actor_name: actorName,
        kind: 'task',
        summary: `Approval #${task.task_no}: ${task.approval}`,
        detail: args.p_note ? String(args.p_note) : null,
      })
      emitTable('tasks')
      return { data: null, error: null }
    }
    if (name === 'reassign_pic' || name === 'change_deadline' || name === 'cancel_task') {
      const task = state.tasks.find((t) => t.id === args.p_task_id)
      if (!task) return { data: null, error: { message: 'Tugas tidak ditemukan.' } }
      if (name === 'reassign_pic') {
        const pic = state.profiles.find((p) => p.id === args.p_new_pic_id)
        if (pic) {
          task.pic_id = pic.id
          task.pic = { full_name: pic.full_name }
        }
      } else if (name === 'change_deadline' && args.p_new_deadline) {
        task.deadline = String(args.p_new_deadline)
      } else if (name === 'cancel_task') {
        task.status = 'cancelled'
      }
      task.last_update_at = nowIso
      emitTable('tasks')
      return { data: null, error: null }
    }
    if (name === 'add_logbook_entry') {
      const id = state.nextLogbookId++
      const row = {
        id,
        entry_date: String(args.p_date ?? todayWib()),
        shift: String(args.p_shift ?? 'morning'),
        entry_time: args.p_time ? String(args.p_time) : '10:00:00',
        body: String(args.p_body ?? ''),
        status: String(args.p_status ?? 'open'),
        version: 1,
        created_by: me?.id ?? 'demo-stf-1',
        created_at: nowIso,
        updated_by: null,
        updated_at: null,
        closed_by: args.p_status === 'done' ? me?.id ?? null : null,
        closed_at: args.p_status === 'done' ? nowIso : null,
      }
      state.logbook_entries.unshift(row)
      state.activity.unshift({
        happened_at: nowIso,
        actor_id: me?.id ?? null,
        actor_name: actorName,
        kind: 'logbook',
        summary: `Menambah catatan logbook (${row.shift})`,
        detail: row.body,
      })
      emitTable('logbook_entries')
      return { data: id, error: null }
    }
    if (name === 'edit_logbook_entry') {
      const entry = state.logbook_entries.find((e) => e.id === args.p_id)
      if (!entry) return { data: null, error: { message: 'Catatan tidak ditemukan.' } }
      if (args.p_body != null) entry.body = String(args.p_body)
      if (args.p_status != null) {
        entry.status = String(args.p_status)
        if (entry.status === 'done') {
          entry.closed_by = me?.id ?? null
          entry.closed_at = nowIso
        }
      }
      entry.version = (entry.version ?? 1) + 1
      entry.updated_by = me?.id ?? null
      entry.updated_at = nowIso
      emitTable('logbook_entries')
      return { data: null, error: null }
    }
    if (name === 'submit_routine_run') {
      const id = state.nextRunId++
      state.routine_runs.unshift({
        id,
        template_id: Number(args.p_template_id ?? 1),
        period: String(args.p_period ?? todayWib()),
        submitted_at: nowIso,
        inspector_id: me?.id ?? 'demo-stf-1',
        ng_count: 0,
        note: args.p_note ? String(args.p_note) : '',
        inspector: { full_name: actorName },
      })
      emitTable('routine_runs')
      return { data: id, error: null }
    }
    if (name === 'reopen_routine_run' || name === 'deactivate_routine' || name === 'create_routine') {
      emitTable('routine_runs')
      return { data: null, error: null }
    }
    if (name === 'export_tasks') {
      const after = Number(args.p_after ?? 0)
      const list = state.tasks.filter((t) => t.task_no > after).sort((a, b) => a.task_no - b.task_no)
      return { data: list.map(taskToExportRow), error: null }
    }
    if (name === 'close_month') {
      const period = String(args.p_period ?? prevMonth(todayWib()))
      const existingIdx = state.monthly_snapshots.findIndex((s) => s.period === period)
      const snap = { period, rows: state.tasks.map(taskToExportRow) }
      if (existingIdx >= 0) state.monthly_snapshots[existingIdx] = snap
      else state.monthly_snapshots.unshift(snap)
      return { data: null, error: null }
    }
    if (name === 'person_names') {
      const ids = Array.isArray(args.p_ids) ? args.p_ids : []
      const matched = state.profiles
        .filter((p) => ids.includes(p.id))
        .map((p) => ({ id: p.id, full_name: p.full_name }))
      return { data: matched, error: null }
    }
    if (name === 'activity_feed') {
      let list = [...state.activity]
      if (args.p_actor) list = list.filter((a) => a.actor_id === args.p_actor)
      if (args.p_kind) list = list.filter((a) => a.kind === args.p_kind)
      if (args.p_search) {
        const q = String(args.p_search).toLowerCase()
        list = list.filter(
          (a) => a.summary.toLowerCase().includes(q) || String(a.detail ?? '').toLowerCase().includes(q),
        )
      }
      return { data: list, error: null }
    }
    return { data: null, error: null }
  }

  const client: any = {
    auth: {
      async getSession() {
        return { data: { session: makeSession(currentUid) }, error: null }
      },
      onAuthStateChange(cb: (event: string, session: any) => void) {
        authListeners.add(cb)
        return {
          data: {
            subscription: {
              unsubscribe: () => {
                authListeners.delete(cb)
              },
            },
          },
        }
      },
      async signInWithPassword({ email, password }: { email: string; password: string }) {
        const cleanEmail = email.trim().toLowerCase()
        const acc = DEMO_ACCOUNTS.find((a) => a.email.toLowerCase() === cleanEmail)
        if (!acc || password !== 'demo-ops') {
          return { data: { session: null, user: null }, error: { message: 'Email atau kata sandi salah.' } }
        }
        currentUid = acc.id
        try {
          sessionStorage.setItem(DEMO_STORAGE_KEY, acc.id)
        } catch {
          // ignore
        }
        const session = makeSession(currentUid)
        authListeners.forEach((cb) => cb('SIGNED_IN', session))
        return { data: { session, user: session?.user ?? null }, error: null }
      },
      async updateUser() {
        return { data: { user: makeSession(currentUid)?.user ?? null }, error: null }
      },
      async signOut() {
        currentUid = null
        try {
          sessionStorage.removeItem(DEMO_STORAGE_KEY)
        } catch {
          // ignore
        }
        authListeners.forEach((cb) => cb('SIGNED_OUT', null))
        return { error: null }
      },
    },
    from(table: string) {
      return createQuery(table)
    },
    rpc(name: string, args?: AnyRow) {
      return handleRpc(name, args)
    },
    channel() {
      const bound: { table: string; fn: () => void }[] = []
      const ch: any = {
        on(_ev: string, filter: { table?: string }, cb: () => void) {
          if (filter?.table) {
            bound.push({ table: filter.table, fn: cb })
            const set = realtimeListeners.get(filter.table) ?? new Set()
            set.add(cb)
            realtimeListeners.set(filter.table, set)
          }
          return ch
        },
        subscribe(cb?: (status: string) => void) {
          if (cb) setTimeout(() => cb('SUBSCRIBED'), 10)
          return ch
        },
        _bound: bound,
      }
      return ch
    },
    async removeChannel(ch: any) {
      for (const b of ch?._bound ?? []) {
        realtimeListeners.get(b.table)?.delete(b.fn)
      }
      return 'ok'
    },
    storage: {
      from() {
        return {
          async upload(path: string, file?: Blob) {
            if (file && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
              try {
                demoBlobUrls.set(path, URL.createObjectURL(file))
              } catch {
                // ignore in non-browser contexts
              }
            }
            return { data: { path }, error: null }
          },
          async createSignedUrls(paths: string[]) {
            return {
              data: paths.map((p) => ({
                path: p,
                signedUrl: demoBlobUrls.get(p) ?? (p.startsWith('/') ? p : '/demo-photos/villa-104-valve.svg'),
              })),
              error: null,
            }
          },
        }
      },
    },
    functions: {
      async invoke() {
        return { data: { ok: true, demo: true }, error: null }
      },
    },
  }

  return client as SupabaseClient
}
