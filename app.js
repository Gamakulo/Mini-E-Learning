// ---------- Data Model ----------
const courses = [
  {
    id: 'html-foundations',
    title: 'HTML Foundations',
    description: 'Learn the building blocks of the web: semantic tags, structure, and accessibility basics.',
    level: 'Beginner',
    tags: ['HTML','Accessibility'],
    lessons: [
      { id:'h1', title:'Intro to HTML', duration:'6m' },
      { id:'h2', title:'Semantic Elements', duration:'8m' },
      { id:'h3', title:'Links & Images', duration:'9m' },
      { id:'h4', title:'Forms 101', duration:'10m' },
    ],
  },
  {
    id: 'css-essentials',
    title: 'CSS Essentials',
    description: 'Style pages with modern CSS, flexbox, grid, and responsive techniques.',
    level: 'Beginner',
    tags: ['CSS','Responsive'],
    lessons: [
      { id:'c1', title:'Selectors & Cascade', duration:'7m' },
      { id:'c2', title:'Flexbox Basics', duration:'10m' },
      { id:'c3', title:'CSS Grid Layout', duration:'12m' },
      { id:'c4', title:'Responsive Design', duration:'9m' },
    ],
  },
  {
    id: 'js-mini',
    title: 'JavaScript Mini Course',
    description: 'Understand variables, functions, and DOM manipulation to add interactivity.',
    level: 'Intermediate',
    tags: ['JavaScript','DOM'],
    lessons: [
      { id:'j1', title:'Language Basics', duration:'9m' },
      { id:'j2', title:'Functions & Scope', duration:'11m' },
      { id:'j3', title:'The DOM', duration:'12m' },
      { id:'j4', title:'Events & State', duration:'10m' },
    ],
  },
  {
    id: 'ui-design',
    title: 'UI Design for Devs',
    description: 'Principles of clean, simple interfaces: spacing, typography, and contrast.',
    level: 'Advanced',
    tags: ['Design','UX'],
    lessons: [
      { id:'u1', title:'Visual Hierarchy', duration:'7m' },
      { id:'u2', title:'Spacing Systems', duration:'6m' },
      { id:'u3', title:'Color & Contrast', duration:'8m' },
      { id:'u4', title:'Typographic Scale', duration:'10m' },
    ],
  },
];

// ---------- Storage Helpers ----------
const STORAGE_KEY = 'mini-elearn-progress-v1';
const loadProgress = () => JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
const saveProgress = (data) => localStorage.setItem(STORAGE_KEY, JSON.stringify(data));

// progress schema: { [courseId]: { completedLessons: Set<string>, completed: boolean } }

// ---------- DOM Refs ----------
const homeView = document.getElementById('homeView');
const courseView = document.getElementById('courseView');
const grid = document.getElementById('coursesGrid');

const searchInput = document.getElementById('search');
const levelFilter = document.getElementById('levelFilter');
const clearFiltersBtn = document.getElementById('clearFilters');

const backBtn = document.getElementById('backBtn');
const homeBtn = document.getElementById('homeBtn');

const courseTitle = document.getElementById('courseTitle');
const courseMeta = document.getElementById('courseMeta');
const courseDesc = document.getElementById('courseDesc');
const lessonsList = document.getElementById('lessonsList');
const courseProgressBar = document.getElementById('courseProgressBar');
const courseProgressLabel = document.getElementById('courseProgressLabel');
const completeCourseBtn = document.getElementById('completeCourseBtn');
const resetCourseBtn = document.getElementById('resetCourseBtn');

// ---------- Router / View ----------
function show(view){
  if(view === 'home'){ homeView.classList.remove('hidden'); courseView.classList.add('hidden'); window.scrollTo({top:0, behavior:'smooth'}); return; }
  if(view === 'course'){ homeView.classList.add('hidden'); courseView.classList.remove('hidden'); window.scrollTo({top:0, behavior:'smooth'}); return; }
}

// ---------- Rendering ----------
function computeCourseStats(course, progress){
  const total = course.lessons.length;
  const done = progress?.completedLessons?.length || 0;
  const pct = Math.round((done/total)*100);
  return { total, done, pct };
}

function renderCourses(){
  const q = searchInput.value.trim().toLowerCase();
  const level = levelFilter.value;
  const saved = loadProgress();

  const filtered = courses.filter(c => {
    const matchesQuery = !q || c.title.toLowerCase().includes(q) || c.description.toLowerCase().includes(q) || c.tags.join(' ').toLowerCase().includes(q);
    const matchesLevel = !level || c.level === level;
    return matchesQuery && matchesLevel;
  });

  grid.innerHTML = '';
  filtered.forEach(course => {
    const prog = saved[course.id] || { completed:false, completedLessons: [] };
    const stats = computeCourseStats(course, prog);

    const card = document.createElement('article');
    card.className = 'card';
    card.tabIndex = 0;
    card.role = 'button';
    card.ariaLabel = `Open ${course.title}`;
    card.innerHTML = `
      <div class="row" style="justify-content:space-between; align-items:flex-start">
        <div>
          <div class="tag">${course.level}</div>
          <h3>${course.title}</h3>
        </div>
        ${prog.completed ? '<div class="tag" style="background:rgba(34,197,94,.1); border-color:#14532d; color:#86efac">Completed</div>' : ''}
      </div>
      <p class="muted" style="min-height:44px">${course.description}</p>
      <div class="progress" style="margin:10px 0 6px"><div style="width:${stats.pct}%"></div></div>
      <div class="muted">${stats.done}/${stats.total} lessons • ${stats.pct}%</div>
      <div class="row" style="margin-top:12px; justify-content:space-between">
        <div class="row" style="gap:8px">${course.tags.map(t=>`<span class="tag">${t}</span>`).join('')}</div>
        <button class="btn" data-open="${course.id}">Open</button>
      </div>
    `;
    card.addEventListener('click', () => openCourse(course.id));
    // Ensure inner button doesn't double trigger
    card.querySelector('[data-open]')?.addEventListener('click', (e)=>{ e.stopPropagation(); openCourse(course.id); });
    grid.appendChild(card);
  });

  if(!filtered.length){
    grid.innerHTML = `<div class="muted">No courses match your filters.</div>`
  }
}

function openCourse(courseId){
  const course = courses.find(c=>c.id===courseId);
  const saved = loadProgress();
  const prog = saved[course.id] || { completed:false, completedLessons: [] };

  courseTitle.textContent = course.title;
  courseMeta.textContent = `${course.level} • ${course.tags.join(' • ')}`;
  courseDesc.textContent = course.description;

  // Lessons
  lessonsList.innerHTML = '';
  course.lessons.forEach(lsn => {
    const done = prog.completedLessons.includes(lsn.id);
    const item = document.createElement('div');
    item.className = 'lesson';
    item.innerHTML = `
      <div class="left">
        <div class="check ${done?'done':''}" role="checkbox" aria-checked="${done}" data-course="${course.id}" data-lesson="${lsn.id}">
          <svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
        </div>
        <div>
          <div>${lsn.title}</div>
          <div class="muted" style="font-size:.85rem">${lsn.duration}</div>
        </div>
      </div>
      <button class="btn ghost" data-toggle-lesson data-course="${course.id}" data-lesson="${lsn.id}">${done? 'Mark undone':'Mark done'}</button>
    `;
    lessonsList.appendChild(item);
  });

  updateCourseProgressUI(course.id);

  completeCourseBtn.onclick = () => {
    const data = loadProgress();
    data[course.id] = { completed:true, completedLessons: course.lessons.map(l=>l.id) };
    saveProgress(data);
    updateCourseProgressUI(course.id);
    renderCourses();
  };

  resetCourseBtn.onclick = () => {
    const data = loadProgress();
    data[course.id] = { completed:false, completedLessons: [] };
    saveProgress(data);
    updateCourseProgressUI(course.id);
    renderCourses();
  };

  show('course');
}

function updateCourseProgressUI(courseId){
  const course = courses.find(c=>c.id===courseId);
  const saved = loadProgress();
  const prog = saved[course.id] || { completed:false, completedLessons: [] };
  const { total, done, pct } = computeCourseStats(course, prog);
  courseProgressBar.style.width = pct + '%';
  courseProgressLabel.textContent = `${done} of ${total} lessons • ${pct}% complete`;

  // Update lesson buttons and checkboxes
  document.querySelectorAll(`[data-course="${course.id}"][data-toggle-lesson]`).forEach(btn => {
    const lessonId = btn.getAttribute('data-lesson');
    btn.textContent = prog.completedLessons.includes(lessonId) ? 'Mark undone' : 'Mark done';
  });
  document.querySelectorAll(`.check[data-course="${course.id}"]`).forEach(box => {
    const lessonId = box.getAttribute('data-lesson');
    const isDone = prog.completedLessons.includes(lessonId);
    box.classList.toggle('done', isDone);
    box.setAttribute('aria-checked', String(isDone));
  });

  // Button label
  completeCourseBtn.textContent = prog.completed ? 'Completed ✓' : 'Mark course completed';
}

// ---------- Events ----------
document.addEventListener('click', (e)=>{
  // Toggle lesson completion (via button)
  const tgl = e.target.closest('[data-toggle-lesson]');
  if(tgl){
    const courseId = tgl.getAttribute('data-course');
    const lessonId = tgl.getAttribute('data-lesson');
    toggleLesson(courseId, lessonId);
  }
  // Toggle via checkbox
  const chk = e.target.closest('.check');
  if(chk){
    const courseId = chk.getAttribute('data-course');
    const lessonId = chk.getAttribute('data-lesson');
    toggleLesson(courseId, lessonId);
  }
});

function toggleLesson(courseId, lessonId){
  const data = loadProgress();
  const course = courses.find(c=>c.id===courseId);
  const entry = data[courseId] || { completed:false, completedLessons: [] };
  const idx = entry.completedLessons.indexOf(lessonId);
  if(idx>=0){ entry.completedLessons.splice(idx,1); }
  else { entry.completedLessons.push(lessonId); }
  // Auto-complete course if all lessons done
  entry.completed = entry.completedLessons.length === course.lessons.length;
  data[courseId] = entry;
  saveProgress(data);
  updateCourseProgressUI(courseId);
  renderCourses();
}

// Filters & search
[searchInput, levelFilter].forEach(el=> el.addEventListener('input', renderCourses));
clearFiltersBtn.addEventListener('click', ()=>{ searchInput.value=''; levelFilter.value=''; renderCourses(); });

// Nav
backBtn.addEventListener('click', ()=> show('home'));
homeBtn.addEventListener('click', ()=> show('home'));

// Deep link support via URL hash (#course:id)
window.addEventListener('hashchange', handleHashRoute);
function handleHashRoute(){
  const h = location.hash;
  if(h.startsWith('#course:')){ openCourse(h.split(':')[1]); }
  else { show('home'); }
}

// Card open should update hash
function openCourseWithHash(id){ location.hash = `#course:${id}`; }
// override openCourse to also set hash via wrapper
const _openCourse = openCourse;
openCourse = (id) => { openCourseWithHash(id); _openCourse(id); };

// Init
handleHashRoute();
renderCourses();
