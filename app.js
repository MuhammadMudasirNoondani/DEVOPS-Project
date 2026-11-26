// ===== Student Management System - Main Application =====

// ===== State Management =====
const state = {
    currentUser: null,
    currentPage: 'dashboard',
    users: [],
    students: [],
    courses: [],
    grades: [],
    attendance: [],
    announcements: [],
    upcomingEvents: []
};

// ===== Initialize App =====
document.addEventListener('DOMContentLoaded', function() {
    initializeUsers();
    initLogin();
    initNavigation();
    initModal();
    initLogout();
    initLayout();
    renderCurrentDate();
});

// ===== Initialize Default Users =====
function initializeUsers() {
    const storedUsers = localStorage.getItem('sms_users');
    if (storedUsers) {
        state.users = JSON.parse(storedUsers);
    } else {
        state.users = [
            { username: 'admin', password: 'admin123', role: 'admin' },
            { username: 'L001', password: 'lecturer123', role: 'lecturer' },
            { username: 'S001', password: 'student123', role: 'student' }
        ];
        saveUsers();
    }
}

function saveUsers() {
    localStorage.setItem('sms_users', JSON.stringify(state.users));
}

function saveStudents() {
    localStorage.setItem('sms_students', JSON.stringify(state.students));
}

function saveCourses() {
    localStorage.setItem('sms_courses', JSON.stringify(state.courses));
}

function saveGrades() {
    localStorage.setItem('sms_grades', JSON.stringify(state.grades));
}

function saveAttendance() {
    localStorage.setItem('sms_attendance', JSON.stringify(state.attendance));
}

function saveAnnouncements() {
    localStorage.setItem('sms_announcements', JSON.stringify(state.announcements));
}

function saveUpcomingEvents() {
    localStorage.setItem('sms_upcoming_events', JSON.stringify(state.upcomingEvents));
}

function loadStudents() {
    const stored = localStorage.getItem('sms_students');
    return stored ? JSON.parse(stored) : [];
}

function getNextNumericId(items) {
    return items.reduce((maxId, item) => Math.max(maxId, Number(item.id) || 0), 0) + 1;
}

function getNextStudentId() {
    const maxStudentNumber = state.students.reduce((maxId, student) => {
        const numericPart = parseInt(String(student.studentId || '').replace(/\D/g, ''), 10);
        return Number.isNaN(numericPart) ? maxId : Math.max(maxId, numericPart);
    }, 0);

    return `S${String(maxStudentNumber + 1).padStart(3, '0')}`;
}

function getLecturerOptions(selectedLecturerId = '') {
    return state.users
        .filter(user => user.role === 'lecturer')
        .map(user => `
            <option value="${user.username}" ${user.username === selectedLecturerId ? 'selected' : ''}>
                ${user.username}
            </option>
        `)
        .join('');
}

function escapeHTML(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function getLocalISODate() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function renderCurrentDate() {
    const currentDate = document.getElementById('current-date');
    if (currentDate) {
        currentDate.textContent = new Date().toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }
}

function renderCurrentUserInfo() {
    const userInfo = document.getElementById('user-info');
    if (!userInfo) return;

    if (!state.currentUser) {
        userInfo.textContent = '';
        return;
    }

    const roleLabel = state.currentUser.role.charAt(0).toUpperCase() + state.currentUser.role.slice(1);
    userInfo.textContent = `${state.currentUser.username} - ${roleLabel}`;
}

function initLayout() {
    const menuToggle = document.getElementById('menu-toggle');
    const sidebarBackdrop = document.getElementById('sidebar-backdrop');

    if (menuToggle) {
        menuToggle.addEventListener('click', function() {
            document.body.classList.add('sidebar-open');
        });
    }

    if (sidebarBackdrop) {
        sidebarBackdrop.addEventListener('click', closeSidebar);
    }

    window.addEventListener('resize', function() {
        if (window.innerWidth > 840) {
            closeSidebar();
        }
    });
}

function closeSidebar() {
    document.body.classList.remove('sidebar-open');
}

// ===== Login Functionality =====
function initLogin() {
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
}

async function handleLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    const user = state.users.find(u => u.username === username);
    
    if (!user) {
        showNotification('Username does not exist.', 'error');
        return;
    }
    
    if (password !== user.password) {
        showNotification('Invalid password', 'error');
        return;
    }
    
    state.currentUser = { username: user.username, role: user.role };
    await initializeData(user.role);
    
    document.getElementById('login-page').classList.remove('active');
    document.getElementById('app-container').classList.add('active');
    
    renderCurrentUserInfo();
    renderCurrentDate();
    setupNavigationForRole(user.role);
    loadPage('dashboard');
    
    showNotification(`Welcome, ${username}!`, 'success');
}

// Default demo students data
const defaultStudents = [
    { id: 1, studentId: 'S001', name: 'Zhang San', englishName: 'Zhang San', email: 'zhangsan@university.edu', major: 'Computer Science', year: 2, status: 'active' },
    { id: 2, studentId: 'S002', name: 'Li Si', englishName: 'Li Si', email: 'lisi@university.edu', major: 'Software Engineering', year: 1, status: 'active' },
    { id: 3, studentId: 'S003', name: 'Wang Wu', englishName: 'Wang Wu', email: 'wangwu@university.edu', major: 'Data Science', year: 3, status: 'active' },
    { id: 4, studentId: 'S004', name: 'Zhao Liu', englishName: 'Zhao Liu', email: 'zhaoliu@university.edu', major: 'Artificial Intelligence', year: 2, status: 'active' },
    { id: 5, studentId: 'S005', name: 'Qian Qi', englishName: 'Qian Qi', email: 'qianqi@university.edu', major: 'Computer Science', year: 1, status: 'inactive' }
];

// ===== Initialize Sample Data =====
async function initializeData(role) {
    let storedStudents = loadStudents();
    const existingStudentIds = new Set(storedStudents.map(s => s.studentId));
    
    let mergedStudents = [...storedStudents];
    for (const defaultStudent of defaultStudents) {
        if (!existingStudentIds.has(defaultStudent.studentId)) {
            mergedStudents.push(defaultStudent);
        }
    }
    
    state.students = mergedStudents;
    saveStudents();
    
    // Load other data from localStorage or use defaults
    const storedCourses = localStorage.getItem('sms_courses');
    state.courses = storedCourses ? JSON.parse(storedCourses) : [
        { id: 1, courseCode: 'CS101', name: 'Introduction to Programming', credits: 3, semester: 'Fall 2024', lecturerId: 'L001' },
        { id: 2, courseCode: 'CS201', name: 'Data Structures', credits: 4, semester: 'Spring 2024', lecturerId: 'L001' },
        { id: 3, courseCode: 'SE101', name: 'Software Engineering Basics', credits: 3, semester: 'Fall 2024', lecturerId: 'L001' }
    ];
    
    const storedGrades = localStorage.getItem('sms_grades');
    state.grades = storedGrades ? JSON.parse(storedGrades) : [
        { id: 1, studentId: 'S001', courseId: 1, grade: 'A', points: 4.0 },
        { id: 2, studentId: 'S002', courseId: 1, grade: 'B+', points: 3.3 },
        { id: 3, studentId: 'S003', courseId: 2, grade: 'A-', points: 3.7 }
    ];
    
    const storedAttendance = localStorage.getItem('sms_attendance');
    state.attendance = storedAttendance ? JSON.parse(storedAttendance) : [
        { id: 1, studentId: 'S001', courseId: 1, date: '2024-01-15', status: 'present' },
        { id: 2, studentId: 'S002', courseId: 1, date: '2024-01-15', status: 'absent' }
    ];
    
    const storedAnnouncements = localStorage.getItem('sms_announcements');
    state.announcements = storedAnnouncements ? JSON.parse(storedAnnouncements) : [
        { id: 1, title: 'Welcome Back!', content: 'Classes resume next week.', date: '2024-01-10', author: 'Admin' },
        { id: 2, title: 'Exam Schedule', content: 'Final exams will be held from Jan 20-25.', date: '2024-01-08', author: 'Admin' }
    ];

    const storedUpcomingEvents = localStorage.getItem('sms_upcoming_events');
    state.upcomingEvents = storedUpcomingEvents ? JSON.parse(storedUpcomingEvents) : [
        { id: 1, title: 'Final Exams Begin', date: '2024-01-20' },
        { id: 2, title: 'Semester Ends', date: '2024-01-25' }
    ];
}

// ===== Navigation =====
function setupNavigationForRole(role) {
    const navItems = document.querySelectorAll('.nav-item');
    
    navItems.forEach(item => {
        const roleRequired = item.dataset.role;
        if (roleRequired && !roleRequired.includes(role)) {
            item.style.display = 'none';
        } else {
            item.style.display = 'block';
        }
    });
}

function initNavigation() {
    // Use event delegation for navigation items
    document.addEventListener('click', function(e) {
        const navItem = e.target.closest('.nav-item');
        if (navItem) {
            e.preventDefault();
            const page = navItem.dataset.page;
            if (page) {
                loadPage(page);
                closeSidebar();
            }
        }
    });
}

function loadPage(pageName) {
    state.currentPage = pageName;
    
    document.querySelectorAll('.page-content').forEach(page => {
        page.style.display = 'none';
        page.classList.remove('active');
    });
    
    const targetPage = document.getElementById(pageName + '-page');
    if (targetPage) {
        targetPage.style.display = 'block';
        targetPage.classList.add('active');
    }
    
    // Update active nav item
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.page === pageName) {
            item.classList.add('active');
        }
    });
    
    // Update page title
    const pageTitle = document.getElementById('page-title');
    if (pageTitle) {
        const titles = {
            'dashboard': 'Dashboard',
            'students': 'Students',
            'courses': 'Courses',
            'grades': 'Grades',
            'attendance': 'Attendance',
            'announcements': 'Announcements'
        };
        pageTitle.textContent = titles[pageName] || 'Dashboard';
    }
    
    // Load page-specific data
    switch(pageName) {
        case 'dashboard':
            loadDashboard();
            break;
        case 'students':
            loadStudentsPage();
            break;
        case 'courses':
            loadCoursesPage();
            break;
        case 'grades':
            loadGradesPage();
            break;
        case 'attendance':
            loadAttendancePage();
            break;
        case 'announcements':
            loadAnnouncementsPage();
            break;
    }
}

// ===== Page Loading Functions =====
function loadDashboard() {
    updateDashboardStats();
    renderRecentAnnouncements();
    renderUpcomingEvents();
}

function updateDashboardStats() {
    const totalStudents = state.students.length;
    const activeStudents = state.students.filter(s => s.status === 'active').length;
    const totalCourses = state.courses.length;
    
    document.getElementById('total-students').textContent = totalStudents;
    document.getElementById('active-students').textContent = activeStudents;
    document.getElementById('total-courses').textContent = totalCourses;
}

function renderRecentAnnouncements() {
    const container = document.getElementById('recent-announcements');
    if (!container) return;
    
    const recent = state.announcements.slice(0, 3);
    container.innerHTML = recent.map(a => `
        <div class="announcement-item">
            <h4>${escapeHTML(a.title)}</h4>
            <p>${escapeHTML(a.content)}</p>
            <small>${escapeHTML(a.date)}</small>
        </div>
    `).join('');
}

function renderUpcomingEvents() {
    const container = document.getElementById('upcoming-events');
    if (!container) return;

    if (state.upcomingEvents.length === 0) {
        container.innerHTML = '<div class="empty-state">No upcoming events available.</div>';
        return;
    }

    const sortedEvents = [...state.upcomingEvents].sort((a, b) => a.date.localeCompare(b.date));
    container.innerHTML = sortedEvents.map(event => `
        <div class="event-item">
            <span class="event-date">${escapeHTML(formatEventDate(event.date))}</span>
            <span class="event-title">${escapeHTML(event.title)}</span>
            <div class="event-actions">
                <button class="btn btn-sm btn-primary" onclick="editUpcomingEvent(${event.id})">Edit</button>
                <button class="btn btn-sm btn-danger" onclick="deleteUpcomingEvent(${event.id})">Delete</button>
            </div>
        </div>
    `).join('');
}

function formatEventDate(value) {
    if (!value) return '';

    const [year, month, day] = value.split('-').map(Number);
    if (!year || !month || !day) return value;

    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
    });
}

function loadStudentsPage() {
    renderStudentList();
}

function renderStudentList() {
    const container = document.getElementById('student-list');
    if (!container) return;
    
    container.innerHTML = state.students.map(student => `
        <tr>
            <td>${student.studentId}</td>
            <td>${student.name}</td>
            <td>${student.email}</td>
            <td>${student.major}</td>
            <td>${student.year}</td>
            <td><span class="status-badge status-${student.status}">${student.status}</span></td>
            <td class="actions">
                <button class="btn btn-sm btn-primary" onclick="editStudent('${student.studentId}')">Edit</button>
                <button class="btn btn-sm btn-danger" onclick="deleteStudent('${student.studentId}')">Delete</button>
            </td>
        </tr>
    `).join('');
}

function loadCoursesPage() {
    renderCourseList();
}

function renderCourseList() {
    const container = document.getElementById('course-list');
    if (!container) return;
    
    container.innerHTML = state.courses.map(course => {
        const lecturer = state.users.find(u => u.username === course.lecturerId);
        return `
            <tr>
                <td>${course.courseCode}</td>
                <td>${course.name}</td>
                <td>${course.credits}</td>
                <td>${course.semester}</td>
                <td>${lecturer ? lecturer.username : 'N/A'}</td>
                <td class="actions">
                    <button class="btn btn-sm btn-primary" onclick="editCourse(${course.id})">Edit</button>
                    <button class="btn btn-sm btn-danger" onclick="deleteCourse(${course.id})">Delete</button>
                </td>
            </tr>
        `;
    }).join('');
}

function loadGradesPage() {
    renderGradesTable();
}

function renderGradesTable() {
    const container = document.getElementById('grades-table');
    if (!container) return;

    if (state.grades.length === 0) {
        container.innerHTML = '<tr><td colspan="5" class="table-empty">No grade records found.</td></tr>';
        return;
    }
    
    container.innerHTML = state.grades.map(g => {
        const student = state.students.find(s => s.studentId === g.studentId);
        const course = state.courses.find(c => c.id === g.courseId);
        return `
            <tr>
                <td>${student ? student.name : 'N/A'}</td>
                <td>${course ? course.name : 'N/A'}</td>
                <td>${g.grade}</td>
                <td>${g.points}</td>
                <td class="actions">
                    <button class="btn btn-sm btn-danger" onclick="deleteGrade(${g.id})">Delete</button>
                </td>
            </tr>
        `;
    }).join('');
}

function loadAttendancePage() {
    renderAttendanceTable();
}

function renderAttendanceTable() {
    const container = document.getElementById('attendance-table');
    if (!container) return;

    if (state.attendance.length === 0) {
        container.innerHTML = '<tr><td colspan="5" class="table-empty">No attendance records found.</td></tr>';
        return;
    }
    
    container.innerHTML = state.attendance.map(a => {
        const student = state.students.find(s => s.studentId === a.studentId);
        const course = state.courses.find(c => c.id === a.courseId);
        return `
            <tr>
                <td>${student ? student.name : 'N/A'}</td>
                <td>${course ? course.name : 'N/A'}</td>
                <td>${a.date}</td>
                <td><span class="status-badge status-${a.status}">${a.status}</span></td>
                <td class="actions">
                    <button class="btn btn-sm btn-primary" onclick="editAttendance(${a.id})">Edit</button>
                    <button class="btn btn-sm btn-danger" onclick="deleteAttendance(${a.id})">Delete</button>
                </td>
            </tr>
        `;
    }).join('');
}

function loadAnnouncementsPage() {
    renderAnnouncementsList();
}

function renderAnnouncementsList() {
    const container = document.getElementById('announcements-list');
    if (!container) return;

    if (state.announcements.length === 0) {
        container.innerHTML = '<div class="empty-state">No announcements available.</div>';
        return;
    }
    
    container.innerHTML = state.announcements.map(a => `
        <div class="announcement-card">
            <div class="announcement-header">
                <h3>${escapeHTML(a.title)}</h3>
                <div class="announcement-actions">
                    <button class="btn btn-sm btn-primary" onclick="editAnnouncement(${a.id})">Edit</button>
                    <button class="btn btn-sm btn-danger" onclick="deleteAnnouncement(${a.id})">Delete</button>
                </div>
            </div>
            <p>${escapeHTML(a.content)}</p>
            <div class="announcement-meta">
                <span>By ${escapeHTML(a.author)}</span>
                <span>${escapeHTML(a.date)}</span>
            </div>
        </div>
    `).join('');
}

// ===== Modal Functionality =====
let currentModalForm = null;

function initModal() {
    const modalOverlay = document.getElementById('modal-overlay');
    const modalClose = document.querySelector('.modal-close');
    const modalCancel = document.querySelector('.modal-cancel');
    const modalConfirm = document.querySelector('.modal-confirm');
    
    // Close button (X)
    if (modalClose) {
        modalClose.addEventListener('click', closeModal);
    }
    
    // Cancel button
    if (modalCancel) {
        modalCancel.addEventListener('click', closeModal);
    }
    
    // Confirm button - handle form submission
    if (modalConfirm) {
        modalConfirm.addEventListener('click', function() {
            if (currentModalForm) {
                if (typeof currentModalForm.requestSubmit === 'function') {
                    currentModalForm.requestSubmit();
                    return;
                }

                const event = new Event('submit', { bubbles: true, cancelable: true });
                currentModalForm.dispatchEvent(event);
            }
        });
    }
    
    // Click outside to close
    if (modalOverlay) {
        modalOverlay.addEventListener('click', function(e) {
            if (e.target === modalOverlay) {
                closeModal();
            }
        });
    }
}

function openModal(content) {
    const modalOverlay = document.getElementById('modal-overlay');
    const modalBody = document.getElementById('modal-content');
    
    if (modalOverlay && modalBody) {
        modalBody.innerHTML = content;
        modalOverlay.classList.add('active');
    }
}

function closeModal() {
    const modalOverlay = document.getElementById('modal-overlay');
    if (modalOverlay) {
        modalOverlay.classList.remove('active');
    }

    currentModalForm = null;
}

// ===== Add Student Modal =====
function showAddStudentModal() {
    document.getElementById('modal-title').textContent = 'Add New Student';
    
    const content = `
        <form id="add-student-form">
            <div class="form-group">
                <label for="student-name">Name *</label>
                <input type="text" id="student-name" required>
            </div>
            <div class="form-group">
                <label for="student-email">Email *</label>
                <input type="email" id="student-email" required>
            </div>
            <div class="form-group">
                <label for="student-major">Major *</label>
                <input type="text" id="student-major" required>
            </div>
            <div class="form-group">
                <label for="student-year">Year *</label>
                <select id="student-year" required>
                    <option value="">Select Year</option>
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3</option>
                    <option value="4">4</option>
                </select>
            </div>
            <div class="form-group">
                <label for="student-status">Status *</label>
                <select id="student-status" required>
                    <option value="">Select Status</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                </select>
            </div>
        </form>
    `;
    
    openModal(content);
    
    currentModalForm = document.getElementById('add-student-form');
    currentModalForm.addEventListener('submit', handleAddStudent);
}

function handleAddStudent(e) {
    e.preventDefault();
    
    const name = document.getElementById('student-name').value;
    const email = document.getElementById('student-email').value;
    const major = document.getElementById('student-major').value;
    const year = parseInt(document.getElementById('student-year').value);
    const status = document.getElementById('student-status').value;
    
    const newStudent = {
        id: getNextNumericId(state.students),
        studentId: getNextStudentId(),
        name: name,
        englishName: name,
        email: email,
        major: major,
        year: year,
        status: status
    };
    
    state.students.push(newStudent);
    saveStudents();
    
    renderStudentList();
    closeModal();
    showNotification('Student added successfully!', 'success');
}

// ===== Add Course Modal =====
function showAddCourseModal() {
    document.getElementById('modal-title').textContent = 'Add New Course';
    
    const content = `
        <form id="add-course-form">
            <div class="form-group">
                <label for="course-code">Course Code *</label>
                <input type="text" id="course-code" required>
            </div>
            <div class="form-group">
                <label for="course-name">Course Name *</label>
                <input type="text" id="course-name" required>
            </div>
            <div class="form-group">
                <label for="course-credits">Credits *</label>
                <input type="number" id="course-credits" min="1" max="6" required>
            </div>
            <div class="form-group">
                <label for="course-semester">Semester *</label>
                <input type="text" id="course-semester" required>
            </div>
            <div class="form-group">
                <label for="course-lecturer">Lecturer *</label>
                <select id="course-lecturer" required>
                    <option value="">Select Lecturer</option>
                    ${getLecturerOptions()}
                </select>
            </div>
        </form>
    `;
    
    openModal(content);
    
    currentModalForm = document.getElementById('add-course-form');
    currentModalForm.addEventListener('submit', handleAddCourse);
}

function handleAddCourse(e) {
    e.preventDefault();
    
    const newCourse = {
        id: getNextNumericId(state.courses),
        courseCode: document.getElementById('course-code').value,
        name: document.getElementById('course-name').value,
        credits: parseInt(document.getElementById('course-credits').value),
        semester: document.getElementById('course-semester').value,
        lecturerId: document.getElementById('course-lecturer').value
    };
    
    state.courses.push(newCourse);
    saveCourses();
    
    renderCourseList();
    closeModal();
    showNotification('Course added successfully!', 'success');
}

// ===== Edit/Delete Functions =====
function editStudent(studentId) {
    const student = state.students.find(s => s.studentId === studentId);
    if (!student) return;
    
    document.getElementById('modal-title').textContent = 'Edit Student';
    
    const content = `
        <form id="edit-student-form">
            <input type="hidden" id="edit-student-id" value="${student.studentId}">
            <div class="form-group">
                <label for="edit-student-name">Name *</label>
                <input type="text" id="edit-student-name" value="${student.name}" required>
            </div>
            <div class="form-group">
                <label for="edit-student-email">Email *</label>
                <input type="email" id="edit-student-email" value="${student.email}" required>
            </div>
            <div class="form-group">
                <label for="edit-student-major">Major *</label>
                <input type="text" id="edit-student-major" value="${student.major}" required>
            </div>
            <div class="form-group">
                <label for="edit-student-year">Year *</label>
                <select id="edit-student-year" required>
                    <option value="1" ${student.year === 1 ? 'selected' : ''}>1</option>
                    <option value="2" ${student.year === 2 ? 'selected' : ''}>2</option>
                    <option value="3" ${student.year === 3 ? 'selected' : ''}>3</option>
                    <option value="4" ${student.year === 4 ? 'selected' : ''}>4</option>
                </select>
            </div>
            <div class="form-group">
                <label for="edit-student-status">Status *</label>
                <select id="edit-student-status" required>
                    <option value="active" ${student.status === 'active' ? 'selected' : ''}>Active</option>
                    <option value="inactive" ${student.status === 'inactive' ? 'selected' : ''}>Inactive</option>
                </select>
            </div>
        </form>
    `;
    
    openModal(content);
    
    currentModalForm = document.getElementById('edit-student-form');
    currentModalForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const idx = state.students.findIndex(s => s.studentId === studentId);
        if (idx === -1) return;
        
        state.students[idx].name = document.getElementById('edit-student-name').value;
        state.students[idx].email = document.getElementById('edit-student-email').value;
        state.students[idx].major = document.getElementById('edit-student-major').value;
        state.students[idx].year = parseInt(document.getElementById('edit-student-year').value);
        state.students[idx].status = document.getElementById('edit-student-status').value;
        
        saveStudents();
        renderStudentList();
        closeModal();
        showNotification('Student updated successfully!', 'success');
    });
}

function deleteStudent(studentId) {
    if (!confirm('Are you sure you want to delete this student?')) return;
    
    state.students = state.students.filter(s => s.studentId !== studentId);
    state.grades = state.grades.filter(grade => grade.studentId !== studentId);
    state.attendance = state.attendance.filter(record => record.studentId !== studentId);

    saveStudents();
    saveGrades();
    saveAttendance();
    renderStudentList();
    showNotification('Student deleted successfully!', 'success');
}

function editCourse(courseId) {
    const course = state.courses.find(c => c.id === courseId);
    if (!course) return;
    
    document.getElementById('modal-title').textContent = 'Edit Course';
    
    const content = `
        <form id="edit-course-form">
            <input type="hidden" id="edit-course-id" value="${course.id}">
            <div class="form-group">
                <label for="edit-course-code">Course Code *</label>
                <input type="text" id="edit-course-code" value="${course.courseCode}" required>
            </div>
            <div class="form-group">
                <label for="edit-course-name">Course Name *</label>
                <input type="text" id="edit-course-name" value="${course.name}" required>
            </div>
            <div class="form-group">
                <label for="edit-course-credits">Credits *</label>
                <input type="number" id="edit-course-credits" min="1" max="6" value="${course.credits}" required>
            </div>
            <div class="form-group">
                <label for="edit-course-semester">Semester *</label>
                <input type="text" id="edit-course-semester" value="${course.semester}" required>
            </div>
            <div class="form-group">
                <label for="edit-course-lecturer">Lecturer *</label>
                <select id="edit-course-lecturer" required>
                    ${getLecturerOptions(course.lecturerId)}
                </select>
            </div>
        </form>
    `;
    
    openModal(content);
    
    currentModalForm = document.getElementById('edit-course-form');
    currentModalForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const idx = state.courses.findIndex(c => c.id === courseId);
        if (idx === -1) return;
        
        state.courses[idx].courseCode = document.getElementById('edit-course-code').value;
        state.courses[idx].name = document.getElementById('edit-course-name').value;
        state.courses[idx].credits = parseInt(document.getElementById('edit-course-credits').value);
        state.courses[idx].semester = document.getElementById('edit-course-semester').value;
        state.courses[idx].lecturerId = document.getElementById('edit-course-lecturer').value;
        
        saveCourses();
        renderCourseList();
        closeModal();
        showNotification('Course updated successfully!', 'success');
    });
}

function deleteCourse(courseId) {
    if (!confirm('Are you sure you want to delete this course?')) return;
    
    state.courses = state.courses.filter(c => c.id !== courseId);
    state.grades = state.grades.filter(grade => grade.courseId !== courseId);
    state.attendance = state.attendance.filter(record => record.courseId !== courseId);

    saveCourses();
    saveGrades();
    saveAttendance();
    renderCourseList();
    showNotification('Course deleted successfully!', 'success');
}

function getGradePoints(grade) {
    const pointsMap = {
        'A+': 4.0,
        'A': 4.0,
        'A-': 3.7,
        'B+': 3.3,
        'B': 3.0,
        'B-': 2.7,
        'C+': 2.3,
        'C': 2.0,
        'C-': 1.7,
        'D': 1.0,
        'F': 0.0
    };

    return pointsMap[grade] ?? 0;
}

function showAddGradeModal() {
    if (state.students.length === 0 || state.courses.length === 0) {
        showNotification('Add at least one student and one course first.', 'error');
        return;
    }

    document.getElementById('modal-title').textContent = 'Add Grade';

    const studentOptions = state.students.map(student => `
        <option value="${student.studentId}">${student.studentId} - ${student.name}</option>
    `).join('');

    const courseOptions = state.courses.map(course => `
        <option value="${course.id}">${course.courseCode} - ${course.name}</option>
    `).join('');

    const content = `
        <form id="add-grade-form">
            <div class="form-group">
                <label for="grade-student">Student *</label>
                <select id="grade-student" required>${studentOptions}</select>
            </div>
            <div class="form-group">
                <label for="grade-course">Course *</label>
                <select id="grade-course" required>${courseOptions}</select>
            </div>
            <div class="form-group">
                <label for="grade-letter">Grade *</label>
                <select id="grade-letter" required>
                    <option value="A+">A+</option>
                    <option value="A">A</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B">B</option>
                    <option value="B-">B-</option>
                    <option value="C+">C+</option>
                    <option value="C">C</option>
                    <option value="C-">C-</option>
                    <option value="D">D</option>
                    <option value="F">F</option>
                </select>
            </div>
        </form>
    `;

    openModal(content);

    currentModalForm = document.getElementById('add-grade-form');
    currentModalForm.addEventListener('submit', handleAddGrade);
}

function handleAddGrade(e) {
    e.preventDefault();

    const studentId = document.getElementById('grade-student').value;
    const courseId = parseInt(document.getElementById('grade-course').value, 10);
    const grade = document.getElementById('grade-letter').value;

    const existingGrade = state.grades.find(item => item.studentId === studentId && item.courseId === courseId);
    if (existingGrade) {
        showNotification('This student already has a grade for the selected course.', 'error');
        return;
    }

    state.grades.push({
        id: getNextNumericId(state.grades),
        studentId: studentId,
        courseId: courseId,
        grade: grade,
        points: getGradePoints(grade)
    });

    saveGrades();
    renderGradesTable();
    closeModal();
    showNotification('Grade added successfully!', 'success');
}

function deleteGrade(gradeId) {
    if (!confirm('Are you sure you want to delete this grade record?')) return;

    state.grades = state.grades.filter(grade => grade.id !== gradeId);
    saveGrades();
    renderGradesTable();
    showNotification('Grade deleted successfully!', 'success');
}

function showAddAttendanceModal() {
    if (state.students.length === 0 || state.courses.length === 0) {
        showNotification('Add at least one student and one course first.', 'error');
        return;
    }

    document.getElementById('modal-title').textContent = 'Add Attendance';
    openModal(getAttendanceFormContent());

    currentModalForm = document.getElementById('attendance-form');
    currentModalForm.addEventListener('submit', handleAddAttendance);
}

function handleAddAttendance(e) {
    e.preventDefault();

    const studentId = document.getElementById('attendance-student').value;
    const courseId = parseInt(document.getElementById('attendance-course').value, 10);
    const date = document.getElementById('attendance-date').value;
    const status = document.getElementById('attendance-status').value;

    const existingRecord = state.attendance.find(record =>
        record.studentId === studentId &&
        record.courseId === courseId &&
        record.date === date
    );

    if (existingRecord) {
        showNotification('Attendance for this student, course, and date already exists.', 'error');
        return;
    }

    state.attendance.push({
        id: getNextNumericId(state.attendance),
        studentId: studentId,
        courseId: courseId,
        date: date,
        status: status
    });

    saveAttendance();
    renderAttendanceTable();
    closeModal();
    showNotification('Attendance added successfully!', 'success');
}

function getAttendanceFormContent(attendanceRecord = null) {
    const selectedStudentId = attendanceRecord ? attendanceRecord.studentId : '';
    const selectedCourseId = attendanceRecord ? String(attendanceRecord.courseId) : '';
    const selectedDate = attendanceRecord ? attendanceRecord.date : '';
    const selectedStatus = attendanceRecord ? attendanceRecord.status : 'present';

    const studentOptions = state.students.map(student => `
        <option value="${student.studentId}" ${student.studentId === selectedStudentId ? 'selected' : ''}>
            ${student.studentId} - ${student.name}
        </option>
    `).join('');

    const courseOptions = state.courses.map(course => `
        <option value="${course.id}" ${String(course.id) === selectedCourseId ? 'selected' : ''}>
            ${course.courseCode} - ${course.name}
        </option>
    `).join('');

    return `
        <form id="attendance-form">
            <div class="form-group">
                <label for="attendance-student">Student *</label>
                <select id="attendance-student" required>${studentOptions}</select>
            </div>
            <div class="form-group">
                <label for="attendance-course">Course *</label>
                <select id="attendance-course" required>${courseOptions}</select>
            </div>
            <div class="form-group">
                <label for="attendance-date">Date *</label>
                <input type="date" id="attendance-date" value="${selectedDate}" required>
            </div>
            <div class="form-group">
                <label for="attendance-status">Status *</label>
                <select id="attendance-status" required>
                    <option value="present" ${selectedStatus === 'present' ? 'selected' : ''}>Present</option>
                    <option value="absent" ${selectedStatus === 'absent' ? 'selected' : ''}>Absent</option>
                    <option value="late" ${selectedStatus === 'late' ? 'selected' : ''}>Late</option>
                </select>
            </div>
        </form>
    `;
}

function editAttendance(attendanceId) {
    const attendanceRecord = state.attendance.find(record => record.id === attendanceId);
    if (!attendanceRecord) return;

    document.getElementById('modal-title').textContent = 'Edit Attendance';
    openModal(getAttendanceFormContent(attendanceRecord));

    currentModalForm = document.getElementById('attendance-form');
    currentModalForm.addEventListener('submit', function(e) {
        handleEditAttendance(e, attendanceId);
    });
}

function handleEditAttendance(e, attendanceId) {
    e.preventDefault();

    const attendanceRecord = state.attendance.find(record => record.id === attendanceId);
    if (!attendanceRecord) return;

    const studentId = document.getElementById('attendance-student').value;
    const courseId = parseInt(document.getElementById('attendance-course').value, 10);
    const date = document.getElementById('attendance-date').value;
    const status = document.getElementById('attendance-status').value;

    const existingRecord = state.attendance.find(record =>
        record.id !== attendanceId &&
        record.studentId === studentId &&
        record.courseId === courseId &&
        record.date === date
    );

    if (existingRecord) {
        showNotification('Attendance for this student, course, and date already exists.', 'error');
        return;
    }

    attendanceRecord.studentId = studentId;
    attendanceRecord.courseId = courseId;
    attendanceRecord.date = date;
    attendanceRecord.status = status;

    saveAttendance();
    renderAttendanceTable();
    closeModal();
    showNotification('Attendance updated successfully!', 'success');
}

// ===== Upcoming Events Modal =====
function getUpcomingEventFormContent(event = null) {
    const title = event ? escapeHTML(event.title) : '';
    const date = event ? escapeHTML(event.date) : '';

    return `
        <form id="upcoming-event-form">
            <div class="form-group">
                <label for="event-title">Event Title *</label>
                <input type="text" id="event-title" value="${title}" required>
            </div>
            <div class="form-group">
                <label for="event-date">Event Date *</label>
                <input type="date" id="event-date" value="${date}" required>
            </div>
        </form>
    `;
}

function showAddUpcomingEventModal() {
    document.getElementById('modal-title').textContent = 'Add Upcoming Event';
    openModal(getUpcomingEventFormContent());

    currentModalForm = document.getElementById('upcoming-event-form');
    currentModalForm.addEventListener('submit', handleAddUpcomingEvent);
}

function handleAddUpcomingEvent(e) {
    e.preventDefault();

    const title = document.getElementById('event-title').value;
    const date = document.getElementById('event-date').value;

    state.upcomingEvents.push({
        id: getNextNumericId(state.upcomingEvents),
        title: title,
        date: date
    });

    saveUpcomingEvents();
    renderUpcomingEvents();
    closeModal();
    showNotification('Upcoming event added successfully!', 'success');
}

function editUpcomingEvent(eventId) {
    const event = state.upcomingEvents.find(item => item.id === eventId);
    if (!event) return;

    document.getElementById('modal-title').textContent = 'Edit Upcoming Event';
    openModal(getUpcomingEventFormContent(event));

    currentModalForm = document.getElementById('upcoming-event-form');
    currentModalForm.addEventListener('submit', function(e) {
        handleEditUpcomingEvent(e, eventId);
    });
}

function handleEditUpcomingEvent(e, eventId) {
    e.preventDefault();

    const event = state.upcomingEvents.find(item => item.id === eventId);
    if (!event) return;

    event.title = document.getElementById('event-title').value;
    event.date = document.getElementById('event-date').value;

    saveUpcomingEvents();
    renderUpcomingEvents();
    closeModal();
    showNotification('Upcoming event updated successfully!', 'success');
}

function deleteUpcomingEvent(eventId) {
    if (!confirm('Are you sure you want to delete this event?')) return;

    state.upcomingEvents = state.upcomingEvents.filter(item => item.id !== eventId);
    saveUpcomingEvents();
    renderUpcomingEvents();
    showNotification('Upcoming event deleted successfully!', 'success');
}

function deleteAttendance(attendanceId) {
    if (!confirm('Are you sure you want to delete this attendance record?')) return;

    state.attendance = state.attendance.filter(record => record.id !== attendanceId);
    saveAttendance();
    renderAttendanceTable();
    showNotification('Attendance deleted successfully!', 'success');
}

function deleteAnnouncement(announcementId) {
    if (!confirm('Are you sure you want to delete this announcement?')) return;

    state.announcements = state.announcements.filter(announcement => announcement.id !== announcementId);
    saveAnnouncements();
    renderAnnouncementsList();
    renderRecentAnnouncements();
    showNotification('Announcement deleted successfully!', 'success');
}

// ===== Logout =====
function initLogout() {
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }
}

function handleLogout() {
    state.currentUser = null;
    state.currentPage = 'dashboard';
    
    document.getElementById('app-container').classList.remove('active');
    document.getElementById('login-page').classList.add('active');
    closeSidebar();
    
    document.getElementById('username').value = '';
    document.getElementById('password').value = '';
    renderCurrentUserInfo();
    
    showNotification('Logged out successfully', 'success');
}

// ===== Notifications =====
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('show');
    }, 10);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// ===== Search Functionality =====
function searchStudents(query) {
    if (!query) {
        renderStudentList();
        return;
    }
    
    const filtered = state.students.filter(s => 
        s.name.toLowerCase().includes(query.toLowerCase()) ||
        s.studentId.toLowerCase().includes(query.toLowerCase()) ||
        s.email.toLowerCase().includes(query.toLowerCase())
    );
    
    const container = document.getElementById('student-list');
    if (container) {
        container.innerHTML = filtered.map(student => `
            <tr>
                <td>${student.studentId}</td>
                <td>${student.name}</td>
                <td>${student.email}</td>
                <td>${student.major}</td>
                <td>${student.year}</td>
                <td><span class="status-badge status-${student.status}">${student.status}</span></td>
                <td class="actions">
                    <button class="btn btn-sm btn-primary" onclick="editStudent('${student.studentId}')">Edit</button>
                    <button class="btn btn-sm btn-danger" onclick="deleteStudent('${student.studentId}')">Delete</button>
                </td>
            </tr>
        `).join('');
    }
}

// ===== Announcement Modal =====
function getAnnouncementFormContent(announcement = null) {
    const title = announcement ? escapeHTML(announcement.title) : '';
    const content = announcement ? escapeHTML(announcement.content) : '';

    return `
        <form id="announcement-form">
            <div class="form-group">
                <label for="announcement-title">Title *</label>
                <input type="text" id="announcement-title" value="${title}" required>
            </div>
            <div class="form-group">
                <label for="announcement-content">Content *</label>
                <textarea id="announcement-content" rows="4" required>${content}</textarea>
            </div>
        </form>
    `;
}

function showNewAnnouncementModal() {
    document.getElementById('modal-title').textContent = 'New Announcement';
    openModal(getAnnouncementFormContent());

    currentModalForm = document.getElementById('announcement-form');
    currentModalForm.addEventListener('submit', handleNewAnnouncement);
}

function handleNewAnnouncement(e) {
    e.preventDefault();
    
    const title = document.getElementById('announcement-title').value;
    const contentText = document.getElementById('announcement-content').value;
    const date = getLocalISODate();
    
    const newAnnouncement = {
        id: getNextNumericId(state.announcements),
        title: title,
        content: contentText,
        date: date,
        author: state.currentUser?.username || 'Admin'
    };
    
    state.announcements.push(newAnnouncement);
    saveAnnouncements();
    
    renderAnnouncementsList();
    renderRecentAnnouncements();
    closeModal();
    showNotification('Announcement posted successfully!', 'success');
}

function editAnnouncement(announcementId) {
    const announcement = state.announcements.find(item => item.id === announcementId);
    if (!announcement) return;

    document.getElementById('modal-title').textContent = 'Edit Announcement';
    openModal(getAnnouncementFormContent(announcement));

    currentModalForm = document.getElementById('announcement-form');
    currentModalForm.addEventListener('submit', function(e) {
        handleEditAnnouncement(e, announcementId);
    });
}

function handleEditAnnouncement(e, announcementId) {
    e.preventDefault();

    const announcement = state.announcements.find(item => item.id === announcementId);
    if (!announcement) return;

    announcement.title = document.getElementById('announcement-title').value;
    announcement.content = document.getElementById('announcement-content').value;
    announcement.date = getLocalISODate();

    saveAnnouncements();
    renderAnnouncementsList();
    renderRecentAnnouncements();
    closeModal();
    showNotification('Announcement updated successfully!', 'success');
}

// Make functions globally accessible
window.showAddStudentModal = showAddStudentModal;
window.showAddCourseModal = showAddCourseModal;
window.showAddGradeModal = showAddGradeModal;
window.showAddAttendanceModal = showAddAttendanceModal;
window.showNewAnnouncementModal = showNewAnnouncementModal;
window.showAddUpcomingEventModal = showAddUpcomingEventModal;
window.editAnnouncement = editAnnouncement;
window.editAttendance = editAttendance;
window.editUpcomingEvent = editUpcomingEvent;
window.editStudent = editStudent;
window.deleteStudent = deleteStudent;
window.editCourse = editCourse;
window.deleteCourse = deleteCourse;
window.deleteGrade = deleteGrade;
window.deleteAttendance = deleteAttendance;
window.deleteAnnouncement = deleteAnnouncement;
window.deleteUpcomingEvent = deleteUpcomingEvent;
