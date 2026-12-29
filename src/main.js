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

const students = [
  { id: 'STU-001', name: 'Aarav Mehta', class: 'X-A', department: 'Science', percent: 96, present: 23, absent: 1, late: 1, color: '#f3b56b' },
  { id: 'STU-002', name: 'Diya Sharma', class: 'X-A', department: 'Science', percent: 92, present: 22, absent: 2, late: 1, color: '#77bda5' },
  { id: 'STU-003', name: 'Kabir Singh', class: 'X-B', department: 'Commerce', percent: 88, present: 21, absent: 3, late: 1, color: '#8aa2df' },
  { id: 'STU-004', name: 'Ananya Patel', class: 'X-A', department: 'Science', percent: 84, present: 20, absent: 2, late: 3, color: '#d18a98' },
  { id: 'STU-005', name: 'Vihaan Reddy', class: 'X-C', department: 'Arts', percent: 79, present: 19, absent: 4, late: 2, color: '#9a90c5' },
];

const app = document.querySelector('#app');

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
        <tbody>${students.map((s, i) => studentRow(s, i)).join('')}</tbody>
      </table></div>
    </div>
  `;
  bindDashboardEvents();
}

function statCard(label, value, change, type, tone) {
  const icon = type === 'students' ? icons.users : type === 'teacher' ? icons.cap : type === 'attendance' ? icons.calendar : icons.chart;
  return `<div class="stat-card"><div class="stat-icon ${tone}">${icon}</div><div class="stat-copy"><span>${label}</span><strong>${value}</strong><small class="${tone === 'green' ? 'positive' : ''}">${change}</small></div><div class="mini-chart ${tone}"><i></i><i></i><i></i><i></i><i></i><i></i></div></div>`;
}

function barSet(day, present, absent, late) {
  return `<div class="bar-group"><div class="bars"><div class="bar present" style="height:${present}%"></div><div class="bar absent" style="height:${absent}%"></div><div class="bar late" style="height:${late}%"></div></div><span>${day}</span></div>`;
}

function studentRow(s, i) {
  const status = s.percent >= 85 ? 'Good' : 'At risk';
  return `<tr><td><div class="student-cell"><div class="student-avatar" style="background:${s.color}">${s.name.split(' ').map(n => n[0]).join('')}</div><strong>${s.name}</strong></div></td><td>${s.id}</td><td>${s.class}</td><td>${s.department}</td><td><div class="percent-cell"><div class="progress"><i style="width:${s.percent}%"></i></div><strong>${s.percent}%</strong></div></td><td><span class="status ${status === 'Good' ? 'good' : 'risk'}">${status}</span></td><td><button class="row-menu">${icons.more}</button></td></tr>`;
}

function renderStudents() {
  document.querySelector('#content').innerHTML = `
    <div class="page-heading"><div><p class="eyebrow">DIRECTORY</p><h1>Students</h1></div><button class="primary-btn" id="add-student">${icons.plus}<span>Add Student</span></button></div>
    <div class="panel directory-panel">
      <div class="directory-tools"><div class="table-search">${icons.search}<input id="student-search" placeholder="Search name, roll number, or class"></div><button class="secondary-btn">All departments ${icons.chevron}</button><button class="secondary-btn">All classes ${icons.chevron}</button></div>
      <div class="table-wrap"><table><thead><tr><th>Student</th><th>Roll No.</th><th>Class</th><th>Department</th><th>Present</th><th>Absent</th><th>Late</th><th>Attendance</th><th></th></tr></thead><tbody id="student-list">${students.map(s => directoryRow(s)).join('')}</tbody></table></div>
    </div>`;
  document.querySelector('#add-student').addEventListener('click', () => showToast('Add student form opened'));
  document.querySelector('#student-search').addEventListener('input', e => {
    const q = e.target.value.toLowerCase();
    document.querySelector('#student-list').innerHTML = students.filter(s => `${s.name} ${s.id} ${s.class}`.toLowerCase().includes(q)).map(directoryRow).join('');
  });
}

function directoryRow(s) {
  return `<tr><td><div class="student-cell"><div class="student-avatar" style="background:${s.color}">${s.name.split(' ').map(n => n[0]).join('')}</div><strong>${s.name}</strong></div></td><td>${s.id}</td><td>${s.class}</td><td>${s.department}</td><td>${s.present}</td><td>${s.absent}</td><td>${s.late}</td><td><div class="percent-cell"><div class="progress"><i style="width:${s.percent}%"></i></div><strong>${s.percent}%</strong></div></td><td><button class="row-menu">${icons.more}</button></td></tr>`;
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
  if (e.target.value && e.target.value.length > 2) navigate('students');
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
