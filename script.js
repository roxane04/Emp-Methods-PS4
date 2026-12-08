// Shared navigation behaviour
const menuButton = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
if (menuButton && navLinks) {
  menuButton.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(isOpen));
  });
}

// Classroom simulator: a new class is added whenever enrolment exceeds
// the maximum class size of 40. Students are distributed as evenly as possible.
const addStudentButton = document.getElementById('add-student');
const removeStudentButton = document.getElementById('remove-student');
const resetButton = document.getElementById('reset-class');
const studentCount = document.getElementById('student-count');
const classCount = document.getElementById('class-count');
const classroomContainer = document.getElementById('classrooms');
const ruleStatus = document.getElementById('rule-status');
let enrolment = 39;

function renderClassroom() {
  if (!studentCount || !classroomContainer) return;
  const numberOfClasses = Math.ceil(enrolment / 40);
  const baseSize = Math.floor(enrolment / numberOfClasses);
  const remainder = enrolment % numberOfClasses;
  const sizes = Array.from({ length: numberOfClasses }, (_, i) => baseSize + (i < remainder ? 1 : 0));

  studentCount.textContent = enrolment;
  classCount.textContent = numberOfClasses;
  classroomContainer.innerHTML = '';

  sizes.forEach((size, index) => {
    const card = document.createElement('div');
    card.className = 'classroom';
    const head = document.createElement('div');
    head.className = 'classroom-head';
    head.innerHTML = `<strong>Class ${index + 1} · ${size} students</strong><span class="teacher">1 teacher</span>`;
    const mini = document.createElement('div');
    mini.className = 'students-mini';
    for (let i = 0; i < size; i++) {
     const student = document.createElement('span');
     student.className = 'student-avatar';
     student.style.color = index % 2 === 0 ? 'var(--blue)' : 'var(--rust)';

     student.innerHTML = `
      <svg viewBox="0 0 24 24" fill="currentColor">
       <circle cx="12" cy="7.5" r="4"/>
       <path d="M3.5 21c0-4.7 3.8-8 8.5-8s8.5 3.3 8.5 8z"/>
      </svg>
`;

     student.setAttribute('aria-label', 'Student');
     mini.appendChild(student);
    }
    card.append(head, mini);
    classroomContainer.appendChild(card);
  });

  if (enrolment <= 40) {
    ruleStatus.textContent = `With ${enrolment} students, the rule implies one class and one teacher. The class has not exceeded the maximum size of 40.`;
  } else {
    ruleStatus.textContent = `With ${enrolment} students, the rule implies ${numberOfClasses} classes and ${numberOfClasses} teachers. Students are distributed as evenly as possible across the classes.`;
  }
  if (removeStudentButton) removeStudentButton.disabled = enrolment <= 1;
}
if (addStudentButton) addStudentButton.addEventListener('click', () => { enrolment++; renderClassroom(); });
if (removeStudentButton) removeStudentButton.addEventListener('click', () => { enrolment = Math.max(1, enrolment - 1); renderClassroom(); });
if (resetButton) resetButton.addEventListener('click', () => { enrolment = 39; renderClassroom(); });
renderClassroom();

// Evidence data: estimates and standard errors supplied by the user.
// Significance is calculated using the approximate normal 5% threshold |estimate / SE| > 1.96.

const evidence = [
  { study: 'Angrist & Lavy (1999)', short: '1999 · Spec. 3', spec: '5th grade · 2SLS specification 3', outcome: 'Reading', estimate: -0.260, se: 0.081, group: '1999' },
  { study: 'Angrist & Lavy (1999)', short: '1999 · Spec. 9', spec: '5th grade · 2SLS specification 9', outcome: 'Mathematics', estimate: -0.261, se: 0.113, group: '1999' },
  { study: 'Maimonides’ Rule Redux (2019)', short: '2019 · Spec. 3', spec: 'November-based enrolment · 2SLS specification 3', outcome: 'Reading', estimate: -0.0299, se: 0.0329, group: '2019' },
  { study: 'Maimonides’ Rule Redux (2019)', short: '2019 · Spec. 7', spec: 'November-based enrolment · 2SLS specification 7', outcome: 'Mathematics', estimate: 0.0158, se: 0.0436, group: '2019' },
  { study: 'Our analysis', short: 'Our RD · Reading', spec: 'Baseline RD · linear · bandwidth ±5', outcome: 'Reading', estimate: -0.331, se: 0.426, group: 'ours' },
  { study: 'Our analysis', short: 'Our RD · Mathematics', spec: 'Baseline RD · linear · bandwidth ±5', outcome: 'Mathematics', estimate: -0.276, se: 0.549, group: 'ours' }
];

function isSignificant(row) { return Math.abs(row.estimate / row.se) > 1.96; }
function fmt(x) { return (x < 0 ? '−' : '') + Math.abs(x).toFixed(Math.abs(x) < 0.1 ? 4 : 3); }

function renderEvidence() {
  const tbody = document.getElementById('results-body');
  const svg = document.getElementById('coefficient-chart');
  if (!tbody || !svg) return;
  tbody.innerHTML = '';
  evidence.forEach(row => {
    const tr = document.createElement('tr');
    const status = isSignificant(row) ? '<span class="sig">Significant</span>' : '<span class="nonsig">Not significant</span>';
    tr.innerHTML = `<td><span class="study-label"><i class="dot dot-${row.group}"></i>${row.study}</span><br><span class="muted">${row.spec}</span></td><td>${row.outcome}</td><td><strong>${fmt(row.estimate)}</strong></td><td>${row.se.toFixed(3)}</td><td>${status}</td>`;
    tbody.appendChild(tr);
  });

  const left = 175, right = 720, top = 32, rowGap = 47, min = -1.50, max = 0.90;
  const x = v => left + (v - min) / (max - min) * (right - left);
  const colors = { '1999': '#526b83', '2019': '#b87962', 'ours': '#54846a' };
  let markup = '';
  const zeroX = x(0);
  markup += `<line x1="${zeroX}" y1="10" x2="${zeroX}" y2="290" stroke="#777" stroke-dasharray="5 5" stroke-width="1.4"/>`;
  evidence.forEach((r, i) => {
    const y = top + i * rowGap;
    const lo = r.estimate - 1.96 * r.se, hi = r.estimate + 1.96 * r.se;
    markup += `<text x="0" y="${y+4}" font-size="12" fill="#555a53">${r.short}</text>`;
    markup += `<line x1="${x(lo)}" y1="${y}" x2="${x(hi)}" y2="${y}" stroke="${colors[r.group]}" stroke-width="3" stroke-linecap="round"/>`;
    markup += `<line x1="${x(lo)}" y1="${y-5}" x2="${x(lo)}" y2="${y+5}" stroke="${colors[r.group]}" stroke-width="2"/>`;
    markup += `<line x1="${x(hi)}" y1="${y-5}" x2="${x(hi)}" y2="${y+5}" stroke="${colors[r.group]}" stroke-width="2"/>`;
    const loText = (r.estimate - 1.96 * r.se).toFixed(3);
    const hiText = (r.estimate + 1.96 * r.se).toFixed(3);
    const significance = isSignificant(r) ? 'Statistically significant at 5%' : 'Not statistically significant at 5%';

    markup += `
  <circle
    class="estimate-dot"
    data-index="${i}"
    cx="${x(r.estimate)}"
    cy="${y}"
    r="5.5"
    fill="${colors[r.group]}"
    stroke="#fff"
    stroke-width="1.5"
    style="cursor:pointer"
  />
`;
  });
  [-1.5,-1.0,-0.5,0,0.5].forEach(t => {
    markup += `<text x="${x(t)}" y="320" text-anchor="middle" font-size="12" fill="#72766f">${t.toFixed(1)}</text>`;
  });
  markup += `<line x1="${left}" y1="300" x2="${right}" y2="300" stroke="#c9c8c1"/>`;
  svg.setAttribute('viewBox', '0 0 740 335');
  svg.innerHTML = markup;
  // Interactive coefficient tooltips
const tooltip = document.getElementById('chart-tooltip');

svg.querySelectorAll('.estimate-dot').forEach(dot => {
  dot.addEventListener('mouseenter', () => {
    const r = evidence[Number(dot.dataset.index)];

    tooltip.innerHTML = `
      <div>Estimate: <strong>${fmt(r.estimate)}</strong></div>
      <div>Std. error: <strong>${r.se.toFixed(3)}</strong></div>
    `;

    const chartRect = svg.getBoundingClientRect();
    const containerRect = svg.parentElement.getBoundingClientRect();

    const scaleX = chartRect.width / 740;
    const scaleY = chartRect.height / 335;

    let left = Number(dot.getAttribute('cx')) * scaleX
      + chartRect.left - containerRect.left + 12;

    let topPosition = Number(dot.getAttribute('cy')) * scaleY
      + chartRect.top - containerRect.top - 15;

        tooltip.classList.add('visible');

    if (left + tooltip.offsetWidth > containerRect.width) {
      left -= tooltip.offsetWidth + 24;
    }
    
    tooltip.style.left = `${Math.max(5, left)}px`;
    tooltip.style.top = `${Math.max(5, topPosition)}px`;

    tooltip.classList.add('visible');
  });

  dot.addEventListener('mouseleave', () => {
    tooltip.classList.remove('visible');
  });
});
  const chartCaption = document.getElementById('chart-caption');
  if (chartCaption) chartCaption.textContent = 'All estimates are shown. Points are coefficients; bars are approximate 95% confidence intervals (estimate ± 1.96 × standard error).';
}

renderEvidence();
