import './style.css';

const icons = {
  grid: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg>',
  users: '<svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  cap: '<svg viewBox="0 0 24 24"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>',
  calendar: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>',
  chart: '<svg viewBox="0 0 24 24"><path d="M3 3v18h18"/><path d="m7 16 4-4 3 3 5-7"/></svg>',
  bell: '<svg viewBox="0 0 24 24"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0"/></svg>',
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>',
  download: '<svg viewBox="0 0 24 24"><path d="M12 3v12m0 0 5-5m-5 5-5-5M5 21h14"/></svg>',
  more: '<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></svg>',
  user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
  logout: '<svg viewBox="0 0 24 24"><path d="M10 17l5-5-5-5M15 12H3M15 3h5v18h-5"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  chevron: '<svg viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></svg>',
};

let students = [];

const app = document.querySelector('#app');

async function api(path, options = {}) {
  const response = await fetch(`/api${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers },
  });
  const payload = response.status === 204 ? null : await response.json();
  if (!response.ok) throw new Error(payload?.error || `Request failed (${response.status}).`);
  return payload;
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char]);
}

app.innerHTML = `
  <aside class="sidebar">
    <div class="brand"><div class="brand-mark"><span></span><span></span><span></span></div><strong>Attendify</strong></div>
    <nav>
      <button class="nav-item active" data-page="dashboard">${icons.grid}<span>Dashboard</span></button>
      <button class="nav-item" data-page="students">${icons.users}<span>Students</span></button>
      <button class="nav-item" data-page="teachers">${icons.cap}<span>Teachers</span></button>
      <button class="nav-item" data-page="attendance">${icons.calendar}<span>Attendance</span></button>
      <button class="nav-item" data-page="reports">${icons.chart}<span>Reports</span></button>
    </nav>
    <div class="sidebar-bottom">
      <button class="nav-item">${icons.bell}<span>Notifications</span><b class="notice-dot"></b></button>
      <button class="nav-item">${icons.logout}<span>Log out</span></button>
    </div>
  </aside>
  <main>
    <header class="topbar">
      <button class="mobile-menu" aria-label="Open menu">☰</button>
      <div class="header-search">${icons.search}<input id="global-search" placeholder="Search anything..."></div>
      <div class="header-actions">
        <button class="icon-button" id="notification-btn">${icons.bell}<span class="alert-dot"></span></button>
        <div class="profile">
          <div class="avatar admin-avatar">RK</div>
          <div><strong>Rakesh Kumar</strong><span>Administrator</span></div>
          ${icons.chevron}
        </div>
      </div>
    </header>
    <section class="content" id="content"></section>
  </main>
  <div class="toast" id="toast"></div>
`;

function renderDashboard() {
  document.querySelector('#content').innerHTML = `
    <div class="page-heading">
      <div><p class="eyebrow">OVERVIEW</p><h1>Good morning, Rakesh</h1></div>
      <div class="heading-actions">
        <button class="secondary-btn" id="date-btn">${icons.calendar}<span>Today, 29 Dec 2026</span></button>
        <button class="primary-btn" id="mark-attendance">${icons.plus}<span>Mark Attendance</span></button>
      </div>
    </div>
    <div class="stats-grid">
      ${statCard('Students', '1,248', '+32 this month', 'students', 'blue')}
      ${statCard('Teachers', '86', '+4 this month', 'teacher', 'purple')}
      ${statCard('Avg. Attendance', '91.4%', '+2.6% vs last week', 'attendance', 'green')}
      ${statCard('Absent Today', '48', '5.2% of students', 'absent', 'orange')}
    </div>
    <div class="dashboard-grid">
      <div class="panel chart-panel">
        <div class="panel-heading"><div><h2>Attendance Overview</h2><p>Daily attendance performance</p></div><button class="filter-btn">This week ${icons.chevron}</button></div>
        <div class="legend"><span><i class="present-dot"></i>Present</span><span><i class="absent-dot"></i>Absent</span><span><i class="late-dot"></i>Late</span></div>
        <div class="chart">
          <div class="y-labels"><span>100%</span><span>75%</span><span>50%</span><span>25%</span><span>0%</span></div>
          <div class="plot">
            <div class="gridline g1"></div><div class="gridline g2"></div><div class="gridline g3"></div><div class="gridline g4"></div>
            ${barSet('Mon', 86, 8, 6)}${barSet('Tue', 92, 5, 3)}${barSet('Wed', 84, 10, 6)}${barSet('Thu', 94, 4, 2)}${barSet('Fri', 89, 7, 4)}${barSet('Sat', 96, 3, 1)}
          </div>
        </div>
      </div>
      <div class="panel activity-panel">
        <div class="panel-heading"><div><h2>Today’s Activity</h2><p>Live attendance status</p></div><button class="more-btn">${icons.more}</button></div>
        <div class="donut-wrap">
          <div class="donut"><div><strong>91.4%</strong><span>Present</span></div></div>
        </div>
        <div class="activity-stats">
          <div><i class="present-dot"></i><span>Present</span><strong>1,124</strong></div>
          <div><i class="absent-dot"></i><span>Absent</span><strong>48</strong></div>
          <div><i class="late-dot"></i><span>Late</span><strong>76</strong></div>
        </div>
      </div>
    </div>
    <div class="panel students-panel">
      <div class="panel-heading">
        <div><h2>Recent Students</h2><p>Recently added and updated profiles</p></div>
        <button class="view-all" id="view-students">View all ${icons.chevron}</button>
      </div>
      <div class="table-wrap"><table>
        <thead><tr><th>Student</th><th>Roll No.</th><th>Class</th><th>Department</th><th>Attendance</th><th>Status</th><th></th></tr></thead>
        <tbody id="dashboard-students"><tr><td colspan="7">Loading students from database...</td></tr></tbody>
      </table></div>
    </div>
  `;
  bindDashboardEvents();
  refreshDashboard();
}

function statCard(label, value, change, type, tone) {
  const icon = type === 'students' ? icons.users : type === 'teacher' ? icons.cap : type === 'attendance' ? icons.calendar : icons.chart;
  return `<div class="stat-card"><div class="stat-icon ${tone}">${icon}</div><div class="stat-copy"><span>${label}</span><strong data-stat="${type}">${value}</strong><small class="${tone === 'green' ? 'positive' : ''}">${change}</small></div><div class="mini-chart ${tone}"><i></i><i></i><i></i><i></i><i></i><i></i></div></div>`;
}

function barSet(day, present, absent, late) {
  return `<div class="bar-group"><div class="bars"><div class="bar present" style="height:${present}%"></div><div class="bar absent" style="height:${absent}%"></div><div class="bar late" style="height:${late}%"></div></div><span>${day}</span></div>`;
}

function studentRow(s, i) {
  const status = s.percent >= 85 ? 'Good' : 'At risk';
  const initials = s.name.split(' ').map(n => n[0]).join('').slice(0, 2);
  return `<tr><td><div class="student-cell"><div class="student-avatar">${escapeHtml(initials)}</div><strong>${escapeHtml(s.name)}</strong></div></td><td>${escapeHtml(s.id)}</td><td>${escapeHtml(s.class)}</td><td>${escapeHtml(s.department)}</td><td><div class="percent-cell"><div class="progress"><i style="width:${s.percent}%"></i></div><strong>${s.percent}%</strong></div></td><td><span class="status ${status === 'Good' ? 'good' : 'risk'}">${status}</span></td><td><button class="row-menu">${icons.more}</button></td></tr>`;
}

function renderStudents() {
  document.querySelector('#content').innerHTML = `
    <div class="page-heading"><div><p class="eyebrow">DIRECTORY</p><h1>Students</h1></div><button class="primary-btn" id="add-student">${icons.plus}<span>Add Student</span></button></div>
    <div class="panel directory-panel">
      <div class="directory-tools"><div class="table-search">${icons.search}<input id="student-search" placeholder="Search name, roll number, or class"></div><button class="secondary-btn">All departments ${icons.chevron}</button><button class="secondary-btn">All classes ${icons.chevron}</button></div>
      <div class="table-wrap"><table><thead><tr><th>Student</th><th>Roll No.</th><th>Class</th><th>Department</th><th>Present</th><th>Absent</th><th>Late</th><th>Attendance</th><th></th></tr></thead><tbody id="student-list"><tr><td colspan="9">Loading students from database...</td></tr></tbody></table></div>
    </div>
    <dialog class="student-dialog" id="student-dialog">
      <form id="student-form">
        <div class="panel-heading"><h2 id="student-dialog-title">Add student</h2><button type="button" class="dialog-close" aria-label="Close">×</button></div>
        <label>Roll number<input name="studentId" required maxlength="40"></label>
        <label>Full name<input name="name" required maxlength="120"></label>
        <label>Class<input name="className" required maxlength="40"></label>
        <label>Department<input name="department" required maxlength="80"></label>
        <button class="primary-btn" type="submit">Save student</button>
      </form>
    </dialog>`;
  const search = document.querySelector('#student-search');
  document.querySelector('#add-student').addEventListener('click', () => openStudentDialog());
  document.querySelector('.dialog-close').addEventListener('click', () => document.querySelector('#student-dialog').close());
  document.querySelector('#student-dialog').addEventListener('click', event => {
    if (event.target === event.currentTarget) event.currentTarget.close();
  });
  document.querySelector('#student-form').addEventListener('submit', saveStudent);
  document.querySelector('#student-list').addEventListener('click', handleStudentAction);
  search.addEventListener('input', () => loadStudents(search.value));
  loadStudents();
}

async function loadStudents(search = '') {
  const list = document.querySelector('#student-list');
  if (!list) return;
  try {
    const query = search ? `?search=${encodeURIComponent(search)}` : '';
    students = await api(`/students${query}`);
    const rows = students.map(directoryRow).join('');
    list.innerHTML = rows || '<tr><td colspan="9">No students found.</td></tr>';
    const dashboardList = document.querySelector('#dashboard-students');
    if (dashboardList) dashboardList.innerHTML = students.slice(0, 5).map(studentRow).join('') || '<tr><td colspan="7">No students in the database yet.</td></tr>';
  } catch (error) {
    list.innerHTML = '<tr><td colspan="9">Could not load students. Check the API and database connection.</td></tr>';
    showToast(error.message);
  }
}

function openStudentDialog(student = null) {
  const dialog = document.querySelector('#student-dialog');
  const form = document.querySelector('#student-form');
  form.reset();
  form.elements.studentId.readOnly = Boolean(student);
  document.querySelector('#student-dialog-title').textContent = student ? 'Edit student' : 'Add student';
  if (student) {
    form.elements.studentId.value = student.id;
    form.elements.name.value = student.name;
    form.elements.className.value = student.class;
    form.elements.department.value = student.department;
  }
  dialog.showModal();
}

async function saveStudent(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const studentId = form.elements.studentId.value.trim();
  const payload = {
    studentId,
    name: form.elements.name.value.trim(),
    className: form.elements.className.value.trim(),
    department: form.elements.department.value.trim(),
  };
  const existing = students.some(student => student.id === studentId);
  try {
    await api(existing ? `/students/${encodeURIComponent(studentId)}` : '/students', {
      method: existing ? 'PUT' : 'POST',
      body: JSON.stringify(payload),
    });
    document.querySelector('#student-dialog').close();
    await loadStudents(document.querySelector('#student-search').value);
    showToast(existing ? 'Student updated.' : 'Student added.');
  } catch (error) {
    showToast(error.message);
  }
}

async function handleStudentAction(event) {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const student = students.find(item => item.id === button.dataset.id);
  if (!student) return;
  if (button.dataset.action === 'edit') {
    openStudentDialog(student);
    return;
  }
  if (!window.confirm(`Delete ${student.name} and their attendance records?`)) return;
  try {
    await api(`/students/${encodeURIComponent(student.id)}`, { method: 'DELETE' });
    await loadStudents(document.querySelector('#student-search').value);
    showToast('Student deleted.');
  } catch (error) {
    showToast(error.message);
  }
}

async function refreshDashboard() {
  const dashboardList = document.querySelector('#dashboard-students');
  if (!dashboardList) return;
  try {
    const [allStudents, teachers, attendance] = await Promise.all([
      api('/students'),
      api('/teachers'),
      api(`/attendance?date=${new Date().toISOString().slice(0, 10)}`),
    ]);
    students = allStudents;
    const marked = allStudents.reduce((sum, student) => sum + student.present + student.absent + student.late, 0);
    const present = allStudents.reduce((sum, student) => sum + student.present + student.late, 0);
    document.querySelector('[data-stat="students"]').textContent = allStudents.length.toLocaleString();
    document.querySelector('[data-stat="teacher"]').textContent = teachers.length.toLocaleString();
    document.querySelector('[data-stat="attendance"]').textContent = `${marked ? Math.round((present / marked) * 100) : 0}%`;
    document.querySelector('[data-stat="absent"]').textContent = attendance.filter(item => item.status === 'Absent').length.toLocaleString();
    dashboardList.innerHTML = allStudents.slice(0, 5).map(studentRow).join('') || '<tr><td colspan="7">No students in the database yet.</td></tr>';
  } catch (error) {
    dashboardList.innerHTML = '<tr><td colspan="7">Could not load dashboard data. Check the API and database connection.</td></tr>';
    showToast(error.message);
  }
}

function directoryRow(s) {
  const initials = s.name.split(' ').map(n => n[0]).join('').slice(0, 2);
  const status = s.percent >= 85 ? 'Good' : 'At risk';
  return `<tr><td><div class="student-cell"><div class="student-avatar">${escapeHtml(initials)}</div><strong>${escapeHtml(s.name)}</strong></div></td><td>${escapeHtml(s.id)}</td><td>${escapeHtml(s.class)}</td><td>${escapeHtml(s.department)}</td><td>${s.present}</td><td>${s.absent}</td><td>${s.late}</td><td><div class="percent-cell"><div class="progress"><i style="width:${s.percent}%"></i></div><strong>${s.percent}%</strong></div></td><td><button class="row-menu" data-action="edit" data-id="${escapeHtml(s.id)}" aria-label="Edit ${escapeHtml(s.name)}">Edit</button><button class="row-menu" data-action="delete" data-id="${escapeHtml(s.id)}" aria-label="Delete ${escapeHtml(s.name)}">Delete</button></td></tr>`;
}

function renderGeneric(title, eyebrow, subtitle) {
  document.querySelector('#content').innerHTML = `<div class="page-heading"><div><p class="eyebrow">${eyebrow}</p><h1>${title}</h1></div></div><div class="panel empty-panel"><div class="empty-icon">${icons.calendar}</div><h2>${subtitle}</h2><p>Manage records, filters and reports from this section.</p><button class="primary-btn" id="placeholder-action">${icons.plus}<span>Get started</span></button></div>`;
  document.querySelector('#placeholder-action').addEventListener('click', () => showToast(`${title} action opened`));
}

function bindDashboardEvents() {
  document.querySelector('#mark-attendance')?.addEventListener('click', () => showToast('Attendance sheet opened'));
  document.querySelector('#view-students')?.addEventListener('click', () => navigate('students'));
  document.querySelector('#date-btn')?.addEventListener('click', () => showToast('Date picker opened'));
}

function navigate(page) {
  document.querySelectorAll('.nav-item[data-page]').forEach(n => n.classList.toggle('active', n.dataset.page === page));
  if (page === 'dashboard') renderDashboard();
  if (page === 'students') renderStudents();
  if (page === 'teachers') renderGeneric('Teachers', 'FACULTY', 'Teacher management');
  if (page === 'attendance') renderGeneric('Attendance', 'DAILY RECORDS', 'Mark and review attendance');
  if (page === 'reports') renderGeneric('Reports', 'ANALYTICS', 'Attendance reports');
}

document.querySelectorAll('.nav-item[data-page]').forEach(btn => btn.addEventListener('click', () => navigate(btn.dataset.page)));
document.querySelector('#global-search').addEventListener('input', e => {
  if (e.target.value && e.target.value.length > 2) {
    navigate('students');
    const search = document.querySelector('#student-search');
    search.value = e.target.value;
    search.dispatchEvent(new Event('input'));
  }
});
document.querySelector('#notification-btn').addEventListener('click', () => showToast('You have 3 new notifications'));
document.querySelector('.mobile-menu').addEventListener('click', () => document.querySelector('.sidebar').classList.toggle('open'));

function showToast(message) {
  const toast = document.querySelector('#toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove('show'), 2200);
}

renderDashboard();
