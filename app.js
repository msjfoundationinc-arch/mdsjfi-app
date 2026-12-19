/* ============================================================
   Montessori de San Jose Foundation Inc.
   Student Database — Core Application Logic
   ============================================================ */

function escHtml(str) {
    if (!str && str !== 0) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}
const escapeHtml = escHtml;
window.escHtml = escHtml;
window.escapeHtml = escHtml;

function formatNumber(num) {
    const n = Number(num);
    if (isNaN(n)) return '0.00';
    return n.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
window.formatNumber = formatNumber;

const DB_KEY = 'mdsj_students';
const SESSION_KEY = 'mdsj_session';
const ROWS_PER_PAGE = 15;
const DEFAULT_BASE_TUITION = 13000;

const USERS = [
    {
        id: "admin",
        username: "admin",
        email: "president@mdsjfi.edu.ph",
        password: "admin123",
        displayName: "NI\u00D1O ALOYSIUS B. COLEGADO",
        role: "School President",
        department: "Administration",
        avatar: "president-avatar.jpg"
    },
    {
        id: "registrar",
        username: "registrar",
        email: "registrar@mdsjfi.edu.ph",
        password: "mdsjfiregistrar",
        displayName: "CARRELLE B. COLEGADO",
        role: "Registrar / In-Charge, Accounting",
        department: "Registrar & Accounting Office",
        avatar: "registrar-avatar.jpg"
    },
    {
        id: "emp-t001",
        empId: "EMP-T001",
        employeeNo: "T001",
        username: "resteban",
        email: "r.esteban@mdsjfi.edu.ph",
        aliases: ["t001", "emp-t001", "EMP-T001", "T001"],
        password: "mdsjfi_t001",
        displayName: "ROSABELYN R. ESTEBAN",
        role: "Faculty / Class Adviser",
        department: "Junior High School Faculty",
        position: "AP Teacher",
        avatar: "t001-avatar.jpg"
    },
    {
        id: "emp-t002",
        empId: "EMP-T002",
        employeeNo: "T002",
        username: "mbarel",
        email: "m.barel@mdsjfi.edu.ph",
        aliases: ["t002", "emp-t002", "EMP-T002", "T002"],
        password: "mdsjfi_t002",
        displayName: "MICA MAE B. BAREL",
        role: "Faculty / Class Adviser",
        department: "Junior High School Faculty",
        position: "Science, MAPEH & ESP Teacher",
        avatar: "t002-avatar.jpg"
    },
    {
        id: "emp-t004",
        empId: "EMP-T004",
        employeeNo: "T004",
        username: "lbartolo",
        email: "l.bartolo@mdsjfi.edu.ph",
        aliases: ["t004", "emp-t004", "EMP-T004", "T004"],
        password: "mdsjfi_t004",
        displayName: "LUCKY IRICH M. BARTOLO",
        role: "Faculty / Class Adviser",
        department: "Junior High School Faculty",
        position: "TLE, ESP & MAPEH Teacher",
        avatar: "t004-avatar.jpg"
    },
    {
        id: "emp-t005",
        empId: "EMP-T005",
        employeeNo: "T005",
        username: "gaguilana",
        email: "g.aguilana@mdsjfi.edu.ph",
        aliases: ["t005", "emp-t005", "EMP-T005", "T005"],
        password: "mdsjfi_t005",
        displayName: "GENELYN P. AGUILANA",
        role: "Faculty / Class Adviser",
        department: "Junior High School Faculty",
        position: "Filipino & ESP Teacher",
        avatar: "t005-avatar.jpg"
    },
    {
        id: "emp-t006",
        empId: "EMP-T006",
        employeeNo: "T006",
        username: "rasong",
        email: "r.asong@mdsjfi.edu.ph",
        aliases: ["t006", "emp-t006", "EMP-T006", "T006"],
        password: "mdsjfi_t006",
        displayName: "REA MEA M. ASONG",
        role: "Faculty / Class Adviser",
        department: "Junior High School Faculty",
        position: "English & ESP Teacher",
        avatar: "t006-avatar.jpg"
    },
    {
        id: "emp-t007",
        empId: "EMP-T007",
        employeeNo: "T007",
        username: "mfabrigas",
        email: "m.fabrigas@mdsjfi.edu.ph",
        aliases: ["t007", "emp-t007", "EMP-T007", "T007"],
        password: "mdsjfi_t007",
        displayName: "MARA LYKKA G. FABRIGAS",
        role: "Faculty / Class Adviser",
        department: "Junior High School Faculty",
        position: "Math & MAPEH Teacher",
        avatar: "t007-avatar.jpg"
    },
    {
        id: "emp-t008",
        empId: "EMP-T008",
        employeeNo: "T008",
        username: "gcansuncad",
        email: "principal@mdsjfi.edu.ph",
        aliases: ["t008", "emp-t008", "EMP-T008", "T008", "principal"],
        password: "mdsjfi_t008",
        displayName: "GANITO P. CANSUNCAD",
        role: "School Principal / Academic Head",
        department: "School Administration & Faculty",
        position: "School Principal",
        avatar: "principal-avatar.jpg"
    },
    {
        id: "auditor",
        username: "auditor",
        email: "auditor@mdsjfi.edu.ph",
        password: "audit",
        displayName: "SCHOOL AUDITOR",
        role: "Auditor",
        department: "Audit & Compliance Office",
        avatar: ""
    }
];

let students = [];
let currentPage = 1;
let sortField = 'lastName';
let sortDir = 'asc';
let currentViewId = null;
let currentSOAStudentId = null;
let currentSOAMode = 'view';
let gradeChart = null;
let genderChart = null;
let deleteTargetId = null;
window.deleteTargetId = null;
let currentUser = null;
let currentSchoolYear = '2026-2027';

const GRADE_SECTIONS = {
    '7': 'Jade',
    '8': 'Diamond',
    '9': 'Gold',
    '10': 'Amber'
};
window.GRADE_SECTIONS = GRADE_SECTIONS;

// ======================== DASHBOARD QUICK ACCESS SEARCH & LAUNCHER ========================

const DASHBOARD_QUICK_ACTIONS = [
    {
        id: 'soa',
        name: 'Statement of Account (SOA)',
        category: 'Financial & Accounting',
        keywords: 'statement account financial ledger billing tuition fees payment soa balance print summary',
        icon: 'fas fa-file-invoice-dollar',
        color: '#0284c7',
        action: () => navigateTo('soa')
    },
    {
        id: 'print-financial-summary',
        name: 'Print Financial Summary (SOA)',
        category: 'Financial & Accounting',
        keywords: 'print financial summary soa statement account ledger report signatories carrelle nino',
        icon: 'fas fa-print',
        color: '#0284c7',
        action: () => printSOAPageSummary()
    },
    {
        id: 'cash-flow',
        name: 'Daily Cash In & Out Flow',
        category: 'Financial & Accounting',
        keywords: 'daily cash in out flow register income expense collections transactions disbursement receipt delete',
        icon: 'fas fa-cash-register',
        color: '#16a34a',
        action: () => navigateTo('cash-flow')
    },
    {
        id: 'clearance',
        name: 'Student Clearance (Examination)',
        category: 'Academic & Examination',
        keywords: 'student clearance examination exam permit quarter testing assessment approval partial payment',
        icon: 'fas fa-clipboard-check',
        color: '#d97706',
        action: () => navigateTo('clearance')
    },
    {
        id: 'promissory',
        name: 'Promissory Notes & Granted Overrides',
        category: 'Academic & Examination',
        keywords: 'promissory note granted overrides exception partial payment countdown exam clearance remaining days',
        icon: 'fas fa-handshake',
        color: '#8b5cf6',
        action: () => { navigateTo('clearance'); switchClearanceSubTab('promissory'); }
    },
    {
        id: 'payroll',
        name: 'Faculty & Staff Payroll',
        category: 'Human Resources & Compensation',
        keywords: 'payroll faculty staff salary 8000 363.60 daily rate compensation 15th 30th days attended remarks payslip',
        icon: 'fas fa-money-check-alt',
        color: '#059669',
        action: () => navigateTo('payroll')
    },
    {
        id: 'teachers',
        name: 'Teachers & Faculty Directory',
        category: 'Human Resources & Academics',
        keywords: 'teachers faculty directory roster profiles photos subjects load teacher assignment credentials principal',
        icon: 'fas fa-chalkboard-teacher',
        color: '#2563eb',
        action: () => navigateTo('teachers')
    },
    {
        id: 'face-recognition',
        name: 'Facial Attendance Terminal',
        category: 'Attendance & Biometrics',
        keywords: 'face webcam facial recognition attendance biometric log in out camera terminal check in student teacher faculty',
        icon: 'fas fa-camera',
        color: '#0284c7',
        action: () => navigateTo('face-recognition')
    },
    {
        id: 'grade7',
        name: 'Grade 7 Students Roster',
        category: 'Learner Cohorts',
        keywords: 'grade 7 seven jade junior high enrollees class list',
        icon: 'fas fa-layer-group',
        color: '#0891b2',
        action: () => navigateTo('grade7')
    },
    {
        id: 'grade8',
        name: 'Grade 8 Students Roster',
        category: 'Learner Cohorts',
        keywords: 'grade 8 eight ruby junior high enrollees class list',
        icon: 'fas fa-layer-group',
        color: '#0891b2',
        action: () => navigateTo('grade8')
    },
    {
        id: 'grade9',
        name: 'Grade 9 Students Roster',
        category: 'Learner Cohorts',
        keywords: 'grade 9 nine sapphire junior high enrollees class list',
        icon: 'fas fa-layer-group',
        color: '#0891b2',
        action: () => navigateTo('grade9')
    },
    {
        id: 'grade10',
        name: 'Grade 10 Students Roster',
        category: 'Learner Cohorts',
        keywords: 'grade 10 ten diamond junior high enrollees class list completer finisher',
        icon: 'fas fa-layer-group',
        color: '#0891b2',
        action: () => navigateTo('grade10')
    },
    {
        id: 'students',
        name: 'All Enrolled Learners Database',
        category: 'Learner Records',
        keywords: 'all students learners enrolled database list directory masterlist 49 active',
        icon: 'fas fa-users',
        color: '#0b2545',
        action: () => navigateTo('students')
    },
    {
        id: 'add-student',
        name: 'Enroll New Learner',
        category: 'Admissions & Enrollment',
        keywords: 'enroll new student register admission encode learner profile photo upload',
        icon: 'fas fa-user-plus',
        color: '#15803d',
        action: () => openEnrollStudentTab()
    },
    {
        id: 'activities',
        name: 'Current Activities & Audit Trail',
        category: 'System Logs',
        keywords: 'current activities audit trail log history actions user events timestamp refresh',
        icon: 'fas fa-history',
        color: '#475569',
        action: () => navigateTo('activities')
    },
    {
        id: 'promote',
        name: 'Advance / Promote to Next S.Y.',
        category: 'Academic Advancement',
        keywords: 'advance promote next school year roll over graduation step up promotion batch',
        icon: 'fas fa-graduation-cap',
        color: '#7c3aed',
        action: () => navigateTo('promote')
    },
    {
        id: 'alumni',
        name: 'JHS Finisher / Alumni Directory',
        category: 'Alumni Registry',
        keywords: 'jhs finisher alumni graduates completers directory historical records diploma',
        icon: 'fas fa-award',
        color: '#b45309',
        action: () => navigateTo('alumni')
    },
    {
        id: 'archive',
        name: 'Archived Student Records',
        category: 'Records Management',
        keywords: 'archive archived soft deleted restored records repository restore purge',
        icon: 'fas fa-archive',
        color: '#64748b',
        action: () => navigateTo('archive')
    }
];

function initDashboardQuickSearch() {
    const grid = document.getElementById('dashboardQuickLinksGrid');
    if (grid) {
        grid.innerHTML = '';
        grid.style.display = 'none';
    }
}

function filterDashboardQuickLinks(query) {
    const q = (query || '').toLowerCase().trim();
    const clearBtn = document.getElementById('btnClearDashboardQuickSearch');
    if (clearBtn) clearBtn.style.display = q ? 'block' : 'none';

    const grid = document.getElementById('dashboardQuickLinksGrid');
    if (!grid) return;

    if (!q) {
        grid.innerHTML = '';
        grid.style.display = 'none';
        return;
    }

    const filtered = DASHBOARD_QUICK_ACTIONS.filter(item => {
        if (typeof isTeacher === 'function' && isTeacher()) {
            const allowed = ['dashboard', 'students', 'clearance', 'teachers', 'grade7', 'grade8', 'grade9', 'grade10'];
            if (!allowed.includes(item.id)) return false;
        }
        const text = `${item.name} ${item.category} ${item.keywords}`.toLowerCase();
        return text.includes(q);
    });

    grid.style.display = 'flex';
    renderDashboardQuickLinks(filtered, q);
}

function clearDashboardQuickSearch() {
    const input = document.getElementById('dashboardQuickSearchInput');
    if (input) input.value = '';
    const clearBtn = document.getElementById('btnClearDashboardQuickSearch');
    if (clearBtn) clearBtn.style.display = 'none';
    const grid = document.getElementById('dashboardQuickLinksGrid');
    if (grid) {
        grid.innerHTML = '';
        grid.style.display = 'none';
    }
}

function renderDashboardQuickLinks(items, query = '') {
    const grid = document.getElementById('dashboardQuickLinksGrid');
    if (!grid) return;

    if (!items || items.length === 0) {
        grid.innerHTML = `
            <div style="width: 100%; padding: 12px; background: rgba(255,255,255,0.08); border-radius: 8px; font-size: 0.85rem; color: #cbd5e1; text-align: center;">
                <i class="fas fa-search" style="margin-right: 6px; color: #94a3b8;"></i> No quick action modules found matching "<strong>${escapeHtml(query)}</strong>".
            </div>
        `;
        return;
    }

    grid.innerHTML = items.map(item => `
        <div class="quick-link-tile" 
            onclick="executeDashboardQuickAction('${item.id}')" 
            title="Open ${escapeHtml(item.name)} (${escapeHtml(item.category)})"
            style="display:flex; align-items:center; gap:8px; padding:7px 12px; background:rgba(255,255,255,0.12); border-radius:8px; cursor:pointer; transition:all 0.15s ease; border:1px solid rgba(255,255,255,0.18); font-size:0.83rem; font-weight:600; color:#fff;">
            <i class="${item.icon}" style="color:${item.color}; font-size:0.95rem;"></i>
            <span>${escapeHtml(item.name)}</span>
        </div>
    `).join('');
}

function executeDashboardQuickAction(actionId) {
    const item = DASHBOARD_QUICK_ACTIONS.find(a => a.id === actionId);
    if (item && typeof item.action === 'function') {
        item.action();
    }
}
window.realExecuteDashboardQuickAction = executeDashboardQuickAction;
window.executeDashboardQuickAction = executeDashboardQuickAction;
window.DASHBOARD_QUICK_ACTIONS = DASHBOARD_QUICK_ACTIONS;
window.initDashboardQuickSearch = initDashboardQuickSearch;
window.filterDashboardQuickLinks = filterDashboardQuickLinks;
window.clearDashboardQuickSearch = clearDashboardQuickSearch;
window.renderDashboardQuickLinks = renderDashboardQuickLinks;

function handleGradeLevelChange(val) {
    const secInput = document.getElementById('section');
    if (secInput && val && GRADE_SECTIONS[val]) {
        secInput.value = GRADE_SECTIONS[val];
    }
    const finisherGroup = document.getElementById('jhsFinisherGroup');
    const finisherCheck = document.getElementById('isJhsFinisher');
    if (finisherGroup) {
        if (String(val) === '10') {
            finisherGroup.style.display = 'block';
            const statusVal = (document.getElementById('enrollmentStatus')?.value || '').toLowerCase();
            if (statusVal === 'graduated' || statusVal === 'completed') {
                if (finisherCheck) finisherCheck.checked = true;
            }
        } else {
            finisherGroup.style.display = 'none';
            if (finisherCheck) finisherCheck.checked = false;
        }
    }
}
window.handleGradeLevelChange = handleGradeLevelChange;

// Sample document placeholders
const SAMPLE_DOC_DATA = 'data:application/pdf;base64,JVBERi0xLjQKJcTl8uXrp/Og0MTGCjQgMCBvYmoKPDwKL0ZpbHRlciAvRmxhdGVEZWNvZGUKL0xlbmd0aCA0Mg==Cj4+CnN0cmVhbQp4nGNgYGBkYGdgYWBiYAgAQwEAADoAPQplbmRzdHJlYW0KZW5kb2JqCg==';
const SAMPLE_SIG_DATA = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMDAiIGhlaWdodD0iNjAiPjxwYXRoIGQ9Ik0gMTAgMzUgUSA0MCAxMCA3MCAzMCBUIDEzMCAyNSBUIDE5MCAzNSIgc3Ryb2tlPSIjMWUzYThhIiBzdHJva2Utd2lkdGg9IjIuNSIgZmlsbD0ibm9uZSIvPjwvc3ZnPg==';

function isValidSignatureString(sig) {
    if (!sig || typeof sig !== 'string') return false;
    const clean = sig.trim();
    if (!clean || clean === 'null' || clean === 'undefined' || clean === '[object Object]') return false;
    if (clean.startsWith('data:image/')) return true;
    if (clean.startsWith('http://') || clean.startsWith('https://') || clean.startsWith('/api/') || clean.startsWith('blob:') || clean.startsWith('.')) return true;
    return false;
}
window.isValidSignatureString = isValidSignatureString;

function getCurrentUser() {
    if (currentUser && currentUser.username) return currentUser;
    if (window.currentUser && window.currentUser.username) {
        currentUser = window.currentUser;
        return currentUser;
    }
    try {
        const raw = sessionStorage.getItem('mdsj_session') || sessionStorage.getItem('mdsj_user');
        if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && parsed.username) {
                currentUser = parsed;
                window.currentUser = parsed;
                try {
                    sessionStorage.setItem('mdsj_session', raw);
                    sessionStorage.setItem('mdsj_user', raw);
                    localStorage.removeItem('mdsj_session');
                    localStorage.removeItem('mdsj_user');
                    localStorage.removeItem('currentUser');
                    localStorage.removeItem('mdsj_currentUser');
                } catch(e) {}
                return parsed;
            }
        }
    } catch(e) {}
    return null;
}
window.getCurrentUser = getCurrentUser;

function isAdmin() {
    const u = getCurrentUser();
    if (!u) return false;
    const un = (u.username || '').toLowerCase();
    const r = (u.role || '').toLowerCase();
    return un === 'admin' || r.includes('president') || r.includes('administrator');
}
window.isAdmin = isAdmin;

function isRegistrar() {
    const u = getCurrentUser();
    if (!u) return false;
    const un = (u.username || '').toLowerCase();
    const r = (u.role || '').toLowerCase();
    return un === 'registrar' || r.includes('registrar');
}
window.isRegistrar = isRegistrar;

function isTeacher() {
    if (typeof canCurrentUserEditAllTabs === 'function' && canCurrentUserEditAllTabs()) return false;
    const u = getCurrentUser();
    if (!u) return false;
    const un = (u.username || '').toLowerCase();
    const r = (u.role || '').toLowerCase();
    return un === 'teacher' || r.includes('teacher') || r.includes('faculty');
}
window.isTeacher = isTeacher;

function isOwnTeacherProfile(emp) {
    if (!emp) return false;
    const u = (typeof getCurrentUser === 'function') ? getCurrentUser() : null;
    if (!u) return false;
    const norm = v => String(v || '').trim().toLowerCase();
    const uEmpId = norm(u.empId);
    const uEmpNo = norm(u.employeeNo);
    const uId = norm(u.id);
    const uName = norm(u.displayName);
    const eId = norm(emp.id);
    const eNo = norm(emp.employeeNo);
    const eName = norm(emp.name);
    if (uEmpId && eId && uEmpId === eId) return true;
    if (uEmpNo && eNo && uEmpNo === eNo) return true;
    if (uId && eId && uId === eId) return true;
    if (Array.isArray(u.aliases)) {
        const aliasSet = u.aliases.map(norm);
        if ((eId && aliasSet.includes(eId)) || (eNo && aliasSet.includes(eNo))) return true;
    }
    if (uName && eName && uName === eName) return true;
    return false;
}
window.isOwnTeacherProfile = isOwnTeacherProfile;

function isAuditor() {
    if (typeof canCurrentUserEditAllTabs === 'function' && canCurrentUserEditAllTabs()) return false;
    if (typeof canCurrentUserViewAllTabs === 'function' && canCurrentUserViewAllTabs()) return true;
    const u = getCurrentUser();
    if (!u) return false;
    const un = (u.username || '').toLowerCase();
    const r = (u.role || '').toLowerCase();
    return un === 'auditor' || r.includes('auditor');
}
window.isAuditor = isAuditor;

function guardAuditorReadOnly(actionLabel = 'modifying or editing records') {
    if (typeof isAuditor === 'function' && isAuditor()) {
        if (typeof showToast === 'function') {
            showToast(`Read-Only Auditor Account: Viewing all tabs and exporting data is enabled, but ${actionLabel} is restricted.`, 'warning');
        }
        return true;
    }
    return false;
}
window.guardAuditorReadOnly = guardAuditorReadOnly;

function applyAuditorReadOnlyUI() {
    const auditorActive = typeof isAuditor === 'function' && isAuditor();
    const form = document.getElementById('studentForm');
    if (form) {
        form.querySelectorAll('input, select, textarea').forEach(el => {
            if (auditorActive) {
                el.dataset.prevDisabled = el.disabled ? '1' : '0';
                el.disabled = true;
            } else if (el.dataset.prevDisabled === '0') {
                el.disabled = false;
                delete el.dataset.prevDisabled;
            }
        });
        const submitBtn = document.getElementById('btnSubmitForm');
        if (submitBtn) submitBtn.style.display = auditorActive ? 'none' : '';
    }
    const promoteBtn = document.getElementById('btnPageConfirmPromote');
    if (promoteBtn) promoteBtn.style.display = auditorActive ? 'none' : '';
    const promoteModalBtn = document.getElementById('btnConfirmPromote');
    if (promoteModalBtn) promoteModalBtn.style.display = auditorActive ? 'none' : '';
    const formNoticeId = 'auditorStudentFormNotice';
    let notice = document.getElementById(formNoticeId);
    const addPageHeader = document.querySelector('#page-add-student .page-header');
    if (auditorActive && addPageHeader && !notice) {
        notice = document.createElement('div');
        notice.id = formNoticeId;
        notice.style.cssText = 'margin-top:8px; padding:8px 12px; background:#ecfeff; border:1px solid #a5f3fc; color:#0e7490; border-radius:8px; font-size:0.82rem; font-weight:600; display:flex; align-items:center; gap:8px;';
        notice.innerHTML = '<i class="fas fa-user-shield"></i> Read-Only Auditor Mode: You can inspect this enrollment form, but encoding or submitting changes is disabled.';
        addPageHeader.appendChild(notice);
    } else if (!auditorActive && notice) {
        notice.remove();
    }
}
window.applyAuditorReadOnlyUI = applyAuditorReadOnlyUI;

function canEncodeCashFlow() {
    if (isAuditor()) return false;
    return isAdmin() || isRegistrar();
}
window.canEncodeCashFlow = canEncodeCashFlow;

function generateId() {
    return 'STU-' + Date.now() + '-' + Math.random().toString(36).substr(2, 6);
}

function findStudent(id) {
    if (!id) return null;
    const strId = String(id).trim();
    const stripped = strId.replace(/^STU-/, '');
    return students.find(s => 
        String(s.id) === strId || 
        String(s.id) === stripped || 
        String(s.id) === ('STU-' + stripped) ||
        String(s.studentNumber) === strId ||
        String(s.studentNumber) === stripped ||
        String(s.lrn) === strId
    ) || null;
}

function normalizeStudentNames(s) {
    if (!s || typeof s !== 'object') return s;
    const toUpper = (v) => (typeof v === 'string' ? v.trim().toUpperCase() : '');
    if (s.lastName !== undefined && s.lastName !== null) s.lastName = toUpper(s.lastName);
    if (s.firstName !== undefined && s.firstName !== null) s.firstName = toUpper(s.firstName);
    if (s.middleName !== undefined && s.middleName !== null) s.middleName = toUpper(s.middleName);
    if (s.suffix !== undefined && s.suffix !== null) s.suffix = toUpper(s.suffix);
    if (s.extension !== undefined && s.extension !== null) s.extension = toUpper(s.extension);
    if (s.fullName !== undefined && s.fullName !== null && typeof s.fullName === 'string') {
        s.fullName = toUpper(s.fullName);
    }
    return s;
}
window.normalizeStudentNames = normalizeStudentNames;

// ======================== DATA LAYER & COHORT SEEDING ========================

// ======================== CROSS-DEVICE IDENTIFIERS & STORAGE HELPERS ========================

function getStudentLookupKeys(s) {
    if (!s) return [];
    const keys = new Set();
    const addKey = (val) => {
        if (val === undefined || val === null) return;
        const clean = String(val).trim();
        if (!clean) return;
        keys.add(clean);
        keys.add(clean.toLowerCase());
        const raw = clean.replace(/^STU-/i, '').trim();
        if (raw) {
            keys.add(raw);
            keys.add(raw.toLowerCase());
            keys.add('STU-' + raw);
            keys.add('stu-' + raw.toLowerCase());
        }
    };

    if (typeof s === 'string' || typeof s === 'number') {
        addKey(s);
    } else if (typeof s === 'object') {
        addKey(s.id);
        addKey(s.studentNumber);
        addKey(s.lrn);
        if (s.escNumber) addKey(s.escNumber);
    }
    return Array.from(keys);
}
window.getStudentLookupKeys = getStudentLookupKeys;

function getAppOrigin() {
    if (typeof window !== 'undefined' && window.location) {
        if (window.location.origin && window.location.origin !== 'null') {
            return window.location.origin.replace(/\/+$/, '');
        }
        return (window.location.protocol + '//' + window.location.host).replace(/\/+$/, '');
    }
    return '';
}
window.getAppOrigin = getAppOrigin;

function resolveAssetUrl(url) {
    if (!url || typeof url !== 'string') return '';
    if (url.startsWith('data:') || url.startsWith('blob:') || url.startsWith('http://') || url.startsWith('https://')) {
        return url;
    }
    const origin = getAppOrigin();
    const cleanPath = url.startsWith('/') ? url : ('/' + url);
    return origin ? (origin + cleanPath) : cleanPath;
}
window.resolveAssetUrl = resolveAssetUrl;

function isPhotoDeleted(s) {
    if (!s) return false;
    if (s._deletedPhoto) return true;
    try {
        const lookupKeys = getStudentLookupKeys(s);
        for (const k of lookupKeys) {
            if (localStorage.getItem('mdsj_deleted_photo_' + k) === '1') {
                s._deletedPhoto = true;
                return true;
            }
        }
    } catch(e) {}
    return false;
}
window.isPhotoDeleted = isPhotoDeleted;

function enforceDeletedPhoto(s) {
    if (!s) return;
    if (isPhotoDeleted(s)) {
        s.photo = '';
    }
}
window.enforceDeletedPhoto = enforceDeletedPhoto;

function markPhotoDeleted(s) {
    if (!s) return;
    s.photo = '';
    delete s.blobPhoto;
    delete s.photoKey;
    delete s._photoUpdatedAt;
    s._deletedPhoto = true;
    const lookupKeys = getStudentLookupKeys(s);

    // Save persistent deletion flags across all student lookup keys
    try {
        for (const k of lookupKeys) {
            localStorage.setItem('mdsj_deleted_photo_' + k, '1');
        }
    } catch(e) {}

    // Purge from mdsj_student_photos in localStorage
    try {
        const storedPhotos = JSON.parse(localStorage.getItem('mdsj_student_photos') || '{}');
        if (storedPhotos && typeof storedPhotos === 'object') {
            for (const k of lookupKeys) {
                delete storedPhotos[k];
            }
            for (const k of Object.keys(storedPhotos)) {
                const kClean = k.trim().toLowerCase();
                const kRaw = kClean.replace(/^stu-/i, '');
                for (const targetKey of lookupKeys) {
                    const tClean = targetKey.toLowerCase();
                    const tRaw = tClean.replace(/^stu-/i, '');
                    if (kClean === tClean || kRaw === tRaw || kRaw === tClean || kClean === tRaw) {
                        delete storedPhotos[k];
                    }
                }
            }
            localStorage.setItem('mdsj_student_photos', JSON.stringify(storedPhotos));
        }
    } catch(e) {}

    // Clear from FaceEngine if registered
    try {
        if (window.MDSJ_FaceEngine && typeof window.MDSJ_FaceEngine.findEnrollmentByPersonId === 'function') {
            for (const k of lookupKeys) {
                const enroll = window.MDSJ_FaceEngine.findEnrollmentByPersonId(k);
                if (enroll) {
                    enroll.facePhoto = '';
                    enroll.sampleImage = '';
                }
            }
        }
    } catch(e) {}

    // Send DELETE to server API
    try {
        if (typeof fetch === 'function' && typeof window !== 'undefined' && window.location && window.location.protocol.startsWith('http')) {
            const origin = getAppOrigin();
            const endpoint = (origin ? origin : '') + '/api/student-photo';
            const sParam = encodeURIComponent(s.id || s.studentNumber || s.lrn || '');
            const lrnParam = encodeURIComponent(s.lrn || '');
            const stuNumParam = encodeURIComponent(s.studentNumber || '');
            fetch(`${endpoint}?id=${sParam}&lrn=${lrnParam}&studentNumber=${stuNumParam}`, { method: 'DELETE', cache: 'no-store' })
                .catch(err => console.error('[StudentPhoto] Remote delete error:', err));
        }
    } catch(e) {}
    try { if (typeof syncDeletedPhotoMarkersToCloud === 'function') syncDeletedPhotoMarkersToCloud(true); } catch(e) {}
}
window.markPhotoDeleted = markPhotoDeleted;

function unmarkPhotoDeleted(s) {
    if (!s) return;
    delete s._deletedPhoto;
    try {
        const lookupKeys = getStudentLookupKeys(s);
        for (const k of lookupKeys) {
            localStorage.removeItem('mdsj_deleted_photo_' + k);
        }
    } catch(e) {}
    try { if (typeof syncDeletedPhotoMarkersToCloud === 'function') syncDeletedPhotoMarkersToCloud(true); } catch(e) {}
}
window.unmarkPhotoDeleted = unmarkPhotoDeleted;

function isValidPhotoString(str) {
    if (!str || typeof str !== 'string') return false;
    const clean = str.trim();
    if (clean.length < 20) return false;
    if (clean.includes('undefined') || clean.includes('null')) return false;
    if (clean.startsWith('/api/student-photo') || clean.includes('/api/student-photo?')) return true;
    if (clean.startsWith('data:image/')) return clean.length > 50;
    if (clean.startsWith('blob:')) return clean.length > 15;
    if (clean.startsWith('http://') || clean.startsWith('https://')) return true;
    return false;
}
window.isValidPhotoString = isValidPhotoString;

function getStudentPhoto(s) {
    if (!s) return '';
    if (isPhotoDeleted(s)) {
        s.photo = '';
        return '';
    }

    const lookupKeys = getStudentLookupKeys(s);

    // 1. Check localStorage mdsj_student_photos first (contains real base64 image data)
    try {
        const storedPhotos = JSON.parse(localStorage.getItem('mdsj_student_photos') || '{}');
        if (storedPhotos && typeof storedPhotos === 'object') {
            for (const k of lookupKeys) {
                const val = storedPhotos[k];
                if (isValidPhotoString(val)) {
                    s.photo = val.trim();
                    return s.photo;
                }
            }
            // Fuzzy search across stored keys
            const storedKeyList = Object.keys(storedPhotos);
            for (const k of storedKeyList) {
                const kClean = k.trim().toLowerCase();
                const kRaw = kClean.replace(/^stu-/i, '');
                for (const targetKey of lookupKeys) {
                    const tClean = targetKey.toLowerCase();
                    const tRaw = tClean.replace(/^stu-/i, '');
                    if (kClean === tClean || kRaw === tRaw || kRaw === tClean || kClean === tRaw) {
                        const found = storedPhotos[k];
                        if (isValidPhotoString(found)) {
                            s.photo = found.trim();
                            return s.photo;
                        }
                    }
                }
            }
        }
    } catch(e) {}

    // 2. If s.photo is already a valid base64 data URL or external blob URL
    if (isValidPhotoString(s.photo)) {
        return s.photo.trim();
    } else if (s.photo) {
        s.photo = '';
    }

    // 3. Check MDSJ_FaceEngine enrollment photos
    try {
        if (window.MDSJ_FaceEngine && typeof window.MDSJ_FaceEngine.findEnrollmentByPersonId === 'function') {
            for (const k of lookupKeys) {
                const enroll = window.MDSJ_FaceEngine.findEnrollmentByPersonId(k);
                const facePhoto = enroll && (enroll.facePhoto || enroll.sampleImage);
                if (isValidPhotoString(facePhoto)) {
                    s.photo = facePhoto.trim();
                    return s.photo;
                }
            }
        }
    } catch(e) {}

    return '';
}
window.getStudentPhoto = getStudentPhoto;

function persistStudentPhoto(student, dataUrl) {
    if (!student) return;
    if (!dataUrl || !isValidPhotoString(dataUrl)) {
        markPhotoDeleted(student);
        return;
    }

    unmarkPhotoDeleted(student);
    const lookupKeys = getStudentLookupKeys(student);

    // Save locally
    try {
        const storedPhotos = JSON.parse(localStorage.getItem('mdsj_student_photos') || '{}');
        for (const k of lookupKeys) {
            storedPhotos[k] = dataUrl;
        }
        localStorage.setItem('mdsj_student_photos', JSON.stringify(storedPhotos));
    } catch(e) {
        console.warn('LocalStorage mdsj_student_photos save warning:', e);
    }

    // Sync student.photo in-memory
    student.photo = dataUrl;
    student._photoUpdatedAt = Date.now();

    // Asynchronously push to server storage for cross-device mobile QR scanning
    try {
        if (typeof fetch === 'function' && typeof window !== 'undefined' && window.location && window.location.protocol.startsWith('http')) {
            const origin = getAppOrigin();
            const endpoint = (origin ? origin : '') + '/api/student-photo';
            if (typeof updateCloudSyncIndicator === 'function') updateCloudSyncIndicator('syncing', 'Uploading photo...');
            if (typeof showToast === 'function') showToast('Uploading photo to cloud...', 'info');
            fetch(endpoint, {
                method: 'POST',
                cache: 'no-store',
                headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-cache' },
                body: JSON.stringify({
                    id: student.id,
                    lrn: student.lrn,
                    studentNumber: student.studentNumber,
                    photo: dataUrl,
                    timestamp: Date.now()
                })
            })
            .then(async res => {
                const data = await res.json().catch(() => null);
                if (!res.ok || (data && data.ok === false)) {
                    const errMsg = (data && data.error) || `HTTP ${res.status}`;
                    console.error('[StudentPhoto] Remote persist failed:', errMsg);
                    if (typeof updateCloudSyncIndicator === 'function') updateCloudSyncIndicator('error', errMsg);
                    if (typeof showToast === 'function') showToast(`Photo cloud sync failed: ${errMsg}`, 'error');
                    return;
                }
                if (data && (data.success || data.ok)) {
                    console.log('[StudentPhoto] Successfully persisted to server for cross-device access:', student.id || student.lrn, data.url);
                    if (typeof updateCloudSyncIndicator === 'function') updateCloudSyncIndicator('synced', 'Photo saved to cloud');
                    if (typeof showToast === 'function') showToast('Photo saved to cloud!', 'success');
                    const remoteRef = data.blobUrl || data.url;
                    if (remoteRef && (remoteRef.startsWith('http') || remoteRef.startsWith('/api/'))) {
                        student.blobPhoto = remoteRef;
                        if (data.key) student.photoKey = data.key;
                        try {
                            const storedPhotos = JSON.parse(localStorage.getItem('mdsj_student_photos') || '{}');
                            for (const k of lookupKeys) {
                                if (!storedPhotos[k] || !storedPhotos[k].startsWith('data:image')) {
                                    storedPhotos[k] = remoteRef;
                                }
                            }
                            localStorage.setItem('mdsj_student_photos', JSON.stringify(storedPhotos));
                        } catch(e) {}
                        saveStudents({ immediate: true });
                    }
                }
            })
            .catch(err => {
                console.error('[StudentPhoto] Remote persist network error:', err);
                if (typeof updateCloudSyncIndicator === 'function') updateCloudSyncIndicator('error', err.message);
                if (typeof showToast === 'function') showToast('Photo upload failed: ' + err.message, 'error');
            });
        }
    } catch(e) {
        console.error('[StudentPhoto] Push error:', e);
    }
}
window.persistStudentPhoto = persistStudentPhoto;

function fetchRemoteStudentPhoto(s, callback) {
    if (!s || isPhotoDeleted(s)) return;
    const studentKey = s.id || s.studentNumber || s.lrn;
    if (!studentKey) return;
    try {
        if (typeof fetch === 'function' && typeof window !== 'undefined' && window.location && window.location.protocol.startsWith('http')) {
            const origin = getAppOrigin();
            const endpoint = (origin ? origin : '') + '/api/student-photo?id=' + encodeURIComponent(studentKey) + '&lrn=' + encodeURIComponent(s.lrn || '') + '&studentNumber=' + encodeURIComponent(s.studentNumber || '') + '&v=' + Date.now();
            fetch(endpoint, { cache: 'no-store', headers: { 'Cache-Control': 'no-cache', 'Pragma': 'no-cache' } })
                .then(res => res.ok ? res.json() : null)
                .then(data => {
                    if (isPhotoDeleted(s)) return;
                    if (data && data.photo && isValidPhotoString(data.photo)) {
                        const existingLocal = getStudentPhoto(s);
                        const remoteTime = data.uploadedAt ? new Date(data.uploadedAt).getTime() : 0;
                        const localTime = Number(s._photoUpdatedAt) || 0;
                        if (existingLocal && existingLocal.startsWith('data:image') && (!remoteTime || (localTime && remoteTime <= localTime))) {
                            return;
                        }
                        s.photo = data.photo;
                        if (data.blobUrl || data.isBlob) s.blobPhoto = data.photo;
                        if (remoteTime) s._photoUpdatedAt = remoteTime;
                        try {
                            const storedPhotos = JSON.parse(localStorage.getItem('mdsj_student_photos') || '{}');
                            const lookupKeys = getStudentLookupKeys(s);
                            for (const k of lookupKeys) { storedPhotos[k] = data.photo; }
                            localStorage.setItem('mdsj_student_photos', JSON.stringify(storedPhotos));
                        } catch(e) {}
                        saveStudents();
                        if (typeof callback === 'function') {
                            callback(data.photo);
                        }
                    }
                })
                .catch(err => {
                    console.warn('[StudentPhoto] Remote fetch warning for ' + studentKey + ':', err);
                });
        }
    } catch(e) {}
}
window.fetchRemoteStudentPhoto = fetchRemoteStudentPhoto;

// Cross-tab real-time sync for student photos and documents
if (typeof window !== 'undefined') {
    window.addEventListener('storage', function(e) {
        if (!e.key) return;
        if (e.key === 'mdsj_students' || e.key === 'mdsj_student_photos' || (typeof e.key === 'string' && e.key.indexOf('mdsj_deleted_photo_') === 0)) {
            try {
                if (typeof loadStudents === 'function') loadStudents();
                const sid = typeof currentViewId !== 'undefined' ? currentViewId : null;
                if (sid) {
                    const s = typeof findStudent === 'function' ? findStudent(sid) : null;
                    if (s) {
                        enforceDeletedPhoto(s);
                        const isFemale = String(s.gender || '').trim().toLowerCase() === 'female';
                        const defaultAvatarUrl = resolveAssetUrl(isFemale ? 'student-avatar-female.svg' : 'student-avatar-male.svg');
                        const currentPhoto = isPhotoDeleted(s) ? '' : getStudentPhoto(s);

                        // Update Mobile Pass QR view avatar if open
                        const mobileImg = document.querySelector('#mobilePassAvatar img');
                        if (mobileImg) {
                            if (currentPhoto) {
                                mobileImg.removeAttribute('data-failed');
                                mobileImg.src = resolveAssetUrl(currentPhoto);
                            } else {
                                mobileImg.src = defaultAvatarUrl;
                            }
                        }

                        // Update Student Profile view avatar if open
                        const viewImg = document.querySelector('#viewAvatar .student-avatar-img');
                        if (viewImg) {
                            if (currentPhoto) {
                                viewImg.removeAttribute('data-failed');
                                viewImg.src = resolveAssetUrl(currentPhoto);
                            } else {
                                viewImg.src = defaultAvatarUrl;
                            }
                        }
                    }
                }
            } catch(syncErr) {}
        }
    });
}

function isDocTypeMatch(k, cleanType) {
    if (!k || !cleanType) return false;
    const a = String(k).toLowerCase().replace(/^view/, '');
    const b = String(cleanType).toLowerCase().replace(/^view/, '');
    if (a === b) return true;
    if (a.includes(b) || b.includes(a)) return true;
    if ((a.includes('birth') || a.includes('psa')) && (b.includes('birth') || b.includes('psa'))) return true;
    if ((a.includes('tor') || a.includes('137') || a.includes('sf10')) && (b.includes('tor') || b.includes('137') || b.includes('sf10'))) return true;
    if ((a.includes('card') || a.includes('138') || a.includes('sf9')) && (b.includes('card') || b.includes('138') || b.includes('sf9'))) return true;
    if (a.includes('annexd') && b.includes('annexd')) return true;
    if (a.includes('annexf') && b.includes('annexf')) return true;
    return false;
}

function getDeletedDocs(s) {
    if (!s) return {};
    let deleted = (s._deletedDocs && typeof s._deletedDocs === 'object') ? { ...s._deletedDocs } : {};
    try {
        const idStr = String(s.id || '').trim();
        const lrnStr = String(s.lrn || '').trim();
        const numStr = String(s.studentNumber || '').trim();
        const rawId = idStr.replace(/^STU-/i, '');
        const keys = [
            idStr, idStr.toLowerCase(), idStr.toUpperCase(),
            rawId, rawId.toLowerCase(), rawId.toUpperCase(),
            'STU-' + rawId, 'stu-' + rawId.toLowerCase(),
            lrnStr, numStr
        ].filter(Boolean);

        for (const k of keys) {
            const raw = localStorage.getItem('mdsj_deleted_docs_' + k);
            if (raw) {
                try {
                    const parsed = JSON.parse(raw);
                    if (parsed && typeof parsed === 'object') {
                        deleted = { ...deleted, ...parsed };
                    }
                } catch(e) {}
            }
        }
    } catch(e) {}
    s._deletedDocs = deleted;
    return deleted;
}
window.getDeletedDocs = getDeletedDocs;

function enforceDeletedDocs(s) {
    if (!s) return;
    const deleted = getDeletedDocs(s);
    if (!deleted || typeof deleted !== 'object') return;

    if (deleted.birthcert || deleted.psa || deleted.viewBirthCert || deleted.birth_cert) {
        s.birthCertDoc = null;
    }
    if (deleted.tor || deleted.form137 || deleted.viewTor || deleted.sf10) {
        s.torDoc = null;
    }
    if (deleted.card || deleted.studentcard || deleted.viewCard || deleted.form138 || deleted.reportcard) {
        s.studentCardDoc = null;
    }
    if (deleted.escannexd || deleted.annexd || deleted.viewEscAnnexD || deleted.annex_d) {
        s.escAnnexDDoc = null;
    }
    if (deleted.escannexf || deleted.annexf || deleted.viewEscAnnexF || deleted.annex_f) {
        s.escAnnexFDoc = null;
    }
    if (deleted.signature || deleted.sig) {
        s.signature = null;
        s.signatureUrl = '';
    }
}
window.enforceDeletedDocs = enforceDeletedDocs;

function markDocDeleted(s, docType) {
    if (!s || !docType) return;
    const cleanType = String(docType).replace(/^view/, '').toLowerCase();
    s._deletedDocs = s._deletedDocs || {};
    s._deletedDocs[docType] = true;
    s._deletedDocs[cleanType] = true;

    if (cleanType.includes('birth') || cleanType.includes('psa')) {
        s.birthCertDoc = null;
        s._deletedDocs['birthcert'] = true;
        s._deletedDocs['birth_cert'] = true;
        s._deletedDocs['psa'] = true;
        s._deletedDocs['viewBirthCert'] = true;
    }
    if (cleanType.includes('tor') || cleanType.includes('137') || cleanType.includes('sf10')) {
        s.torDoc = null;
        s._deletedDocs['tor'] = true;
        s._deletedDocs['form137'] = true;
        s._deletedDocs['sf10'] = true;
        s._deletedDocs['viewTor'] = true;
    }
    if (cleanType.includes('card') || cleanType.includes('138') || cleanType.includes('sf9') || cleanType.includes('report')) {
        s.studentCardDoc = null;
        s._deletedDocs['card'] = true;
        s._deletedDocs['form138'] = true;
        s._deletedDocs['studentcard'] = true;
        s._deletedDocs['reportcard'] = true;
        s._deletedDocs['viewCard'] = true;
    }
    if (cleanType.includes('annexd') || cleanType.includes('annex_d')) {
        s.escAnnexDDoc = null;
        s._deletedDocs['escannexd'] = true;
        s._deletedDocs['annexd'] = true;
        s._deletedDocs['annex_d'] = true;
        s._deletedDocs['viewEscAnnexD'] = true;
    }
    if (cleanType.includes('annexf') || cleanType.includes('annex_f')) {
        s.escAnnexFDoc = null;
        s._deletedDocs['escannexf'] = true;
        s._deletedDocs['annexf'] = true;
        s._deletedDocs['annex_f'] = true;
        s._deletedDocs['viewEscAnnexF'] = true;
    }

    try {
        const idStr = String(s.id || '').trim();
        const lrnStr = String(s.lrn || '').trim();
        const numStr = String(s.studentNumber || '').trim();
        const rawId = idStr.replace(/^STU-/i, '');
        const keys = [
            idStr, idStr.toLowerCase(), idStr.toUpperCase(),
            rawId, rawId.toLowerCase(), rawId.toUpperCase(),
            'STU-' + rawId, 'stu-' + rawId.toLowerCase(),
            lrnStr, numStr
        ].filter(Boolean);

        for (const k of keys) {
            localStorage.setItem('mdsj_deleted_docs_' + k, JSON.stringify(s._deletedDocs));
        }
    } catch(e) {}

    try {
        const rawFiles = localStorage.getItem('mdsj_student_files') || '{}';
        const parsedFiles = JSON.parse(rawFiles);
        const idStr = String(s.id || '').trim();
        const lrnStr = String(s.lrn || '').trim();
        const numStr = String(s.studentNumber || '').trim();
        const rawId = idStr.replace(/^STU-/i, '');
        const keys = [idStr, idStr.toLowerCase(), rawId, rawId.toLowerCase(), lrnStr, numStr].filter(Boolean);
        for (const k of keys) {
            if (parsedFiles[k]) {
                for (const prop of Object.keys(parsedFiles[k])) {
                    if (isDocTypeMatch(prop, cleanType)) {
                        delete parsedFiles[k][prop];
                    }
                }
            }
        }
        localStorage.setItem('mdsj_student_files', JSON.stringify(parsedFiles));
    } catch(e) {}

    try {
        if (typeof fetch === 'function' && typeof window !== 'undefined' && window.location && window.location.protocol.startsWith('http')) {
            const origin = getAppOrigin();
            const endpoint = (origin ? origin : '') + '/api/student-file';
            const sParam = encodeURIComponent(s.id || s.studentNumber || s.lrn || '');
            const lrnParam = encodeURIComponent(s.lrn || '');
            const stuNumParam = encodeURIComponent(s.studentNumber || '');
            fetch(`${endpoint}?id=${sParam}&lrn=${lrnParam}&studentNumber=${stuNumParam}&type=${encodeURIComponent(cleanType)}`, { method: 'DELETE', cache: 'no-store' })
                .catch(err => console.error('[StudentDoc] Remote delete error:', err));
        }
    } catch(e) {}
    try { if (typeof syncDeletedDocMarkersToCloud === 'function') syncDeletedDocMarkersToCloud(); } catch(e) {}
}
window.markDocDeleted = markDocDeleted;

function unmarkDocDeleted(s, docType) {
    if (!s || !docType) return;
    const cleanType = String(docType).replace(/^view/, '').toLowerCase();
    s._deletedDocs = s._deletedDocs || {};
    delete s._deletedDocs[docType];
    delete s._deletedDocs[cleanType];
    if (cleanType.includes('birth') || cleanType.includes('psa')) {
        delete s._deletedDocs['birthcert'];
        delete s._deletedDocs['birth_cert'];
        delete s._deletedDocs['psa'];
        delete s._deletedDocs['viewBirthCert'];
    }
    if (cleanType.includes('tor') || cleanType.includes('137') || cleanType.includes('sf10')) {
        delete s._deletedDocs['tor'];
        delete s._deletedDocs['form137'];
        delete s._deletedDocs['sf10'];
        delete s._deletedDocs['viewTor'];
    }
    if (cleanType.includes('card') || cleanType.includes('138') || cleanType.includes('sf9') || cleanType.includes('report')) {
        delete s._deletedDocs['card'];
        delete s._deletedDocs['form138'];
        delete s._deletedDocs['studentcard'];
        delete s._deletedDocs['reportcard'];
        delete s._deletedDocs['viewCard'];
    }
    if (cleanType.includes('annexd') || cleanType.includes('annex_d')) {
        delete s._deletedDocs['escannexd'];
        delete s._deletedDocs['annexd'];
        delete s._deletedDocs['annex_d'];
        delete s._deletedDocs['viewEscAnnexD'];
    }
    if (cleanType.includes('annexf') || cleanType.includes('annex_f')) {
        delete s._deletedDocs['escannexf'];
        delete s._deletedDocs['annexf'];
        delete s._deletedDocs['annex_f'];
        delete s._deletedDocs['viewEscAnnexF'];
    }

    try {
        const idStr = String(s.id || '').trim();
        const lrnStr = String(s.lrn || '').trim();
        const numStr = String(s.studentNumber || '').trim();
        const rawId = idStr.replace(/^STU-/i, '');
        const keys = [
            idStr, idStr.toLowerCase(), idStr.toUpperCase(),
            rawId, rawId.toLowerCase(), rawId.toUpperCase(),
            'STU-' + rawId, 'stu-' + rawId.toLowerCase(),
            lrnStr, numStr
        ].filter(Boolean);

        for (const k of keys) {
            localStorage.setItem('mdsj_deleted_docs_' + k, JSON.stringify(s._deletedDocs));
        }
    } catch(e) {}
    try { if (typeof syncDeletedDocMarkersToCloud === 'function') syncDeletedDocMarkersToCloud(true); } catch(e) {}
}
window.unmarkDocDeleted = unmarkDocDeleted;

function persistStudentDoc(student, docType, docObj) {
    if (!student || !docType) return;
    const cleanType = String(docType).replace(/^view/, '').toLowerCase();
    if (!docObj) {
        markDocDeleted(student, docType);
        return;
    }

    unmarkDocDeleted(student, docType);

    const docLookupKeys = [student.id, student.lrn, student.studentNumber].filter(Boolean);
    try {
        const rawFiles = localStorage.getItem('mdsj_student_files') || '{}';
        const parsedFiles = JSON.parse(rawFiles);
        for (const k of docLookupKeys) {
            const cleanK = String(k).trim().replace(/^STU-/i, '');
            if (!parsedFiles[cleanK]) parsedFiles[cleanK] = {};
            parsedFiles[cleanK][cleanType] = docObj;
        }
        localStorage.setItem('mdsj_student_files', JSON.stringify(parsedFiles));
    } catch(e) {}

    try {
        if (typeof fetch === 'function' && typeof window !== 'undefined' && window.location && window.location.protocol.startsWith('http')) {
            const origin = getAppOrigin();
            const endpoint = (origin ? origin : '') + '/api/student-file';
            const rawB64 = String(docObj.data || '');
            if (rawB64.length > Math.floor(4.2 * 1024 * 1024)) {
                const sizeErr = 'File exceeds 3 MB raw / 4.2 MB Base64 cloud upload limit.';
                if (typeof updateCloudSyncIndicator === 'function') updateCloudSyncIndicator('error', sizeErr);
                if (typeof showToast === 'function') showToast(sizeErr, 'error');
                return;
            }
            if (typeof updateCloudSyncIndicator === 'function') updateCloudSyncIndicator('syncing', `Uploading ${cleanType}...`);
            if (typeof showToast === 'function') showToast(`Uploading ${cleanType} to cloud...`, 'info');
            fetch(endpoint, {
                method: 'POST',
                cache: 'no-store',
                headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-cache' },
                body: JSON.stringify({
                    id: student.id,
                    lrn: student.lrn,
                    studentNumber: student.studentNumber,
                    type: cleanType,
                    docType: cleanType,
                    file: docObj.data,
                    dataUrl: docObj.data,
                    doc: docObj,
                    timestamp: Date.now()
                })
            })
            .then(async res => {
                const data = await res.json().catch(() => null);
                if (!res.ok || (data && data.ok === false)) {
                    const errMsg = (data && data.error) || `HTTP ${res.status}`;
                    console.error(`[StudentDoc] Remote persist failed (${cleanType}):`, errMsg);
                    if (typeof updateCloudSyncIndicator === 'function') updateCloudSyncIndicator('error', errMsg);
                    if (typeof showToast === 'function') showToast(`Document cloud sync failed: ${errMsg}`, 'error');
                    return;
                }
                if (data && (data.success || data.ok)) {
                    console.log(`[StudentDoc] Persisted ${cleanType} to server for student ${student.id || student.lrn}:`, data.blobUrl || data.url);
                    if (typeof updateCloudSyncIndicator === 'function') updateCloudSyncIndicator('synced', `${cleanType} saved to cloud`);
                    if (typeof showToast === 'function') showToast(`${docObj.name || cleanType} saved to cloud!`, 'success');
                    if (docObj) {
                        const finalUrl = data.blobUrl || data.url;
                        if (finalUrl) {
                            docObj.url = finalUrl;
                            if (data.key) docObj.cloudKey = data.key;
                            if (data.blobUrl) docObj.blobUrl = data.blobUrl;
                            if (cleanType === 'signature' || cleanType === 'sig') {
                                student.signatureUrl = finalUrl;
                            }
                            try {
                                const rawF = localStorage.getItem('mdsj_student_files') || '{}';
                                const parsedF = JSON.parse(rawF);
                                for (const k of docLookupKeys) {
                                    const cleanK = String(k).trim().replace(/^STU-/i, '');
                                    if (!parsedF[cleanK]) parsedF[cleanK] = {};
                                    parsedF[cleanK][cleanType] = docObj;
                                }
                                localStorage.setItem('mdsj_student_files', JSON.stringify(parsedF));
                            } catch(e) {}
                            saveStudents({ immediate: true });
                        }
                    }
                }
            })
            .catch(err => {
                console.error(`[StudentDoc] Failed to persist ${cleanType}:`, err);
                if (typeof updateCloudSyncIndicator === 'function') updateCloudSyncIndicator('error', err.message);
                if (typeof showToast === 'function') showToast(`Document upload failed: ${err.message}`, 'error');
            });
        }
    } catch(e) {
        console.error('[StudentDoc] Save error:', e);
    }
}
window.persistStudentDoc = persistStudentDoc;

function syncStudentDocsFromStore(s) {
    if (!s) return;
    enforceDeletedDocs(s);
    const deleted = getDeletedDocs(s);
    try {
        const rawFiles = localStorage.getItem('mdsj_student_files');
        if (!rawFiles) {
            enforceDeletedDocs(s);
            return;
        }
        const parsed = JSON.parse(rawFiles);
        if (!parsed || typeof parsed !== 'object') {
            enforceDeletedDocs(s);
            return;
        }
        const keys = [s.id, s.lrn, s.studentNumber].filter(Boolean);
        for (const k of keys) {
            const cleanKey = String(k).trim().replace(/^STU-/i, '');
            const studentDocs = parsed[cleanKey] || parsed[cleanKey.toLowerCase()] || parsed[String(k).trim()];
            if (studentDocs && typeof studentDocs === 'object') {
                const isBirthDel = deleted.birthcert || deleted.psa || deleted.viewBirthCert || deleted.birth_cert;
                if (!isBirthDel) {
                    const bc = studentDocs.birthcert || studentDocs.birthCert || studentDocs.psa;
                    if (bc && (!s.birthCertDoc || (s.birthCertDoc && s.birthCertDoc.data === SAMPLE_DOC_DATA))) s.birthCertDoc = bc;
                } else {
                    s.birthCertDoc = null;
                }

                const isTorDel = deleted.tor || deleted.form137 || deleted.viewTor || deleted.sf10;
                if (!isTorDel) {
                    const tor = studentDocs.tor || studentDocs.form137;
                    if (tor && (!s.torDoc || (s.torDoc && s.torDoc.data === SAMPLE_DOC_DATA))) s.torDoc = tor;
                } else {
                    s.torDoc = null;
                }

                const isCardDel = deleted.card || deleted.studentcard || deleted.viewCard || deleted.form138 || deleted.reportcard;
                if (!isCardDel) {
                    const card = studentDocs.card || studentDocs.studentCard || studentDocs.reportcard;
                    if (card && (!s.studentCardDoc || (s.studentCardDoc && s.studentCardDoc.data === SAMPLE_DOC_DATA))) s.studentCardDoc = card;
                } else {
                    s.studentCardDoc = null;
                }

                const isEscDDel = deleted.escannexd || deleted.annexd || deleted.viewEscAnnexD;
                if (!isEscDDel) {
                    const escD = studentDocs.escannexd || studentDocs.escAnnexDDoc;
                    if (escD && !s.escAnnexDDoc) s.escAnnexDDoc = escD;
                } else {
                    s.escAnnexDDoc = null;
                }

                const isEscFDel = deleted.escannexf || deleted.annexf || deleted.viewEscAnnexF;
                if (!isEscFDel) {
                    const escF = studentDocs.escannexf || studentDocs.escAnnexFDoc;
                    if (escF && !s.escAnnexFDoc) s.escAnnexFDoc = escF;
                } else {
                    s.escAnnexFDoc = null;
                }
            }
        }
    } catch(e) {}
    enforceDeletedDocs(s);
}
window.syncStudentDocsFromStore = syncStudentDocsFromStore;

function fetchRemoteStudentDocs(s, callback) {
    if (!s) return;
    enforceDeletedDocs(s);
    const studentKey = s.id || s.studentNumber || s.lrn;
    if (!studentKey) return;
    const deleted = getDeletedDocs(s);
    try {
        if (typeof fetch === 'function' && typeof window !== 'undefined' && window.location && window.location.protocol.startsWith('http')) {
            const origin = getAppOrigin();
            const endpoint = (origin ? origin : '') + '/api/student-file?id=' + encodeURIComponent(studentKey) + '&lrn=' + encodeURIComponent(s.lrn || '') + '&studentNumber=' + encodeURIComponent(s.studentNumber || '') + '&v=' + Date.now();
            fetch(endpoint, { cache: 'no-store', headers: { 'Cache-Control': 'no-cache', 'Pragma': 'no-cache' } })
                .then(res => res.ok ? res.json() : null)
                .then(data => {
                    const docs = data && (data.files || data.docs);
                    if (docs && typeof docs === 'object') {
                        let updated = false;
                        const makeDocObj = (val, defaultName) => {
                            if (!val) return null;
                            let raw = typeof val === 'string' ? val : (val.data || val.url || '');
                            let resolved = resolveAssetUrl(raw);
                            let name = (typeof val === 'object' && val.name) ? val.name : defaultName;
                            let size = (typeof val === 'object' && val.size) ? val.size : 'Attached';
                            let type = (typeof val === 'object' && val.type) ? val.type : 'application/pdf';
                            return {
                                name: name,
                                type: type,
                                data: resolved,
                                url: resolved,
                                size: size,
                                dateUploaded: (typeof val === 'object' && val.dateUploaded) ? val.dateUploaded : new Date().toISOString()
                            };
                        };

                        const isBirthDel = deleted.birthcert || deleted.psa || deleted.viewBirthCert || deleted.birth_cert;
                        const bc = docs.birthcert || docs.birth_cert || docs.psa || docs.birthCert;
                        if (isBirthDel) {
                            if (s.birthCertDoc) { s.birthCertDoc = null; updated = true; }
                        } else if (bc) {
                            s.birthCertDoc = makeDocObj(bc, 'PSA_Birth_Certificate.pdf');
                            updated = true;
                        }

                        const isTorDel = deleted.tor || deleted.form137 || deleted.viewTor || deleted.sf10;
                        const tor = docs.tor || docs.form137 || docs.form_137 || docs.sf10;
                        if (isTorDel) {
                            if (s.torDoc) { s.torDoc = null; updated = true; }
                        } else if (tor) {
                            s.torDoc = makeDocObj(tor, 'Transcript_Of_Records.pdf');
                            updated = true;
                        }

                        const isCardDel = deleted.card || deleted.studentcard || deleted.viewCard || deleted.form138 || deleted.reportcard;
                        const card = docs.card || docs.studentcard || docs.reportcard || docs.form138 || docs.form_138 || docs.sf9;
                        if (isCardDel) {
                            if (s.studentCardDoc) { s.studentCardDoc = null; updated = true; }
                        } else if (card) {
                            s.studentCardDoc = makeDocObj(card, 'Report_Card.pdf');
                            updated = true;
                        }

                        const isEscDDel = deleted.escannexd || deleted.annexd || deleted.viewEscAnnexD;
                        const escD = docs.escannexd || docs.esc_annex_d || docs.annexd || docs.annex_d;
                        if (isEscDDel) {
                            if (s.escAnnexDDoc) { s.escAnnexDDoc = null; updated = true; }
                        } else if (escD) {
                            s.escAnnexDDoc = makeDocObj(escD, 'ESC_Annex_D.pdf');
                            updated = true;
                        }

                        const isEscFDel = deleted.escannexf || deleted.annexf || deleted.viewEscAnnexF;
                        const escF = docs.escannexf || docs.esc_annex_f || docs.annexf || docs.annex_f;
                        if (isEscFDel) {
                            if (s.escAnnexFDoc) { s.escAnnexFDoc = null; updated = true; }
                        } else if (escF) {
                            s.escAnnexFDoc = makeDocObj(escF, 'ESC_Annex_F.pdf');
                            updated = true;
                        }

                        const isSigDel = deleted.signature || deleted.sig;
                        const sig = docs.signature || docs.sig;
                        if (isSigDel) {
                            if (s.signature) { s.signature = null; updated = true; }
                        } else if (sig) {
                            let sigRaw = typeof sig === 'string' ? sig : (sig.data || sig.url || '');
                            if (sigRaw && sigRaw.length > 10 && isValidSignatureString(sigRaw)) {
                                s.signature = resolveAssetUrl(sigRaw);
                                updated = true;
                            }
                        }

                        enforceDeletedDocs(s);

                        if (updated) {
                            try {
                                const rawFiles = localStorage.getItem('mdsj_student_files') || '{}';
                                const parsedFiles = JSON.parse(rawFiles);
                                for (const k of [studentKey, s.id, s.lrn, s.studentNumber].filter(Boolean)) {
                                    const cleanK = String(k).replace(/^STU-/i, '');
                                    if (!parsedFiles[cleanK]) parsedFiles[cleanK] = {};
                                    if (s.birthCertDoc) parsedFiles[cleanK].birthcert = s.birthCertDoc;
                                    else delete parsedFiles[cleanK].birthcert;
                                    if (s.torDoc) parsedFiles[cleanK].tor = s.torDoc;
                                    else delete parsedFiles[cleanK].tor;
                                    if (s.studentCardDoc) parsedFiles[cleanK].card = s.studentCardDoc;
                                    else delete parsedFiles[cleanK].card;
                                    if (s.escAnnexDDoc) parsedFiles[cleanK].escannexd = s.escAnnexDDoc;
                                    else delete parsedFiles[cleanK].escannexd;
                                    if (s.escAnnexFDoc) parsedFiles[cleanK].escannexf = s.escAnnexFDoc;
                                    else delete parsedFiles[cleanK].escannexf;
                                    if (s.signature) parsedFiles[cleanK].signature = s.signature;
                                }
                                localStorage.setItem('mdsj_student_files', JSON.stringify(parsedFiles));
                            } catch(e) {}

                            saveStudents();
                            if (typeof callback === 'function') callback(s);
                        }
                    }
                })
                .catch(err => console.warn('[StudentDoc] Remote fetch warning for ' + studentKey + ':', err));
        }
    } catch(e) {}
}
window.fetchRemoteStudentDocs = fetchRemoteStudentDocs;

function loadStudents() {
    const matrixData = (typeof OFFICIAL_IMPORTED_STUDENTS !== 'undefined' && Array.isArray(OFFICIAL_IMPORTED_STUDENTS) && OFFICIAL_IMPORTED_STUDENTS.length > 0)
        ? OFFICIAL_IMPORTED_STUDENTS
        : ((typeof window !== 'undefined' && Array.isArray(window.IMPORTED_STUDENTS_MATRIX))
            ? window.IMPORTED_STUDENTS_MATRIX
            : (typeof IMPORTED_STUDENTS_MATRIX !== 'undefined' ? IMPORTED_STUDENTS_MATRIX : []));

    let data = null;
    try { data = localStorage.getItem(DB_KEY); } catch (e) {}

    if (data && (data.includes('\u00e2\u201a\u00b1') || data.includes('â‚±'))) {
        data = data.replace(/(\u00e2\u201a\u00b1|â‚±)/g, '₱');
        try { localStorage.setItem(DB_KEY, data); } catch (e) {}
    }

    students = [];
    if (data) {
        try { students = JSON.parse(data); } catch (e) { students = []; }
    }
    if (!Array.isArray(students)) students = [];

    const sy2026Count = students.filter(s => s.schoolYear === '2026-2027').length;
    const hasObsoleteMock = students.some(s => ['STU-001', 'STU-002', 'STU-003', 'STU-004'].includes(s.id));

    if (matrixData && matrixData.length > 0) {
        if (students.length === 0 || hasObsoleteMock || sy2026Count < matrixData.length) {
            const matrixLrns = new Set(matrixData.map(m => String(m.lrn).trim()));
            const matrixIds = new Set(matrixData.map(m => m.id || (m.studentNumber ? ('STU-' + m.studentNumber) : ('STU-' + m.lrn))));
            const retainedCustomStudents = students.filter(s => 
                !['STU-001', 'STU-002', 'STU-003', 'STU-004'].includes(s.id) && 
                !matrixIds.has(s.id) && 
                !matrixLrns.has(String(s.lrn).trim())
            );
            const existingMap = {};
            students.forEach(s => {
                if (s.id) existingMap[s.id] = s;
                if (s.lrn) existingMap[String(s.lrn).trim()] = s;
                if (s.studentNumber) existingMap[String(s.studentNumber).trim()] = s;
            });
            const officialCopy = JSON.parse(JSON.stringify(matrixData));
            officialCopy.forEach(s => {
                if (!s.id) s.id = s.studentNumber ? ('STU-' + s.studentNumber) : ('STU-' + s.lrn);
                s.schoolYear = s.schoolYear || '2026-2027';
                const ex = existingMap[s.id] || (s.lrn && existingMap[String(s.lrn).trim()]) || (s.studentNumber && existingMap[String(s.studentNumber).trim()]);
                if (ex) {
                    if (ex.photo) s.photo = ex.photo;
                    if (ex.signature) s.signature = ex.signature;
                    if (ex.birthCertDoc) s.birthCertDoc = ex.birthCertDoc;
                    if (ex.torDoc) s.torDoc = ex.torDoc;
                    if (ex.studentCardDoc) s.studentCardDoc = ex.studentCardDoc;
                    if (ex.escAnnexDDoc) s.escAnnexDDoc = ex.escAnnexDDoc;
                    if (ex.escAnnexFDoc) s.escAnnexFDoc = ex.escAnnexFDoc;
                    if (ex._deletedDocs) s._deletedDocs = ex._deletedDocs;
                    if (ex.payments && (!s.payments || s.payments.length === 0)) s.payments = ex.payments;
                }
                enforceDeletedDocs(s);
                enforceDeletedPhoto(s);
                if (!isPhotoDeleted(s)) {
                    if (s.photo && !isValidPhotoString(s.photo)) {
                        s.photo = '';
                    }
                    if (!s.photo) {
                        const photoFromStore = getStudentPhoto(s);
                        if (photoFromStore && isValidPhotoString(photoFromStore)) {
                            s.photo = photoFromStore;
                        }
                    }
                } else {
                    s.photo = '';
                }

                if (s.studentNumber === '2026-07001' || s.lrn === '110253190313') {
                    const delD = getDeletedDocs(s);
                    if (!s.signature && !delD.signature && !delD.sig) s.signature = SAMPLE_SIG_DATA;
                }
            });
            students = [...officialCopy, ...retainedCustomStudents];
            saveStudents({ syncToCloud: false });
        }
    }

    students.forEach(s => {
        normalizeStudentNames(s);
        enforceDeletedDocs(s);
        enforceDeletedPhoto(s);
        syncStudentDocsFromStore(s);
        enforceDeletedDocs(s);
        enforceDeletedPhoto(s);
        if (!isPhotoDeleted(s)) {
            if (s.photo && !isValidPhotoString(s.photo)) {
                s.photo = '';
            }
            if (!s.photo) {
                const p = getStudentPhoto(s);
                if (p && isValidPhotoString(p)) {
                    s.photo = p;
                }
            }
        } else {
            s.photo = '';
        }
        if (!s.schoolYear || s.schoolYear === '2025-2026') {
            s.schoolYear = '2026-2027';
        }
        if (s.gradeLevel && GRADE_SECTIONS[s.gradeLevel]) {
            s.section = GRADE_SECTIONS[s.gradeLevel];
        }
        if (s.payments && Array.isArray(s.payments)) {
            s.payments = s.payments.map(p => {
                if (!p) return null;
                if (typeof p === 'string') {
                    if (p.startsWith('@{') && p.endsWith('}')) {
                        const body = p.slice(2, -1);
                        const parts = body.split(';');
                        const obj = {};
                        parts.forEach(part => {
                            const eqIdx = part.indexOf('=');
                            if (eqIdx !== -1) {
                                const k = part.slice(0, eqIdx).trim();
                                let v = part.slice(eqIdx + 1).trim();
                                if (k === 'amount') v = Number(v) || 0;
                                obj[k] = v;
                            }
                        });
                        return obj;
                    }
                    try { return JSON.parse(p); } catch (e) { return { term: 'Installment', amount: 0, notes: p }; }
                }
                if (typeof p === 'object') {
                    p.amount = Number(p.amount) || 0;
                    if (p.notes && typeof p.notes === 'string' && p.notes.includes('2025-2026')) {
                        p.notes = p.notes.replace(/2025-2026/g, '2026-2027');
                    }
                    return p;
                }
                return null;
            }).filter(Boolean);
        }
    });
    saveStudents({ syncToCloud: false });
    try { if (typeof reconcileUserCashFlowInflowsToSOA === 'function') reconcileUserCashFlowInflowsToSOA(); } catch (e) {}
}

function saveStudents(options = {}) {
    let tracked = null;
    const isUserEdit = !window._isHydratingCloudState && !window._isInitializingLocalSeed && (!options || options.syncToCloud !== false);
    if (isUserEdit && typeof prepareTrackedArraySave === 'function') {
        tracked = prepareTrackedArraySave(DB_KEY, 'students', students);
        students = tracked.list;
    }
    try {
        localStorage.setItem(DB_KEY, JSON.stringify(students));
    } catch (e) {
        console.warn('LocalStorage save failed, retrying with compact media strip:', e);
        try {
            const compact = compactStudentsForCloud(students);
            localStorage.setItem(DB_KEY, JSON.stringify(compact));
        } catch (e2) {
            console.warn('LocalStorage compact save also failed:', e2);
        }
    }
    try {
        if (isUserEdit && typeof pushAppStateToCloud === 'function') {
            pushAppStateToCloud('students', compactStudentsForCloud(students), Boolean(options && options.immediate), tracked && tracked.deletedIds);
        }
    } catch (e3) {}
}

// ======================== CROSS-DEVICE CLOUD SYNC ENGINE ========================
const CLOUD_TIMESTAMPS_KEY = 'mdsj_cloud_timestamps';
const CLOUD_DELETED_IDS_KEY = 'mdsj_cloud_deleted_ids';
const _cloudPushTimers = {};
let _cloudPullInFlight = null;
let _lastCloudPullAt = 0;
let _warnedUnconfiguredCloud = false;

function getCloudTimestamps() {
    try {
        return JSON.parse(localStorage.getItem(CLOUD_TIMESTAMPS_KEY) || '{}') || {};
    } catch (e) {
        return {};
    }
}

function setCloudTimestamp(key, ts) {
    try {
        const map = getCloudTimestamps();
        map[key] = Number(ts) || Date.now();
        localStorage.setItem(CLOUD_TIMESTAMPS_KEY, JSON.stringify(map));
    } catch (e) {}
}

function getAllCloudDeletedIds() {
    try {
        return JSON.parse(localStorage.getItem(CLOUD_DELETED_IDS_KEY) || '{}') || {};
    } catch (e) {
        return {};
    }
}

function getCloudDeletedIds(cloudKey) {
    const all = getAllCloudDeletedIds();
    return (all[cloudKey] && typeof all[cloudKey] === 'object') ? all[cloudKey] : {};
}

function setCloudDeletedIds(cloudKey, map) {
    try {
        const all = getAllCloudDeletedIds();
        all[cloudKey] = map || {};
        localStorage.setItem(CLOUD_DELETED_IDS_KEY, JSON.stringify(all));
    } catch (e) {}
}

function getRecordCanonicalKey(cloudKey, item) {
    if (!item || typeof item !== 'object') return null;
    if (cloudKey === 'students') {
        if (item.id) return String(item.id).trim();
        if (item.studentNumber) return 'STU-' + String(item.studentNumber).trim();
        if (item.lrn) return 'LRN-' + String(item.lrn).trim();
        return null;
    }
    if (cloudKey === 'faculty_payroll') {
        return item.id ? String(item.id).trim() : (item.employeeNo ? 'EMP-' + String(item.employeeNo).trim() : null);
    }
    if (cloudKey === 'face_enrollments') {
        return String(item.personId || item.id || '').trim() || null;
    }
    if (cloudKey === 'face_logs') {
        if (item.id) return String(item.id).trim();
        const who = item.personId || item.studentId || '';
        return (who || item.timestamp) ? `${who}|${item.timestamp || ''}` : null;
    }
    if (cloudKey === 'cash_flow') {
        if (item.id) return String(item.id).trim();
        return `cf:${item.date || ''}|${item.orNumber || ''}|${item.particulars || ''}|${item.cashIn || 0}|${item.cashOut || 0}`;
    }
    return item.id ? String(item.id).trim() : null;
}

function stripTransientFieldsForDiff(item) {
    if (!item || typeof item !== 'object') return JSON.stringify(item);
    const copy = {};
    Object.keys(item).sort().forEach(k => {
        if (k === '_updatedAt') return;
        copy[k] = item[k];
    });
    return JSON.stringify(copy);
}

function prepareTrackedArraySave(lsKey, cloudKey, nextList) {
    const list = Array.isArray(nextList) ? nextList : [];
    const nowTs = Date.now();
    let prevList = [];
    try {
        const raw = localStorage.getItem(lsKey);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) prevList = parsed;
        }
    } catch (e) {}

    const prevByKey = new Map();
    prevList.forEach(item => {
        const k = getRecordCanonicalKey(cloudKey, item);
        if (k) prevByKey.set(k, item);
    });

    const deletedMap = { ...getCloudDeletedIds(cloudKey) };
    const nextKeys = new Set();

    const stamped = list.map(item => {
        if (!item || typeof item !== 'object') return item;
        const k = getRecordCanonicalKey(cloudKey, item);
        if (k) {
            nextKeys.add(k);
            if (deletedMap[k]) delete deletedMap[k];
        }
        const prevItem = k ? prevByKey.get(k) : null;
        if (!prevItem) {
            if (!item._updatedAt) item._updatedAt = nowTs;
        } else if (stripTransientFieldsForDiff(prevItem) !== stripTransientFieldsForDiff(item)) {
            item._updatedAt = nowTs;
        } else if (!item._updatedAt && prevItem._updatedAt) {
            item._updatedAt = prevItem._updatedAt;
        }
        return item;
    });

    for (const [k] of prevByKey.entries()) {
        if (!nextKeys.has(k)) {
            deletedMap[k] = nowTs;
        }
    }

    setCloudDeletedIds(cloudKey, deletedMap);
    return { list: stamped, deletedIds: deletedMap };
}

function compactStudentsForCloud(list) {
    return (list || []).map(s => {
        if (!s || typeof s !== 'object') return s;
        const copy = { ...s };
        if (copy.photo && typeof copy.photo === 'string' && copy.photo.startsWith('data:') && copy.photo.length > 12000) {
            copy.photo = (copy.blobPhoto && typeof isValidPhotoString === 'function' && isValidPhotoString(copy.blobPhoto)) ? copy.blobPhoto : '';
        }
        ['birthCertDoc', 'torDoc', 'studentCardDoc', 'escAnnexDDoc', 'escAnnexFDoc'].forEach(df => {
            if (copy[df] && typeof copy[df] === 'object' && copy[df].data && typeof copy[df].data === 'string' && copy[df].data.startsWith('data:') && copy[df].data.length > 12000) {
                const remoteUrl = copy[df].blobUrl || (copy[df].url && !copy[df].url.startsWith('data:') ? copy[df].url : '');
                copy[df] = { ...copy[df], data: remoteUrl };
            }
        });
        if (copy.signature && typeof copy.signature === 'string' && copy.signature.startsWith('data:') && copy.signature.length > 20000) {
            copy.signature = copy.signatureUrl || '';
        }
        return copy;
    });
}

function preserveLocalStudentMedia(merged, localMatch) {
    if (!merged || !localMatch) return merged;
    if (!merged.photo && !merged._deletedPhoto && localMatch.photo && (typeof isValidPhotoString !== 'function' || isValidPhotoString(localMatch.photo))) {
        merged.photo = localMatch.photo;
    }
    ['birthCertDoc', 'torDoc', 'studentCardDoc', 'escAnnexDDoc', 'escAnnexFDoc'].forEach(df => {
        if (merged[df] && !merged[df].data && localMatch[df] && localMatch[df].data) {
            merged[df] = { ...merged[df], data: localMatch[df].data };
        }
    });
    if (!merged.signature && localMatch.signature) {
        merged.signature = localMatch.signature;
    }
    return merged;
}

function mergeArrayCollections(cloudKey, localList, remoteList, remoteDeletedIds, cloudUpdatedAt) {
    const localArr = Array.isArray(localList) ? localList : [];
    const remoteArr = Array.isArray(remoteList) ? remoteList : [];
    const localDel = getCloudDeletedIds(cloudKey);
    const remoteDel = (remoteDeletedIds && typeof remoteDeletedIds === 'object') ? remoteDeletedIds : {};

    const mergedDel = { ...localDel };
    for (const [k, ts] of Object.entries(remoteDel)) {
        mergedDel[k] = Math.max(Number(mergedDel[k]) || 0, Number(ts) || 0);
    }

    const localMap = new Map();
    localArr.forEach((item, idx) => {
        const k = getRecordCanonicalKey(cloudKey, item) || `__idx_${idx}`;
        localMap.set(k, item);
    });

    const remoteMap = new Map();
    remoteArr.forEach((item, idx) => {
        const k = getRecordCanonicalKey(cloudKey, item) || `__ridx_${idx}`;
        remoteMap.set(k, item);
    });

    const allKeys = [];
    const seen = new Set();
    for (const k of remoteMap.keys()) { if (!seen.has(k)) { seen.add(k); allKeys.push(k); } }
    for (const k of localMap.keys()) { if (!seen.has(k)) { seen.add(k); allKeys.push(k); } }

    const merged = [];
    let changedLocal = false;
    let needsPushBack = false;

    for (const k of allKeys) {
        const lItem = localMap.get(k);
        const rItem = remoteMap.get(k);
        const lTs = lItem && lItem._updatedAt ? Number(lItem._updatedAt) : 0;
        const rTs = rItem && rItem._updatedAt ? Number(rItem._updatedAt) : 0;
        const delTs = Number(mergedDel[k]) || 0;

        if (delTs > Math.max(lTs, rTs, Number(cloudUpdatedAt) || 0) || (delTs > 0 && delTs >= Math.max(lTs, rTs) && !(lItem && lTs > delTs) && !(rItem && rTs > delTs))) {
            if (lItem) changedLocal = true;
            if (rItem) needsPushBack = true;
            continue;
        }

        if (rItem && !lItem) {
            const cloneR = { ...rItem };
            if (cloudKey === 'students' && typeof normalizeStudentNames === 'function') normalizeStudentNames(cloneR);
            merged.push(cloneR);
            changedLocal = true;
            continue;
        }

        if (lItem && !rItem) {
            if (remoteDel[k] && Number(remoteDel[k]) >= lTs) {
                changedLocal = true;
                continue;
            }
            merged.push(lItem);
            if (lTs > 0) needsPushBack = true;
            continue;
        }

        // Present in both
        if (rTs > lTs) {
            const win = cloudKey === 'students' ? preserveLocalStudentMedia({ ...rItem }, lItem) : { ...rItem };
            if (cloudKey === 'students' && typeof normalizeStudentNames === 'function') normalizeStudentNames(win);
            merged.push(win);
            if (stripTransientFieldsForDiff(lItem) !== stripTransientFieldsForDiff(win)) changedLocal = true;
        } else if (lTs > rTs) {
            merged.push(lItem);
            needsPushBack = true;
        } else {
            // Equal timestamps: prefer remote if collection updated on cloud and content differs
            const win = cloudKey === 'students' ? preserveLocalStudentMedia({ ...rItem }, lItem) : { ...rItem };
            if (cloudKey === 'students' && typeof normalizeStudentNames === 'function') normalizeStudentNames(win);
            merged.push(win);
            if (stripTransientFieldsForDiff(lItem) !== stripTransientFieldsForDiff(win)) changedLocal = true;
        }
    }

    setCloudDeletedIds(cloudKey, mergedDel);
    if (merged.length !== localArr.length) changedLocal = true;
    return { merged, changedLocal, needsPushBack, deletedIds: mergedDel };
}

function mergeObjectCollections(localObj, remoteObj, remoteUpdatedAt, localUpdatedAt) {
    const l = (localObj && typeof localObj === 'object' && !Array.isArray(localObj)) ? localObj : {};
    const r = (remoteObj && typeof remoteObj === 'object' && !Array.isArray(remoteObj)) ? remoteObj : {};
    const out = { ...l };
    let changedLocal = false;
    let needsPushBack = false;

    for (const [k, rv] of Object.entries(r)) {
        if (!(k in out)) {
            out[k] = rv;
            changedLocal = true;
        } else if (JSON.stringify(out[k]) !== JSON.stringify(rv)) {
            const lTime = out[k] && out[k].updatedAt ? new Date(out[k].updatedAt).getTime() : 0;
            const rTime = rv && rv.updatedAt ? new Date(rv.updatedAt).getTime() : 0;
            if (rTime > lTime || (rTime === lTime && Number(remoteUpdatedAt || 0) >= Number(localUpdatedAt || 0))) {
                out[k] = rv;
                changedLocal = true;
            } else if (lTime > rTime) {
                needsPushBack = true;
            }
        }
    }
    for (const k of Object.keys(l)) {
        if (!(k in r)) needsPushBack = true;
    }
    return { merged: out, changedLocal, needsPushBack };
}

function syncDeletedPhotoMarkersToCloud(immediate = false) {
    if (window._isHydratingCloudState || window._isInitializingLocalSeed) return;
    try {
        const map = {};
        for (let i = 0; i < localStorage.length; i++) {
            const k = localStorage.key(i);
            if (k && k.startsWith('mdsj_deleted_photo_')) map[k] = localStorage.getItem(k);
        }
        pushAppStateToCloud('deleted_photos', map, Boolean(immediate));
    } catch (e) {}
}
window.syncDeletedPhotoMarkersToCloud = syncDeletedPhotoMarkersToCloud;

function syncDeletedDocMarkersToCloud(immediate = false) {
    if (window._isHydratingCloudState || window._isInitializingLocalSeed) return;
    try {
        const map = {};
        for (let i = 0; i < localStorage.length; i++) {
            const k = localStorage.key(i);
            if (k && k.startsWith('mdsj_deleted_docs_')) map[k] = localStorage.getItem(k);
        }
        pushAppStateToCloud('deleted_docs', map, Boolean(immediate));
    } catch (e) {}
}
window.syncDeletedDocMarkersToCloud = syncDeletedDocMarkersToCloud;

function updateCloudSyncIndicator(state, detail = '') {
    try {
        const pill = document.getElementById('cloudSyncStatusPill');
        const dot = document.getElementById('cloudSyncStatusDot');
        const text = document.getElementById('cloudSyncStatusText');
        if (!pill || !dot || !text) return;

        const nowLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        if (state === 'syncing') {
            pill.style.borderColor = '#93c5fd';
            pill.style.background = '#eff6ff';
            pill.style.color = '#1d4ed8';
            dot.style.background = '#3b82f6';
            text.textContent = 'Syncing...';
            pill.title = detail || 'Syncing with cloud database...';
        } else if (state === 'synced') {
            pill.style.borderColor = '#86efac';
            pill.style.background = '#f0fdf4';
            pill.style.color = '#15803d';
            dot.style.background = '#22c55e';
            text.textContent = 'Synced';
            pill.title = `Cloud Sync Active (${detail || 'Upstash Redis'}) — Last synced at ${nowLabel}. Click to sync now.`;
        } else if (state === 'error') {
            pill.style.borderColor = '#fca5a5';
            pill.style.background = '#fef2f2';
            pill.style.color = '#b91c1c';
            dot.style.background = '#ef4444';
            text.textContent = 'Sync Error';
            pill.title = `Cloud Sync Error: ${detail || 'Check connection or payload size'}. Click to retry.`;
        } else {
            pill.style.borderColor = '#fde68a';
            pill.style.background = '#fffbeb';
            pill.style.color = '#b45309';
            dot.style.background = '#f59e0b';
            text.textContent = 'Cloud Off';
            pill.title = detail || 'Cloud database not configured on server.';
        }
    } catch (e) {}
}
window.updateCloudSyncIndicator = updateCloudSyncIndicator;

async function manualCloudSyncNow() {
    if (typeof pullAppStateFromCloud !== 'function') return;
    updateCloudSyncIndicator('syncing', 'Manual sync in progress...');
    const changed = await pullAppStateFromCloud({ force: true });
    const st = window._mdsjCloudSyncStatus || {};
    if (st.ok && st.cloudConfigured) {
        if (typeof showToast === 'function') {
            showToast(changed ? 'Cloud sync complete: updated with latest data.' : 'Cloud sync complete: already up to date.', 'success');
        }
    } else if (!st.cloudConfigured && st.isVercel) {
        if (typeof showToast === 'function') showToast('Cloud database is not configured on Vercel.', 'warning');
    }
}
window.manualCloudSyncNow = manualCloudSyncNow;

function exportFullSystemBackup() {
    if (typeof isAdmin !== 'function' || !isAdmin()) {
        if (typeof showToast === 'function') showToast('Access Restricted: Only administrator accounts can export full system backups.', 'warning');
        return;
    }
    try {
        const backup = {
            exportedAt: new Date().toISOString(),
            origin: (typeof window !== 'undefined' && window.location) ? window.location.origin : '',
            version: 1,
            keys: {}
        };
        for (let i = 0; i < localStorage.length; i++) {
            const k = localStorage.key(i);
            if (k && k.startsWith('mdsj_')) {
                backup.keys[k] = localStorage.getItem(k);
            }
        }
        const count = Object.keys(backup.keys).length;
        const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
        a.download = `mdsjfi-full-backup-${stamp}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => { try { URL.revokeObjectURL(a.href); } catch (e) {} }, 2000);
        if (typeof showToast === 'function') {
            showToast(`Full backup exported (${count} storage keys).`, 'success');
        }
    } catch (e) {
        console.error('[Backup] Export error:', e);
        if (typeof showToast === 'function') showToast('Failed to export backup: ' + e.message, 'error');
    }
}
window.exportFullSystemBackup = exportFullSystemBackup;

function triggerImportFullSystemBackup() {
    if (typeof isAdmin !== 'function' || !isAdmin()) {
        if (typeof showToast === 'function') showToast('Access Restricted: Only administrator accounts can restore system backups.', 'warning');
        return;
    }
    if (typeof guardAuditorReadOnly === 'function' && guardAuditorReadOnly('restoring a system backup')) return;
    const input = document.getElementById('fullBackupImportInput');
    if (input) {
        input.value = '';
        input.click();
    }
}
window.triggerImportFullSystemBackup = triggerImportFullSystemBackup;

async function handleFullSystemBackupImport(inputEl) {
    if (typeof isAdmin !== 'function' || !isAdmin()) {
        if (typeof showToast === 'function') showToast('Access Restricted: Only administrator accounts can restore system backups.', 'warning');
        if (inputEl) inputEl.value = '';
        return;
    }
    const file = inputEl && inputEl.files && inputEl.files[0];
    if (!file) return;
    try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        const keysMap = parsed && parsed.keys && typeof parsed.keys === 'object' ? parsed.keys : null;
        if (!keysMap) throw new Error('Invalid backup file format (missing "keys" object).');

        const mdsjKeys = Object.entries(keysMap).filter(([k]) => k && k.startsWith('mdsj_'));
        if (mdsjKeys.length === 0) throw new Error('Backup file contains no MDSJFI records.');

        if (!confirm(`Restore ${mdsjKeys.length} data entries from "${file.name}" and sync them to the cloud?`)) {
            return;
        }

        updateCloudSyncIndicator('syncing', 'Restoring backup & pushing to cloud...');
        window._isInitializingLocalSeed = true;
        try {
            mdsjKeys.forEach(([k, v]) => {
                if (v !== null && v !== undefined) {
                    localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
                }
            });
            if (typeof loadStudents === 'function') loadStudents();
        } finally {
            window._isInitializingLocalSeed = false;
        }

        try { if (typeof populateSchoolYearDropdowns === 'function') populateSchoolYearDropdowns(); } catch (e) {}
        try { if (typeof refreshAll === 'function') refreshAll(); } catch (e) {}

        // Push all restored collections immediately to Upstash Redis
        const collectionPairs = [
            ['students', DB_KEY, true],
            ['cash_flow', CASH_FLOW_KEY, false],
            ['faculty_payroll', PAYROLL_STORAGE_KEY, false],
            ['payroll_archives', PAYROLL_ARCHIVES_STORAGE_KEY, false],
            ['exam_overrides', 'mdsj_exam_overrides', false],
            ['activities', ACTIVITIES_KEY, false],
            ['face_enrollments', 'mdsj_face_enrollments', false],
            ['face_logs', 'mdsj_face_attendance_logs', false],
            ['user_passwords', 'mdsj_user_passwords', false],
            ['custom_school_years', 'mdsj_custom_school_years', false]
        ];
        for (const [ck, lsKey, isStudents] of collectionPairs) {
            try {
                const raw = localStorage.getItem(lsKey);
                if (!raw) continue;
                const val = JSON.parse(raw);
                const out = isStudents && Array.isArray(val) ? compactStudentsForCloud(val) : val;
                await pushAppStateToCloud(ck, out, true);
            } catch (e) {}
        }
        try { if (typeof syncDeletedPhotoMarkersToCloud === 'function') syncDeletedPhotoMarkersToCloud(); } catch (e) {}
        try { if (typeof syncDeletedDocMarkersToCloud === 'function') syncDeletedDocMarkersToCloud(); } catch (e) {}

        if (typeof showToast === 'function') {
            showToast(`Backup restored (${mdsjKeys.length} keys) and synced to cloud!`, 'success');
        }
    } catch (err) {
        console.error('[Backup] Restore error:', err);
        updateCloudSyncIndicator('error', err.message);
        if (typeof showToast === 'function') showToast('Backup restore failed: ' + err.message, 'error');
    } finally {
        if (inputEl) inputEl.value = '';
    }
}
window.handleFullSystemBackupImport = handleFullSystemBackupImport;

function pushAppStateToCloud(key, data, immediate = false, deletedIds = null) {
    if (window._isHydratingCloudState || window._isInitializingLocalSeed) return Promise.resolve(null);
    if (typeof fetch !== 'function' || typeof window === 'undefined' || !window.location || !window.location.protocol.startsWith('http')) {
        return Promise.resolve(null);
    }
    const nowTs = Date.now();
    setCloudTimestamp(key, nowTs);
    const resolvedDeletedIds = deletedIds || getCloudDeletedIds(key);

    const doSend = () => {
        updateCloudSyncIndicator('syncing', `Saving ${key}...`);
        const origin = getAppOrigin();
        const endpoint = (origin ? origin : '') + '/api/app-state';
        const u = (typeof getCurrentUser === 'function') ? getCurrentUser() : null;
        let sendData = data;
        let payload = {
            key,
            data: sendData,
            deletedIds: resolvedDeletedIds,
            updatedAt: nowTs,
            updatedBy: (u && (u.username || u.displayName)) || 'system'
        };
        let bodyStr = JSON.stringify(payload);

        // 2nd-pass compaction if students payload approaches Upstash 1MB REST limit
        if (key === 'students' && bodyStr.length > 780000 && Array.isArray(sendData)) {
            sendData = sendData.map(s => {
                if (!s || typeof s !== 'object') return s;
                const copy = { ...s };
                if (copy.photo && typeof copy.photo === 'string' && copy.photo.startsWith('data:') && copy.photo.length > 500) {
                    copy.photo = (copy.blobPhoto && !copy.blobPhoto.startsWith('data:')) ? copy.blobPhoto : '';
                }
                ['birthCertDoc', 'torDoc', 'studentCardDoc', 'escAnnexDDoc', 'escAnnexFDoc'].forEach(df => {
                    if (copy[df] && typeof copy[df] === 'object' && copy[df].data && typeof copy[df].data === 'string' && copy[df].data.startsWith('data:') && copy[df].data.length > 500) {
                        copy[df] = { ...copy[df], data: (copy[df].url && !copy[df].url.startsWith('data:')) ? copy[df].url : '' };
                    }
                });
                if (copy.signature && typeof copy.signature === 'string' && copy.signature.startsWith('data:') && copy.signature.length > 4000) {
                    copy.signature = copy.signatureUrl || '';
                }
                return copy;
            });
            payload = { ...payload, data: sendData };
            bodyStr = JSON.stringify(payload);
        }

        if (bodyStr.length > 950000) {
            const msg = `'${key}' payload (${Math.round(bodyStr.length / 1024)} KB) exceeds cloud sync limit (950 KB).`;
            console.error('[CloudSync]', msg);
            updateCloudSyncIndicator('error', msg);
            if (typeof showToast === 'function') showToast('Cloud Sync Warning: ' + msg, 'warning');
            return Promise.resolve(null);
        }

        return fetch(endpoint, {
            method: 'POST',
            cache: 'no-store',
            // Note: Chrome/Edge reject fetch keepalive:true for payloads > 64KB
            keepalive: bodyStr.length < 60000,
            headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-cache' },
            body: bodyStr
        })
        .then(async res => {
            const resJson = await res.json().catch(() => null);
            if (!res.ok || (resJson && resJson.ok === false)) {
                const errMsg = (resJson && (resJson.error || resJson.redisError)) || `HTTP ${res.status}`;
                console.error(`[CloudSync] Failed saving '${key}' to server:`, errMsg);
                window._mdsjCloudSyncStatus = { ok: false, error: errMsg };
                updateCloudSyncIndicator('error', errMsg);
                if (typeof showToast === 'function') showToast(`Cloud sync error (${key}): ${errMsg}`, 'warning');
                return null;
            }
            if (resJson) {
                const okCloud = Boolean(resJson.cloudConfigured || !resJson.isVercel);
                window._mdsjCloudSyncStatus = {
                    ok: okCloud,
                    cloudConfigured: resJson.cloudConfigured,
                    persistedToCloud: resJson.persistedToCloud,
                    storage: resJson.storage,
                    isVercel: resJson.isVercel,
                    blobError: resJson.blobError
                };
                if (resJson.blobError) {
                    console.warn(`[CloudSync] Cloud storage notice for '${key}':`, resJson.blobError);
                    updateCloudSyncIndicator('error', resJson.blobError);
                } else if (okCloud) {
                    updateCloudSyncIndicator('synced', resJson.storage === 'upstash-redis' ? 'Upstash Redis' : resJson.storage);
                } else {
                    updateCloudSyncIndicator('unconfigured', 'Cloud database not configured');
                }
                if (resJson.isVercel && !resJson.cloudConfigured && !_warnedUnconfiguredCloud) {
                    _warnedUnconfiguredCloud = true;
                    console.warn('[CloudSync] Cloud Redis env vars are not configured on Vercel; edits are kept locally in this browser.');
                }
            }
            return resJson;
        })
        .catch(err => {
            console.error(`[CloudSync] Network error pushing '${key}':`, err);
            window._mdsjCloudSyncStatus = { ok: false, error: err.message };
            updateCloudSyncIndicator('error', err.message);
            return null;
        });
    };

    if (immediate) {
        if (_cloudPushTimers[key]) {
            clearTimeout(_cloudPushTimers[key]);
            delete _cloudPushTimers[key];
        }
        return doSend();
    }
    if (_cloudPushTimers[key]) clearTimeout(_cloudPushTimers[key]);
    _cloudPushTimers[key] = setTimeout(() => {
        delete _cloudPushTimers[key];
        doSend();
    }, 180);
    return Promise.resolve(null);
}
window.pushAppStateToCloud = pushAppStateToCloud;

async function pullAppStateFromCloud(options = {}) {
    if (typeof fetch !== 'function' || typeof window === 'undefined' || !window.location || !window.location.protocol.startsWith('http')) return false;
    const now = Date.now();
    if (!options.force && _cloudPullInFlight) return _cloudPullInFlight;
    if (!options.force && (now - _lastCloudPullAt) < 8000 && !options.initial) return false;

    const origin = getAppOrigin();
    const endpoint = `${origin ? origin : ''}/api/app-state?v=${now}&_ts=${Math.random().toString(36).slice(2, 7)}`;

    _cloudPullInFlight = fetch(endpoint, {
        method: 'GET',
        cache: 'no-store',
        headers: { 'Cache-Control': 'no-cache', 'Pragma': 'no-cache' }
    })
    .then(async res => {
        if (!res.ok) {
            console.error('[CloudSync] Failed loading cloud state (HTTP ' + res.status + ')');
            updateCloudSyncIndicator('error', 'HTTP ' + res.status);
            return false;
        }
        const payload = await res.json().catch(() => null);
        if (!payload || !payload.ok || !payload.collections) {
            updateCloudSyncIndicator('error', 'Invalid server response');
            return false;
        }

        _lastCloudPullAt = Date.now();
        const canTrustServerState = Boolean(payload.cloudConfigured) || payload.isVercel === false;
        window._mdsjCloudSyncStatus = {
            ok: canTrustServerState,
            cloudConfigured: Boolean(payload.cloudConfigured),
            storage: payload.storage,
            isVercel: Boolean(payload.isVercel),
            blobError: payload.blobError || null
        };

        if (!canTrustServerState) {
            updateCloudSyncIndicator('unconfigured', 'Cloud database not configured on Vercel');
            if (!_warnedUnconfiguredCloud) {
                _warnedUnconfiguredCloud = true;
                console.warn('[CloudSync] Cross-PC sync inactive: Upstash Redis environment variables are not configured on Vercel.');
                if ((typeof isAdmin === 'function' && isAdmin() || typeof isRegistrar === 'function' && isRegistrar()) && typeof showToast === 'function') {
                    showToast('Cloud Sync Inactive: Configure Upstash Redis (KV_REST_API_URL & KV_REST_API_TOKEN) in Vercel Storage.', 'warning');
                }
            }
            return false;
        }
        updateCloudSyncIndicator('synced', payload.storage === 'upstash-redis' ? 'Upstash Redis' : payload.storage);

        const collections = payload.collections || {};
        const localTs = getCloudTimestamps();
        let changedAny = false;
        let studentsUpdated = false;
        const pushBackQueue = [];

        window._isHydratingCloudState = true;
        try {
            // Array collections merged safely per record
            const arrayCollections = [
                { ck: 'students', lsKey: DB_KEY },
                { ck: 'cash_flow', lsKey: CASH_FLOW_KEY },
                { ck: 'faculty_payroll', lsKey: PAYROLL_STORAGE_KEY },
                { ck: 'payroll_archives', lsKey: PAYROLL_ARCHIVES_STORAGE_KEY },
                { ck: 'activities', lsKey: ACTIVITIES_KEY },
                { ck: 'face_enrollments', lsKey: 'mdsj_face_enrollments' },
                { ck: 'face_logs', lsKey: 'mdsj_face_attendance_logs' }
            ];

            for (const { ck, lsKey } of arrayCollections) {
                let localArr = [];
                try {
                    const raw = localStorage.getItem(lsKey);
                    if (raw) {
                        const parsed = JSON.parse(raw);
                        if (Array.isArray(parsed)) localArr = parsed;
                    }
                } catch (e) {}

                const remoteEntry = collections[ck];
                if (!remoteEntry || !Array.isArray(remoteEntry.data)) {
                    // Seed cloud once from local data if cloud doesn't have this collection yet
                    if (localArr.length > 0 && canTrustServerState) {
                        const outData = (ck === 'students') ? compactStudentsForCloud(localArr) : localArr;
                        pushBackQueue.push({ ck, data: outData, deletedIds: getCloudDeletedIds(ck) });
                    }
                    continue;
                }

                const resMerge = mergeArrayCollections(
                    ck,
                    localArr,
                    remoteEntry.data,
                    remoteEntry.deletedIds,
                    remoteEntry.updatedAt
                );
                if (resMerge.changedLocal) {
                    const storedData = (ck === 'students') ? compactStudentsForCloud(resMerge.merged) : resMerge.merged;
                    if (ck === 'students') students = resMerge.merged;
                    try { localStorage.setItem(lsKey, JSON.stringify(storedData)); } catch (e) {}
                    if (ck === 'payroll_archives') localStorage.setItem('mdsj_payroll_archives_initialized', 'true');
                    if (ck === 'students') studentsUpdated = true;
                    changedAny = true;
                }
                if (remoteEntry.updatedAt) setCloudTimestamp(ck, Math.max(Number(localTs[ck]) || 0, Number(remoteEntry.updatedAt) || 0));
                if (resMerge.needsPushBack) {
                    const outData = (ck === 'students') ? compactStudentsForCloud(resMerge.merged) : resMerge.merged;
                    pushBackQueue.push({ ck, data: outData, deletedIds: resMerge.deletedIds });
                }
            }

            // Authoritative last-write-wins sync for exam_overrides so revoking/deleting overrides propagates instead of being re-added
            const remoteOverrides = collections.exam_overrides;
            let localOverrides = {};
            try {
                const rawOv = localStorage.getItem('mdsj_exam_overrides');
                if (rawOv) localOverrides = JSON.parse(rawOv) || {};
            } catch (e) {}
            const localOvTs = Number(localTs.exam_overrides) || 0;
            if (!remoteOverrides || !remoteOverrides.data || typeof remoteOverrides.data !== 'object') {
                if (Object.keys(localOverrides).length > 0 && canTrustServerState) {
                    pushBackQueue.push({ ck: 'exam_overrides', data: localOverrides });
                }
            } else {
                const remoteOvTs = Number(remoteOverrides.updatedAt) || 0;
                if (remoteOvTs > localOvTs) {
                    const nextOverrides = (remoteOverrides.data && typeof remoteOverrides.data === 'object') ? remoteOverrides.data : {};
                    try { localStorage.setItem('mdsj_exam_overrides', JSON.stringify(nextOverrides)); } catch (e) {}
                    setCloudTimestamp('exam_overrides', remoteOvTs);
                    changedAny = true;
                    // Keep student.examOverride in sync so revoked overrides do not resurrect from student objects
                    try {
                        const stRaw = localStorage.getItem(STORAGE_KEY);
                        if (stRaw) {
                            const stList = JSON.parse(stRaw);
                            if (Array.isArray(stList)) {
                                let stChanged = false;
                                stList.forEach(st => {
                                    if (!st) return;
                                    const stKeys = [st.id, st.studentNo, st.studentNumber, st.lrn, st.name].filter(Boolean).map(v => String(v).trim());
                                    const matchedOv = stKeys.map(k => nextOverrides[k]).find(Boolean) || null;
                                    if (matchedOv && JSON.stringify(st.examOverride) !== JSON.stringify(matchedOv)) {
                                        st.examOverride = matchedOv;
                                        stChanged = true;
                                    } else if (!matchedOv && st.examOverride) {
                                        delete st.examOverride;
                                        stChanged = true;
                                    }
                                });
                                if (stChanged) {
                                    localStorage.setItem(STORAGE_KEY, JSON.stringify(stList));
                                }
                            }
                        }
                    } catch (e) {}
                } else if (localOvTs > remoteOvTs) {
                    pushBackQueue.push({ ck: 'exam_overrides', data: localOverrides });
                }
            }

            // Authoritative last-write-wins sync for payroll_exclusions (per-sheet removals without deleting employee DB)
            const remoteExcl = collections.payroll_exclusions;
            let localExcl = {};
            try {
                const rawEx = localStorage.getItem('mdsj_payroll_exclusions');
                if (rawEx) localExcl = JSON.parse(rawEx) || {};
            } catch (e) {}
            const localExTs = Number(localTs.payroll_exclusions) || 0;
            if (!remoteExcl || !remoteExcl.data || typeof remoteExcl.data !== 'object') {
                if (Object.keys(localExcl).length > 0 && canTrustServerState) {
                    pushBackQueue.push({ ck: 'payroll_exclusions', data: localExcl });
                }
            } else {
                const remoteExTs = Number(remoteExcl.updatedAt) || 0;
                if (remoteExTs > localExTs) {
                    const nextExcl = (remoteExcl.data && typeof remoteExcl.data === 'object') ? remoteExcl.data : {};
                    try { localStorage.setItem('mdsj_payroll_exclusions', JSON.stringify(nextExcl)); } catch (e) {}
                    setCloudTimestamp('payroll_exclusions', remoteExTs);
                    changedAny = true;
                } else if (localExTs > remoteExTs) {
                    pushBackQueue.push({ ck: 'payroll_exclusions', data: localExcl });
                }
            }

            // Authoritative last-write-wins sync for payroll_sheets (clean per-sheet roster & custom title)
            const remoteSheets = collections.payroll_sheets;
            let localSheets = {};
            try {
                const rawSh = localStorage.getItem('mdsj_payroll_sheets');
                if (rawSh) localSheets = JSON.parse(rawSh) || {};
            } catch (e) {}
            const localShTs = Number(localTs.payroll_sheets) || 0;
            if (!remoteSheets || !remoteSheets.data || typeof remoteSheets.data !== 'object') {
                if (Object.keys(localSheets).length > 0 && canTrustServerState) {
                    pushBackQueue.push({ ck: 'payroll_sheets', data: localSheets });
                }
            } else {
                const remoteShTs = Number(remoteSheets.updatedAt) || 0;
                if (remoteShTs > localShTs) {
                    const nextSheets = (remoteSheets.data && typeof remoteSheets.data === 'object') ? remoteSheets.data : {};
                    try { localStorage.setItem('mdsj_payroll_sheets', JSON.stringify(nextSheets)); } catch (e) {}
                    setCloudTimestamp('payroll_sheets', remoteShTs);
                    changedAny = true;
                } else if (localShTs > remoteShTs) {
                    pushBackQueue.push({ ck: 'payroll_sheets', data: localSheets });
                }
            }

            // Authoritative last-write-wins sync for user_grants (admin Action Grants per user)
            const remoteGrants = collections.user_grants;
            let localGrants = {};
            try {
                const rawGr = localStorage.getItem('mdsj_user_grants');
                if (rawGr) localGrants = JSON.parse(rawGr) || {};
            } catch (e) {}
            const localGrTs = Number(localTs.user_grants) || 0;
            if (!remoteGrants || !remoteGrants.data || typeof remoteGrants.data !== 'object') {
                if (Object.keys(localGrants).length > 0 && canTrustServerState) {
                    pushBackQueue.push({ ck: 'user_grants', data: localGrants });
                }
            } else {
                const remoteGrTs = Number(remoteGrants.updatedAt) || 0;
                if (remoteGrTs > localGrTs) {
                    const nextGrants = (remoteGrants.data && typeof remoteGrants.data === 'object') ? remoteGrants.data : {};
                    try { localStorage.setItem('mdsj_user_grants', JSON.stringify(nextGrants)); } catch (e) {}
                    setCloudTimestamp('user_grants', remoteGrTs);
                    changedAny = true;
                    try { if (typeof applyUserActionGrantsUI === 'function') applyUserActionGrantsUI(); } catch (e) {}
                } else if (localGrTs > remoteGrTs) {
                    pushBackQueue.push({ ck: 'user_grants', data: localGrants });
                }
            }

            // Object map collections merged by key
            const mapCollections = [
                { ck: 'user_passwords', lsKey: 'mdsj_user_passwords' }
            ];
            for (const { ck, lsKey } of mapCollections) {
                let localObj = {};
                try {
                    const raw = localStorage.getItem(lsKey);
                    if (raw) localObj = JSON.parse(raw) || {};
                } catch (e) {}
                const remoteEntry = collections[ck];
                if (!remoteEntry || !remoteEntry.data || typeof remoteEntry.data !== 'object') {
                    if (Object.keys(localObj).length > 0 && canTrustServerState) {
                        pushBackQueue.push({ ck, data: localObj });
                    }
                    continue;
                }
                const resObj = mergeObjectCollections(localObj, remoteEntry.data, remoteEntry.updatedAt, localTs[ck]);
                if (resObj.changedLocal) {
                    try { localStorage.setItem(lsKey, JSON.stringify(resObj.merged)); } catch (e) {}
                    changedAny = true;
                }
                if (remoteEntry.updatedAt) setCloudTimestamp(ck, Math.max(Number(localTs[ck]) || 0, Number(remoteEntry.updatedAt) || 0));
                if (resObj.needsPushBack) pushBackQueue.push({ ck, data: resObj.merged });
            }

            // Custom school years union
            const syEntry = collections.custom_school_years;
            if (syEntry && Array.isArray(syEntry.data)) {
                let localSy = [];
                try { localSy = JSON.parse(localStorage.getItem('mdsj_custom_school_years') || '[]') || []; } catch (e) {}
                const unionSy = Array.from(new Set([...localSy, ...syEntry.data]));
                if (unionSy.length !== localSy.length) {
                    localStorage.setItem('mdsj_custom_school_years', JSON.stringify(unionSy));
                    changedAny = true;
                }
                setCloudTimestamp('custom_school_years', syEntry.updatedAt || Date.now());
            }

            // Deleted photo/doc marker maps
            if (collections.deleted_photos && collections.deleted_photos.data && Number(collections.deleted_photos.updatedAt || 0) > (Number(localTs.deleted_photos) || 0)) {
                const delMap = collections.deleted_photos.data || {};
                for (let i = localStorage.length - 1; i >= 0; i--) {
                    const lk = localStorage.key(i);
                    if (lk && lk.startsWith('mdsj_deleted_photo_') && !(lk in delMap)) localStorage.removeItem(lk);
                }
                Object.entries(delMap).forEach(([k, v]) => localStorage.setItem(k, String(v)));
                setCloudTimestamp('deleted_photos', collections.deleted_photos.updatedAt);
                changedAny = true;
            }
            if (collections.deleted_docs && collections.deleted_docs.data && Number(collections.deleted_docs.updatedAt || 0) > (Number(localTs.deleted_docs) || 0)) {
                const delMap = collections.deleted_docs.data || {};
                for (let i = localStorage.length - 1; i >= 0; i--) {
                    const lk = localStorage.key(i);
                    if (lk && lk.startsWith('mdsj_deleted_docs_') && !(lk in delMap)) localStorage.removeItem(lk);
                }
                Object.entries(delMap).forEach(([k, v]) => localStorage.setItem(k, String(v)));
                setCloudTimestamp('deleted_docs', collections.deleted_docs.updatedAt);
                changedAny = true;
            }
        } finally {
            window._isHydratingCloudState = false;
        }

        // Push back any newer local records/edits after hydration completes
        if (pushBackQueue.length > 0 && canTrustServerState) {
            pushBackQueue.forEach(item => {
                pushAppStateToCloud(item.ck, item.data, true, item.deletedIds || null);
            });
        }

        if (changedAny) {
            if (studentsUpdated || collections.cash_flow || collections.deleted_photos || collections.deleted_docs) {
                window._isInitializingLocalSeed = true;
                try {
                    if (typeof loadStudents === 'function') loadStudents();
                } finally {
                    window._isInitializingLocalSeed = false;
                }
            }
            try { if (typeof populateSchoolYearDropdowns === 'function') populateSchoolYearDropdowns(); } catch (e) {}
            try { if (typeof refreshAll === 'function') refreshAll(); } catch (e) {}
            try {
                const urlStuKey = (typeof getStudentIdFromUrl === 'function') ? getStudentIdFromUrl() : null;
                if (urlStuKey && typeof findStudent === 'function' && typeof viewStudent === 'function') {
                    const target = findStudent(urlStuKey);
                    if (target) viewStudent(target.id);
                } else if (typeof currentViewId !== 'undefined' && currentViewId) {
                    const vModal = document.getElementById('viewModal');
                    if (vModal && (vModal.classList.contains('active') || vModal.classList.contains('show'))) {
                        viewStudent(currentViewId);
                    }
                }
            } catch (e) {}
        }
        return changedAny;
    })
    .catch(err => {
        console.warn('[CloudSync] Pull error:', err);
        return false;
    })
    .finally(() => {
        _cloudPullInFlight = null;
    });

    return _cloudPullInFlight;
}
window.pullAppStateFromCloud = pullAppStateFromCloud;

// ======================== INITIALIZATION & AUTH ========================

function updateLoginGreeting() {
    try {
        const titleEl = document.getElementById('loginGreetingText');
        const iconEl = document.getElementById('loginGreetingIcon');
        if (!titleEl) return;

        // Strictly evaluate Philippine Standard Time (Asia/Manila, UTC+8) using Intl.DateTimeFormat
        let phtHour = NaN;
        try {
            const phtFormatter = new Intl.DateTimeFormat('en-US', {
                timeZone: 'Asia/Manila',
                hour: 'numeric',
                hour12: false
            });
            const parts = phtFormatter.formatToParts ? phtFormatter.formatToParts(new Date()) : null;
            const hourPart = parts ? parts.find(p => p.type === 'hour') : null;
            if (hourPart) {
                phtHour = parseInt(hourPart.value, 10);
            } else {
                phtHour = parseInt(phtFormatter.format(new Date()), 10);
            }
            if (phtHour === 24) phtHour = 0;
        } catch(e) {
            phtHour = NaN;
        }

        if (isNaN(phtHour) || phtHour < 0 || phtHour > 23) {
            const now = new Date();
            phtHour = (now.getUTCHours() + 8) % 24;
        }

        let greeting = "Good evening, Personnel!";
        let iconHtml = '<i class="fas fa-moon" style="color: #93c5fd;"></i>';

        if (phtHour >= 5 && phtHour < 12) {
            // 5:00 AM – 11:59 AM (PHT): "Good morning, Personnel!" (subtle sun/sunrise icon)
            greeting = "Good morning, Personnel!";
            iconHtml = '<i class="fas fa-sun" style="color: #fde047;"></i>';
        } else if (phtHour >= 12 && phtHour < 18) {
            // 12:00 PM – 5:59 PM (PHT): "Good afternoon, Personnel!" (bright sun icon)
            greeting = "Good afternoon, Personnel!";
            iconHtml = '<i class="fas fa-sun" style="color: #facc15;"></i>';
        } else {
            // 6:00 PM – 4:59 AM (PHT): "Good evening, Personnel!" (crescent moon icon)
            greeting = "Good evening, Personnel!";
            iconHtml = '<i class="fas fa-moon" style="color: #93c5fd;"></i>';
        }

        titleEl.textContent = greeting;
        if (iconEl) iconEl.innerHTML = iconHtml;
    } catch(e) {}
}
window.updateLoginGreeting = updateLoginGreeting;
window.updatePhilippineTimeGreeting = updateLoginGreeting;
window.updateLoginGreeting = updateLoginGreeting;

function initApp() {
    try {
        const isReload = (window.performance && window.performance.navigation && window.performance.navigation.type === 1) ||
                         (window.performance && window.performance.getEntriesByType && window.performance.getEntriesByType('navigation')[0] && window.performance.getEntriesByType('navigation')[0].type === 'reload');
        if (isReload) {
            const overlay = document.getElementById('appRefreshOverlay');
            if (overlay) {
                overlay.classList.add('active');
                setTimeout(() => overlay.classList.remove('active'), 450);
            }
        }
    } catch(e) {}

    let savedSy = '2026-2027';
    try {
        savedSy = sessionStorage.getItem('mdsj_selected_sy') || localStorage.getItem('mdsj_selected_sy') || '2026-2027';
    } catch(e) {}
    currentSchoolYear = savedSy;

    // Load persistent activities log (or initialize if empty)
    try {
        const storedActs = localStorage.getItem(ACTIVITIES_KEY);
        if (!storedActs) {
            localStorage.setItem(ACTIVITIES_KEY, JSON.stringify([]));
        }
    } catch(e) {}

    window._isInitializingLocalSeed = true;
    try {
        loadStudents();
        initGeoDropdowns();
        try { getCashFlowEntries(); } catch(e) {}
        try { getPayrollEmployees(); } catch(e) {}
    } finally {
        window._isInitializingLocalSeed = false;
    }
    try { initDashboardQuickSearch(); } catch(e) {}
    try { applySidebarCollapseState(); } catch(e) {}
    try { if (typeof window.initThemeMode === 'function') window.initThemeMode(); } catch(e) {}
    try { 
        updateLoginGreeting(); 
        if (!window._phtGreetingInterval) {
            window._phtGreetingInterval = setInterval(updateLoginGreeting, 60000);
        }
    } catch(e) {}

    // Check for direct mobile / online QR scan or URL route (/profile/[student_id], ?profile=..., ?lrn=...)
    let directStudentTarget = null;
    try {
        const studentKey = getStudentIdFromUrl();
        if (studentKey) {
            if (typeof loadStudents === 'function') loadStudents();
            directStudentTarget = findStudent(studentKey);
        }
    } catch(e) {}

    const u = getCurrentUser();
    if (u && u.username) {
        showApp(u);
        if (directStudentTarget) {
            document.documentElement.classList.add('direct-profile-view', 'guest-qr-view');
            window.isQrScanSession = true;
            // Automatically push through directly to the specific student's profile
            setTimeout(() => {
                viewStudent(directStudentTarget.id);
                try {
                    if (window.location.protocol.startsWith('http') && !window.location.pathname.includes('/student/') && !window.location.pathname.includes('/profile/')) {
                        const cleanPath = window.location.pathname.replace(/\/index\.html$/i, '').replace(/\/+$/, '');
                        window.history.replaceState({}, '', (cleanPath || '') + '/?student=' + encodeURIComponent(directStudentTarget.id));
                    }
                } catch(e) {}
            }, 100);
        }
    } else {
        if (directStudentTarget) {
            // Direct profile view for scanned QR code without requiring manual login or searching
            const overlay = document.getElementById('loginOverlay');
            if (overlay) {
                overlay.classList.add('hidden');
                overlay.style.removeProperty('display');
                overlay.style.display = 'none';
            }
            document.documentElement.classList.add('direct-profile-view', 'guest-qr-view');
            document.documentElement.classList.remove('user-logged-in');
            document.body.classList.remove('app-hidden');
            setTimeout(() => {
                viewStudent(directStudentTarget.id);
                try {
                    if (window.location.protocol.startsWith('http') && !window.location.pathname.includes('/student/') && !window.location.pathname.includes('/profile/')) {
                        const cleanPath = window.location.pathname.replace(/\/index\.html$/i, '').replace(/\/+$/, '');
                        window.history.replaceState({}, '', (cleanPath || '') + '/?student=' + encodeURIComponent(directStudentTarget.id));
                    }
                } catch(e) {}
            }, 50);
        } else {
            const overlay = document.getElementById('loginOverlay');
            if (overlay) {
                overlay.classList.remove('hidden');
                overlay.style.removeProperty('display');
                overlay.style.display = 'flex';
            }
            document.documentElement.classList.remove('user-logged-in', 'direct-profile-view', 'guest-qr-view');
            document.body.classList.add('app-hidden');
        }
    }

    try {
        if (typeof pullAppStateFromCloud === 'function') {
            pullAppStateFromCloud({ initial: true, force: true }).then((updated) => {
                if (updated) return;
                const sKey = (typeof getStudentIdFromUrl === 'function') ? getStudentIdFromUrl() : null;
                if (sKey && !directStudentTarget && typeof findStudent === 'function' && typeof viewStudent === 'function') {
                    const found = findStudent(sKey);
                    if (found) viewStudent(found.id);
                }
            });
        }
        if (!window._cloudSyncFocusBound && typeof window !== 'undefined' && window.addEventListener) {
            window._cloudSyncFocusBound = true;
            window.addEventListener('focus', () => {
                try { if (typeof pullAppStateFromCloud === 'function') pullAppStateFromCloud({ reason: 'focus' }); } catch (e) {}
            });
            document.addEventListener('visibilitychange', () => {
                if (document.visibilityState === 'visible') {
                    try { if (typeof pullAppStateFromCloud === 'function') pullAppStateFromCloud({ reason: 'visible' }); } catch (e) {}
                }
            });
            if (!window._cloudSyncInterval) {
                window._cloudSyncInterval = setInterval(() => {
                    if (document.visibilityState === 'visible' && typeof pullAppStateFromCloud === 'function') {
                        pullAppStateFromCloud({ reason: 'poll' });
                    }
                }, 25000);
            }
        }
    } catch (e) {}
}

function showApp(user) {
    currentUser = user || getCurrentUser();
    if (!currentUser || !currentUser.username) {
        const overlay = document.getElementById('loginOverlay');
        if (overlay) {
            overlay.classList.remove('hidden');
            overlay.style.removeProperty('display');
            overlay.style.display = 'flex';
        }
        document.documentElement.classList.remove('user-logged-in');
        document.body.classList.add('app-hidden');
        return;
    }
    window.currentUser = currentUser;
    try {
        const userJson = JSON.stringify(currentUser);
        sessionStorage.setItem('mdsj_session', userJson);
        sessionStorage.setItem('mdsj_user', userJson);
        sessionStorage.setItem('currentUser', userJson);
        // Purge persistent localStorage session so closing window requires login on reopen
        localStorage.removeItem('mdsj_session');
        localStorage.removeItem('mdsj_user');
        localStorage.removeItem('mdsj_currentUser');
        localStorage.removeItem('currentUser');
    } catch(e) {}

    const overlay = document.getElementById('loginOverlay');
    if (overlay) {
        overlay.classList.add('hidden');
        overlay.style.display = 'none';
    }
    document.body.classList.remove('app-hidden');
    document.documentElement.classList.remove('guest-qr-view', 'direct-profile-view');
    document.documentElement.classList.add('user-logged-in');
    try {
        if (typeof pullAppStateFromCloud === 'function') {
            pullAppStateFromCloud({ reason: 'login', force: true });
        }
    } catch (e) {}

    if (isTeacher()) {
        document.body.classList.add('role-teacher');
        document.documentElement.classList.add('role-teacher');
    } else {
        document.body.classList.remove('role-teacher');
        document.documentElement.classList.remove('role-teacher');
    }

    if (isAuditor()) {
        document.body.classList.add('role-auditor');
        document.documentElement.classList.add('role-auditor');
    } else {
        document.body.classList.remove('role-auditor');
        document.documentElement.classList.remove('role-auditor');
    }

    const userEl = document.getElementById('loggedInUser');
    if (userEl) userEl.textContent = currentUser.displayName || (isAdmin() ? 'NI\u00D1O ALOYSIUS B. COLEGADO' : 'CARRELLE B. COLEGADO');
    const roleEl = document.getElementById('loggedInRole');
    if (roleEl) roleEl.textContent = currentUser.role || (isAdmin() ? 'School President' : 'Registrar / In-Charge, Accounting');
    const avatarEl = document.getElementById('sidebarUserAvatar');
    if (avatarEl) {
        if (isRegistrar()) {
            avatarEl.innerHTML = '<img src="' + (currentUser.avatar || 'registrar-avatar.jpg') + '" alt="' + (currentUser.displayName || 'Registrar') + '" class="president-avatar-img" width="48" height="48" loading="eager" decoding="sync">';
            avatarEl.classList.add('has-image');
        } else if (currentUser.role && currentUser.role.indexOf('Principal') !== -1) {
            avatarEl.innerHTML = '<img src="' + (currentUser.avatar || 'principal-avatar.jpg') + '" alt="' + (currentUser.displayName || 'Principal') + '" class="president-avatar-img" width="48" height="48" loading="eager" decoding="sync">';
            avatarEl.classList.add('has-image');
        } else if (isTeacher()) {
            if (currentUser.avatar) {
                avatarEl.innerHTML = '<img src="' + currentUser.avatar + '" alt="' + (currentUser.displayName || 'Teacher') + '" class="president-avatar-img" width="48" height="48" loading="eager" decoding="sync">';
                avatarEl.classList.add('has-image');
            } else {
                avatarEl.innerHTML = '<div style="width:100%; height:100%; border-radius:50%; background:#dbeafe; color:#1e40af; display:flex; align-items:center; justify-content:center; font-size:1.25rem; font-weight:700;"><i class="fas fa-chalkboard-teacher"></i></div>';
                avatarEl.classList.remove('has-image');
            }
        } else if (isAuditor()) {
            avatarEl.innerHTML = '<div style="width:100%; height:100%; border-radius:50%; background:#ecfeff; color:#0e7490; display:flex; align-items:center; justify-content:center; font-size:1.25rem; font-weight:700;"><i class="fas fa-user-shield"></i></div>';
            avatarEl.classList.remove('has-image');
        } else {
            avatarEl.innerHTML = '<img src="president-avatar.jpg" alt="' + (currentUser.displayName || 'President') + '" class="president-avatar-img" width="48" height="48" loading="eager" decoding="sync">';
            avatarEl.classList.add('has-image');
        }
    }

    try {
        if (typeof window.updateTopUserProfileUI === 'function') {
            window.updateTopUserProfileUI(currentUser);
        }
        if (typeof window.initThemeMode === 'function') {
            window.initThemeMode();
        }
    } catch(e) {}

    try {
        if (!window._mdsAppEventsInitialized) {
            window._mdsAppEventsInitialized = true;
            try { initNavigation(); } catch (e) {}
            try { initForm(); } catch (e) {}
            try { initFilters(); } catch (e) {}
            try { initModals(); } catch (e) {}
            try { initExportImport(); } catch (e) {}
            try { initMobileMenu(); } catch (e) {}
        }
    } catch (e) {}
    try { populateSchoolYearDropdowns(); } catch (e) {}
    try { setGlobalSchoolYear('2026-2027', true); } catch (e) {}
    try { refreshAll(); } catch (e) {}
    try { updatePayrollArchivesBadge(); } catch (e) {}
    try { applyAuditorReadOnlyUI(); } catch (e) {}
    try { applyAdminActionTabVisibility(); } catch (e) {}
    try { applyUserActionGrantsUI(); } catch (e) {}
    try { initNotificationsAndPresence(); } catch (e) {}

    // Restore current active page on refresh / F5 within active session
    let savedPage = 'dashboard';
    try {
        const rawHash = (window.location.hash || '').replace('#', '').trim();
        const validHash = (rawHash && document.getElementById('page-' + (rawHash === 'cashflow' ? 'cash-flow' : rawHash))) ? rawHash : '';
        savedPage = validHash || sessionStorage.getItem('mdsj_active_page') || 'dashboard';
        if (!document.getElementById('page-' + (savedPage === 'cashflow' ? 'cash-flow' : savedPage))) {
            savedPage = 'dashboard';
        }
        if (isTeacher()) {
            const allowedPages = ['dashboard', 'students', 'clearance', 'teachers'];
            if (!allowedPages.includes(savedPage) && !savedPage.startsWith('grade')) {
                savedPage = 'dashboard';
            }
        }
    } catch(e) {}
    navigateTo(savedPage);
}

// ======================== NAVIGATION & S.Y. MANAGER ========================

function initNavigation() {
    document.querySelectorAll('.nav-item').forEach(item => {
        if (item.dataset.navBound === '1') return;
        item.dataset.navBound = '1';
        item.addEventListener('click', e => {
            const page = item.dataset.page;
            if (page) {
                e.preventDefault();
                if (page === 'add-student' && item.hasAttribute('onclick')) {
                    return;
                }
                navigateTo(page);
            }
        });
    });
}

function navigateTo(pageId) {
    if (!pageId) return;

    if (pageId === 'cashflow') pageId = 'cash-flow';

    if (typeof isTeacher === 'function' && isTeacher() && (typeof canCurrentUserShowHiddenTabs !== 'function' || !canCurrentUserShowHiddenTabs())) {
        const allowedTeacherPages = ['dashboard', 'students', 'clearance', 'teachers'];
        const isYearLevel = pageId.startsWith('grade');
        if (!allowedTeacherPages.includes(pageId) && !isYearLevel) {
            showToast('Access Restricted: Teachers can only access Dashboard, All Students, Year Level, Clearance, and Teachers.', 'warning');
            navigateTo('dashboard');
            return;
        }
    }

    if (pageId === 'online-users' && (typeof isAdmin !== 'function' || !isAdmin())) {
        showToast('Access Restricted: Only administrator accounts can view Online Users.', 'warning');
        navigateTo('dashboard');
        return;
    }

    if (pageId !== 'add-student' && typeof stopStudentPhotoCamera === 'function') {
        stopStudentPhotoCamera();
    }

    // Toggle view-fit-window mode for fixed-height single-window views
    const fitWindowPages = ['clearance', 'payroll', 'teachers', 'cash-flow', 'grade7', 'grade8', 'grade9', 'grade10', 'soa'];
    if (fitWindowPages.includes(pageId)) {
        document.body.classList.add('view-fit-window');
    } else {
        document.body.classList.remove('view-fit-window');
    }

    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    document.querySelectorAll('.nav-subitem').forEach(n => n.classList.remove('active'));

    const ylDropdown = document.getElementById('navYearLevelDropdown');
    const ylToggle = document.getElementById('btnYearLevelToggle');
    const actDropdown = document.getElementById('navActionDropdown');
    const actToggle = document.getElementById('btnActionMenuToggle');

    if (pageId.startsWith('grade')) {
        if (ylDropdown) ylDropdown.classList.add('open');
        if (ylToggle) {
            ylToggle.classList.add('active');
            ylToggle.setAttribute('aria-expanded', 'true');
        }
        const activeSub = document.querySelector(`.nav-subitem[data-page="${pageId}"]`);
        if (activeSub) activeSub.classList.add('active');
        if (actToggle) actToggle.classList.remove('active');
    } else if (pageId === 'online-users') {
        if (actDropdown) actDropdown.classList.add('open');
        if (actToggle) {
            actToggle.classList.add('active');
            actToggle.setAttribute('aria-expanded', 'true');
        }
        const activeSub = document.getElementById('navOnlineUsersSubtab');
        if (activeSub) activeSub.classList.add('active');
        if (ylToggle) ylToggle.classList.remove('active');
    } else {
        const navItem = document.querySelector(`.nav-item[data-page="${pageId}"]`);
        if (navItem) navItem.classList.add('active');
        if (ylToggle) ylToggle.classList.remove('active');
        if (actToggle) actToggle.classList.remove('active');
    }

    document.querySelectorAll('.page').forEach(p => {
        p.classList.remove('active');
        p.style.display = '';
    });
    const targetPage = document.getElementById('page-' + pageId) || document.getElementById('page-dashboard');
    if (targetPage) {
        targetPage.classList.add('active');
        targetPage.style.display = '';
        if (targetPage.id === 'page-dashboard' && pageId !== 'dashboard') pageId = 'dashboard';
    }

    // Persist current active tab for browser refresh (F5) within active session
    try {
        sessionStorage.setItem('mdsj_active_page', pageId);
        localStorage.removeItem('mdsj_active_page');
        if (window.location.hash !== '#' + pageId) {
            history.replaceState(null, null, '#' + pageId);
        }
    } catch(e) {}

    try {
        const pageTitles = {
            'dashboard': 'Dashboard',
            'students': 'All Students',
            'grade7': 'Grade 7 Students',
            'grade8': 'Grade 8 Students',
            'grade9': 'Grade 9 Students',
            'grade10': 'Grade 10 Students',
            'add-student': 'Enroll Student',
            'soa': 'Statement of Account',
            'cash-flow': 'Cash In & Out Flow',
            'clearance': 'Student Clearance (Examination)',
            'payroll': 'Faculty & Staff Payroll',
            'teachers': 'Teachers & Faculty Directory',
            'face-recognition': 'Facial Recognition & Attendance',
            'activities': 'Current Activities Log',
            'promote': 'Advance / Promote S.Y.',
            'alumni': 'JHS Finisher / Alumni Directory',
            'archive': 'Archived Records',
            'online-users': 'Action › Online Users'
        };
        const isEditing = Boolean(document.getElementById('editStudentId')?.value);
        const breadcrumbEl = document.getElementById('topUtilityPageTitle');
        if (breadcrumbEl && pageTitles[pageId]) {
            breadcrumbEl.textContent = (pageId === 'add-student' && isEditing) ? 'Edit Student Record' : pageTitles[pageId];
        }
    } catch(e) {}

    try { applyAuditorReadOnlyUI(); } catch(e) {}

    const sidebar = document.getElementById('sidebar');
    if (sidebar) sidebar.classList.remove('open');
    if (typeof toggleMobileSidebar === 'function') {
        toggleMobileSidebar(false);
    }

    if (pageId === 'dashboard') refreshDashboard();
    else if (pageId === 'students') { 
        currentPage = 1; 
        initTableSorting(); 
        refreshStudentsTable(); 
    }
    else if (pageId.startsWith('grade')) refreshGradeTable(pageId.replace('grade', ''));
    else if (pageId === 'soa') refreshSOAPage();
    else if (pageId === 'cash-flow') refreshCashFlowPage();
    else if (pageId === 'clearance') refreshClearancePage();
    else if (pageId === 'payroll') { resetPayrollActiveEntries(); refreshPayrollPage(); }
    else if (pageId === 'teachers') refreshTeachersPage();
    else if (pageId === 'face-recognition') refreshFaceRecognitionPage();
    else if (pageId === 'archive') refreshArchiveTable();
    else if (pageId === 'activities') refreshActivitiesPage();
    else if (pageId === 'promote') initPromotePage();
    else if (pageId === 'alumni') refreshAlumniPage();
    else if (pageId === 'online-users') refreshOnlineUsersPage();
    else if (pageId === 'add-student') {
        if (window._skipNextAddStudentReset) {
            window._skipNextAddStudentReset = false;
        } else if (!document.getElementById('editStudentId')?.value) {
            resetForm();
        }
        if (!document.getElementById('editStudentId')?.value) {
            const titleEl = document.getElementById('formTitle');
            if (titleEl) titleEl.textContent = 'Enroll New Student';
            const descEl = document.getElementById('formDesc');
            if (descEl) descEl.textContent = 'Fill out all required fields to register a new student.';
            const btnSubmit = document.getElementById('btnSubmitForm');
            if (btnSubmit) {
                btnSubmit.disabled = false;
                btnSubmit.innerHTML = '<i class="fas fa-save"></i> Save Student Record';
            }
            const btnCancel = document.getElementById('btnCancelEdit');
            if (btnCancel) btnCancel.style.display = 'none';
        }
    }

    try {
        const mc = document.querySelector('.main-content');
        if (mc) mc.scrollTop = 0;
    } catch(e) {}
    window.scrollTo(0, 0);
}

function getAllSchoolYears() {
    const currentCalYear = new Date().getFullYear();
    const maxFutureYear = Math.max(2040, currentCalYear + 15);
    const standardYears = [];
    
    // Future and upcoming years (from maxFutureYear down to 2000)
    for (let y = maxFutureYear; y >= 2000; y--) {
        standardYears.push(`${y}-${y + 1}`);
    }

    // Existing years from student database
    const studentYears = (students || []).map(s => s.schoolYear).filter(Boolean);

    // Custom school years saved by user/admin
    let customYears = [];
    try {
        const saved = localStorage.getItem('mdsj_custom_school_years');
        if (saved) customYears = JSON.parse(saved);
    } catch(e) {}

    const allSet = new Set([...studentYears, ...customYears, ...standardYears]);
    const list = Array.from(allSet);

    // Sort descending (latest/future first)
    list.sort((a, b) => {
        const ya = parseInt(a.split('-')[0]) || 0;
        const yb = parseInt(b.split('-')[0]) || 0;
        return yb - ya;
    });

    return list;
}
window.getAllSchoolYears = getAllSchoolYears;

function renderSchoolYearOptionsHtml(selectedValue, includeAll = false, includeCustom = false) {
    const allYears = getAllSchoolYears();
    const curOfficial = '2026-2027';
    let html = '';

    if (includeAll) {
        html += '<option value="">All School Years (Complete Archive)</option>';
    }

    const currentYearNum = parseInt(curOfficial.split('-')[0]) || 2026;

    const futureYears = allYears.filter(sy => {
        const y = parseInt(sy.split('-')[0]);
        return y > currentYearNum;
    });

    const pastYears = allYears.filter(sy => {
        const y = parseInt(sy.split('-')[0]);
        return y < currentYearNum;
    });

    // 1. Current Active School Year
    html += `<optgroup label="Current Active School Year">`;
    html += `<option value="${curOfficial}" ${selectedValue === curOfficial ? 'selected' : ''}>S.Y. ${curOfficial} (Current S.Y.)</option>`;
    html += `</optgroup>`;

    // 2. Upcoming & Future School Years (2027-2028 and beyond)
    if (futureYears.length > 0) {
        html += `<optgroup label="Upcoming & Future Academic Years">`;
        futureYears.forEach(sy => {
            const isNearFuture = parseInt(sy.split('-')[0]) <= currentYearNum + 2;
            const label = isNearFuture ? `S.Y. ${sy} (Upcoming S.Y.)` : `S.Y. ${sy}`;
            html += `<option value="${sy}" ${selectedValue === sy ? 'selected' : ''}>${label}</option>`;
        });
        html += `</optgroup>`;
    }

    // 3. Past School Years & Archive
    if (pastYears.length > 0) {
        html += `<optgroup label="Past School Years & Historical Archive">`;
        pastYears.forEach(sy => {
            html += `<option value="${sy}" ${selectedValue === sy ? 'selected' : ''}>S.Y. ${sy}</option>`;
        });
        html += `</optgroup>`;
    }

    if (includeCustom) {
        html += `<option value="__custom__">+ Enter Custom / Future S.Y...</option>`;
    }

    return html;
}
window.renderSchoolYearOptionsHtml = renderSchoolYearOptionsHtml;

function setGlobalSchoolYear(sy, skipRefresh = false) {
    currentSchoolYear = sy || '2026-2027';
    try {
        sessionStorage.setItem('mdsj_selected_sy', currentSchoolYear);
        localStorage.setItem('mdsj_selected_sy', currentSchoolYear);
    } catch (e) {}

    const dashSelect = document.getElementById('dashboardSchoolYear');
    if (dashSelect && dashSelect.value !== currentSchoolYear) dashSelect.value = currentSchoolYear;

    const filterSelect = document.getElementById('filterSchoolYear');
    if (filterSelect && filterSelect.value !== currentSchoolYear) filterSelect.value = currentSchoolYear;

    const soaFilterSy = document.getElementById('soaFilterSchoolYear');
    if (soaFilterSy && soaFilterSy.value !== currentSchoolYear) soaFilterSy.value = currentSchoolYear;

    document.querySelectorAll('.grade-sy-filter').forEach(sel => {
        if (sel.value !== currentSchoolYear) sel.value = currentSchoolYear;
    });

    updateSYHeaderLabels(currentSchoolYear);

    if (!skipRefresh) {
        refreshAll();
    }
}
window.setGlobalSchoolYear = setGlobalSchoolYear;

function updateSYHeaderLabels(sy) {
    const text = sy ? (' - S.Y. ' + sy) : ' - All School Years';
    const syLabel = document.getElementById('schoolYear');
    if (syLabel) syLabel.textContent = sy || '2026-2027';

    document.querySelectorAll('.sy-dynamic-title').forEach(el => {
        const base = el.dataset.baseTitle || el.textContent.split(' - ')[0];
        el.dataset.baseTitle = base;
        el.textContent = base + text;
    });

    const stuSyLabel = document.getElementById('studentsSyLabel');
    if (stuSyLabel) stuSyLabel.textContent = text;
}
window.updateSYHeaderLabels = updateSYHeaderLabels;

function populateSchoolYearDropdowns() {
    const cur = currentSchoolYear || '2026-2027';

    const filterSelect = document.getElementById('filterSchoolYear');
    if (filterSelect) {
        filterSelect.innerHTML = renderSchoolYearOptionsHtml(cur, true, false);
        filterSelect.value = cur;
    }

    const dashSelect = document.getElementById('dashboardSchoolYear');
    if (dashSelect) {
        dashSelect.innerHTML = renderSchoolYearOptionsHtml(cur, false, false);
        dashSelect.value = cur;
    }

    const soaFilterSy = document.getElementById('soaFilterSchoolYear');
    if (soaFilterSy) {
        soaFilterSy.innerHTML = renderSchoolYearOptionsHtml(cur, true, false);
        soaFilterSy.value = cur;
    }

    document.querySelectorAll('.grade-sy-filter').forEach(select => {
        select.innerHTML = renderSchoolYearOptionsHtml(cur, true, false);
        select.value = cur;
    });

    const formSy = document.getElementById('formSchoolYear');
    if (formSy) {
        formSy.innerHTML = renderSchoolYearOptionsHtml(cur, false, true);
        formSy.value = cur;
    }
}
window.populateSchoolYearDropdowns = populateSchoolYearDropdowns;

function handleFormSchoolYearChange(val) {
    const customInput = document.getElementById('customSchoolYear');
    if (!customInput) return;
    if (val === '__custom__' || val === 'custom') {
        customInput.style.display = 'block';
        customInput.focus();
    } else {
        customInput.style.display = 'none';
        customInput.value = '';
    }
}
window.handleFormSchoolYearChange = handleFormSchoolYearChange;

function registerCustomSchoolYear(sy) {
    if (!sy) return;
    const cleanSy = String(sy).trim();
    const parts = cleanSy.split('-');
    if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
        try {
            let customYears = [];
            const saved = localStorage.getItem('mdsj_custom_school_years');
            if (saved) customYears = JSON.parse(saved);
            if (!customYears.includes(cleanSy)) {
                customYears.push(cleanSy);
                localStorage.setItem('mdsj_custom_school_years', JSON.stringify(customYears));
                if (!window._isHydratingCloudState && !window._isInitializingLocalSeed && typeof pushAppStateToCloud === 'function') {
                    pushAppStateToCloud('custom_school_years', customYears);
                }
            }
        } catch(e) {}
        populateSchoolYearDropdowns();
    }
}
window.registerCustomSchoolYear = registerCustomSchoolYear;

function openEnrollStudentTab() {
    const editId = document.getElementById('editStudentId');
    if (editId) editId.value = '';
    resetForm();
    const titleEl = document.getElementById('formTitle');
    if (titleEl) titleEl.textContent = 'Enroll New Student';
    const descEl = document.getElementById('formDesc');
    if (descEl) descEl.textContent = 'Fill out all required fields to register a new student.';
    const btnSubmit = document.getElementById('btnSubmitForm');
    if (btnSubmit) {
        btnSubmit.disabled = false;
        btnSubmit.innerHTML = '<i class="fas fa-save"></i> Save Student Record';
    }
    const btnCancel = document.getElementById('btnCancelEdit');
    if (btnCancel) btnCancel.style.display = 'none';
    const formSy = document.getElementById('formSchoolYear');
    if (formSy) formSy.value = (typeof currentSchoolYear !== 'undefined' && currentSchoolYear) ? currentSchoolYear : '2026-2027';
    window._skipNextAddStudentReset = true;
    navigateTo('add-student');
    try { applyAuditorReadOnlyUI(); } catch(e) {}
    const breadcrumbEl = document.getElementById('topUtilityPageTitle');
    if (breadcrumbEl) breadcrumbEl.textContent = 'Enroll Student';
    window.scrollTo(0, 0);
}
window.openEnrollStudentTab = openEnrollStudentTab;
window.realOpenEnrollStudentTab = openEnrollStudentTab;

function enrollForCurrentSY() {
    openEnrollStudentTab();
    const sySelect = document.getElementById('formSchoolYear');
    if (sySelect) {
        sySelect.value = currentSchoolYear || '2026-2027';
    }
}
window.enrollForCurrentSY = enrollForCurrentSY;

function openPromoteSYModal() {
    const modal = document.getElementById('promoteSchoolYearModal');
    if (!modal) return;

    const allYears = getAllSchoolYears();
    const sourceSelect = document.getElementById('promoteSourceSY');
    const targetSelect = document.getElementById('promoteTargetSY');

    if (sourceSelect) {
        sourceSelect.innerHTML = allYears.map(sy => `<option value="${sy}" ${sy === currentSchoolYear ? 'selected' : ''}>S.Y. ${sy}</option>`).join('');
    }

    if (targetSelect) {
        const curParts = (currentSchoolYear || '2026-2027').split('-');
        const nextSy = `${parseInt(curParts[0]) + 1}-${parseInt(curParts[1]) + 1}`;
        targetSelect.innerHTML = allYears.map(sy => `<option value="${sy}" ${sy === nextSy ? 'selected' : ''}>S.Y. ${sy}</option>`).join('');
        if (!allYears.includes(nextSy)) {
            targetSelect.innerHTML = `<option value="${nextSy}" selected>S.Y. ${nextSy} (Upcoming)</option>` + targetSelect.innerHTML;
        }
        targetSelect.value = nextSy;
    }

    updatePromotePreview();
    openModal('promoteSchoolYearModal');
}
window.openPromoteSYModal = openPromoteSYModal;

function updatePromotePreview() {
    const sourceSy = document.getElementById('promoteSourceSY')?.value || currentSchoolYear || '2026-2027';
    const targetSy = document.getElementById('promoteTargetSY')?.value || '2027-2028';
    const activeStudents = students.filter(s => s.schoolYear === sourceSy && (s.enrollmentStatus || 'Active') === 'Active');

    const g7 = activeStudents.filter(s => String(s.gradeLevel) === '7').length;
    const g8 = activeStudents.filter(s => String(s.gradeLevel) === '8').length;
    const g9 = activeStudents.filter(s => String(s.gradeLevel) === '9').length;
    const g10 = activeStudents.filter(s => String(s.gradeLevel) === '10').length;

    const summaryEl = document.getElementById('promotePreviewSummary');
    if (summaryEl) {
        summaryEl.innerHTML = `
            <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:12px; font-size:0.83rem; line-height:1.5;">
                <div style="font-weight:700; color:var(--primary); margin-bottom:8px;">
                    <i class="fas fa-users"></i> Cohort Promotion Preview (${activeStudents.length} Active Students in S.Y. ${sourceSy}):
                </div>
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px;">
                    <div>&bull; <strong>${g7}</strong> Grade 7 &rarr; <strong>Grade 8 (Diamond)</strong> in ${targetSy}</div>
                    <div>&bull; <strong>${g8}</strong> Grade 8 &rarr; <strong>Grade 9 (Gold)</strong> in ${targetSy}</div>
                    <div>&bull; <strong>${g9}</strong> Grade 9 &rarr; <strong>Grade 10 (Amber)</strong> in ${targetSy}</div>
                    <div>&bull; <strong>${g10}</strong> Grade 10 &rarr; <strong>JHS Completer / Alumni</strong></div>
                </div>
                <div style="margin-top:8px; font-size:0.78rem; color:#64748b;">
                    <i class="fas fa-shield-alt"></i> Historical records for S.Y. ${sourceSy} remain 100% saved and intact.
                </div>
            </div>
        `;
    }
}
window.updatePromotePreview = updatePromotePreview;

function initPromotePage() {
    const allYears = getAllSchoolYears();
    const sourceSelect = document.getElementById('promotePageSourceSY');
    const targetSelect = document.getElementById('promotePageTargetSY');

    if (sourceSelect) {
        sourceSelect.innerHTML = allYears.map(sy => `<option value="${sy}" ${sy === currentSchoolYear ? 'selected' : ''}>S.Y. ${sy}</option>`).join('');
    }

    if (targetSelect) {
        const curParts = (currentSchoolYear || '2026-2027').split('-');
        const nextSy = `${parseInt(curParts[0]) + 1}-${parseInt(curParts[1]) + 1}`;
        targetSelect.innerHTML = allYears.map(sy => `<option value="${sy}" ${sy === nextSy ? 'selected' : ''}>S.Y. ${sy}</option>`).join('');
        if (!allYears.includes(nextSy)) {
            targetSelect.innerHTML = `<option value="${nextSy}" selected>S.Y. ${nextSy} (Upcoming)</option>` + targetSelect.innerHTML;
        }
        targetSelect.value = nextSy;
    }

    updatePromotePagePreview();
}
window.initPromotePage = initPromotePage;

function updatePromotePagePreview() {
    const sourceSy = document.getElementById('promotePageSourceSY')?.value || currentSchoolYear || '2026-2027';
    const targetSy = document.getElementById('promotePageTargetSY')?.value || '2027-2028';
    const activeStudents = students.filter(s => s.schoolYear === sourceSy && (s.enrollmentStatus || 'Active') === 'Active');

    const g7 = activeStudents.filter(s => String(s.gradeLevel) === '7').length;
    const g8 = activeStudents.filter(s => String(s.gradeLevel) === '8').length;
    const g9 = activeStudents.filter(s => String(s.gradeLevel) === '9').length;
    const g10 = activeStudents.filter(s => String(s.gradeLevel) === '10').length;

    const summaryEl = document.getElementById('promotePagePreviewSummary');
    if (summaryEl) {
        summaryEl.innerHTML = `
            <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:10px; padding:18px;">
                <div style="font-weight:700; color:var(--primary); font-size:1rem; margin-bottom:12px; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px;">
                    <span><i class="fas fa-users" style="color:#2563eb;"></i> Cohort Promotion Breakdown (S.Y. ${sourceSy} &rarr; S.Y. ${targetSy})</span>
                    <span style="font-size:0.85rem; padding:3px 10px; border-radius:20px; background:#dbeafe; color:#1e40af; font-weight:600;">
                        ${activeStudents.length} Active Students in S.Y. ${sourceSy}
                    </span>
                </div>
                <div class="cohort-stat-grid">
                    <div class="cohort-stat-card">
                        <span class="stat-label"><i class="fas fa-arrow-circle-right" style="color:#16a34a;"></i> Grade 7 to 8</span>
                        <span class="stat-val">${g7}</span>
                        <span style="font-size:0.75rem; color:#64748b;">Advances to Grade 8 (Diamond)</span>
                    </div>
                    <div class="cohort-stat-card">
                        <span class="stat-label"><i class="fas fa-arrow-circle-right" style="color:#16a34a;"></i> Grade 8 to 9</span>
                        <span class="stat-val">${g8}</span>
                        <span style="font-size:0.75rem; color:#64748b;">Advances to Grade 9 (Gold)</span>
                    </div>
                    <div class="cohort-stat-card">
                        <span class="stat-label"><i class="fas fa-arrow-circle-right" style="color:#16a34a;"></i> Grade 9 to 10</span>
                        <span class="stat-val">${g9}</span>
                        <span style="font-size:0.75rem; color:#64748b;">Advances to Grade 10 (Amber)</span>
                    </div>
                    <div class="cohort-stat-card">
                        <span class="stat-label"><i class="fas fa-graduation-cap" style="color:#ea580c;"></i> Completers</span>
                        <span class="stat-val">${g10}</span>
                        <span style="font-size:0.75rem; color:#64748b;">JHS Completer / Alumni</span>
                    </div>
                </div>
            </div>
        `;
    }
}
window.updatePromotePagePreview = updatePromotePagePreview;

function executeBatchPromotionFromPage() {
    if (guardAuditorReadOnly('promoting students')) return;
    const sourceSy = document.getElementById('promotePageSourceSY')?.value;
    const targetSy = document.getElementById('promotePageTargetSY')?.value;

    if (!sourceSy || !targetSy) {
        showToast('Please select source and target school years.', 'error');
        return;
    }

    if (sourceSy === targetSy) {
        showToast('Target school year must be different from source school year.', 'warning');
        return;
    }

    const activeStudents = students.filter(s => s.schoolYear === sourceSy && (s.enrollmentStatus || 'Active') === 'Active');
    if (activeStudents.length === 0) {
        showToast(`No active students found in S.Y. ${sourceSy} to promote.`, 'warning');
        return;
    }

    // Confirmation from admin is strictly required regardless if user is admin
    requestAdminAuth(() => {
        proceedExecuteBatchPromotion(sourceSy, targetSy);
    }, 'Batch Student Promotion', `Advancing and promoting ${activeStudents.length} active students from S.Y. ${sourceSy} to S.Y. ${targetSy} is an audited administrative operation. Administrator credentials verification is required to proceed.`, true);
}
window.executeBatchPromotionFromPage = executeBatchPromotionFromPage;

function executeBatchPromotion() {
    if (guardAuditorReadOnly('promoting students')) return;
    const sourceSy = document.getElementById('promoteSourceSY')?.value;
    const targetSy = document.getElementById('promoteTargetSY')?.value;

    if (!sourceSy || !targetSy) {
        showToast('Please select source and target school years.', 'error');
        return;
    }

    if (sourceSy === targetSy) {
        showToast('Target school year must be different from source school year.', 'warning');
        return;
    }

    // Confirmation from admin is strictly required regardless if user is admin
    requestAdminAuth(() => {
        proceedExecuteBatchPromotion(sourceSy, targetSy);
    }, 'Batch Student Promotion', `Promoting students from S.Y. ${sourceSy} to S.Y. ${targetSy} requires Administrator credentials verification.`, true);
}
window.executeBatchPromotion = executeBatchPromotion;

function proceedExecuteBatchPromotion(sourceSy, targetSy) {
    const activeStudents = students.filter(s => s.schoolYear === sourceSy && (s.enrollmentStatus || 'Active') === 'Active');
    if (activeStudents.length === 0) {
        showToast(`No active students found in S.Y. ${sourceSy} to promote.`, 'warning');
        return;
    }

    const existingInTarget = new Set(students.filter(s => s.schoolYear === targetSy).map(s => String(s.lrn).trim()));

    let promotedCount = 0;
    let completedCount = 0;
    const newCohort = [];

    activeStudents.forEach(orig => {
        const lrn = String(orig.lrn).trim();
        if (existingInTarget.has(lrn)) {
            return;
        }

        const currentGrade = String(orig.gradeLevel);
        let nextGrade = '';
        let nextSection = '';

        if (currentGrade === '7') {
            nextGrade = '8';
            nextSection = GRADE_SECTIONS['8'] || 'Diamond';
        } else if (currentGrade === '8') {
            nextGrade = '9';
            nextSection = GRADE_SECTIONS['9'] || 'Gold';
        } else if (currentGrade === '9') {
            nextGrade = '10';
            nextSection = GRADE_SECTIONS['10'] || 'Amber';
        } else if (currentGrade === '10') {
            orig.enrollmentStatus = 'Graduated';
            orig.isJhsFinisher = true;
            orig.completionSchoolYear = orig.schoolYear || sourceSy;
            orig.completionDate = new Date().toISOString();
            orig.dateModified = new Date().toISOString();
            completedCount++;
            return;
        }

        if (nextGrade) {
            const tuition = Number(orig.tuitionFee) || DEFAULT_BASE_TUITION;
            const isEsc = (orig.escGrantee === 'YES');
            const discount = isEsc ? 9000 : ((orig.isDiscounted === 'YES' && Number(orig.discountAmount) > 0) ? Number(orig.discountAmount) : 0);
            const net = Math.max(0, tuition - discount);

            const promoted = {
                ...orig,
                id: generateId(),
                schoolYear: targetSy,
                gradeLevel: nextGrade,
                section: nextSection,
                enrollmentStatus: 'Active',
                tuitionFee: tuition,
                discountAmount: discount,
                netPayable: net,
                totalPaid: 0,
                remainingBalance: net,
                payments: [],
                dateCreated: new Date().toISOString(),
                dateModified: new Date().toISOString()
            };
            newCohort.push(promoted);
            promotedCount++;
        }
    });

    if (newCohort.length > 0 || completedCount > 0) {
        if (newCohort.length > 0) {
            students = [...newCohort, ...students];
        }
        registerCustomSchoolYear(targetSy);
        saveStudents();
        logActivity('STUDENT_PROMOTION', `Batch promoted ${promotedCount} students from S.Y. ${sourceSy} to S.Y. ${targetSy} (${completedCount} JHS Finishers marked)`);
    }

    closeModal('promoteSchoolYearModal');
    setGlobalSchoolYear(targetSy);
    if (document.getElementById('page-promote')?.classList.contains('active')) {
        initPromotePage();
    }
    showToast(`Successfully promoted ${promotedCount} students to S.Y. ${targetSy}! (${completedCount} Grade 10 completers)`, 'success');
}
window.proceedExecuteBatchPromotion = proceedExecuteBatchPromotion;

// ======================== DASHBOARD ========================
function updateDashboardTimestamp() {
    const el = document.getElementById('dashboardTimestampText');
    if (!el) return;
    try {
        const now = new Date();
        const dateStr = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
        el.textContent = 'Updated: ' + dateStr + ' • ' + timeStr;
    } catch(e) {
        el.textContent = 'Updated: Just now';
    }
}
window.updateDashboardTimestamp = updateDashboardTimestamp;

function refreshDashboard() {
    try {
        const cohort = currentSchoolYear ? students.filter(s => s.schoolYear === currentSchoolYear) : students;
        const active = cohort.filter(s => s.enrollmentStatus === 'Active');

        const setT = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
        setT('statTotal', cohort.length);
        setT('statGrade7', cohort.filter(s => String(s.gradeLevel) === '7').length);
        setT('statGrade8', cohort.filter(s => String(s.gradeLevel) === '8').length);
        setT('statGrade9', cohort.filter(s => String(s.gradeLevel) === '9').length);
        setT('statGrade10', cohort.filter(s => String(s.gradeLevel) === '10').length);
        setT('statMale', cohort.filter(s => (s.gender || '').toLowerCase() === 'male').length);
        setT('statFemale', cohort.filter(s => (s.gender || '').toLowerCase() === 'female').length);
        setT('statActive', active.length);
        setT('statEsc', cohort.filter(s => (s.escGrantee || 'NO').toUpperCase() === 'YES').length);

        const dashSY = document.getElementById('dashboardSchoolYear');
        if (dashSY && dashSY.value !== currentSchoolYear) {
            dashSY.value = currentSchoolYear;
        }

        try { updateDashboardTimestamp(); } catch (e) {}
        try { renderCharts(cohort); } catch (e) { console.error('Dashboard charts error:', e); }
        try { renderRecentTable(cohort); } catch (e) { console.error('Dashboard recent table error:', e); }
        try { initDashboardQuickSearch(); } catch (e) { console.error('Dashboard quick search error:', e); }
    } catch (err) {
        console.error('Fatal in refreshDashboard:', err);
    }
}

function viewEscGrantees() {
    navigateTo('students');
    const escFilter = document.getElementById('filterEsc');
    if (escFilter) {
        escFilter.value = 'YES';
        currentPage = 1;
        refreshStudentsTable();
    }
}
window.viewEscGrantees = viewEscGrantees;

function viewStudentsByGender(gender) {
    navigateTo('students');
    const genFilter = document.getElementById('filterGender');
    if (genFilter) {
        genFilter.value = gender;
        currentPage = 1;
        refreshStudentsTable();
    }
}
window.viewStudentsByGender = viewStudentsByGender;

function renderCharts(cohort) {
    const list = cohort || [];
    const g7 = list.filter(s => String(s.gradeLevel) === '7').length;
    const g8 = list.filter(s => String(s.gradeLevel) === '8').length;
    const g9 = list.filter(s => String(s.gradeLevel) === '9').length;
    const g10 = list.filter(s => String(s.gradeLevel) === '10').length;
    const male = list.filter(s => (s.gender || '').toLowerCase() === 'male').length;
    const female = list.filter(s => (s.gender || '').toLowerCase() === 'female').length;

    const gradeCtx = document.getElementById('gradeChart');
    const genderCtx = document.getElementById('genderChart');

    if (typeof Chart !== 'undefined') {
        try {
            if (gradeCtx) {
                if (gradeChart) gradeChart.destroy();
                gradeChart = new Chart(gradeCtx, {
                    type: 'bar',
                    data: {
                        labels: ['Grade 7', 'Grade 8', 'Grade 9', 'Grade 10'],
                        datasets: [{
                            label: 'Students',
                            data: [g7, g8, g9, g10],
                            backgroundColor: ['#42A5F5', '#AB47BC', '#FF7043', '#26A69A'],
                            borderRadius: 8
                        }]
                    },
                    options: { responsive: true, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } } }
                });
            }

            if (genderCtx) {
                if (genderChart) genderChart.destroy();
                genderChart = new Chart(genderCtx, {
                    type: 'doughnut',
                    data: {
                        labels: ['Male', 'Female'],
                        datasets: [{ data: [male, female], backgroundColor: ['#1976D2', '#E91E63'], borderWidth: 0 }]
                    },
                    options: { responsive: true, cutout: '60%', plugins: { legend: { position: 'bottom' } } }
                });
            }
            return;
        } catch (err) {
            console.warn('Chart.js render error, falling back to native 2D canvas:', err);
        }
    }

    // Native HTML5 Canvas 2D fallback renderer (100% offline, zero-dependency)
    if (gradeCtx && gradeCtx.getContext) {
        try {
            const ctx = gradeCtx.getContext('2d');
            const parentW = gradeCtx.parentElement ? gradeCtx.parentElement.clientWidth : 380;
            const w = Math.max(280, parentW - 30);
            const h = 200;
            gradeCtx.width = w;
            gradeCtx.height = h;
            ctx.clearRect(0, 0, w, h);

            const grades = [
                { label: 'Grade 7', count: g7, color: '#42A5F5' },
                { label: 'Grade 8', count: g8, color: '#AB47BC' },
                { label: 'Grade 9', count: g9, color: '#FF7043' },
                { label: 'Grade 10', count: g10, color: '#26A69A' }
            ];
            const maxVal = Math.max(1, ...grades.map(g => g.count));
            const barWidth = Math.floor(w / 6);
            const gap = Math.floor((w - (barWidth * 4)) / 5);

            grades.forEach((g, i) => {
                const x = gap + i * (barWidth + gap);
                const barH = Math.max(6, Math.round((g.count / maxVal) * (h - 65)));
                const y = (h - 32) - barH;

                ctx.fillStyle = g.color;
                if (ctx.roundRect) {
                    ctx.beginPath();
                    ctx.roundRect(x, y, barWidth, barH, [6, 6, 0, 0]);
                    ctx.fill();
                } else {
                    ctx.fillRect(x, y, barWidth, barH);
                }

                ctx.fillStyle = '#0f172a';
                ctx.font = 'bold 13px -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText(String(g.count), x + barWidth / 2, y - 6);

                ctx.fillStyle = '#64748b';
                ctx.font = '600 11px -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif';
                ctx.fillText(g.label, x + barWidth / 2, h - 12);
            });
        } catch (e) {
            console.error('Error drawing native grade chart:', e);
        }
    }

    if (genderCtx && genderCtx.getContext) {
        try {
            const ctx = genderCtx.getContext('2d');
            const parentW = genderCtx.parentElement ? genderCtx.parentElement.clientWidth : 380;
            const w = Math.max(280, parentW - 30);
            const h = 200;
            genderCtx.width = w;
            genderCtx.height = h;
            ctx.clearRect(0, 0, w, h);

            const total = (male + female) || 1;
            const malePct = Math.round((male / total) * 100);
            const femalePct = Math.round((female / total) * 100);

            const centerX = Math.floor(w / 2);
            const centerY = 85;
            const outerR = 56;
            const innerR = 34;

            const maleAngle = (male / total) * 2 * Math.PI;

            // Male slice
            ctx.fillStyle = '#1976D2';
            ctx.beginPath();
            ctx.arc(centerX, centerY, outerR, -Math.PI / 2, -Math.PI / 2 + maleAngle);
            ctx.arc(centerX, centerY, innerR, -Math.PI / 2 + maleAngle, -Math.PI / 2, true);
            ctx.closePath();
            ctx.fill();

            // Female slice
            ctx.fillStyle = '#E91E63';
            ctx.beginPath();
            ctx.arc(centerX, centerY, outerR, -Math.PI / 2 + maleAngle, -Math.PI / 2 + 2 * Math.PI);
            ctx.arc(centerX, centerY, innerR, -Math.PI / 2 + 2 * Math.PI, -Math.PI / 2 + maleAngle, true);
            ctx.closePath();
            ctx.fill();

            // Center count
            ctx.fillStyle = '#0f172a';
            ctx.font = 'bold 15px -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(String(male + female), centerX, centerY);

            // Legend
            ctx.textBaseline = 'alphabetic';
            ctx.font = '600 12px -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif';
            
            ctx.fillStyle = '#1976D2';
            ctx.fillRect(centerX - 95, h - 20, 12, 12);
            ctx.fillStyle = '#334155';
            ctx.textAlign = 'left';
            ctx.fillText(`Male: ${male} (${malePct}%)`, centerX - 78, h - 10);

            ctx.fillStyle = '#E91E63';
            ctx.fillRect(centerX + 15, h - 20, 12, 12);
            ctx.fillStyle = '#334155';
            ctx.fillText(`Female: ${female} (${femalePct}%)`, centerX + 32, h - 10);
        } catch (e) {
            console.error('Error drawing native gender chart:', e);
        }
    }
}

// Window load listener to upgrade to Chart.js once loaded
window.addEventListener('load', () => {
    try {
        if (typeof Chart !== 'undefined') {
            const cohort = currentSchoolYear ? students.filter(s => s.schoolYear === currentSchoolYear) : students;
            renderCharts(cohort);
        }
    } catch(e) {}
});

function getStudentInitials(s) {
    const fn = (s.firstName || '').trim();
    const ln = (s.lastName || '').trim();
    const f = fn ? fn[0] : '';
    const l = ln ? ln[0] : '';
    return (f + l).toUpperCase() || 'ST';
}

function getStudentThumbHtml(s) {
    if (!s) return '';
    enforceDeletedPhoto(s);
    const initials = getStudentInitials(s);
    if (isPhotoDeleted(s)) {
        return `<div class="student-table-thumb" data-student-id="${escHtml(s.id)}"><span>${escHtml(initials)}</span></div>`;
    }
    const photo = isValidPhotoString(s.photo) ? s.photo : (typeof getStudentPhoto === 'function' ? getStudentPhoto(s) : '');
    if (isPhotoDeleted(s) || !isValidPhotoString(photo)) {
        return `<div class="student-table-thumb" data-student-id="${escHtml(s.id)}"><span>${escHtml(initials)}</span></div>`;
    }
    const photoSrc = resolveAssetUrl(photo);
    return `<div class="student-table-thumb" data-student-id="${escHtml(s.id)}"><img src="${photoSrc}" alt="${escHtml(s.lastName)}" loading="lazy" onerror="this.onerror=null; this.parentElement.innerHTML='<span>${escHtml(initials)}</span>';"></div>`;
}

function getDocBadgesHtml(s) {
    if (!s) return '';
    enforceDeletedDocs(s);
    const hasBirthCert = Boolean(s.birthCertDoc && (s.birthCertDoc.data || s.birthCertDoc.url));
    const hasTor = Boolean(s.torDoc && (s.torDoc.data || s.torDoc.url));
    const hasCard = Boolean(s.studentCardDoc && (s.studentCardDoc.data || s.studentCardDoc.url));

    let mainBadges = [];
    if (hasBirthCert) {
        mainBadges.push(`<span class="doc-badge ready" title="PSA Birth Certificate on file (Click to preview)" onclick="previewDocFromTable('${s.id}', 'birthCert')"><i class="fas fa-check"></i> PSA</span>`);
    } else {
        mainBadges.push(`<span class="doc-badge missing" title="No PSA Birth Certificate on file" onclick="previewDocFromTable('${s.id}', 'birthCert')"><i class="fas fa-times"></i> PSA</span>`);
    }

    if (hasTor) {
        mainBadges.push(`<span class="doc-badge ready" title="Form 137 / TOR on file (Click to preview)" onclick="previewDocFromTable('${s.id}', 'tor')"><i class="fas fa-check"></i> TOR</span>`);
    } else {
        mainBadges.push(`<span class="doc-badge missing" title="No Form 137 / TOR on file" onclick="previewDocFromTable('${s.id}', 'tor')"><i class="fas fa-times"></i> TOR</span>`);
    }

    if (hasCard) {
        mainBadges.push(`<span class="doc-badge ready" title="Report Card on file (Click to preview)" onclick="previewDocFromTable('${s.id}', 'card')"><i class="fas fa-check"></i> CARD</span>`);
    } else {
        mainBadges.push(`<span class="doc-badge missing" title="No Report Card / Form 138 on file" onclick="previewDocFromTable('${s.id}', 'card')"><i class="fas fa-times"></i> CARD</span>`);
    }

    const isEsc = (s.escGrantee || '').toUpperCase() === 'YES';
    let escBadges = [];
    if (isEsc) {
        if (s.escAnnexDDoc && (s.escAnnexDDoc.data || s.escAnnexDDoc.url)) {
            escBadges.push(`<span class="doc-badge ready" title="ESC Annex D on file (Click to preview)" onclick="previewDocFromTable('${s.id}', 'escAnnexD')"><i class="fas fa-check"></i> ANNEX-D</span>`);
        } else {
            escBadges.push(`<span class="doc-badge missing" title="No ESC Annex D on file" onclick="previewDocFromTable('${s.id}', 'escAnnexD')"><i class="fas fa-times"></i> ANNEX-D</span>`);
        }
        if (s.escAnnexFDoc && (s.escAnnexFDoc.data || s.escAnnexFDoc.url)) {
            escBadges.push(`<span class="doc-badge ready" title="ESC Annex F on file (Click to preview)" onclick="previewDocFromTable('${s.id}', 'escAnnexF')"><i class="fas fa-check"></i> ANNEX-F</span>`);
        } else {
            escBadges.push(`<span class="doc-badge missing" title="No ESC Annex F on file" onclick="previewDocFromTable('${s.id}', 'escAnnexF')"><i class="fas fa-times"></i> ANNEX-F</span>`);
        }
    }

    if (isEsc && escBadges.length > 0) {
        return `<div class="doc-badge-group has-esc"><div class="doc-badge-row">${mainBadges.join('')}</div><div class="doc-badge-row">${escBadges.join('')}</div></div>`;
    }
    return `<div class="doc-badge-group"><div class="doc-badge-row">${mainBadges.join('')}</div></div>`;
}

function previewDocFromTable(studentId, docType) {
    const s = findStudent(studentId);
    if (!s) {
        showToast('Student record not found.', 'error');
        return;
    }
    if (typeof syncStudentDocsFromStore === 'function') {
        syncStudentDocsFromStore(s);
    }
    enforceDeletedDocs(s);

    let doc = null;
    let title = 'Document Preview';
    let cleanType = '';
    if (docType === 'birthCert') {
        doc = s.birthCertDoc;
        title = 'PSA / NSO Birth Certificate';
        cleanType = 'birthcert';
    } else if (docType === 'tor') {
        doc = s.torDoc;
        title = 'Transcript of Records (SF10 / Form 137)';
        cleanType = 'tor';
    } else if (docType === 'card') {
        doc = s.studentCardDoc;
        title = 'Report Card (SF9 / Form 138)';
        cleanType = 'card';
    } else if (docType === 'escAnnexD') {
        doc = s.escAnnexDDoc;
        title = 'ESC Application Form - Annex D';
        cleanType = 'escannexd';
    } else if (docType === 'escAnnexF') {
        doc = s.escAnnexFDoc;
        title = "Affidavit of Family’s Financial Capacity - Annex F";
        cleanType = 'escannexf';
    } else if (docType === 'signature' || docType === 'viewSig') {
        doc = (s.signature && isValidSignatureString(s.signature)) ? { name: 'student_signature.png', type: 'image/png', data: s.signature, url: s.signature } : null;
        title = 'Student E-Signature';
        cleanType = 'signature';
    }

    if (doc) {
        if (!doc.data && doc.url) doc.data = doc.url;
        if (!doc.url && doc.data) doc.url = doc.data;
    }

    if (!doc || (!doc.data && !doc.url)) {
        const deleted = getDeletedDocs(s);
        const isDeleted = deleted[cleanType] || deleted[docType] ||
                          (cleanType === 'birthcert' && (deleted.psa || deleted.birth_cert || deleted.viewBirthCert)) ||
                          (cleanType === 'tor' && (deleted.form137 || deleted.sf10 || deleted.viewTor)) ||
                          (cleanType === 'card' && (deleted.form138 || deleted.studentcard || deleted.viewCard || deleted.reportcard)) ||
                          (cleanType === 'escannexd' && (deleted.annexd || deleted.viewEscAnnexD)) ||
                          (cleanType === 'escannexf' && (deleted.annexf || deleted.viewEscAnnexF)) ||
                          (cleanType === 'signature' && (deleted.signature || deleted.sig));
        if (isDeleted) {
            showToast(`${title} has been removed or is not on file.`, 'info');
            return;
        }
        if (cleanType === 'signature') {
            const serverUrl = `/api/student-file?id=${encodeURIComponent(s.id || s.lrn)}&type=signature&raw=1`;
            doc = { name: 'student_signature.png', type: 'image/png', data: serverUrl, url: serverUrl };
        } else if (cleanType) {
            const serverUrl = `/api/student-file?id=${encodeURIComponent(s.id || s.lrn)}&type=${encodeURIComponent(cleanType)}&raw=1`;
            doc = { name: `${cleanType}.pdf`, type: 'application/pdf', data: serverUrl, url: serverUrl };
        } else {
            showToast(`${title} is not yet uploaded for this student.`, 'info');
            return;
        }
    }

    viewDocumentInModal(title, `${s.lastName}, ${s.firstName} (LRN: ${s.lrn})`, doc);
}
window.previewDocFromTable = previewDocFromTable;

window.previewStudentSignatureFromPass = function() {
    const s = (typeof currentViewId !== 'undefined' && currentViewId) ? findStudent(currentViewId) : null;
    if (!s) {
        showToast('Student record not found.', 'error');
        return;
    }
    previewDocFromTable(s.id, 'signature');
};

function renderRecentTable(cohort) {
    const tbody = document.querySelector('#recentTable tbody');
    if (!tbody) return;

    const recent = [...cohort].slice(0, 8);
    if (recent.length === 0) {
        tbody.innerHTML = `<tr><td colspan="9" class="empty-state"><i class="fas fa-inbox"></i><p>No student records for this school year.</p></td></tr>`;
        return;
    }

    tbody.innerHTML = recent.map(s => {
        const thumb = getStudentThumbHtml(s);
        return `
        <tr onclick="viewStudent('${s.id}')" style="cursor:pointer;" title="Click to open ${escHtml(s.lastName)}, ${escHtml(s.firstName)} profile">
            <td style="text-align:center;">${thumb}</td>
            <td style="text-align:center;"><code style="font-size:0.78rem; font-family:monospace; color:#0b2545;">${escHtml(s.lrn)}</code></td>
            <td class="student-name-cell"><strong class="table-student-name" style="font-size:0.82rem; color:#0f172a;">${escHtml(s.lastName)}, ${escHtml(s.firstName)}</strong></td>
            <td style="text-align:center;"><span class="sy-pill" style="font-size:0.72rem;">${escHtml(s.schoolYear || '2026-2027')}</span></td>
            <td style="text-align:center; font-size:0.80rem;">Grade ${escHtml(s.gradeLevel)}</td>
            <td style="text-align:center; font-size:0.80rem;">${escHtml(s.section)}</td>
            <td style="text-align:center; font-size:0.80rem;">${escHtml(s.gender)}</td>
            <td style="text-align:center;"><span class="status-badge ${(s.enrollmentStatus || 'Active').toLowerCase()}" style="font-size:0.72rem;">${escHtml(s.enrollmentStatus || 'Active')}</span></td>
            <td style="text-align:center; font-size:0.80rem;">${formatDate(s.dateCreated || s.dateModified)}</td>
        </tr>
        `;
    }).join('');
}

// ======================== STUDENTS TABLE & ACTIONS ========================

function setFilterGender(gender) {
    const filterGen = document.getElementById('filterGender');
    if (filterGen) {
        if (filterGen.value.toLowerCase() === (gender || '').toLowerCase()) {
            filterGen.value = '';
        } else {
            filterGen.value = gender;
        }
        currentPage = 1;
        refreshStudentsTable();
    }
}
window.setFilterGender = setFilterGender;

function initTableSorting() {
    const table = document.getElementById('studentsTable');
    if (!table) return;

    const headers = table.querySelectorAll('th[data-sort]');
    headers.forEach(th => {
        th.style.cursor = 'pointer';
        th.style.userSelect = 'none';
        th.setAttribute('title', 'Click to sort');

        th.onclick = function() {
            const field = this.dataset.sort;
            if (!field) return;

            if (sortField === field) {
                sortDir = (sortDir === 'asc' ? 'desc' : 'asc');
            } else {
                sortField = field;
                sortDir = 'asc';
            }

            currentPage = 1;
            updateSortHeaderIcons();
            refreshStudentsTable();
        };
    });

    updateSortHeaderIcons();
}
window.initTableSorting = initTableSorting;

function updateSortHeaderIcons() {
    const table = document.getElementById('studentsTable');
    if (!table) return;

    table.querySelectorAll('th[data-sort]').forEach(th => {
        const field = th.dataset.sort;
        const icon = th.querySelector('i');
        th.classList.remove('sorted-asc', 'sorted-desc');

        if (field === sortField) {
            th.classList.add(sortDir === 'asc' ? 'sorted-asc' : 'sorted-desc');
            if (icon) {
                icon.className = sortDir === 'asc' ? 'fas fa-sort-up' : 'fas fa-sort-down';
            }
        } else {
            if (icon) {
                icon.className = 'fas fa-sort';
            }
        }
    });
}
window.updateSortHeaderIcons = updateSortHeaderIcons;

function refreshStudentsTable() {
    const searchInput = document.getElementById('searchInput');
    const search = searchInput ? searchInput.value.toLowerCase().trim() : '';
    const syFilter = document.getElementById('filterSchoolYear') ? document.getElementById('filterSchoolYear').value : '';
    const grade = document.getElementById('filterGrade') ? document.getElementById('filterGrade').value : '';
    const section = document.getElementById('filterSection') ? document.getElementById('filterSection').value : '';
    const gender = document.getElementById('filterGender') ? document.getElementById('filterGender').value : '';
    const status = document.getElementById('filterStatus') ? document.getElementById('filterStatus').value : '';
    const escFilter = document.getElementById('filterEsc') ? document.getElementById('filterEsc').value : '';
    const province = document.getElementById('filterProvince') ? document.getElementById('filterProvince').value : '';
    const municipality = document.getElementById('filterMunicipality') ? document.getElementById('filterMunicipality').value : '';

    let filtered = students.filter(s => {
        if (!status && isStudentArchived(s)) return false;
        if (syFilter && s.schoolYear !== syFilter) return false;
        if (grade && String(s.gradeLevel) !== String(grade)) return false;
        if (section && s.section !== section) return false;
        if (gender && (s.gender || '').toLowerCase() !== gender.toLowerCase()) return false;
        if (status && (s.enrollmentStatus || 'Active').toLowerCase() !== status.toLowerCase()) return false;
        if (escFilter && (s.escGrantee || 'NO').toUpperCase() !== escFilter.toUpperCase()) return false;
        if (province && (s.addressProvince || '') !== province) return false;
        if (municipality && (s.addressMunicipality || '') !== municipality) return false;
        if (search) {
            const fullName = `${s.lastName} ${s.firstName} ${s.middleName || ''}`.toLowerCase();
            if (!fullName.includes(search) && !String(s.lrn).includes(search) && !(s.section || '').toLowerCase().includes(search)) {
                return false;
            }
        }
        return true;
    });

    filtered.sort((a, b) => {
        let aVal = '';
        let bVal = '';

        if (sortField === 'lastName') {
            aVal = `${a.lastName || ''} ${a.firstName || ''}`.toLowerCase();
            bVal = `${b.lastName || ''} ${b.firstName || ''}`.toLowerCase();
        } else if (sortField === 'gradeLevel') {
            aVal = parseInt(a.gradeLevel) || 0;
            bVal = parseInt(b.gradeLevel) || 0;
        } else if (sortField === 'status') {
            aVal = (a.enrollmentStatus || a.status || '').toString().toLowerCase();
            bVal = (b.enrollmentStatus || b.status || '').toString().toLowerCase();
        } else if (sortField === 'escGrantee') {
            aVal = (a.escGrantee || 'NO').toString().toLowerCase();
            bVal = (b.escGrantee || 'NO').toString().toLowerCase();
        } else if (sortField === 'gender') {
            aVal = (a.gender || '').toString().toLowerCase();
            bVal = (b.gender || '').toString().toLowerCase();
        } else {
            aVal = (a[sortField] || '').toString().toLowerCase();
            bVal = (b[sortField] || '').toString().toLowerCase();
        }

        if (aVal < bVal) return sortDir === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortDir === 'asc' ? 1 : -1;

        // Secondary tie-breaker by student name
        const aName = `${a.lastName || ''} ${a.firstName || ''}`.toLowerCase();
        const bName = `${b.lastName || ''} ${b.firstName || ''}`.toLowerCase();
        return aName.localeCompare(bName);
    });

    updateSortHeaderIcons();
    updateSectionFilter();

    const totalPages = Math.max(1, Math.ceil(filtered.length / ROWS_PER_PAGE));
    if (currentPage > totalPages) currentPage = totalPages;
    const start = (currentPage - 1) * ROWS_PER_PAGE;
    const pageData = filtered.slice(start, start + ROWS_PER_PAGE);

    const countEl = document.getElementById('tableCount');
    if (countEl) countEl.textContent = `${filtered.length} student${filtered.length !== 1 ? 's' : ''} found`;

    const tbody = document.getElementById('studentsTableBody');
    if (!tbody) return;

    if (pageData.length === 0) {
        tbody.innerHTML = `<tr><td colspan="11" class="empty-state"><i class="fas fa-search"></i><p>No students match your criteria.</p></td></tr>`;
    } else {
        tbody.innerHTML = pageData.map(s => {
            const thumb = getStudentThumbHtml(s);
            const docBadge = getDocBadgesHtml(s);
            const isEsc = (s.escGrantee === 'YES');
            const escBadge = isEsc
                ? '<span class="badge-esc yes"><i class="fas fa-check"></i> YES</span>'
                : '<span class="badge-esc no">NO</span>';
            const genderClass = (s.gender || 'male').toLowerCase();
            const genderIcon = genderClass === 'female' ? 'venus' : 'mars';

            return `
                <tr data-student-id="${s.id}">
                    <td>${thumb}</td>
                    <td>${escHtml(s.lrn)}</td>
                    <td class="student-name-cell"><strong class="table-student-name">${escHtml(s.lastName)}, ${escHtml(s.firstName)}</strong>${s.middleName ? ' <span class="table-student-mid">' + escHtml(s.middleName) + '</span>' : ''}${s.suffix ? ' <span class="table-student-suffix">' + escHtml(s.suffix) + '</span>' : ''}</td>
                    <td><span class="sy-pill">${escHtml(s.schoolYear || '2026-2027')}</span></td>
                    <td>Grade ${escHtml(s.gradeLevel)}</td>
                    <td>${escHtml(s.section)}</td>
                    <td>
                        <span class="gender-pill ${genderClass}" onclick="setFilterGender('${escHtml(s.gender)}')" title="Click to filter by ${escHtml(s.gender)}" style="cursor: pointer;">
                            <i class="fas fa-${genderIcon}"></i> ${escHtml(s.gender)}
                        </span>
                    </td>
                    <td>${escBadge}</td>
                    <td><span class="status-badge ${(s.enrollmentStatus || 'Active').toLowerCase()}">${escHtml(s.enrollmentStatus || 'Active')}</span></td>
                    <td class="docs-cell">${docBadge}</td>
                    <td class="actions-cell">
                        <button type="button" class="btn-icon qr" title="Learner Mobile QR Pass" data-action="qr" data-id="${s.id}" onclick="openLearnerMobilePass('${s.id}')" style="color:#0284c7;"><i class="fas fa-qrcode"></i></button>
                        <button type="button" class="btn-icon view" title="View Profile" data-action="view" data-id="${s.id}" onclick="viewStudent('${s.id}')"><i class="fas fa-eye"></i></button>
                        <button type="button" class="btn-icon soa" title="Statement of Account" data-action="soa" data-id="${s.id}" onclick="openSOAModal('${s.id}')"><i class="fas fa-file-invoice-dollar"></i></button>
                        <button type="button" class="btn-icon edit" title="Edit Record" data-action="edit" data-id="${s.id}" onclick="editStudent('${s.id}')"><i class="fas fa-edit"></i></button>
                        <button type="button" class="btn-icon archive" title="Archive Student Record" data-action="archive" data-id="${s.id}" onclick="archiveStudent('${s.id}')"><i class="fas fa-archive"></i></button>
                        <button type="button" class="btn-icon delete" title="Delete Record" data-action="delete" data-id="${s.id}" onclick="confirmDelete('${s.id}')"><i class="fas fa-trash"></i></button>
                    </td>
                </tr>
            `;
        }).join('');
    }

    renderPagination(totalPages);
}

function renderPagination(totalPages) {
    const container = document.getElementById('pagination');
    if (!container) return;
    if (totalPages <= 1) {
        container.innerHTML = '';
        return;
    }

    let html = `<button type="button" ${currentPage === 1 ? 'disabled' : ''} onclick="goToPage(${currentPage - 1})"><i class="fas fa-chevron-left"></i></button>`;
    for (let i = 1; i <= totalPages; i++) {
        if (totalPages > 7) {
            if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
                html += `<button type="button" class="${i === currentPage ? 'active' : ''}" onclick="goToPage(${i})">${i}</button>`;
            } else if (i === currentPage - 2 || i === currentPage + 2) {
                html += `<button type="button" disabled>...</button>`;
            }
        } else {
            html += `<button type="button" class="${i === currentPage ? 'active' : ''}" onclick="goToPage(${i})">${i}</button>`;
        }
    }
    html += `<button type="button" ${currentPage === totalPages ? 'disabled' : ''} onclick="goToPage(${currentPage + 1})"><i class="fas fa-chevron-right"></i></button>`;
    container.innerHTML = html;
}

function goToPage(page) {
    currentPage = page;
    refreshStudentsTable();
}

function updateSectionFilter() {
    const select = document.getElementById('filterSection');
    if (!select) return;
    const currentVal = select.value;
    const sections = [...new Set(students.map(s => s.section).filter(Boolean))].sort();
    select.innerHTML = '<option value="">All Sections</option>' + sections.map(sec => `<option value="${sec}" ${sec === currentVal ? 'selected' : ''}>${sec}</option>`).join('');
}

// ======================== GRADE TABLES ========================

function refreshGradeTable(grade) {
    const tbody = document.getElementById(`grade${grade}TableBody`);
    if (!tbody) return;

    const searchInput = document.querySelector(`.grade-search[data-grade="${grade}"]`);
    const sectionFilter = document.querySelector(`.grade-section-filter[data-grade="${grade}"]`);
    const syFilter = document.querySelector(`.grade-sy-filter[data-grade="${grade}"]`);

    const search = searchInput ? searchInput.value.toLowerCase().trim() : '';
    const section = sectionFilter ? sectionFilter.value : '';
    const sy = syFilter ? syFilter.value : currentSchoolYear;

    // Compute Grade Level Dashboard KPI Stats
    const gradeCohort = students.filter(s => String(s.gradeLevel) === String(grade) && (!sy || s.schoolYear === sy) && !isStudentArchived(s));
    const totalCount = gradeCohort.length;
    const maleCount = gradeCohort.filter(s => (s.gender || '').toUpperCase() === 'MALE').length;
    const femaleCount = gradeCohort.filter(s => (s.gender || '').toUpperCase() === 'FEMALE').length;
    const escCount = gradeCohort.filter(s => (s.escGrantee || '').toUpperCase() === 'YES').length;
    const sections = [...new Set(gradeCohort.map(s => s.section).filter(Boolean))];

    const elTotal = document.getElementById(`statGrade${grade}Total`);
    const elGender = document.getElementById(`statGrade${grade}Gender`);
    const elEsc = document.getElementById(`statGrade${grade}Esc`);
    const elSections = document.getElementById(`statGrade${grade}Sections`);
    const elTotalSub = document.getElementById(`statGrade${grade}TotalSub`);
    const elSectionsSub = document.getElementById(`statGrade${grade}SectionsSub`);
    const elSyLabel = document.getElementById(`grade${grade}SyLabel`);

    if (elTotal) elTotal.textContent = totalCount;
    if (elGender) elGender.textContent = `${maleCount}M / ${femaleCount}F`;
    if (elEsc) elEsc.textContent = escCount;
    if (elSections) elSections.textContent = sections.length;
    if (elTotalSub) elTotalSub.textContent = sy ? `S.Y. ${sy} Cohort` : 'All School Years';
    if (elSectionsSub) elSectionsSub.textContent = sections.length > 0 ? sections.join(', ') : 'No Section Assigned';
    if (elSyLabel) elSyLabel.textContent = sy ? `— S.Y. ${sy}` : '— All School Years';

    let gradeStudents = students.filter(s => String(s.gradeLevel) === String(grade) && !isStudentArchived(s));
    if (sy) gradeStudents = gradeStudents.filter(s => s.schoolYear === sy);
    if (section) gradeStudents = gradeStudents.filter(s => s.section === section);
    if (search) {
        gradeStudents = gradeStudents.filter(s => {
            const fullName = `${s.lastName} ${s.firstName} ${s.middleName || ''}`.toLowerCase();
            return fullName.includes(search) || String(s.lrn).includes(search) || (s.section || '').toLowerCase().includes(search);
        });
    }

    gradeStudents.sort((a, b) => (a.lastName || '').localeCompare(b.lastName || ''));

    if (gradeStudents.length === 0) {
        tbody.innerHTML = `<tr><td colspan="9" class="empty-state"><i class="fas fa-inbox"></i><p>No Grade ${grade} students found for this filter.</p></td></tr>`;
    } else {
        tbody.innerHTML = gradeStudents.map(s => {
            const thumb = getStudentThumbHtml(s);
            const isEsc = (s.escGrantee === 'YES');
            const escBadge = isEsc
                ? '<span class="badge-esc yes"><i class="fas fa-check"></i> YES</span>'
                : '<span class="badge-esc no">NO</span>';

            return `
            <tr data-student-id="${s.id}">
                <td>${thumb}</td>
                <td><code>${escHtml(s.lrn)}</code></td>
                <td class="student-name-cell"><strong class="table-student-name">${escHtml(s.lastName)}, ${escHtml(s.firstName)}</strong>${s.middleName ? ' <span class="table-student-mid">' + escHtml(s.middleName) + '</span>' : ''}${s.suffix ? ' <span class="table-student-suffix">' + escHtml(s.suffix) + '</span>' : ''}</td>
                <td><span class="sy-pill">${escHtml(s.schoolYear || '2026-2027')}</span></td>
                <td>${escHtml(s.section)}</td>
                <td>${escHtml(s.gender)}</td>
                <td>${escBadge}</td>
                <td><span class="status-badge ${(s.enrollmentStatus || 'Active').toLowerCase()}">${escHtml(s.enrollmentStatus || 'Active')}</span></td>
                <td class="actions-cell">
                    <button type="button" class="btn-icon qr" title="Learner Mobile QR Pass" data-action="qr" data-id="${s.id}" onclick="openLearnerMobilePass('${s.id}')" style="color:#0284c7;"><i class="fas fa-qrcode"></i></button>
                    <button type="button" class="btn-icon view" title="View Profile" data-action="view" data-id="${s.id}" onclick="viewStudent('${s.id}')"><i class="fas fa-eye"></i></button>
                    <button type="button" class="btn-icon soa" title="Statement of Account" data-action="soa" data-id="${s.id}" onclick="openSOAModal('${s.id}')"><i class="fas fa-file-invoice-dollar"></i></button>
                    <button type="button" class="btn-icon edit" title="Edit Record" data-action="edit" data-id="${s.id}" onclick="editStudent('${s.id}')"><i class="fas fa-edit"></i></button>
                    <button type="button" class="btn-icon archive" title="Archive Student Record" data-action="archive" data-id="${s.id}" onclick="archiveStudent('${s.id}')"><i class="fas fa-archive"></i></button>
                    <button type="button" class="btn-icon delete" title="Delete Record" data-action="delete" data-id="${s.id}" onclick="confirmDelete('${s.id}')"><i class="fas fa-trash"></i></button>
                </td>
            </tr>
            `;
        }).join('');
    }
}

// ======================== SOA PAGE TABLE ========================

function filterSOAList() {
    refreshSOAPage();
}
window.filterSOAList = filterSOAList;

function refreshSOAPage() {
    try { if (typeof reconcileUserCashFlowInflowsToSOA === 'function') reconcileUserCashFlowInflowsToSOA(); } catch (e) {}
    const tbody = document.getElementById('soaHubTableBody') || document.getElementById('soaSummaryTableBody');
    if (!tbody) return;

    const sySelect = document.getElementById('soaFilterSchoolYear');
    const selectedSy = (sySelect && sySelect.value) ? sySelect.value : (currentSchoolYear || '2026-2027');
    const gradeSelect = document.getElementById('soaFilterGrade');
    const selectedGrade = (gradeSelect && gradeSelect.value) ? gradeSelect.value : '';
    const statusSelect = document.getElementById('soaFilterStatus');
    const selectedStatus = (statusSelect && statusSelect.value) ? statusSelect.value : '';
    const searchInput = document.getElementById('soaSearchInput');
    const searchTerm = searchInput ? searchInput.value.trim().toLowerCase() : '';

    let cohort = students;
    if (selectedSy) cohort = cohort.filter(s => s.schoolYear === selectedSy);
    if (selectedGrade) cohort = cohort.filter(s => String(s.gradeLevel) === selectedGrade);
    if (searchTerm) {
        cohort = cohort.filter(s => {
            const name = `${s.lastName || ''}, ${s.firstName || ''} ${s.middleName || ''}`.toLowerCase();
            const lrn = String(s.lrn || '').toLowerCase();
            return name.includes(searchTerm) || lrn.includes(searchTerm);
        });
    }

    let totalAssessed = 0;
    let totalPaid = 0;
    let totalBal = 0;
    let totalDiscounts = 0;
    let discountedCount = 0;
    let totalPaymentsCount = 0;
    let withBalanceCount = 0;

    const rows = [];
    cohort.forEach(s => {
        const tuition = Number(s.tuitionFee) || DEFAULT_BASE_TUITION;
        const isEsc = (s.escGrantee === 'YES');
        const isDisc = (isEsc || s.isDiscounted === 'YES');
        const discount = (s.isDiscounted === 'YES' && Number(s.discountAmount) > 0)
            ? Number(s.discountAmount)
            : (isEsc ? 9000 : 0);
        const net = Math.max(0, tuition - discount);
        const payments = Array.isArray(s.payments) ? s.payments : [];
        const paid = payments.reduce((acc, p) => acc + (Number(p.amount) || 0), 0);
        const bal = Math.max(0, net - paid);

        totalAssessed += net;
        totalPaid += paid;
        totalBal += bal;
        if (discount > 0) {
            totalDiscounts += discount;
            discountedCount++;
        }
        totalPaymentsCount += payments.length;
        if (bal > 0) {
            withBalanceCount++;
        }

        // Status Filter
        if (selectedStatus === 'has_balance' && bal <= 0) return;
        if (selectedStatus === 'fully_paid' && bal > 0) return;
        if (selectedStatus === 'partial' && (bal <= 0 || paid <= 0)) return;
        if (selectedStatus === 'unpaid' && paid > 0) return;
        if (selectedStatus === 'discounted' && !isDisc) return;

        const isFullyPaid = bal === 0;
        const discBadge = isDisc
            ? `<span class="badge-esc yes" style="white-space:nowrap;"><i class="fas fa-tags"></i> -\u20B1${discount.toLocaleString('en-PH', { minimumFractionDigits: 0 })}</span>`
            : `<span class="badge-esc no" style="white-space:nowrap;">None</span>`;

        const statusBadge = isFullyPaid
            ? '<span class="status-badge paid"><i class="fas fa-check-circle"></i> PAID</span>'
            : (paid > 0 
                ? '<span class="status-badge partial"><i class="fas fa-clock"></i> Partial</span>' 
                : '<span class="status-badge unpaid"><i class="fas fa-exclamation-circle"></i> Unpaid</span>');

        rows.push(`
            <tr data-student-id="${s.id}">
                <td>
                    <strong class="soa-student-name">${escHtml(s.lastName)}, ${escHtml(s.firstName)}</strong>
                    <div class="soa-lrn-sub">LRN: ${escHtml(s.lrn)}</div>
                </td>
                <td>
                    <span class="badge-grade">Grade ${escHtml(s.gradeLevel)} - ${escHtml(s.section)}</span>
                    <div class="soa-sy-sub">S.Y. ${escHtml(s.schoolYear || '2026-2027')}</div>
                </td>
                <td>\u20B1${tuition.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</td>
                <td>${discBadge}</td>
                <td><strong>\u20B1${net.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</strong></td>
                <td class="text-success font-weight-bold">\u20B1${paid.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</td>
                <td class="text-danger font-weight-bold">\u20B1${bal.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</td>
                <td>${statusBadge}</td>
                <td class="text-center actions-cell" style="justify-content:center;">
                    <button type="button" class="btn-sm btn-primary view-soa" data-action="soa" data-id="${s.id}" onclick="openSOAModal('${s.id}')" title="View Detailed Statement">
                        <i class="fas fa-receipt"></i> View SOA
                    </button>
                </td>
            </tr>
        `);
    });

    if (rows.length === 0) {
        tbody.innerHTML = `<tr><td colspan="9" class="empty-state" style="text-align:center; padding:24px;"><i class="fas fa-search" style="font-size:1.5rem; color:#94a3b8; margin-bottom:8px;"></i><p style="color:#64748b; font-size:0.85rem; margin:0;">No statement records match your criteria.</p></td></tr>`;
    } else {
        tbody.innerHTML = rows.join('');
    }

    const elTotalAssessed = document.getElementById('soaSummaryTotalAssessed') || document.getElementById('soaHubTotalTuition') || document.getElementById('soaHubTotalAssessed');
    if (elTotalAssessed) elTotalAssessed.textContent = '₱' + totalAssessed.toLocaleString('en-PH', { minimumFractionDigits: 2 });
    const elStudentCount = document.getElementById('soaHubStudentCount');
    if (elStudentCount) elStudentCount.textContent = `${cohort.length} enrolled student${cohort.length === 1 ? '' : 's'}`;

    const elTotalDiscounts = document.getElementById('soaHubTotalDiscounts');
    if (elTotalDiscounts) elTotalDiscounts.textContent = '₱' + totalDiscounts.toLocaleString('en-PH', { minimumFractionDigits: 2 });
    const elDiscountedCount = document.getElementById('soaHubDiscountedCount');
    if (elDiscountedCount) elDiscountedCount.textContent = `${discountedCount} discounted learner${discountedCount === 1 ? '' : 's'}`;

    const elTotalPaid = document.getElementById('soaSummaryTotalPaid') || document.getElementById('soaHubTotalPaid');
    if (elTotalPaid) elTotalPaid.textContent = '₱' + totalPaid.toLocaleString('en-PH', { minimumFractionDigits: 2 });
    const elPaymentsCount = document.getElementById('soaHubPaymentsCount');
    if (elPaymentsCount) elPaymentsCount.textContent = `${totalPaymentsCount} installment${totalPaymentsCount === 1 ? '' : 's'} collected`;

    const elTotalBal = document.getElementById('soaSummaryTotalBalance') || document.getElementById('soaHubTotalBalance');
    if (elTotalBal) elTotalBal.textContent = '₱' + totalBal.toLocaleString('en-PH', { minimumFractionDigits: 2 });
    const elWithBalanceCount = document.getElementById('soaHubWithBalanceCount');
    if (elWithBalanceCount) elWithBalanceCount.textContent = `${withBalanceCount} learner${withBalanceCount === 1 ? '' : 's'} with balance`;
}

// ======================== ARCHIVED STUDENTS MODULE ========================

function isStudentArchived(s) {
    if (!s) return false;
    if (s.isArchived === true || s.archived === true) return true;
    const st = String(s.enrollmentStatus || s.status || '').trim().toLowerCase();
    return ['inactive', 'transferred', 'dropped', 'graduated', 'archived'].includes(st);
}
window.isStudentArchived = isStudentArchived;

function archiveStudent(id) {
    if (guardAuditorReadOnly('archiving student records')) return;
    if (typeof isTeacher === 'function' && isTeacher()) {
        showToast('Teacher account has view-only permissions.', 'warning');
        return;
    }
    const s = findStudent(id);
    if (!s) {
        showToast('Student record not found.', 'error');
        return;
    }
    if (!confirm(`Are you sure you want to move ${s.firstName} ${s.lastName} (LRN: ${s.lrn || 'N/A'}) to Archived Records?`)) {
        return;
    }
    s.isArchived = true;
    s.enrollmentStatus = 'Archived';
    s.dateModified = new Date().toISOString();
    saveStudents();
    logActivity('Student Archived', `Archived learner record of ${s.lastName}, ${s.firstName} (LRN: ${s.lrn || 'N/A'})`, s);
    refreshAll();
    showToast(`Learner ${s.firstName} ${s.lastName} has been moved to Archived Records.`, 'success');
}
window.archiveStudent = archiveStudent;

function restoreStudent(id) {
    if (guardAuditorReadOnly('restoring archived records')) return;
    if (typeof isTeacher === 'function' && isTeacher()) {
        showToast('Teacher account has view-only permissions.', 'warning');
        return;
    }
    const s = findStudent(id);
    if (!s) {
        showToast('Student record not found.', 'error');
        return;
    }
    if (!confirm(`Restore ${s.firstName} ${s.lastName} (LRN: ${s.lrn || 'N/A'}) back to Active Student roster?`)) {
        return;
    }
    s.isArchived = false;
    s.archived = false;
    s.enrollmentStatus = 'Active';
    s.dateModified = new Date().toISOString();
    saveStudents();
    logActivity('Student Restored', `Restored learner record of ${s.lastName}, ${s.firstName} (LRN: ${s.lrn || 'N/A'}) from Archive to Active status.`, s);
    refreshAll();
    showToast(`Learner ${s.firstName} ${s.lastName} restored to Active roster successfully.`, 'success');
}
window.restoreStudent = restoreStudent;

function exportArchiveCSV() {
    const archived = (students || []).filter(s => isStudentArchived(s));
    if (archived.length === 0) {
        showToast('No archived student records to export.', 'info');
        return;
    }
    const headers = ['LRN', 'Last Name', 'First Name', 'Middle Name', 'School Year', 'Grade Level', 'Section', 'Gender', 'ESC Grantee', 'Status', 'Date Modified'];
    const rows = archived.map(s => [
        `"${s.lrn || ''}"`,
        `"${s.lastName || ''}"`,
        `"${s.firstName || ''}"`,
        `"${s.middleName || ''}"`,
        `"${s.schoolYear || ''}"`,
        `"${s.gradeLevel || ''}"`,
        `"${s.section || ''}"`,
        `"${s.gender || ''}"`,
        `"${s.escGrantee || 'NO'}"`,
        `"${s.enrollmentStatus || 'Archived'}"`,
        `"${s.dateModified || ''}"`
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `MDSJFI_Archived_Students_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Archived students CSV exported successfully.', 'success');
}
window.exportArchiveCSV = exportArchiveCSV;

function refreshArchiveTable() {
    const tbody = document.getElementById('archiveTableBody');
    if (!tbody) return;

    const allArchived = (students || []).filter(s => isStudentArchived(s));

    // Populate School Year filter dynamically
    const syFilter = document.getElementById('archiveFilterSy');
    if (syFilter) {
        const currentSy = syFilter.value;
        const distinctSys = Array.from(new Set(allArchived.map(s => s.schoolYear).filter(Boolean))).sort().reverse();
        const allSys = typeof getAllSchoolYears === 'function' ? getAllSchoolYears() : [];
        allSys.forEach(y => { if (!distinctSys.includes(y) && (students || []).some(s => s.schoolYear === y)) distinctSys.push(y); });
        let html = '<option value="">All School Years</option>';
        distinctSys.forEach(y => {
            html += `<option value="${escHtml(y)}" ${y === currentSy ? 'selected' : ''}>S.Y. ${escHtml(y)}</option>`;
        });
        syFilter.innerHTML = html;
    }

    const searchInput = document.getElementById('archiveSearchInput');
    const q = (searchInput ? searchInput.value : '').toLowerCase().trim();
    const selSy = syFilter ? syFilter.value : '';
    const statusFilter = document.getElementById('archiveFilterStatus');
    const selStatus = (statusFilter ? statusFilter.value : '').toLowerCase().trim();

    let filtered = allArchived;
    if (selSy) {
        filtered = filtered.filter(s => s.schoolYear === selSy);
    }
    if (selStatus) {
        filtered = filtered.filter(s => {
            const st = String(s.enrollmentStatus || s.status || '').toLowerCase().trim();
            return st === selStatus;
        });
    }
    if (q) {
        filtered = filtered.filter(s => {
            const fullName = `${s.lastName || ''} ${s.firstName || ''} ${s.middleName || ''}`.toLowerCase();
            const lrn = String(s.lrn || '').toLowerCase();
            const sec = String(s.section || '').toLowerCase();
            return fullName.includes(q) || lrn.includes(q) || sec.includes(q);
        });
    }

    // Update KPI stats cards
    const elTotal = document.getElementById('statArchiveTotal');
    const elInactive = document.getElementById('statArchiveInactive');
    const elTransferred = document.getElementById('statArchiveTransferred');
    const elGraduated = document.getElementById('statArchiveGraduated');

    if (elTotal) elTotal.textContent = allArchived.length;
    if (elInactive) elInactive.textContent = allArchived.filter(s => {
        const st = String(s.enrollmentStatus || '').toLowerCase();
        return st === 'inactive' || st === 'dropped' || st === 'archived';
    }).length;
    if (elTransferred) elTransferred.textContent = allArchived.filter(s => String(s.enrollmentStatus || '').toLowerCase() === 'transferred').length;
    if (elGraduated) elGraduated.textContent = allArchived.filter(s => {
        const st = String(s.enrollmentStatus || '').toLowerCase();
        return st === 'graduated' || st === 'completed';
    }).length;

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="9" class="empty-state" style="padding: 40px 20px; text-align:center;"><i class="fas fa-archive" style="font-size:2.4rem; color:#94a3b8; margin-bottom:10px; display:block;"></i><p style="font-weight:600; font-size:1rem; color:#475569;">No archived students found.</p><p style="font-size:0.82rem; color:#64748b;">Learners marked as Inactive, Transferred, Dropped, Graduated, or Archived will appear here.</p></td></tr>`;
        return;
    }

    tbody.innerHTML = filtered.map(s => {
        const thumb = getStudentThumbHtml(s);
        const isEsc = (s.escGrantee === 'YES');
        const escBadge = isEsc ? '<span class="badge-esc yes"><i class="fas fa-check"></i> YES</span>' : '<span class="badge-esc no">NO</span>';
        const stClass = String(s.enrollmentStatus || 'inactive').toLowerCase();

        return `
        <tr data-student-id="${s.id}">
            <td style="text-align:center;">${thumb}</td>
            <td><code>${escHtml(s.lrn)}</code></td>
            <td class="student-name-cell"><strong class="table-student-name">${escHtml(s.lastName)}, ${escHtml(s.firstName)}</strong></td>
            <td style="text-align:center;"><span class="sy-pill">${escHtml(s.schoolYear || '2026-2027')}</span></td>
            <td>Grade ${escHtml(s.gradeLevel)}</td>
            <td>${escHtml(s.section)}</td>
            <td style="text-align:center;">${escBadge}</td>
            <td style="text-align:center;"><span class="status-badge ${stClass}">${escHtml(s.enrollmentStatus || 'Archived')}</span></td>
            <td class="actions-cell" style="text-align:center;">
                <button type="button" class="btn-icon restore" title="Restore to Active List" onclick="restoreStudent('${s.id}')"><i class="fas fa-undo"></i></button>
                <button type="button" class="btn-icon view" title="View Profile" data-action="view" data-id="${s.id}" onclick="viewStudent('${s.id}')"><i class="fas fa-eye"></i></button>
                <button type="button" class="btn-icon soa" title="Statement of Account" data-action="soa" data-id="${s.id}" onclick="openSOAModal('${s.id}')"><i class="fas fa-file-invoice-dollar"></i></button>
                <button type="button" class="btn-icon edit" title="Edit Record" data-action="edit" data-id="${s.id}" onclick="editStudent('${s.id}')"><i class="fas fa-edit"></i></button>
                <button type="button" class="btn-icon delete" title="Permanently Delete" data-action="delete" data-id="${s.id}" onclick="confirmDelete('${s.id}')"><i class="fas fa-trash"></i></button>
            </td>
        </tr>
        `;
    }).join('');
}
window.refreshArchiveTable = refreshArchiveTable;

// ======================== SIDEBAR COLLAPSE / EXPAND MINI STATE ========================

function toggleSidebarCollapse(forceState) {
    const sidebar = document.getElementById('sidebar');
    const toggleBtn = document.getElementById('sidebarCollapseToggleBtn');
    let isCollapsed;
    if (typeof forceState === 'boolean') {
        isCollapsed = forceState;
    } else {
        isCollapsed = !document.body.classList.contains('sidebar-collapsed');
    }

    if (isCollapsed) {
        document.body.classList.add('sidebar-collapsed');
        if (sidebar) sidebar.classList.add('collapsed');
        try { localStorage.setItem('mdsj_sidebar_collapsed', 'true'); } catch(e) {}
        if (toggleBtn) {
            toggleBtn.setAttribute('title', 'Expand navigation sidebar');
            toggleBtn.setAttribute('aria-label', 'Expand navigation sidebar');
        }
    } else {
        document.body.classList.remove('sidebar-collapsed');
        if (sidebar) sidebar.classList.remove('collapsed');
        try { localStorage.setItem('mdsj_sidebar_collapsed', 'false'); } catch(e) {}
        if (toggleBtn) {
            toggleBtn.setAttribute('title', 'Collapse navigation sidebar');
            toggleBtn.setAttribute('aria-label', 'Collapse navigation sidebar');
        }
    }

    setTimeout(() => {
        try { window.dispatchEvent(new Event('resize')); } catch(e) {}
    }, 320);
}
window.toggleSidebarCollapse = toggleSidebarCollapse;

function applySidebarCollapseState() {
    if (window.innerWidth <= 768) {
        document.body.classList.remove('sidebar-collapsed');
        const s = document.getElementById('sidebar');
        if (s) s.classList.remove('collapsed');
        return;
    }
    try {
        const saved = localStorage.getItem('mdsj_sidebar_collapsed') === 'true';
        if (saved) {
            toggleSidebarCollapse(true);
        }
    } catch(e) {}
}
window.applySidebarCollapseState = applySidebarCollapseState;

// ======================== JHS FINISHER & ALUMNI DIRECTORY ========================

function getAlumniStudents() {
    return (students || []).filter(s => {
        if (s.isJhsFinisher === true) return true;
        const g = String(s.gradeLevel || '').trim();
        const st = (s.enrollmentStatus || '').toLowerCase();
        return g === '10' && ['graduated', 'completed', 'alumni', 'promoted'].includes(st);
    });
}
window.getAlumniStudents = getAlumniStudents;

function refreshAlumniPage() {
    const tbody = document.getElementById('alumniTableBody');
    if (!tbody) return;

    const allAlumni = getAlumniStudents();

    // Populate Completion School Year filter dynamically
    const syFilter = document.getElementById('alumniFilterSy');
    if (syFilter) {
        const currentSelectedSy = syFilter.value;
        const distinctSys = Array.from(new Set(allAlumni.map(s => s.completionSchoolYear || s.schoolYear).filter(Boolean))).sort().reverse();
        
        // Also combine with registered school years
        const allSys = getAllSchoolYears();
        allSys.forEach(sy => {
            if (!distinctSys.includes(sy) && (students || []).some(s => s.schoolYear === sy && String(s.gradeLevel) === '10')) {
                distinctSys.push(sy);
            }
        });

        let syHtml = '<option value="">All Completion School Years</option>';
        distinctSys.forEach(sy => {
            syHtml += `<option value="${escHtml(sy)}" ${sy === currentSelectedSy ? 'selected' : ''}>S.Y. ${escHtml(sy)}</option>`;
        });
        syFilter.innerHTML = syHtml;
    }

    // Populate Section filter dynamically
    const secFilter = document.getElementById('alumniFilterSection');
    if (secFilter) {
        const currentSelectedSec = secFilter.value;
        const distinctSecs = Array.from(new Set(allAlumni.map(s => s.section).filter(Boolean))).sort();
        if (!distinctSecs.includes('Amber')) distinctSecs.unshift('Amber');

        let secHtml = '<option value="">All Sections</option>';
        distinctSecs.forEach(sec => {
            secHtml += `<option value="${escHtml(sec)}" ${sec === currentSelectedSec ? 'selected' : ''}>${escHtml(sec)}</option>`;
        });
        secFilter.innerHTML = secHtml;
    }

    // Read active filter values
    const searchVal = (document.getElementById('alumniSearchInput')?.value || '').trim().toLowerCase();
    const syVal = document.getElementById('alumniFilterSy')?.value || '';
    const secVal = document.getElementById('alumniFilterSection')?.value || '';
    const genVal = document.getElementById('alumniFilterGender')?.value || '';
    const escVal = document.getElementById('alumniFilterEsc')?.value || '';

    // Filter alumni records
    const filtered = allAlumni.filter(s => {
        if (syVal && (s.completionSchoolYear || s.schoolYear) !== syVal) return false;
        if (secVal && s.section !== secVal) return false;
        if (genVal && (s.gender || '').toLowerCase() !== genVal.toLowerCase()) return false;
        if (escVal && (s.escGrantee || 'NO').toUpperCase() !== escVal.toUpperCase()) return false;
        if (searchVal) {
            const fullName = `${s.lastName || ''} ${s.firstName || ''} ${s.middleName || ''}`.toLowerCase();
            const lrn = String(s.lrn || '').toLowerCase();
            const sec = (s.section || '').toLowerCase();
            if (!fullName.includes(searchVal) && !lrn.includes(searchVal) && !sec.includes(searchVal)) {
                return false;
            }
        }
        return true;
    });

    // Update statistics
    const totalCount = allAlumni.length;
    const escCount = allAlumni.filter(s => (s.escGrantee || 'NO').toUpperCase() === 'YES').length;
    const maleCount = allAlumni.filter(s => (s.gender || '').toLowerCase() === 'male').length;
    const femaleCount = allAlumni.filter(s => (s.gender || '').toLowerCase() === 'female').length;
    const batchesCount = new Set(allAlumni.map(s => s.completionSchoolYear || s.schoolYear).filter(Boolean)).size;

    const elTotal = document.getElementById('statAlumniTotal');
    const elEsc = document.getElementById('statAlumniEsc');
    const elRatio = document.getElementById('statAlumniRatio');
    const elBatches = document.getElementById('statAlumniBatches');
    const elShowing = document.getElementById('alumniCountShowing');
    const elCountTotal = document.getElementById('alumniCountTotal');

    if (elTotal) elTotal.textContent = totalCount;
    if (elEsc) elEsc.textContent = escCount;
    if (elRatio) elRatio.textContent = `${maleCount}M / ${femaleCount}F`;
    if (elBatches) elBatches.textContent = batchesCount;
    if (elShowing) elShowing.textContent = filtered.length;
    if (elCountTotal) elCountTotal.textContent = totalCount;

    // Render table rows
    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="9" class="empty-state" style="padding: 40px 20px; text-align: center; color: var(--text-muted);"><i class="fas fa-user-graduate" style="font-size: 2.2rem; color: #cbd5e1; margin-bottom: 10px; display: block;"></i><p style="font-size: 0.95rem; font-weight: 600;">No JHS Finishers / Alumni records match the selected filters.</p><p style="font-size: 0.82rem;">Grade 10 students will appear here automatically upon Confirm Batch Promotion or when encoded in the Enroll Student tab.</p></td></tr>`;
        return;
    }

    tbody.innerHTML = filtered.map(s => {
        const thumb = getStudentThumbHtml(s);
        const isEsc = (s.escGrantee === 'YES');
        const escBadge = isEsc ? '<span class="badge-esc yes"><i class="fas fa-check"></i> YES</span>' : '<span class="badge-esc no">NO</span>';
        const compSy = s.completionSchoolYear || s.schoolYear || '2026-2027';

        return `
        <tr data-student-id="${s.id}">
            <td style="text-align: center;">${thumb}</td>
            <td><code>${escHtml(s.lrn)}</code></td>
            <td class="student-name-cell"><strong class="table-student-name">${escHtml(s.lastName)}, ${escHtml(s.firstName)} ${escHtml(s.middleName ? s.middleName.charAt(0) + '.' : '')} ${escHtml(s.suffix || '')}</strong></td>
            <td><span class="sy-pill" style="background:#ecfdf5; color:#065f46; border:1px solid #a7f3d0;"><i class="fas fa-graduation-cap"></i> S.Y. ${escHtml(compSy)}</span></td>
            <td>Grade 10 - ${escHtml(s.section || 'Amber')}</td>
            <td>${escHtml(s.gender || 'N/A')}</td>
            <td>${escBadge}</td>
            <td><span class="status-badge graduated" style="background:#ecfdf5; color:#065f46; border:1px solid #a7f3d0;"><i class="fas fa-user-graduate"></i> Completer</span></td>
            <td class="actions-cell" style="text-align: center;">
                <button type="button" class="btn-icon view" title="View Profile" data-action="view" data-id="${s.id}" onclick="viewStudent('${s.id}')"><i class="fas fa-eye"></i></button>
                <button type="button" class="btn-icon soa" title="Statement of Account" data-action="soa" data-id="${s.id}" onclick="openSOAModal('${s.id}')"><i class="fas fa-file-invoice-dollar"></i></button>
                <button type="button" class="btn-icon edit" title="Edit Record" data-action="edit" data-id="${s.id}" onclick="editStudent('${s.id}')"><i class="fas fa-edit"></i></button>
                <button type="button" class="btn-icon delete" title="Delete Record" data-action="delete" data-id="${s.id}" onclick="confirmDelete('${s.id}')"><i class="fas fa-trash"></i></button>
            </td>
        </tr>
        `;
    }).join('');
}
window.refreshAlumniPage = refreshAlumniPage;

function clearAlumniFilters() {
    const sInput = document.getElementById('alumniSearchInput');
    const sSy = document.getElementById('alumniFilterSy');
    const sSec = document.getElementById('alumniFilterSection');
    const sGen = document.getElementById('alumniFilterGender');
    const sEsc = document.getElementById('alumniFilterEsc');

    if (sInput) sInput.value = '';
    if (sSy) sSy.value = '';
    if (sSec) sSec.value = '';
    if (sGen) sGen.value = '';
    if (sEsc) sEsc.value = '';

    refreshAlumniPage();
}
window.clearAlumniFilters = clearAlumniFilters;

function exportAlumniData(format) {
    const alumni = getAlumniStudents();
    if (alumni.length === 0) {
        showToast('No alumni records available to export.', 'info');
        return;
    }

    const headers = ['LRN', 'Last Name', 'First Name', 'Middle Name', 'Suffix', 'Completion School Year', 'Grade Level', 'Section', 'Gender', 'ESC Grantee', 'Status', 'Date Completed'];
    const rows = alumni.map(s => [
        `"${s.lrn || ''}"`,
        `"${(s.lastName || '').replace(/"/g, '""')}"`,
        `"${(s.firstName || '').replace(/"/g, '""')}"`,
        `"${(s.middleName || '').replace(/"/g, '""')}"`,
        `"${(s.suffix || '').replace(/"/g, '""')}"`,
        `"${s.completionSchoolYear || s.schoolYear || ''}"`,
        `"Grade 10"`,
        `"${(s.section || '').replace(/"/g, '""')}"`,
        `"${s.gender || ''}"`,
        `"${s.escGrantee || 'NO'}"`,
        `"Completed / JHS Finisher"`,
        `"${s.completionDate || s.dateModified || s.dateCreated || ''}"`
    ]);

    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `MDSJFI_JHS_Finishers_Alumni_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('JHS Finishers & Alumni roster exported successfully.', 'success');
}
window.exportAlumniData = exportAlumniData;

// ======================== VIEW PROFILE MODAL ========================

function viewStudent(id) {
    const s = findStudent(id);
    if (!s) {
        console.warn('Student record not found:', id);
        return;
    }

    currentViewId = s.id;
    window.currentViewId = s.id;

    const setT = (elemId, val) => {
        const el = document.getElementById(elemId);
        if (el) el.textContent = (val !== undefined && val !== null && val !== '') ? val : '—';
    };

    setT('viewFullName', `${s.lastName}, ${s.firstName} ${s.middleName || ''}${s.suffix ? ' ' + s.suffix : ''}`);
    setT('viewGradeSection', `Grade ${s.gradeLevel} — ${s.section}`);
    setT('viewLRN', s.lrn);
    setT('viewSchoolYear', s.schoolYear || '2026-2027');
    setT('viewSchoolYearBadge', s.schoolYear || '2026-2027');
    setT('printPage2StudentTag', `${s.lastName}, ${s.firstName} | LRN: ${s.lrn} | Grade ${s.gradeLevel} - ${s.section}`);

    const isEsc = (s.escGrantee || 'NO').toUpperCase() === 'YES';
    setT('viewEscGrantee', isEsc ? 'YES' : 'NO');
    const escBadge = document.getElementById('viewEscBadge');
    if (escBadge) {
        escBadge.className = isEsc ? 'badge-esc-yes' : 'badge-esc-no';
    }
    setT('viewEscBadgeText', isEsc ? 'ESC Grantee' : 'Non-ESC');
    const escRow = document.getElementById('viewEscNumRow');
    if (escRow) escRow.style.display = isEsc ? 'flex' : 'none';
    setT('viewEscNumber', s.escNumber || '—');

    setT('viewDOB', s.dateOfBirth ? formatDate(s.dateOfBirth) : '—');
    setT('viewAge', s.age || '—');
    setT('viewGender', s.gender || '—');
    setT('viewBirthPlace', s.birthPlace || 'San Jose, Batangas');
    setT('viewReligion', s.religion || 'Roman Catholic');
    setT('viewMotherTongue', s.motherTongue || 'Tagalog');

    setT('viewRegion', s.addressRegion || 'Region IV-A (CALABARZON)');
    setT('viewProvince', s.addressProvince || 'Batangas');
    setT('viewMunicipality', s.addressMunicipality || 'San Jose');
    setT('viewBarangay', s.addressBarangay || 'Poblacion');
    setT('viewStreet', s.addressStreet || '—');
    setT('viewAddress', s.address || `${s.addressBarangay || 'Poblacion'}, ${s.addressMunicipality || 'San Jose'}, ${s.addressProvince || 'Batangas'}`);

    setT('viewContact', s.contactNumber || '—');
    setT('viewEmail', s.email || '—');

    setT('viewFather', s.fatherName || '—');
    setT('viewFatherOcc', s.fatherOccupation || '—');
    setT('viewFatherContact', s.fatherContact || '—');
    setT('viewMother', s.motherName || '—');
    setT('viewMotherOcc', s.motherOccupation || '—');
    setT('viewMotherContact', s.motherContact || '—');
    setT('viewGuardian', s.guardianName || '—');
    setT('viewGuardianRel', s.guardianRelationship || '—');
    setT('viewGuardianContact', s.guardianContact || '—');

    setT('viewEmergencyName', s.emergencyName || '—');
    setT('viewEmergencyRel', s.emergencyRelation || 'Parent / Guardian');
    setT('viewEmergencyContact', s.emergencyContact || '—');

    setT('viewPrevSchool', s.previousSchool || 'San Jose Elementary School');
    setT('viewPrevSchoolAddr', s.previousSchoolAddress || 'San Jose, Batangas');
    setT('viewRemarks', s.remarks || 'None');

    const statusBadge = document.getElementById('viewStatus');
    if (statusBadge) {
        statusBadge.textContent = s.enrollmentStatus || 'Active';
        statusBadge.className = 'status-badge ' + (s.enrollmentStatus || 'Active').toLowerCase();
    }

    const archiveBtnText = document.getElementById('btnArchiveFromViewText');
    if (archiveBtnText) {
        archiveBtnText.textContent = isStudentArchived(s) ? 'Restore Student' : 'Archive Student';
    }

    const avatar = document.getElementById('viewAvatar');
    const photoDelBtn = document.getElementById('btnDeletePhotoFromProfile');
    const photoEnlargeBtn = document.getElementById('btnEnlargeProfilePhoto');
    const isGuestProfileView = document.documentElement.classList.contains('guest-qr-view') || 
                               document.documentElement.classList.contains('direct-profile-view') || 
                               (typeof getCurrentUser === 'function' && !getCurrentUser());

    if (avatar) {
        enforceDeletedPhoto(s);
        let photoSrc = getStudentPhoto(s);
        if (isPhotoDeleted(s) || !isValidPhotoString(photoSrc)) {
            photoSrc = '';
            s.photo = '';
        } else if (photoSrc && !s.photo) {
            s.photo = photoSrc;
        }

        const isFemale = String(s.gender || '').trim().toLowerCase() === 'female';
        const defaultAvatar = isFemale ? 'student-avatar-female.svg' : 'student-avatar-male.svg';
        const defaultAvatarUrl = resolveAssetUrl(defaultAvatar);

        let displayPhoto = defaultAvatarUrl;
        if (isValidPhotoString(photoSrc)) {
            displayPhoto = resolveAssetUrl(photoSrc);
        }

        avatar.innerHTML = `<img src="${displayPhoto}" alt="${escHtml(s.lastName || 'Student')}" class="student-avatar-img" onerror="this.onerror=null; this.src='${defaultAvatarUrl}';" onclick="enlargeStudentProfilePhoto(event)" style="cursor:pointer;" title="Click to enlarge profile photo">`;
        if (photoDelBtn) photoDelBtn.style.display = (isGuestProfileView || !photoSrc) ? 'none' : 'inline-block';
        if (photoEnlargeBtn) photoEnlargeBtn.style.display = (photoSrc && isValidPhotoString(photoSrc)) ? 'inline-block' : 'none';

        // Seamless remote fetch for scanned QR view on external/mobile devices ONLY if NOT deleted
        const hasValidLocalPhoto = isValidPhotoString(photoSrc) && (photoSrc.startsWith('data:image') || photoSrc.startsWith('blob:'));
        if ((!hasValidLocalPhoto || isGuestProfileView) && !isPhotoDeleted(s) && typeof fetchRemoteStudentPhoto === 'function') {
            fetchRemoteStudentPhoto(s, function(remotePhoto) {
                if (window.currentViewId === s.id && !isPhotoDeleted(s) && isValidPhotoString(remotePhoto)) {
                    const testImg = new Image();
                    testImg.onload = function() {
                        if (window.currentViewId === s.id && !isPhotoDeleted(s)) {
                            const currentImg = avatar.querySelector('.student-avatar-img');
                            if (currentImg) {
                                currentImg.src = testImg.src;
                            }
                            if (photoDelBtn) photoDelBtn.style.display = isGuestProfileView ? 'none' : 'inline-block';
                            if (photoEnlargeBtn) photoEnlargeBtn.style.display = 'inline-block';
                        }
                    };
                    testImg.src = resolveAssetUrl(remotePhoto);
                }
            });
        }
    }

    // Documents: Sync from local store first, then render
    enforceDeletedDocs(s);
    if (typeof syncStudentDocsFromStore === 'function') {
        syncStudentDocsFromStore(s);
    }
    enforceDeletedDocs(s);
    renderDocPreview('viewBirthCert', s.birthCertDoc);
    renderDocPreview('viewTor', s.torDoc);
    renderDocPreview('viewCard', s.studentCardDoc);

    const viewAnnexD = document.getElementById('viewEscAnnexDCard');
    const viewAnnexF = document.getElementById('viewEscAnnexFCard');
    if (viewAnnexD) viewAnnexD.style.display = isEsc ? 'block' : 'none';
    if (viewAnnexF) viewAnnexF.style.display = isEsc ? 'block' : 'none';
    if (isEsc) {
        renderDocPreview('viewEscAnnexD', s.escAnnexDDoc);
        renderDocPreview('viewEscAnnexF', s.escAnnexFDoc);
    }

    // Cross-device sync: fetch remote documents from server tier
    if (typeof fetchRemoteStudentDocs === 'function') {
        fetchRemoteStudentDocs(s, function(updatedStudent) {
            if (window.currentViewId === s.id) {
                renderDocPreview('viewBirthCert', updatedStudent.birthCertDoc);
                renderDocPreview('viewTor', updatedStudent.torDoc);
                renderDocPreview('viewCard', updatedStudent.studentCardDoc);
                if (isEsc) {
                    renderDocPreview('viewEscAnnexD', updatedStudent.escAnnexDDoc);
                    renderDocPreview('viewEscAnnexF', updatedStudent.escAnnexFDoc);
                }
                const liveSigImg = document.getElementById('viewSigImg');
                const liveNoSigBox = document.getElementById('viewNoSigBox');
                if (updatedStudent.signature && isValidSignatureString(updatedStudent.signature)) {
                    if (liveSigImg) {
                        liveSigImg.onerror = function() {
                            this.style.display = 'none';
                            if (liveNoSigBox) liveNoSigBox.style.display = 'flex';
                        };
                        liveSigImg.src = resolveAssetUrl(updatedStudent.signature);
                        liveSigImg.style.display = 'block';
                    }
                    if (liveNoSigBox) liveNoSigBox.style.display = 'none';
                } else {
                    if (liveSigImg) liveSigImg.style.display = 'none';
                    if (liveNoSigBox) liveNoSigBox.style.display = 'flex';
                }
                try { refreshStudentsTable(); } catch(e){}
                try { refreshGradeTable(s.gradeLevel); } catch(e){}
            }
        });
    }

    // Signature
    const sigImg = document.getElementById('viewSigImg');
    const noSigBox = document.getElementById('viewNoSigBox');
    const sigStudentName = document.getElementById('viewSigStudentName');
    if (sigStudentName) sigStudentName.textContent = `${s.firstName} ${s.lastName}`;

    if (s.signature && isValidSignatureString(s.signature)) {
        if (sigImg) {
            sigImg.onerror = function() {
                this.style.display = 'none';
                if (noSigBox) noSigBox.style.display = 'flex';
            };
            sigImg.src = resolveAssetUrl(s.signature);
            sigImg.style.display = 'block';
        }
        if (noSigBox) noSigBox.style.display = 'none';
    } else {
        if (sigImg) sigImg.style.display = 'none';
        if (noSigBox) noSigBox.style.display = 'flex';
    }

    // Render Learner Profile Mobile QR Code
    renderStudentQr(s);

    // Always pre-render the dedicated 2-page print layout for this student
    renderPrintableStudentProfile(s);

    openModal('viewModal');
}

// ======================== LEARNER UNIQUE QR CODE & DIRECT PROFILE URL ========================

const OFFICIAL_APP_URL = 'https://mdsjfi.vercel.app';

function getStudentProfileUrl(s) {
    if (!s) return '';
    const studentId = s.id || s.lrn || '';
    if (!studentId) return '';
    const encodedId = encodeURIComponent(studentId);

    // Support local file browsing mode (file:///...)
    if (typeof window !== 'undefined' && window.location && window.location.protocol === 'file:') {
        const fileUrl = window.location.href.split('?')[0].split('#')[0];
        return `${fileUrl}?student=${encodedId}`;
    }

    // Official production domain for all learner QR codes and direct online access
    let origin = OFFICIAL_APP_URL;

    // Use current browser origin if loaded over HTTP/HTTPS
    if (typeof window !== 'undefined' && window.location && window.location.origin && window.location.origin !== 'null' && window.location.protocol.startsWith('http')) {
        origin = window.location.origin.replace(/\/+$/, '');
    }

    // Direct absolute URL uniquely locating the specific learner
    return `${origin}/?student=${encodedId}`;
}
window.getStudentProfileUrl = getStudentProfileUrl;

function getStudentIdFromUrl() {
    try {
        if (typeof window === 'undefined' || !window.location) return null;
        const pathname = window.location.pathname || '';
        // Match /student/[student_id]
        const studentMatch = pathname.match(/\/student\/([^\/\?#]+)/i);
        if (studentMatch && studentMatch[1]) {
            return decodeURIComponent(studentMatch[1]).trim();
        }
        // Match /profile/[student_id]
        const profileMatch = pathname.match(/\/profile\/([^\/\?#]+)/i);
        if (profileMatch && profileMatch[1]) {
            return decodeURIComponent(profileMatch[1]).trim();
        }
        // Match hash #student/... or #profile/...
        const hash = window.location.hash || '';
        const hashMatch = hash.match(/#\/?(?:student|profile)(?:\/|=)([^\/\?#]+)/i);
        if (hashMatch && hashMatch[1]) {
            return decodeURIComponent(hashMatch[1]).trim();
        }
        // Match query params ?student=... or ?profile=... or ?id=... or ?student_id=... or ?lrn=...
        const searchParams = new URLSearchParams(window.location.search);
        const pVal = searchParams.get('student') || searchParams.get('profile') || searchParams.get('id') || searchParams.get('student_id') || searchParams.get('lrn');
        if (pVal) {
            return decodeURIComponent(pVal).trim();
        }
    } catch(e) {}
    return null;
}
window.getStudentIdFromUrl = getStudentIdFromUrl;

function openStudentProfileInNewTab(event, studentId) {
    if (event) {
        try {
            event.preventDefault();
            event.stopPropagation();
        } catch(e) {}
    }
    const id = studentId || (typeof currentViewId !== 'undefined' ? currentViewId : null);
    const s = findStudent(id);
    if (!s) return;
    const url = getStudentProfileUrl(s);
    window.open(url, '_blank', 'noopener,noreferrer');
}
window.openStudentProfileInNewTab = openStudentProfileInNewTab;

function getStudentQrPayload(s) {
    if (!s) return '';
    // Automatically encodes unique online profile URL for mobile camera and QR scanner
    return getStudentProfileUrl(s);
}
window.getStudentQrPayload = getStudentQrPayload;

function renderStudentQr(s) {
    if (!s || typeof QRCode === 'undefined') return;
    const profileUrl = getStudentProfileUrl(s);
    const miniWrap = document.getElementById('viewQrMini');
    if (miniWrap) {
        miniWrap.innerHTML = QRCode.createSvg(profileUrl, 2, 0);
    }
}
window.renderStudentQr = renderStudentQr;

function openLearnerMobilePass(studentId, isDirectScan = false) {
    const id = studentId || (typeof currentViewId !== 'undefined' ? currentViewId : null);
    const s = findStudent(id);
    if (!s) {
        showToast('Please select a student first.', 'warning');
        return;
    }

    if (typeof syncStudentDocsFromStore === 'function') {
        syncStudentDocsFromStore(s);
    }
    enforceDeletedDocs(s);

    currentViewId = s.id;
    window.currentViewId = s.id;

    const profileUrl = getStudentProfileUrl(s);
    const largeWrap = document.getElementById('learnerMobileQrLarge');
    if (largeWrap && typeof QRCode !== 'undefined') {
        largeWrap.innerHTML = QRCode.createSvg(profileUrl, 5, 2);
    }

    const urlEl = document.getElementById('mobilePassUrlText');
    if (urlEl) {
        urlEl.textContent = profileUrl;
    }

    const setT = (elemId, val) => {
        const el = document.getElementById(elemId);
        if (el) el.textContent = (val !== undefined && val !== null && val !== '') ? val : '—';
    };

    setT('mobilePassName', `${s.lastName}, ${s.firstName} ${s.middleName ? s.middleName.charAt(0) + '.' : ''} ${s.suffix || ''}`);
    setT('mobilePassLrn', s.lrn || '—');
    setT('mobilePassGradeSection', `Grade ${s.gradeLevel} - ${s.section}`);
    setT('mobilePassSy', `S.Y. ${s.schoolYear || '2026-2027'}`);
    const isEsc = (s.escGrantee || 'NO').toUpperCase() === 'YES';
    setT('mobilePassEsc', isEsc ? 'YES (Grantee)' : 'NO');
    
    const statEl = document.getElementById('mobilePassStatus');
    if (statEl) {
        statEl.textContent = s.enrollmentStatus || 'Active';
        statEl.className = 'status-badge ' + (s.enrollmentStatus || 'Active').toLowerCase();
    }

    const avatarEl = document.getElementById('mobilePassAvatar');
    if (avatarEl) {
        enforceDeletedPhoto(s);
        let photoSrc = getStudentPhoto(s);
        if (isPhotoDeleted(s) || !isValidPhotoString(photoSrc)) {
            photoSrc = '';
            s.photo = '';
        } else if (photoSrc && !s.photo) {
            s.photo = photoSrc;
        }

        const isFemale = String(s.gender || '').trim().toLowerCase() === 'female';
        const defaultAvatar = isFemale ? 'student-avatar-female.svg' : 'student-avatar-male.svg';
        const defaultAvatarUrl = resolveAssetUrl(defaultAvatar);

        let displayPhoto = defaultAvatarUrl;
        if (isValidPhotoString(photoSrc)) {
            displayPhoto = resolveAssetUrl(photoSrc);
        }

        avatarEl.innerHTML = `<img src="${displayPhoto}" alt="${escHtml(s.lastName || 'Student')}" style="width:100%; height:100%; object-fit:cover; border-radius:50%; cursor:pointer;" onerror="this.onerror=null; this.src='${defaultAvatarUrl}';" onclick="enlargeStudentProfilePhoto(event)" title="Click to enlarge profile photo">`;

        const isGuestProfileView = document.documentElement.classList.contains('guest-qr-view') || 
                                   document.documentElement.classList.contains('direct-profile-view') || 
                                   (typeof getCurrentUser === 'function' && !getCurrentUser());
        const hasValidLocalPhoto = isValidPhotoString(photoSrc) && (photoSrc.startsWith('data:image') || photoSrc.startsWith('blob:'));

        if ((!hasValidLocalPhoto || isGuestProfileView) && !isPhotoDeleted(s) && typeof fetchRemoteStudentPhoto === 'function') {
            fetchRemoteStudentPhoto(s, function(remotePhoto) {
                if (window.currentViewId === s.id && !isPhotoDeleted(s) && isValidPhotoString(remotePhoto)) {
                    const testImg = new Image();
                    testImg.onload = function() {
                        if (window.currentViewId === s.id && !isPhotoDeleted(s)) {
                            const mobileImg = avatarEl.querySelector('img');
                            if (mobileImg) {
                                mobileImg.src = testImg.src;
                            }
                        }
                    };
                    testImg.src = resolveAssetUrl(remotePhoto);
                }
            });
        }
    }

    const renderPassSig = (student) => {
        const sigImg = document.getElementById('mobilePassSigImg');
        const noSig = document.getElementById('mobilePassNoSig');
        const sigVal = student.signature;
        if (sigVal && isValidSignatureString(sigVal)) {
            if (sigImg) {
                sigImg.onerror = function() {
                    this.style.display = 'none';
                    if (noSig) noSig.style.display = 'inline';
                };
                sigImg.src = resolveAssetUrl(sigVal);
                sigImg.style.display = 'block';
            }
            if (noSig) noSig.style.display = 'none';
        } else {
            if (sigImg) sigImg.style.display = 'none';
            if (noSig) noSig.style.display = 'inline';
        }
    };
    renderPassSig(s);

    const renderPassDocs = (student) => {
        const wrap = document.getElementById('mobilePassDocsWrap');
        if (!wrap) return;
        const isEscSt = (student.escGrantee || 'NO').toUpperCase() === 'YES';
        const makePill = (doc, label, type) => {
            const hasDoc = Boolean(doc && (doc.data || doc.url));
            const bg = hasDoc ? '#dcfce7' : '#fee2e2';
            const color = hasDoc ? '#15803d' : '#991b1b';
            const border = hasDoc ? '#86efac' : '#fca5a5';
            const icon = hasDoc ? 'fa-check-circle' : 'fa-times-circle';
            return `<span onclick="previewDocFromTable('${student.id}', '${type}')" style="cursor:pointer; background:${bg}; color:${color}; border:1px solid ${border}; font-size:0.72rem; font-weight:700; padding:3px 8px; border-radius:6px; display:inline-flex; align-items:center; gap:4px;" title="Click to view ${label}"><i class="fas ${icon}"></i> ${label}</span>`;
        };
        let pills = '';
        pills += makePill(student.birthCertDoc, 'PSA', 'birthCert');
        pills += makePill(student.torDoc, 'TOR', 'tor');
        pills += makePill(student.studentCardDoc, 'CARD', 'card');
        if (isEscSt) {
            pills += makePill(student.escAnnexDDoc, 'ANNEX-D', 'escAnnexD');
            pills += makePill(student.escAnnexFDoc, 'ANNEX-F', 'escAnnexF');
        }
        if (student.signature && isValidSignatureString(student.signature)) {
            pills += `<span onclick="previewDocFromTable('${student.id}', 'signature')" style="cursor:pointer; background:#f0fdf4; color:#15803d; border:1px solid #86efac; font-size:0.72rem; font-weight:700; padding:3px 8px; border-radius:6px; display:inline-flex; align-items:center; gap:4px;" title="Click to view Student E-Signature"><i class="fas fa-file-signature"></i> SIGNATURE</span>`;
        }
        wrap.innerHTML = pills;
    };
    renderPassDocs(s);
    if (typeof fetchRemoteStudentDocs === 'function') {
        fetchRemoteStudentDocs(s, function(updated) {
            if (window.currentViewId === s.id) {
                renderPassDocs(updated);
                renderPassSig(updated);
            }
        });
    }

    openModal('learnerMobileModal');
}
window.openLearnerMobilePass = openLearnerMobilePass;

// ======================== DEDICATED QR & BARCODE SCANNER ========================

let qrVideoMediaStream = null;
let qrCameraFacing = 'environment';
let qrScanAnimationId = null;
let barcodeDetectorInstance = null;

function playScanBeep() {
    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const audioCtx = new AudioCtx();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.15);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.15);
    } catch(e) {}
}
window.playScanBeep = playScanBeep;

function openQrScannerModal() {
    openModal('qrScannerModal');
    switchQrScannerTab('camera');
    setTimeout(() => {
        startQrCamera();
    }, 200);
}
window.openQrScannerModal = openQrScannerModal;

function closeQrScannerModal() {
    stopQrCamera();
    closeModal('qrScannerModal');
    const input = document.getElementById('qrScannerInput');
    if (input) input.value = '';
    const statusBox = document.getElementById('qrScannerStatusBox');
    if (statusBox) statusBox.style.display = 'none';
}
window.closeQrScannerModal = closeQrScannerModal;

function switchQrScannerTab(tab) {
    const tabs = ['camera', 'manual', 'upload'];
    tabs.forEach(t => {
        const btn = document.getElementById('tabScanner' + t.charAt(0).toUpperCase() + t.slice(1));
        const view = document.getElementById('qrScanner' + t.charAt(0).toUpperCase() + t.slice(1) + 'View');
        if (btn) btn.classList.toggle('active', t === tab);
        if (view) view.style.display = (t === tab) ? 'block' : 'none';
    });

    if (tab === 'camera') {
        startQrCamera();
    } else {
        stopQrCamera();
        if (tab === 'manual') {
            const inp = document.getElementById('qrScannerInput');
            if (inp) setTimeout(() => inp.focus(), 150);
        }
    }
}
window.switchQrScannerTab = switchQrScannerTab;

async function startQrCamera() {
    const video = document.getElementById('qrScannerVideo');
    const prompt = document.getElementById('qrScannerPrompt');
    const btnStart = document.getElementById('btnStartQrCamera');
    const btnStop = document.getElementById('btnStopQrCamera');
    const btnSwitch = document.getElementById('btnSwitchQrCamera');

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        if (prompt) prompt.textContent = 'Camera not supported. Please use scanner gun / manual LRN input.';
        return;
    }

    try {
        if (qrVideoMediaStream) {
            qrVideoMediaStream.getTracks().forEach(t => t.stop());
        }

        const constraints = {
            video: {
                facingMode: qrCameraFacing,
                width: { ideal: 1280 },
                height: { ideal: 720 }
            },
            audio: false
        };

        qrVideoMediaStream = await navigator.mediaDevices.getUserMedia(constraints);
        if (video) {
            video.srcObject = qrVideoMediaStream;
            video.setAttribute('playsinline', 'true');
            video.play();
        }

        if (btnStart) btnStart.style.display = 'none';
        if (btnStop) btnStop.style.display = 'inline-flex';
        if (btnSwitch) btnSwitch.style.display = 'inline-flex';
        if (prompt) prompt.textContent = 'Align QR Code within the viewfinder...';

        startScanningLoop();
    } catch(err) {
        console.warn('Camera access denied or failed:', err);
        if (prompt) prompt.textContent = 'Camera access unavailable. Please use scanner gun / LRN.';
        if (btnStart) btnStart.style.display = 'inline-flex';
        if (btnStop) btnStop.style.display = 'none';
        if (btnSwitch) btnSwitch.style.display = 'none';
    }
}
window.startQrCamera = startQrCamera;

function stopQrCamera() {
    if (qrScanAnimationId) {
        cancelAnimationFrame(qrScanAnimationId);
        qrScanAnimationId = null;
    }
    if (qrVideoMediaStream) {
        qrVideoMediaStream.getTracks().forEach(t => t.stop());
        qrVideoMediaStream = null;
    }
    const video = document.getElementById('qrScannerVideo');
    if (video) video.srcObject = null;

    const btnStart = document.getElementById('btnStartQrCamera');
    const btnStop = document.getElementById('btnStopQrCamera');
    const btnSwitch = document.getElementById('btnSwitchQrCamera');
    if (btnStart) btnStart.style.display = 'inline-flex';
    if (btnStop) btnStop.style.display = 'none';
    if (btnSwitch) btnSwitch.style.display = 'none';
}
window.stopQrCamera = stopQrCamera;

function switchQrCameraFacing() {
    qrCameraFacing = (qrCameraFacing === 'environment') ? 'user' : 'environment';
    startQrCamera();
}
window.switchQrCameraFacing = switchQrCameraFacing;

function startScanningLoop() {
    const video = document.getElementById('qrScannerVideo');
    if (!video) return;

    if ('BarcodeDetector' in window) {
        try {
            if (!barcodeDetectorInstance) {
                barcodeDetectorInstance = new BarcodeDetector({ formats: ['qr_code', 'code_128', 'ean_13', 'upc_a'] });
            }
        } catch(e) {}
    }

    const scanFrame = async () => {
        if (!qrVideoMediaStream || video.readyState !== video.HAVE_ENOUGH_DATA) {
            qrScanAnimationId = requestAnimationFrame(scanFrame);
            return;
        }

        if (barcodeDetectorInstance) {
            try {
                const barcodes = await barcodeDetectorInstance.detect(video);
                if (barcodes && barcodes.length > 0) {
                    const rawValue = barcodes[0].rawValue;
                    if (rawValue) {
                        handleQrScanResult(rawValue);
                        return;
                    }
                }
            } catch(e) {}
        }

        qrScanAnimationId = requestAnimationFrame(scanFrame);
    };

    qrScanAnimationId = requestAnimationFrame(scanFrame);
}

function handleQrScanResult(scannedText) {
    if (!scannedText) return;
    const text = String(scannedText).trim();

    let targetKey = '';
    const studentMatch = text.match(/\/student\/([^\/\?#]+)/i);
    const profileMatch = text.match(/\/profile\/([^\/\?#]+)/i);
    const queryMatch = text.match(/[?&](?:student|profile|id|student_id|lrn)=([^&#]+)/i);
    const hashMatch = text.match(/#\/?(?:student|profile)(?:\/|=)([^\/\?#]+)/i);
    if (studentMatch && studentMatch[1]) {
        targetKey = decodeURIComponent(studentMatch[1]).trim();
    } else if (profileMatch && profileMatch[1]) {
        targetKey = decodeURIComponent(profileMatch[1]).trim();
    } else if (queryMatch && queryMatch[1]) {
        targetKey = decodeURIComponent(queryMatch[1]).trim();
    } else if (hashMatch && hashMatch[1]) {
        targetKey = decodeURIComponent(hashMatch[1]).trim();
    } else {
        const idMatch = text.match(/STU-[\w-]+/i);
        if (idMatch) {
            targetKey = idMatch[0].trim();
        } else {
            const lrnMatch = text.match(/LRN[:\s]+(\d{10,14})/i);
            if (lrnMatch) {
                targetKey = lrnMatch[1].trim();
            } else {
                const pureDigits = text.match(/\b\d{10,14}\b/);
                if (pureDigits) {
                    targetKey = pureDigits[0].trim();
                } else {
                    targetKey = text;
                }
            }
        }
    }

    const s = findStudent(targetKey) || (students || []).find(st => 
        (st.id && st.id.toLowerCase() === targetKey.toLowerCase()) ||
        (st.lrn && String(st.lrn).trim() === targetKey) || 
        (st.id && String(st.id).replace(/^STU-/, '').toLowerCase() === targetKey.replace(/^STU-/, '').toLowerCase()) ||
        (`${st.lastName}, ${st.firstName}`.toLowerCase().includes(text.toLowerCase()) && text.length > 3)
    );

    if (s) {
        playScanBeep();
        stopQrCamera();
        closeModal('qrScannerModal');
        showToast(`QR Scanned: Found ${s.lastName}, ${s.firstName} (Grade ${s.gradeLevel} - ${s.section})`, 'success');
        
        // AUTOMATICALLY PUSH THROUGH DIRECTLY TO THIS SPECIFIC STUDENT'S PROFILE
        viewStudent(s.id);
        
        // Also update URL state cleanly
        try {
            const origin = window.location.origin;
            const cleanPath = window.location.pathname.replace(/\/index\.html$/i, '').replace(/\/+$/, '');
            window.history.replaceState({}, '', `${origin}${cleanPath}/student/${encodeURIComponent(s.id)}`);
        } catch(e) {}
    } else {
        const statusBox = document.getElementById('qrScannerStatusBox');
        const statusMsg = document.getElementById('qrScannerStatusMsg');
        if (statusBox && statusMsg) {
            statusBox.style.display = 'block';
            statusBox.style.background = '#fef2f2';
            statusBox.style.borderColor = '#fca5a5';
            statusMsg.style.color = '#dc2626';
            statusMsg.textContent = `No student record found matching "${targetKey}". Please verify QR code.`;
        }
        showToast(`No student found matching "${targetKey}".`, 'warning');
    }
}
window.handleQrScanResult = handleQrScanResult;

function executeManualQrLookup() {
    const input = document.getElementById('qrScannerInput');
    if (!input || !input.value.trim()) {
        showToast('Please enter an LRN or scan barcode.', 'warning');
        return;
    }
    handleQrScanResult(input.value.trim());
}
window.executeManualQrLookup = executeManualQrLookup;

async function handleQrPhotoUpload(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;

    const statusBox = document.getElementById('qrScannerStatusBox');
    const statusMsg = document.getElementById('qrScannerStatusMsg');
    if (statusBox && statusMsg) {
        statusBox.style.display = 'block';
        statusBox.style.background = '#eff6ff';
        statusBox.style.borderColor = '#bfdbfe';
        statusMsg.style.color = '#1d4ed8';
        statusMsg.textContent = 'Decoding uploaded QR code image...';
    }

    const img = new Image();
    img.onload = async () => {
        if ('BarcodeDetector' in window) {
            try {
                const detector = new BarcodeDetector({ formats: ['qr_code', 'code_128', 'ean_13'] });
                const barcodes = await detector.detect(img);
                if (barcodes && barcodes.length > 0) {
                    handleQrScanResult(barcodes[0].rawValue);
                    return;
                }
            } catch(e) {}
        }
        if (statusBox && statusMsg) {
            statusBox.style.background = '#fef2f2';
            statusBox.style.borderColor = '#fca5a5';
            statusMsg.style.color = '#dc2626';
            statusMsg.textContent = 'Could not auto-decode QR code image. Please use camera or enter LRN manually.';
        }
        showToast('Could not decode QR image. Try manual LRN input.', 'warning');
    };
    img.src = URL.createObjectURL(file);
}
window.handleQrPhotoUpload = handleQrPhotoUpload;

function downloadLearnerQrCode() {
    const s = findStudent(currentViewId);
    if (!s) return;
    const payload = getStudentQrPayload(s);
    if (typeof QRCode === 'undefined') return;

    const svgString = QRCode.createSvg(payload, 8, 4);
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `MDSJFI_QR_${s.lrn || s.lastName}.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Learner Mobile QR downloaded successfully!', 'success');
}
window.downloadLearnerQrCode = downloadLearnerQrCode;

function printLearnerMobileCard() {
    const s = findStudent(currentViewId);
    if (!s) return;
    const payload = getStudentQrPayload(s);
    const qrSvg = (typeof QRCode !== 'undefined') ? QRCode.createSvg(payload, 4, 1) : '';
    const isEsc = (s.escGrantee || 'NO').toUpperCase() === 'YES';

    const printWin = window.open('', '_blank', 'width=480,height=680');
    if (!printWin) {
        showToast('Please allow popups to print ID card.', 'warning');
        return;
    }

    printWin.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Digital Learner Pass - ${s.lastName}, ${s.firstName}</title>
            <style>
                body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #fff; margin: 0; padding: 24px; display: flex; justify-content: center; }
                .card { width: 340px; border: 2px solid #0b2545; border-radius: 14px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
                .card-header { background: #0b2545; color: #fff; padding: 14px; text-align: center; }
                .card-header h2 { margin: 4px 0 0; font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px; }
                .card-header p { margin: 2px 0 0; font-size: 10px; opacity: 0.85; }
                .card-body { padding: 16px; text-align: center; }
                .qr-wrap { width: 160px; height: 160px; margin: 0 auto 12px; }
                .qr-wrap svg { width: 100%; height: 100%; }
                .student-name { font-size: 16px; font-weight: 700; color: #0b2545; margin: 0 0 4px; }
                .lrn { font-family: monospace; font-size: 13px; font-weight: 600; color: #475569; margin-bottom: 12px; }
                .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; text-align: left; font-size: 11px; border-top: 1px solid #e2e8f0; padding-top: 10px; }
                .info-label { color: #64748b; font-size: 9px; text-transform: uppercase; }
                .card-footer { background: #f8fafc; border-top: 1px solid #e2e8f0; padding: 8px; font-size: 9px; text-align: center; color: #64748b; }
            </style>
        </head>
        <body onload="window.print(); window.close();">
            <div class="card">
                <div class="card-header">
                    <h2>Montessori De San Jose</h2>
                    <p>Official Learner Mobile Pass • S.Y. ${s.schoolYear || '2026-2027'}</p>
                </div>
                <div class="card-body">
                    <div class="qr-wrap">${qrSvg}</div>
                    <div class="student-name">${s.lastName}, ${s.firstName} ${s.middleName || ''}</div>
                    <div class="lrn">LRN: ${s.lrn || 'N/A'}</div>
                    <div class="info-grid">
                        <div><div class="info-label">Grade & Section</div><strong>Grade ${s.gradeLevel} - ${s.section}</strong></div>
                        <div><div class="info-label">ESC Grantee</div><strong>${isEsc ? 'YES' : 'NO'}</strong></div>
                        <div><div class="info-label">Status</div><strong>${s.enrollmentStatus || 'Active'}</strong></div>
                        <div><div class="info-label">Contact</div><strong>${s.emergencyContact || s.contactNumber || 'N/A'}</strong></div>
                    </div>
                </div>
                <div class="card-footer">
                    DepEd Recognized • Verified Official Institutional Record
                </div>
            </div>
        </body>
        </html>
    `);
    printWin.document.close();
}
window.printLearnerMobileCard = printLearnerMobileCard;

function renderDocPreview(prefix, doc) {
    const details = document.getElementById(prefix + 'Details');
    const btnWrap = document.getElementById(prefix + 'BtnWrap');
    if (!details || !btnWrap) return;

    const isGuestProfileView = document.documentElement.classList.contains('guest-qr-view') || 
                               document.documentElement.classList.contains('direct-profile-view') || 
                               (typeof getCurrentUser === 'function' && !getCurrentUser());

    if (doc) {
        if (!doc.data && doc.url) doc.data = doc.url;
        if (!doc.url && doc.data) doc.url = doc.data;
    }

    if (doc && (doc.data || doc.url)) {
        details.innerHTML = `
            <div style="display:flex; flex-direction:column; gap:2px;">
                <span class="badge-uploaded" style="display:inline-flex; align-items:center; gap:4px; padding:2px 7px; border-radius:4px; background:#dcfce7; color:#15803d; font-size:0.75rem; font-weight:700; width:fit-content;">
                    <i class="fas fa-check-circle"></i> File Uploaded
                </span>
                <strong style="font-size:0.86rem; color:#0f172a; word-break:break-all;">${escHtml(doc.name || 'Document.pdf')}</strong>
                <small style="color:#64748b; font-size:0.75rem;">Size: ${doc.size || 'Attached'}</small>
            </div>
        `;
        btnWrap.innerHTML = `
            <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap; width:100%;">
                <button type="button" class="btn-sm btn-info" onclick="previewDocData('${prefix}')" title="Click to view uploaded file">
                    <i class="fas fa-eye"></i> View File
                </button>
            </div>
        `;
    } else {
        details.innerHTML = `
            <div style="display:flex; flex-direction:column; gap:2px;">
                <span class="badge-missing" style="display:inline-flex; align-items:center; gap:4px; padding:2px 7px; border-radius:4px; background:#fee2e2; color:#b91c1c; font-size:0.75rem; font-weight:700; width:fit-content;">
                    <i class="fas fa-exclamation-circle"></i> Not Uploaded
                </span>
                <span style="color:#94a3b8; font-size:0.8rem; font-style:italic;">No official document on file</span>
            </div>
        `;
        btnWrap.innerHTML = '';
    }
}

window.activeProfileDocPrefix = null;

window.triggerDocUploadFromProfile = function(prefix) {
    if (guardAuditorReadOnly('uploading documents')) return;
    window.activeProfileDocPrefix = prefix;
    const input = document.getElementById('profileDirectDocInput');
    if (input) {
        input.value = '';
        input.click();
    }
};

window.handleDirectDocUpload = function(event) {
    if (guardAuditorReadOnly('uploading documents')) return;
    const input = event.target;
    const file = input && input.files && input.files[0];
    if (!file) return;
    const prefix = window.activeProfileDocPrefix;
    if (!prefix) return;
    const s = findStudent(currentViewId);
    if (!s) return;

    if (!validateDocumentFile(file, input)) {
        renderDocPreview(prefix, getDocFromStudent(s, prefix));
        return;
    }

    const details = document.getElementById(prefix + 'Details');
    if (details) {
        details.innerHTML = `<span style="color:#2563eb; font-weight:600; font-size:0.84rem;"><i class="fas fa-spinner fa-spin"></i> Uploading ${escHtml(file.name)}...</span>`;
    }

    const processComplete = (dataUrl) => {
        const docObj = {
            data: dataUrl,
            name: file.name,
            type: 'application/pdf',
            size: formatBytes(file.size),
            dateUploaded: new Date().toISOString()
        };
        if (prefix === 'viewBirthCert') s.birthCertDoc = docObj;
        else if (prefix === 'viewTor') s.torDoc = docObj;
        else if (prefix === 'viewCard') s.studentCardDoc = docObj;
        else if (prefix === 'viewEscAnnexD') s.escAnnexDDoc = docObj;
        else if (prefix === 'viewEscAnnexF') s.escAnnexFDoc = docObj;

        const cleanType = String(prefix).replace(/^view/, '').toLowerCase();
        s._deletedDocs = s._deletedDocs || {};
        delete s._deletedDocs[prefix];
        delete s._deletedDocs[cleanType];
        if (cleanType === 'birthcert') { delete s._deletedDocs['psa']; delete s._deletedDocs['birth_cert']; }
        if (cleanType === 'tor') { delete s._deletedDocs['form137']; delete s._deletedDocs['sf10']; }
        if (cleanType === 'card') { delete s._deletedDocs['form138']; delete s._deletedDocs['studentcard']; delete s._deletedDocs['reportcard']; }
        if (cleanType === 'escannexd') { delete s._deletedDocs['annexd']; }
        if (cleanType === 'escannexf') { delete s._deletedDocs['annexf']; }

        try {
            const keys = [s.id, s.lrn, s.studentNumber].filter(Boolean);
            for (const k of keys) {
                const cleanK = String(k).replace(/^STU-/i, '');
                localStorage.setItem('mdsj_deleted_docs_' + k, JSON.stringify(s._deletedDocs));
                localStorage.setItem('mdsj_deleted_docs_' + cleanK, JSON.stringify(s._deletedDocs));
            }
        } catch(e) {}

        persistStudentDoc(s, prefix, docObj);
        saveStudents();
        renderDocPreview(prefix, docObj);
        renderPrintableStudentProfile(s);
        try { refreshStudentsTable(); } catch(e){}
        try { refreshGradeTable(s.gradeLevel); } catch(e){}
        showToast(`${file.name} uploaded successfully!`, 'success');
    };

    const reader = new FileReader();
    reader.onload = (e) => processComplete(e.target.result);
    reader.onerror = () => {
        if (input) input.value = '';
        renderDocPreview(prefix, getDocFromStudent(s, prefix));
        showToast('Failed to read the file. Please try again.', 'error');
    };
    reader.readAsDataURL(file);
};

window.deleteDocFromProfile = function(prefix) {
    if (guardAuditorReadOnly('deleting documents')) return;
    const s = findStudent(currentViewId);
    if (!s) return;
    const titles = {
        viewBirthCert: 'PSA Birth Certificate',
        viewTor: 'Form 137 / TOR',
        viewCard: 'Report Card',
        viewEscAnnexD: 'ESC Application Form (Annex D)',
        viewEscAnnexF: "Affidavit of Family's Financial Capacity (Annex F)"
    };
    const title = titles[prefix] || 'Document';
    if (!confirm(`Are you sure you want to delete or replace the ${title}?`)) return;

    markDocDeleted(s, prefix);
    enforceDeletedDocs(s);
    saveStudents();
    renderDocPreview(prefix, null);
    renderPrintableStudentProfile(s);
    try { refreshStudentsTable(); } catch(e){}
    try { refreshGradeTable(s.gradeLevel); } catch(e){}
    showToast(`${title} removed. You can now upload a replacement file.`, 'info');
};

function getDocFromStudent(s, prefix) {
    if (!s) return null;
    enforceDeletedDocs(s);
    if (prefix === 'viewBirthCert') return s.birthCertDoc;
    if (prefix === 'viewTor') return s.torDoc;
    if (prefix === 'viewCard') return s.studentCardDoc;
    if (prefix === 'viewEscAnnexD') return s.escAnnexDDoc;
    if (prefix === 'viewEscAnnexF') return s.escAnnexFDoc;
    return null;
}

window.uploadPhotoFromProfile = function() {
    const input = document.getElementById('profileDirectPhotoInput');
    if (input) {
        input.value = '';
        input.click();
    }
};

window.handleDirectPhotoUpload = function(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    const s = findStudent(currentViewId);
    if (!s) return;

    const loader = document.getElementById('viewPhotoLoading');
    if (loader) loader.style.display = 'block';

    optimizeImage(file, 400, 400, 0.82, function(dataUrl) {
        if (!dataUrl) {
            if (loader) loader.style.display = 'none';
            showToast('Unable to process image. Please try a different photo.', 'error');
            return;
        }
        unmarkPhotoDeleted(s);
        s.photo = dataUrl;
        persistStudentPhoto(s, dataUrl);
        saveStudents();
        if (loader) loader.style.display = 'none';

        const isFemale = String(s.gender || '').trim().toLowerCase() === 'female';
        const defaultAvatarUrl = resolveAssetUrl(isFemale ? 'student-avatar-female.svg' : 'student-avatar-male.svg');

        const avatar = document.getElementById('viewAvatar');
        if (avatar) {
            avatar.innerHTML = `<img src="${dataUrl}" alt="${escHtml(s.lastName || 'Student')}" class="student-avatar-img" onerror="if (this.getAttribute('data-failed') !== '1') { this.setAttribute('data-failed', '1'); this.onerror = null; this.src = '${defaultAvatarUrl}'; }" onclick="enlargeStudentProfilePhoto(event)" style="cursor:pointer;" title="Click to enlarge profile photo">`;
        }
        const mobilePassAvatar = document.getElementById('mobilePassAvatar');
        if (mobilePassAvatar) {
            mobilePassAvatar.innerHTML = `<img src="${dataUrl}" alt="${escHtml(s.lastName || 'Student')}" style="width:100%; height:100%; object-fit:cover; border-radius:50%; cursor:pointer;" onerror="if (this.getAttribute('data-failed') !== '1') { this.setAttribute('data-failed', '1'); this.onerror = null; this.src = '${defaultAvatarUrl}'; }" onclick="enlargeStudentProfilePhoto(event)" title="Click to enlarge profile photo">`;
        }
        const delBtn = document.getElementById('btnDeletePhotoFromProfile');
        if (delBtn) delBtn.style.display = 'inline-block';
        const enlBtn = document.getElementById('btnEnlargeProfilePhoto');
        if (enlBtn) enlBtn.style.display = 'inline-block';

        renderPrintableStudentProfile(s);
        try { refreshStudentsTable(); } catch(e){}
        try { refreshGradeTable(s.gradeLevel); } catch(e){}
        showToast('Student profile picture uploaded successfully!', 'success');
    });
};

let directProfileCameraStream = null;
let directProfileCameraFacing = 'user';

window.takePhotoFromProfile = function() {
    const s = findStudent(currentViewId);
    if (!s) {
        showToast('Please select a student profile first.', 'warning');
        return;
    }
    openProfilePhotoCamera();
};

window.openProfilePhotoCamera = async function() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        showToast('Camera is not supported on this browser or device.', 'error');
        return;
    }
    openModal('directProfilePhotoCameraModal');
    const video = document.getElementById('profileCameraVideo');
    stopProfileCameraStream();

    try {
        const constraints = {
            video: {
                facingMode: directProfileCameraFacing,
                width: { ideal: 720 },
                height: { ideal: 720 }
            },
            audio: false
        };
        let stream;
        try {
            stream = await navigator.mediaDevices.getUserMedia(constraints);
        } catch(fallbackErr) {
            stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        }
        directProfileCameraStream = stream;
        if (video) {
            video.srcObject = stream;
            video.play().catch(e => console.warn('Video play interrupted:', e));
        }
    } catch(err) {
        console.error('Profile camera error:', err);
        closeProfilePhotoCamera();
        showToast('Unable to access camera: ' + (err.message || 'Permission denied or device not found.'), 'error');
    }
};

window.switchProfileCameraFacing = function() {
    directProfileCameraFacing = (directProfileCameraFacing === 'user') ? 'environment' : 'user';
    openProfilePhotoCamera();
};

function stopProfileCameraStream() {
    if (directProfileCameraStream) {
        try {
            directProfileCameraStream.getTracks().forEach(track => track.stop());
        } catch(e) {}
        directProfileCameraStream = null;
    }
    const video = document.getElementById('profileCameraVideo');
    if (video) video.srcObject = null;
}

window.closeProfilePhotoCamera = function() {
    stopProfileCameraStream();
    closeModal('directProfilePhotoCameraModal');
};

window.captureProfileDirectPhoto = function() {
    const s = findStudent(currentViewId);
    if (!s) {
        closeProfilePhotoCamera();
        return;
    }
    const video = document.getElementById('profileCameraVideo');
    if (!video || !directProfileCameraStream) {
        showToast('Camera stream is not active.', 'warning');
        return;
    }

    compressAndResizeImage(video, 400, 400, 0.82, function(dataUrl) {
        if (!dataUrl) {
            showToast('Unable to capture photo. Please try again.', 'error');
            return;
        }
        unmarkPhotoDeleted(s);
        s.photo = dataUrl;
        persistStudentPhoto(s, dataUrl);
        saveStudents();
        closeProfilePhotoCamera();

        const isFemale = String(s.gender || '').trim().toLowerCase() === 'female';
        const defaultAvatarUrl = resolveAssetUrl(isFemale ? 'student-avatar-female.svg' : 'student-avatar-male.svg');

        const avatar = document.getElementById('viewAvatar');
        if (avatar) {
            avatar.innerHTML = `<img src="${dataUrl}" alt="${escHtml(s.lastName || 'Student')}" class="student-avatar-img" onerror="if (this.getAttribute('data-failed') !== '1') { this.setAttribute('data-failed', '1'); this.onerror = null; this.src = '${defaultAvatarUrl}'; }" onclick="enlargeStudentProfilePhoto(event)" style="cursor:pointer;" title="Click to enlarge profile photo">`;
        }
        const mobilePassAvatar = document.getElementById('mobilePassAvatar');
        if (mobilePassAvatar) {
            mobilePassAvatar.innerHTML = `<img src="${dataUrl}" alt="${escHtml(s.lastName || 'Student')}" style="width:100%; height:100%; object-fit:cover; border-radius:50%; cursor:pointer;" onerror="if (this.getAttribute('data-failed') !== '1') { this.setAttribute('data-failed', '1'); this.onerror = null; this.src = '${defaultAvatarUrl}'; }" onclick="enlargeStudentProfilePhoto(event)" title="Click to enlarge profile photo">`;
        }
        const delBtn = document.getElementById('btnDeletePhotoFromProfile');
        if (delBtn) delBtn.style.display = 'inline-block';
        const enlBtn = document.getElementById('btnEnlargeProfilePhoto');
        if (enlBtn) enlBtn.style.display = 'inline-block';

        renderPrintableStudentProfile(s);
        try { refreshStudentsTable(); } catch(e){}
        try { refreshGradeTable(s.gradeLevel); } catch(e){}
        showToast('Student photo captured and updated successfully!', 'success');
    });
};

window.deletePhotoFromProfile = function() {
    if (guardAuditorReadOnly('deleting student photos')) return;
    const s = findStudent(currentViewId);
    if (!s) return;

    requestAdminAuth(() => {
        if (!confirm('Are you sure you want to delete this Student Profile Picture?')) return;

        markPhotoDeleted(s);
        enforceDeletedPhoto(s);
        saveStudents();

        const isFemale = String(s.gender || '').trim().toLowerCase() === 'female';
        const defaultAvatar = isFemale ? 'student-avatar-female.svg' : 'student-avatar-male.svg';
        const defaultAvatarUrl = resolveAssetUrl(defaultAvatar);

        const avatar = document.getElementById('viewAvatar');
        if (avatar) {
            avatar.innerHTML = `<img src="${defaultAvatarUrl}" alt="${escHtml(s.lastName || 'Student')}" class="student-avatar-img">`;
        }
        const mobilePassImg = document.querySelector('#mobilePassAvatar img');
        if (mobilePassImg) {
            mobilePassImg.src = defaultAvatarUrl;
        }
        const delBtn = document.getElementById('btnDeletePhotoFromProfile');
        if (delBtn) delBtn.style.display = 'none';
        const enlBtn = document.getElementById('btnEnlargeProfilePhoto');
        if (enlBtn) enlBtn.style.display = 'none';

        renderPrintableStudentProfile(s);
        try { refreshStudentsTable(); } catch(e){}
        try { refreshGradeTable(s.gradeLevel); } catch(e){}
        showToast('Student profile picture deleted.', 'info');
    }, 'Delete Student Photo', `Deleting official student photo for ${s.lastName}, ${s.firstName} requires Administrator credentials verification.`, true);
};

function previewDocData(prefix) {
    const s = findStudent(currentViewId);
    if (!s) {
        showToast('No student record selected.', 'error');
        return;
    }

    let doc = null;
    let title = 'Document Preview';
    let cleanType = '';

    if (prefix === 'viewBirthCert') {
        doc = s.birthCertDoc;
        title = 'PSA / NSO Birth Certificate';
        cleanType = 'birthcert';
    } else if (prefix === 'viewTor') {
        doc = s.torDoc;
        title = 'Transcript of Records (SF10 / Form 137)';
        cleanType = 'tor';
    } else if (prefix === 'viewCard') {
        doc = s.studentCardDoc;
        title = 'Student Report Card (SF9 / Form 138)';
        cleanType = 'card';
    } else if (prefix === 'viewEscAnnexD') {
        doc = s.escAnnexDDoc;
        title = 'ESC Application Form - Annex D';
        cleanType = 'escannexd';
    } else if (prefix === 'viewEscAnnexF') {
        doc = s.escAnnexFDoc;
        title = "Affidavit of Family’s Financial Capacity - Annex F";
        cleanType = 'escannexf';
    }

    if (doc) {
        if (!doc.data && doc.url) doc.data = doc.url;
        if (!doc.url && doc.data) doc.url = doc.data;
    }

    if (!doc || (!doc.data && !doc.url)) {
        const isDeleted = s._deletedDocs && (s._deletedDocs[prefix] || s._deletedDocs[cleanType]);
        if (!isDeleted && cleanType) {
            const serverUrl = `/api/student-file?id=${encodeURIComponent(s.id || s.lrn)}&type=${encodeURIComponent(cleanType)}&raw=1`;
            doc = { name: `${cleanType}.pdf`, type: 'application/pdf', data: serverUrl, url: serverUrl };
        } else {
            showToast('No document attached for this record.', 'warning');
            return;
        }
    }

    viewDocumentInModal(title, `${s.lastName}, ${s.firstName} (LRN: ${s.lrn})`, doc);
}

function enlargeStudentProfilePhoto(event) {
    if (event) {
        try {
            if (typeof event.stopPropagation === 'function') event.stopPropagation();
            if (typeof event.preventDefault === 'function') event.preventDefault();
        } catch(e) {}
    }
    const s = (typeof currentViewId !== 'undefined' && currentViewId) ? findStudent(currentViewId) : null;
    let photo = (!s || isPhotoDeleted(s)) ? null : (isValidPhotoString(s.photo) ? s.photo : (isValidPhotoString(getStudentPhoto(s)) ? getStudentPhoto(s) : null));
    if (!photo && s) {
        const isFemale = String(s.gender || '').trim().toLowerCase() === 'female';
        photo = isFemale ? 'student-avatar-female.svg' : 'student-avatar-male.svg';
    }
    if (!photo) {
        showToast('No profile photo available for this learner.', 'info');
        return;
    }
    const fullName = s ? `${s.lastName}, ${s.firstName} ${s.middleName || ''}${s.suffix ? ' ' + s.suffix : ''}`.trim() : 'Learner';
    viewDocumentInModal(
        `${fullName} — Profile Photo`,
        s ? `LRN: ${s.lrn || '—'} | Grade ${s.gradeLevel} - ${s.section}` : 'Official Academic Record',
        { data: photo, name: `${s ? (s.lastName + '_' + s.firstName) : 'student'}_photo.jpg`, type: 'image/jpeg' }
    );
}
window.enlargeStudentProfilePhoto = enlargeStudentProfilePhoto;

function viewDocumentInModal(title, subtitle, doc) {
    const titleEl = document.getElementById('docViewerTitle');
    const subEl = document.getElementById('docViewerSubtitle');
    const container = document.getElementById('docViewerContainer');
    const btnDl = document.getElementById('btnDownloadDoc');

    if (titleEl) titleEl.innerHTML = `<i class="fas fa-file-alt"></i> ${escHtml(title)}`;
    if (subEl) subEl.textContent = subtitle || 'Official Academic Credential';

    if (doc) {
        if (!doc.data && doc.url) doc.data = doc.url;
        if (!doc.url && doc.data) doc.url = doc.data;
    }
    const rawSrc = doc && (doc.data || doc.url) ? (doc.data || doc.url) : '';
    let assetUrl = resolveAssetUrl(rawSrc);

    const docTypeStr = String(doc && doc.type ? doc.type : '').toLowerCase();
    const docNameStr = String(doc && doc.name ? doc.name : '').toLowerCase();
    const titleStr = String(title || '').toLowerCase();

    const isImage = docTypeStr.includes('image') || 
                    docTypeStr.includes('png') || 
                    docTypeStr.includes('jpeg') || 
                    docTypeStr.includes('jpg') || 
                    docTypeStr.includes('svg') ||
                    titleStr.includes('signature') || 
                    titleStr.includes('photo') || 
                    docNameStr.endsWith('.png') || 
                    docNameStr.endsWith('.jpg') || 
                    docNameStr.endsWith('.jpeg') || 
                    docNameStr.endsWith('.svg') ||
                    assetUrl.startsWith('data:image/');

    let viewerUrl = assetUrl;
    // For base64 PDFs, convert to Blob URL so mobile browsers won't block opening or downloading
    if (!isImage && assetUrl.startsWith('data:application/pdf;base64,')) {
        try {
            const b64 = assetUrl.replace('data:application/pdf;base64,', '');
            const bin = atob(b64);
            const bytes = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++) {
                bytes[i] = bin.charCodeAt(i);
            }
            const blob = new Blob([bytes], { type: 'application/pdf' });
            viewerUrl = URL.createObjectURL(blob);
        } catch(e) {
            viewerUrl = assetUrl;
        }
    }

    if (btnDl && viewerUrl) {
        btnDl.href = viewerUrl;
        btnDl.download = (doc && doc.name) ? doc.name : (isImage ? 'document.png' : 'document.pdf');
    }

    if (container && viewerUrl) {
        if (isImage) {
            container.innerHTML = `
                <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; gap:14px; padding:10px 0; min-height:280px;">
                    <img src="${viewerUrl}" alt="${escHtml(title)}" style="max-width:100%; max-height:65vh; object-fit:contain; border-radius:8px; box-shadow:0 6px 24px rgba(0,0,0,0.15); background:#fff; padding:12px;" onerror="this.onerror=null; this.src='${SAMPLE_SIG_DATA}';">
                    <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap; margin-top:8px;">
                        <a href="${viewerUrl}" target="_blank" rel="noopener" class="btn btn-sm btn-primary" style="display:inline-flex; align-items:center; gap:6px; padding:8px 16px; font-weight:600; text-decoration:none; border-radius:6px;">
                            <i class="fas fa-external-link-alt"></i> Open Full View
                        </a>
                        <a href="${viewerUrl}" download="${escHtml((doc && doc.name) ? doc.name : 'image.png')}" class="btn btn-sm btn-secondary" style="display:inline-flex; align-items:center; gap:6px; padding:8px 16px; font-weight:600; text-decoration:none; border-radius:6px;">
                            <i class="fas fa-download"></i> Download
                        </a>
                    </div>
                </div>
            `;
        } else {
            container.innerHTML = `
                <div style="display:flex; flex-direction:column; gap:10px; width:100%;">
                    <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:10px 14px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
                        <div style="font-size:0.85rem; color:#475569; display:inline-flex; align-items:center; gap:6px;">
                            <i class="fas fa-file-pdf" style="color:#ef4444; font-size:1.1rem;"></i>
                            <strong>${escHtml((doc && doc.name) ? doc.name : 'Official Document')}</strong>
                        </div>
                        <div style="display:inline-flex; gap:8px;">
                            <a href="${viewerUrl}" target="_blank" rel="noopener" class="btn btn-sm btn-primary" style="display:inline-flex; align-items:center; gap:6px; padding:6px 14px; font-weight:600; font-size:0.82rem; text-decoration:none; border-radius:6px;">
                                <i class="fas fa-external-link-alt"></i> Open PDF in New Tab
                            </a>
                            <a href="${viewerUrl}" download="${escHtml((doc && doc.name) ? doc.name : 'document.pdf')}" class="btn btn-sm btn-secondary" style="display:inline-flex; align-items:center; gap:6px; padding:6px 14px; font-weight:600; font-size:0.82rem; text-decoration:none; border-radius:6px;">
                                <i class="fas fa-download"></i> Download
                            </a>
                        </div>
                    </div>
                    <iframe src="${viewerUrl}" title="${escHtml(title)}" style="width:100%; height:68vh; border:1px solid #e2e8f0; border-radius:8px; background:#fff;"></iframe>
                </div>
            `;
        }
    }

    const modalEl = document.getElementById('docViewerModal');
    if (modalEl) modalEl.style.zIndex = '100005';
    openModal('docViewerModal');
}

function renderPrintableStudentProfile(s) {
    const container = document.getElementById('printableStudentProfileContainer');
    if (!container) return;

    const isEsc = (s.escGrantee || 'NO').toUpperCase() === 'YES';
    const fullName = `${s.lastName}, ${s.firstName} ${s.middleName || ''}${s.suffix ? ' ' + s.suffix : ''}`.trim();
    const dobFormatted = s.dateOfBirth ? formatDate(s.dateOfBirth) : '—';
    const nowFormatted = new Date().toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' });
    const fullAddress = s.address || `${s.addressBarangay || 'Poblacion'}, ${s.addressMunicipality || 'San Jose'}, ${s.addressProvince || 'Batangas'}`;

    const isFemale = String(s.gender || '').trim().toLowerCase() === 'female';
    const defaultAvatarUrl = resolveAssetUrl(isFemale ? 'student-avatar-female.svg' : 'student-avatar-male.svg');
    let avatarHtml = `<div class="print-profile-avatar-fallback"><img src="${defaultAvatarUrl}" alt="Student Avatar" class="print-profile-avatar-img"></div>`;
    const printablePhoto = isPhotoDeleted(s) ? null : (isValidPhotoString(s.photo) ? s.photo : (isValidPhotoString(getStudentPhoto(s)) ? getStudentPhoto(s) : null));
    if (printablePhoto) {
        avatarHtml = `<img src="${resolveAssetUrl(printablePhoto)}" alt="Student Photo" class="print-profile-avatar-img" onerror="this.onerror=null; this.src='${defaultAvatarUrl}';">`;
    }

    let sigContentHtml = `
        <div class="print-sig-space">
            <span class="print-sig-placeholder">Digital Signature on Record</span>
        </div>`;
    if (s.signature) {
        sigContentHtml = `
        <div class="print-sig-img-wrap">
            <img src="${s.signature}" alt="Student Signature" class="print-sig-img">
        </div>`;
    }

    const printQrSvg = (typeof QRCode !== 'undefined') ? QRCode.createSvg(getStudentQrPayload(s), 2, 0) : '';

    container.innerHTML = `
        <!-- ==================== SINGLE PAGE OFFICIAL LEARNER'S PERMANENT RECORD ==================== -->
        <div class="profile-print-sheet single-page">
            <div class="print-sheet-header">
                <img src="school-logo.png" alt="School Logo" class="print-sheet-logo">
                <div class="print-sheet-header-text">
                    <h2>Montessori de San Jose Foundation Inc.</h2>
                    <p class="print-sheet-sub">0696 P. Burgos St., Brgy. Pag-asa, San Jose, Occidental Mindoro &bull; Recognized by the Department of Education</p>
                    <h3 class="print-sheet-doc-title">OFFICIAL LEARNER'S PERMANENT RECORD</h3>
                </div>
                <div class="print-sheet-header-meta" style="display: flex; align-items: center; gap: 8px;">
                    <div style="width: 48px; height: 48px; background: #fff; border: 1px solid #cbd5e1; border-radius: 4px; padding: 2px; flex-shrink: 0; display: flex; align-items: center; justify-content: center;">
                        ${printQrSvg}
                    </div>
                    <div>
                        <span class="print-meta-badge">CONFIDENTIAL</span>
                        <small>Issued: ${nowFormatted}</small>
                        <small style="display: block; font-size: 8px; color: #64748b; margin-top: 1px;">Mobile Pass</small>
                    </div>
                </div>
            </div>

            <div class="print-profile-hero">
                <div class="print-profile-avatar-box">
                    ${avatarHtml}
                </div>
                <div class="print-profile-hero-info">
                    <h1 class="print-profile-name">${escHtml(fullName)}</h1>
                    <div class="print-profile-grade">Grade ${escHtml(s.gradeLevel || '—')} &bull; Section ${escHtml(s.section || '—')}</div>
                    <div class="print-profile-badges">
                        <span class="print-badge sy">S.Y. ${escHtml(s.schoolYear || '2026-2027')}</span>
                        <span class="print-badge esc ${isEsc ? 'yes' : 'no'}">${isEsc ? 'ESC Grantee' + (s.escNumber ? ' (' + escHtml(s.escNumber) + ')' : '') : 'Non-ESC'}</span>
                        <span class="print-badge status ${(s.enrollmentStatus || 'Active').toLowerCase()}">${escHtml(s.enrollmentStatus || 'Active')}</span>
                    </div>
                </div>
            </div>

            <!-- Row 1: Student Details & Address (2 Columns) -->
            <div class="print-sections-grid-2col">
                <div class="print-card">
                    <div class="print-card-title"><i class="fas fa-id-card"></i> Student Identification &amp; Demographics</div>
                    <div class="print-row"><span>Learner Reference No. (LRN):</span><strong>${escHtml(s.lrn || '—')}</strong></div>
                    <div class="print-row"><span>Date of Birth / Age:</span><strong>${escHtml(dobFormatted)} (${escHtml(s.age || '—')} yrs)</strong></div>
                    <div class="print-row"><span>Gender / Birth Place:</span><strong>${escHtml(s.gender || '—')} &bull; ${escHtml(s.birthPlace || 'San Jose, Batangas')}</strong></div>
                    <div class="print-row"><span>Religion / First Language (L1):</span><strong>${escHtml(s.religion || 'Roman Catholic')} &bull; ${escHtml(s.motherTongue || 'Tagalog')}</strong></div>
                    <div class="print-row"><span>ESC Status:</span><strong>${isEsc ? 'YES' + (s.escNumber ? ' (No. ' + escHtml(s.escNumber) + ')' : ' (Grantee)') : 'NO (Regular)'}</strong></div>
                </div>

                <div class="print-card">
                    <div class="print-card-title"><i class="fas fa-map-marker-alt"></i> Complete Address &amp; Contact</div>
                    <div class="print-row"><span>Complete Address:</span><strong>${escHtml(fullAddress)}</strong></div>
                    <div class="print-row"><span>Barangay / Municipality:</span><strong>${escHtml(s.addressBarangay || 'Poblacion')}, ${escHtml(s.addressMunicipality || 'San Jose')}</strong></div>
                    <div class="print-row"><span>Province / Region:</span><strong>${escHtml(s.addressProvince || 'Batangas')}, ${escHtml(s.addressRegion || 'Region IV-A')}</strong></div>
                    <div class="print-row"><span>Contact Number:</span><strong>${escHtml(s.contactNumber || '—')}</strong></div>
                    <div class="print-row"><span>Email Address:</span><strong>${escHtml(s.email || '—')}</strong></div>
                </div>
            </div>

            <!-- Row 2: Emergency & Previous School, and Parent / Guardian (2 Columns) -->
            <div class="print-sections-grid-2col print-mt-xs">
                <div class="print-card">
                    <div class="print-card-title"><i class="fas fa-phone-alt"></i> Emergency &amp; Previous School</div>
                    <div class="print-row"><span>Emergency Contact:</span><strong>${escHtml(s.emergencyName || '—')} (${escHtml(s.emergencyRelation || 'Parent / Guardian')})</strong></div>
                    <div class="print-row"><span>Emergency Phone:</span><strong>${escHtml(s.emergencyContact || '—')}</strong></div>
                    <div class="print-row"><span>Previous School:</span><strong>${escHtml(s.previousSchool || 'San Jose Elementary School')}</strong></div>
                    <div class="print-row"><span>School Location:</span><strong>${escHtml(s.previousSchoolAddress || 'San Jose, Batangas')}</strong></div>
                </div>

                <div class="print-card">
                    <div class="print-card-title"><i class="fas fa-user-friends"></i> Parent &amp; Guardian Information</div>
                    <div class="print-row"><span>Father's Details:</span><strong>${escHtml(s.fatherName || '—')}${s.fatherContact ? ' &bull; ' + escHtml(s.fatherContact) : ''}</strong></div>
                    <div class="print-row"><span>Mother's Details:</span><strong>${escHtml(s.motherName || '—')}${s.motherContact ? ' &bull; ' + escHtml(s.motherContact) : ''}</strong></div>
                    <div class="print-row"><span>Guardian's Details:</span><strong>${escHtml(s.guardianName || '—')}${s.guardianRelationship ? ' (' + escHtml(s.guardianRelationship) + ')' : ''}</strong></div>
                    <div class="print-row"><span>Guardian Contact:</span><strong>${escHtml(s.guardianContact || '—')}</strong></div>
                </div>
            </div>

            <!-- Row 3: Remarks -->
            <div class="print-card print-mt-xs">
                <div class="print-card-title"><i class="fas fa-sticky-note"></i> Remarks &amp; Academic Status</div>
                <div class="print-remarks-box">
                    ${escHtml(s.remarks || 'Official DepEd Matriculation & Permanent Student Record.')}
                </div>
            </div>

            <!-- Row 4: Student E-Signature & Record Verification -->
            <div class="print-card print-mt-xs print-verification-card">
                <div class="print-card-title print-text-center"><i class="fas fa-signature"></i> Student E-Signature &amp; Record Verification</div>
                
                <div class="print-student-sig-wrap">
                    <div class="print-student-sig-card">
                        ${sigContentHtml}
                        <div class="print-sig-rule"></div>
                        <strong class="print-sig-name">${escHtml(s.firstName)} ${escHtml(s.lastName)}</strong>
                        <small class="print-sig-label">Learner / Student Signature</small>
                    </div>
                </div>

                <div class="print-signatories-3col">
                    <div class="print-sig-block">
                        <div class="print-signatory-space"></div>
                        <div class="print-signatory-line"></div>
                        <strong class="print-signatory-name">CARRELLE B. COLEGADO</strong>
                        <span class="print-signatory-role">Registrar/In-Charge, Accounting</span>
                    </div>
                    <div class="print-sig-block">
                        <div class="print-signatory-space"></div>
                        <div class="print-signatory-line"></div>
                        <strong class="print-signatory-name">GANITO P. CASUNCAD</strong>
                        <span class="print-signatory-role">School Principal</span>
                    </div>
                    <div class="print-sig-block">
                        <div class="print-signatory-space"></div>
                        <div class="print-signatory-line"></div>
                        <strong class="print-signatory-name">NI&Ntilde;O ALOYSIUS B. COLEGADO</strong>
                        <span class="print-signatory-role">School President</span>
                    </div>
                </div>
            </div>

            <!-- Pinned Single-Page Footer -->
            <div class="print-sheet-footer">
                <span>Official Learner Permanent Record &bull; Montessori de San Jose Foundation Inc.</span>
                <span>Page 1 of 1</span>
            </div>
        </div>
    `;
}

function printStudentRecord(studentId) {
    let id = (typeof studentId === 'string' || typeof studentId === 'number') ? studentId : null;
    if (!id) {
        id = currentViewId || window.currentViewId;
    }
    const s = findStudent(id);
    if (!s) {
        console.warn('Student record not found for printing:', id);
        return;
    }

    renderPrintableStudentProfile(s);

    document.body.classList.remove('printing-soa', 'printing-financial-summary');
    document.body.classList.add('printing-profile');

    const cleanup = () => {
        document.body.classList.remove('printing-profile');
        window.removeEventListener('afterprint', cleanup);
    };

    window.addEventListener('afterprint', cleanup);

    setTimeout(() => {
        window.print();
        setTimeout(cleanup, 1200);
    }, 150);
}

// ======================== STATEMENT OF ACCOUNT (SOA) MODAL ========================

function openSOAModal(id) {
    if (typeof isTeacher === 'function' && isTeacher()) {
        showToast('Access Restricted: Teachers cannot access confidential Statement of Account.', 'warning');
        return;
    }

    try { if (typeof reconcileUserCashFlowInflowsToSOA === 'function') reconcileUserCashFlowInflowsToSOA(); } catch (e) {}

    const s = findStudent(id);
    if (!s) {
        console.warn('Student record not found for SOA:', id);
        return;
    }

    currentSOAStudentId = s.id;
    window.currentSOAStudentId = s.id;
    currentSOAMode = 'view';

    const tuition = Number(s.tuitionFee) || DEFAULT_BASE_TUITION;
    const isEsc = (s.escGrantee === 'YES');
    const isDisc = (isEsc || s.isDiscounted === 'YES');
    const discount = (s.isDiscounted === 'YES' && Number(s.discountAmount) > 0)
        ? Number(s.discountAmount)
        : (isEsc ? 9000 : 0);
    const net = Math.max(0, tuition - discount);
    const payments = Array.isArray(s.payments) ? s.payments : [];
    const totalPaid = payments.reduce((acc, p) => acc + (Number(p.amount) || 0), 0);
    const remainingBalance = Math.max(0, net - totalPaid);

    const setT = (elemId, val) => {
        const el = document.getElementById(elemId);
        if (el) el.textContent = val;
    };

    setT('soaModalStudentName', `${s.lastName}, ${s.firstName} ${s.middleName || ''}${s.suffix ? ' ' + s.suffix : ''}`);
    setT('soaModalGradeSec', `Grade ${s.gradeLevel} - ${s.section}`);
    setT('soaModalLRN', `LRN: ${s.lrn}`);
    setT('soaModalSY', `S.Y. ${s.schoolYear || '2026-2027'}`);

    const escBadge = document.getElementById('soaModalEscBadge');
    if (escBadge) {
        const isEsc = (s.escGrantee === 'YES');
        escBadge.className = isEsc ? 'badge-esc-yes' : 'badge-esc-no';
        escBadge.textContent = isEsc ? 'ESC Grantee' : 'Non-ESC';
    }

    setT('soaTuitionVal', '₱' + tuition.toLocaleString('en-PH', { minimumFractionDigits: 2 }));
    const discBadge = document.getElementById('soaDiscBadge');
    if (discBadge) {
        if (isEsc) {
            discBadge.textContent = 'ESC Grantee';
            discBadge.className = 'soa-disc-badge yes';
        } else if (isDisc) {
            discBadge.textContent = 'DISCOUNTED';
            discBadge.className = 'soa-disc-badge yes';
        } else {
            discBadge.textContent = 'STANDARD';
            discBadge.className = 'soa-disc-badge no';
        }
    }
    setT('soaDiscAmountText', isDisc ? ('-₱' + discount.toLocaleString('en-PH', { minimumFractionDigits: 2 })) : '₱0.00');
    setT('soaNetPayableText', '₱' + net.toLocaleString('en-PH', { minimumFractionDigits: 2 }));
    setT('soaTotalPaidVal', '₱' + totalPaid.toLocaleString('en-PH', { minimumFractionDigits: 2 }));
    setT('soaInstallmentsCount', `${payments.length} installment${payments.length !== 1 ? 's' : ''}`);
    setT('soaRemainingBalanceVal', '₱' + remainingBalance.toLocaleString('en-PH', { minimumFractionDigits: 2 }));

    const statusPill = document.getElementById('soaStatusPill');
    const balCard = document.getElementById('soaBalanceCard');
    const balSymbol = document.getElementById('soaBalanceSymbol');
    if (remainingBalance === 0) {
        if (statusPill) { statusPill.textContent = 'PAID'; statusPill.className = 'soa-status-pill paid settled'; }
        if (balCard) balCard.className = 'soa-stat-card card-balance soa-balance-hero settled';
        if (balSymbol) balSymbol.innerHTML = '<i class="fas fa-check-circle"></i>';
    } else if (totalPaid > 0) {
        if (statusPill) { statusPill.textContent = 'PARTIAL'; statusPill.className = 'soa-status-pill partial'; }
        if (balCard) balCard.className = 'soa-stat-card card-balance soa-balance-hero partial';
        if (balSymbol) balSymbol.innerHTML = '<i class="fas fa-clock"></i>';
    } else {
        if (statusPill) { statusPill.textContent = 'UNPAID'; statusPill.className = 'soa-status-pill unpaid unsettled'; }
        if (balCard) balCard.className = 'soa-stat-card card-balance soa-balance-hero unsettled';
        if (balSymbol) balSymbol.innerHTML = '<i class="fas fa-exclamation-circle"></i>';
    }

    // Print header values
    setT('soaPrintSY', s.schoolYear || '2026-2027');
    setT('soaPrintName', `${s.lastName}, ${s.firstName} ${s.middleName || ''}`);
    setT('soaPrintLRN', s.lrn);
    setT('soaPrintGradeSec', `Grade ${s.gradeLevel} - ${s.section}`);
    setT('soaPrintDate', new Date().toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' }));

    // Payment breakdown table (Read-Only View)
    currentSOAMode = 'view';
    document.querySelectorAll('.soa-action-col').forEach(el => el.style.display = 'none');

    const btnSOA = document.getElementById('btnToggleSOAEdit') || document.getElementById('btnUpdateSOA');
    const btnSOAText = document.getElementById('btnUpdateSOAText');
    if (btnSOAText) btnSOAText.textContent = 'Update SOA';
    else if (btnSOA) btnSOA.innerHTML = '<i class="fas fa-edit"></i> Update SOA';

    const btnSOABottom = document.getElementById('btnUpdateSOABottom');
    const btnSOABottomText = document.getElementById('btnUpdateSOABottomText');
    if (btnSOABottomText) btnSOABottomText.textContent = 'Update SOA';
    else if (btnSOABottom) btnSOABottom.innerHTML = '<i class="fas fa-edit"></i> Update SOA';

    const adjustCard = document.getElementById('soaTuitionAdjustCard');
    if (adjustCard) adjustCard.style.display = 'none';

    const tableBody = document.getElementById('soaPaymentTableBody');
    if (tableBody) {
        if (payments.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="5" class="empty-state" style="text-align:center; padding:18px;"><i class="fas fa-receipt" style="font-size:1.5rem; color:#94a3b8; margin-bottom:6px;"></i><p style="color:#64748b; font-size:0.85rem; margin:0;">No payment records found.</p></td></tr>`;
        } else {
            tableBody.innerHTML = payments.map((p, idx) => `
                <tr>
                    <td style="text-align:center; font-weight:600;">${idx + 1}</td>
                    <td><strong>${escHtml(p.term || 'Installment ' + (idx + 1))}</strong></td>
                    <td><code>${escHtml(p.orNumber || '\u2014')}</code></td>
                    <td>${p.date ? formatDate(p.date) : '\u2014'}</td>
                    <td style="text-align:right; font-weight:700; color:#16a34a;">\u20B1${(Number(p.amount) || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}</td>
                </tr>
            `).join('');
        }
    }

    setT('soaFootTotalPaid', '\u20B1' + totalPaid.toLocaleString('en-PH', { minimumFractionDigits: 2 }));
    setT('soaFootRemainingBalance', '\u20B1' + remainingBalance.toLocaleString('en-PH', { minimumFractionDigits: 2 }));

    const btnPrint = document.getElementById('btnPrintSOA');
    if (btnPrint) {
        btnPrint.onclick = function(e) {
            if (e) {
                e.preventDefault();
                e.stopPropagation();
            }
            printSOAModal();
        };
    }

    openModal('soaModal');
}

function printSOAModal() {
    const activeId = currentSOAStudentId || window.currentSOAStudentId || window.currentViewId;
    const s = findStudent(activeId);
    if (!s) {
        showToast('Please select a student Statement of Account first.', 'warning');
        return;
    }

    const tuition = Number(s.tuitionFee) || DEFAULT_BASE_TUITION;
    const isEsc = (s.escGrantee === 'YES');
    const isDisc = (isEsc || s.isDiscounted === 'YES');
    const discount = (s.isDiscounted === 'YES' && Number(s.discountAmount) > 0)
        ? Number(s.discountAmount)
        : (isEsc ? 9000 : 0);
    const net = Math.max(0, tuition - discount);
    const payments = Array.isArray(s.payments) ? s.payments : [];
    const totalPaid = payments.reduce((acc, p) => acc + (Number(p.amount) || 0), 0);
    const remainingBalance = Math.max(0, net - totalPaid);
    const sy = s.schoolYear || currentSchoolYear || '2026-2027';
    const nowStr = new Date().toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' });

    const printWin = window.open('', '_blank', 'width=980,height=850');
    if (!printWin) {
        showToast('Please allow popup windows to print Statement of Account.', 'warning');
        return;
    }

    const rowsHtml = payments.length > 0 ? payments.map((p, idx) => `
        <tr>
            <td style="padding:4.5px 6px; border:1px solid #cbd5e1; font-size:10.5px; text-align:center;">${idx + 1}</td>
            <td style="padding:4.5px 6px; border:1px solid #cbd5e1; font-size:10.5px; text-align:center;">${p.date ? (typeof formatDate === 'function' ? formatDate(p.date) : p.date) : (p.date || '—')}</td>
            <td style="padding:4.5px 6px; border:1px solid #cbd5e1; font-size:10.5px; font-family:monospace; font-weight:bold; text-align:center;">${escapeHtml(p.orNumber || p.refNo || '—')}</td>
            <td style="padding:4.5px 6px; border:1px solid #cbd5e1; font-size:10.5px; text-align:left; word-break:break-word;">${escapeHtml(p.term || p.particulars || 'Tuition Fee Installment')}</td>
            <td style="padding:4.5px 6px; border:1px solid #cbd5e1; font-size:10.5px; text-align:center;">${escapeHtml(p.method || 'Cash')}</td>
            <td style="padding:4.5px 6px; border:1px solid #cbd5e1; font-size:10.5px; text-align:right; font-weight:bold; color:#0369a1;">&#8369;${formatNumber(p.amount)}</td>
        </tr>
    `).join('') : `
        <tr>
            <td colspan="6" style="padding:14px; text-align:center; color:#64748b; font-size:11px; border:1px solid #cbd5e1;">
                No payment installments recorded yet for this school year.
            </td>
        </tr>
    `;

    const rawEnc = "CARRELLE B. COLEGADO";
    const rawRec = "NIÑO ALOYSIUS B. COLEGADO";
    const isSameSigner = (typeof isSameSignatoryPerson === 'function') 
        ? isSameSignatoryPerson(rawEnc, rawRec)
        : (rawEnc.trim().toLowerCase() === rawRec.trim().toLowerCase());

    const sigHtml = isSameSigner ? `
        <div class="signatures" style="margin-top: 20px; display: flex; justify-content: flex-start; page-break-inside: avoid; break-inside: avoid;">
            <div class="sig-box" style="text-align: center; width: 44%;">
                <div class="sig-label" style="font-size: 10.5px; font-weight: bold; color: #334155; margin-bottom: 24px; text-align: left;">Encoded &amp; Received By:</div>
                <div class="sig-line" style="border-top: 1.5px solid #000; margin-bottom: 3px;"></div>
                <div class="sig-name" style="font-weight: bold; font-size: 12px;">${escapeHtml(rawEnc)}</div>
                <div class="sig-title" style="font-size: 10px; color: #475569;">Official Encoder / Authorized Signatory / Recipient</div>
            </div>
        </div>
    ` : `
        <div class="signatures" style="margin-top: 20px; display: flex; justify-content: space-between; page-break-inside: avoid; break-inside: avoid;">
            <div class="sig-box" style="text-align: center; width: 44%;">
                <div class="sig-label" style="font-size: 10.5px; font-weight: bold; color: #334155; margin-bottom: 24px; text-align: left;">Prepared &amp; Certified By:</div>
                <div class="sig-line" style="border-top: 1.5px solid #000; margin-bottom: 3px;"></div>
                <div class="sig-name" style="font-weight: bold; font-size: 12px;">CARRELLE B. COLEGADO</div>
                <div class="sig-title" style="font-size: 10px; color: #475569;">Registrar / In-Charge, Accounting Office</div>
            </div>
            <div class="sig-box" style="text-align: center; width: 44%;">
                <div class="sig-label" style="font-size: 10.5px; font-weight: bold; color: #334155; margin-bottom: 24px; text-align: left;">Approved &amp; Verified By:</div>
                <div class="sig-line" style="border-top: 1.5px solid #000; margin-bottom: 3px;"></div>
                <div class="sig-name" style="font-weight: bold; font-size: 12px;">NI&Ntilde;O ALOYSIUS B. COLEGADO</div>
                <div class="sig-title" style="font-size: 10px; color: #475569;">School President</div>
            </div>
        </div>
    `;

    printWin.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>MDSJFI - Official Statement of Account - ${escapeHtml(s.lastName)}, ${escapeHtml(s.firstName)}</title>
            <style>
                * { box-sizing: border-box; }
                body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif; margin: 0; padding: 12px 16px; color: #1e293b; background: #fff; font-size: 11px; line-height: 1.3; }
                .header { display: flex; align-items: center; justify-content: center; gap: 14px; border-bottom: 2px solid #0b2545; padding-bottom: 8px; margin-bottom: 8px; }
                .header img { height: 50px; width: 50px; object-fit: contain; }
                .header h2 { margin: 0; color: #0b2545; font-size: 16px; text-transform: uppercase; letter-spacing: 0.4px; }
                .header p { margin: 1px 0 0 0; font-size: 10.5px; color: #475569; }
                .header h3 { margin: 3px 0 0 0; color: #1e293b; font-size: 13px; letter-spacing: 0.4px; text-transform: uppercase; }
                .student-card { background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 6px; padding: 6px 12px; margin-bottom: 8px; display: grid; grid-template-columns: 1.8fr 1.2fr; gap: 6px; font-size: 11px; }
                .stat-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; margin-bottom: 8px; }
                .stat-box { border: 1px solid #cbd5e1; border-radius: 6px; padding: 5px 6px; text-align: center; background: #fafafa; }
                .stat-box.highlight { background: #fee2e2; border-color: #dc2626; color: #b91c1c; }
                .stat-box.settled { background: #dcfce7; border-color: #16a34a; color: #15803d; }
                .stat-label { font-size: 9.5px; text-transform: uppercase; font-weight: 700; color: #64748b; margin-bottom: 2px; }
                .stat-val { font-size: 13px; font-weight: 800; color: #0f172a; }
                .stat-box.highlight .stat-val { color: #dc2626; }
                .stat-box.settled .stat-val { color: #16a34a; }
                table { width: 100% !important; border-collapse: collapse !important; margin-top: 4px; font-size: 10.5px; table-layout: fixed !important; }
                th { background: #0b2545 !important; color: #fff !important; padding: 5px 6px !important; font-size: 10px !important; text-transform: uppercase !important; border: 1px solid #0b2545 !important; vertical-align: middle !important; }
                td { padding: 4.5px 6px !important; border: 1px solid #cbd5e1 !important; vertical-align: middle !important; word-wrap: break-word !important; overflow-wrap: break-word !important; }
                tfoot tr td { padding: 5px 6px !important; }
                .signatures { margin-top: 14px; display: flex; justify-content: space-between; page-break-inside: avoid; break-inside: avoid; }
                .sig-box { text-align: center; width: 44%; }
                .sig-label { font-size: 10.5px; font-weight: bold; color: #334155; margin-bottom: 20px; text-align: left; }
                .sig-line { border-top: 1.5px solid #000; margin-bottom: 3px; }
                .sig-name { font-weight: bold; font-size: 12px; }
                .sig-title { font-size: 10px; color: #475569; }
                .soa-reminder-footer { margin-top: 14px; padding: 8px 11px; border: 1px solid #cbd5e1; border-left: 3px solid #0b2545; border-radius: 5px; background: #f8fafc; font-size: 9.5px; line-height: 1.35; color: #1e293b; page-break-inside: avoid; break-inside: avoid; }
                .soa-reminder-footer p { margin: 0; }
                .soa-reminder-footer p + p { margin-top: 6px; padding-top: 6px; border-top: 1px dashed #cbd5e1; }
                @media print {
                    @page { size: portrait; margin: 8mm 10mm; }
                    body { margin: 0; padding: 0; }
                    .no-print-bar { display: none !important; }
                }
            </style>
        </head>
        <body>
            <div class="no-print-bar" style="background:#0b2545; color:#fff; padding:8px 14px; display:flex; justify-content:space-between; align-items:center; border-radius:6px; margin-bottom:10px; font-family:sans-serif; box-shadow:0 2px 8px rgba(0,0,0,0.12);">
                <div style="font-weight:700; font-size:12px; display:flex; align-items:center; gap:8px;">
                    <img src="school-logo.png" style="height:20px; width:20px;" onerror="this.style.display='none'">
                    <span>MDSJFI &bull; Official Statement of Account</span>
                </div>
                <div style="display:flex; gap:6px;">
                    <button onclick="window.print()" style="padding:5px 12px; background:#16a34a; color:#fff; border:none; border-radius:4px; font-weight:bold; cursor:pointer; font-size:11px;">
                        &#128438; Print
                    </button>
                    <button onclick="exportDocToPdf()" style="padding:5px 12px; background:#2563eb; color:#fff; border:none; border-radius:4px; font-weight:bold; cursor:pointer; font-size:11px;">
                        &#128196; Export as PDF
                    </button>
                    <button onclick="window.close()" style="padding:5px 10px; background:#475569; color:#fff; border:none; border-radius:4px; font-weight:bold; cursor:pointer; font-size:11px;">
                        &#10005; Close
                    </button>
                </div>
            </div>

            <div class="header">
                <img src="school-logo.png" alt="MDSJFI Official Logo" onerror="this.src='logo.jpg'; this.onerror=null;">
                <div style="text-align:center;">
                    <h2>MONTESSORI DE SAN JOSE FOUNDATION INC.</h2>
                    <p style="margin: 2px 0 0 0; font-size: 11px; color: #475569;">0696 P. Burgos St., Brgy. Pag-asa, San Jose, Occidental Mindoro</p>
                    <p style="margin: 2px 0 0 0; font-size: 11px; font-weight: bold; color: #0b2545;">School Year ${sy}</p>
                    <h3 style="margin: 4px 0 0 0; color: #1e293b; font-size: 13px; letter-spacing: 0.4px; text-transform:uppercase;">OFFICIAL STATEMENT OF ACCOUNT (SOA)</h3>
                    <p style="margin: 2px 0 0 0; font-size: 10px; color: #0b2545; font-weight: bold;">Learner Permanent Financial Record &bull; Printed: ${nowStr}</p>
                </div>
            </div>

            <div class="student-card">
                <div>
                    <div><strong>Learner Name:</strong> <span style="font-size:13px; font-weight:700; color:#0f172a;">${escapeHtml(s.lastName)}, ${escapeHtml(s.firstName)} ${escapeHtml(s.middleName || '')}</span></div>
                    <div style="margin-top:2px;"><strong>Grade Level &amp; Section:</strong> Grade ${s.gradeLevel} - ${escapeHtml(s.section)}</div>
                </div>
                <div>
                    <div><strong>LRN:</strong> <span style="font-family:monospace; font-weight:700;">${escapeHtml(s.lrn)}</span></div>
                    <div style="margin-top:2px;"><strong>ESC Grantee Status:</strong> <span style="font-weight:700; color:${isEsc ? '#15803d' : '#64748b'};">${isEsc ? 'YES (ESC PEAC Subsidy Grantee)' : 'NO (Regular)'}</span></div>
                </div>
            </div>

            <div class="stat-grid">
                <div class="stat-box">
                    <div class="stat-label">Base Tuition Fee</div>
                    <div class="stat-val">&#8369;${formatNumber(tuition)}</div>
                </div>
                <div class="stat-box">
                    <div class="stat-label">Discount / ESC Subsidy</div>
                    <div class="stat-val" style="color:#059669;">-&#8369;${formatNumber(discount)}</div>
                </div>
                <div class="stat-box">
                    <div class="stat-label">Net Payable Fee</div>
                    <div class="stat-val" style="color:#0284c7;">&#8369;${formatNumber(net)}</div>
                </div>
                <div class="stat-box ${remainingBalance === 0 ? 'settled' : 'highlight'}">
                    <div class="stat-label">Remaining Balance</div>
                    <div class="stat-val">&#8369;${formatNumber(remainingBalance)}</div>
                </div>
            </div>

            <h4 style="margin:10px 0 4px 0; font-size:11.5px; text-transform:uppercase; color:#0b2545; letter-spacing:0.3px;">Itemized Installment Payment History</h4>
            <table>
                <thead>
                    <tr>
                        <th style="width:5%; text-align:center;">#</th>
                        <th style="width:16%; text-align:center;">Payment Date</th>
                        <th style="width:18%; text-align:center;">OR / Ref. No.</th>
                        <th style="width:32%; text-align:left;">Particulars / Description</th>
                        <th style="width:12%; text-align:center;">Method</th>
                        <th style="width:17%; text-align:right;">Amount (PHP)</th>
                    </tr>
                </thead>
                <tbody>
                    ${rowsHtml}
                </tbody>
                <tfoot>
                    <tr style="background:#f1f5f9; font-weight:bold;">
                        <td colspan="5" style="text-align:right; font-size:10.5px; padding:5px 6px;">TOTAL PAYMENTS RECORDED:</td>
                        <td style="text-align:right; font-size:11.5px; color:#0369a1; padding:5px 6px;">&#8369;${formatNumber(totalPaid)}</td>
                    </tr>
                    <tr style="background:${remainingBalance === 0 ? '#dcfce7' : '#fee2e2'}; font-weight:bold;">
                        <td colspan="5" style="text-align:right; font-size:10.5px; padding:5px 6px;">NET OUTSTANDING BALANCE:</td>
                        <td style="text-align:right; font-size:11.5px; color:${remainingBalance === 0 ? '#15803d' : '#dc2626'}; padding:5px 6px;">&#8369;${formatNumber(remainingBalance)}</td>
                    </tr>
                </tfoot>
            </table>

            ${sigHtml}

            <div class="soa-reminder-footer">
                <p><strong>IMPORTANT:</strong> To avoid any inconvenience in the issuance of examination permits and school clearance, please settle your MDSJFI account on or before the due date. For inquiries or payment verification, please coordinate with the Accounting Office. Thank you for your continued support.</p>
                <p><strong>MAHALAGANG PAALALA:</strong> Upang maiwasan ang anumang abala sa pagkuha ng examination permit at school clearance, mangyaring bayaran ang inyong balanse sa MDSJFI sa o bago ang due date. Para sa mga katanungan o pagberipika ng bayad, makipag-ugnayan lamang sa Accounting Office. Maraming salamat po sa inyong patuloy na suporta.</p>
            </div>

            <script src="https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js"></script>
            <script>
                function exportDocToPdf() {
                    if (typeof html2pdf !== 'undefined') {
                        const bar = document.querySelector('.no-print-bar');
                        if (bar) bar.style.display = 'none';
                        const opt = {
                            margin: [8, 10, 8, 10],
                            filename: (document.title || 'MDSJFI_SOA').replace(/[^a-z0-9_\\-\\.]/gi, '_') + '.pdf',
                            image: { type: 'jpeg', quality: 0.98 },
                            html2canvas: { scale: 2, useCORS: true },
                            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
                        };
                        html2pdf().set(opt).from(document.body).save().then(() => {
                            if (bar) bar.style.display = 'flex';
                        }).catch(() => {
                            if (bar) bar.style.display = 'flex';
                            window.print();
                        });
                    } else {
                        window.print();
                    }
                }
            </script>
        </body>
        </html>
    `);
    printWin.document.close();
}
window.printSOAModal = printSOAModal;
window.realPrintSOAModal = printSOAModal;
window.fullPrintSOAModal = printSOAModal;

function toggleSOAEditMode() {
    if (guardAuditorReadOnly('editing Statement of Account records')) return;
    const s = findStudent(currentSOAStudentId);
    if (!s) return;

    if (currentSOAMode === 'view') {
        if (!isAdmin()) {
            requestAdminAuth(() => {
                proceedToggleSOAEditMode(s);
            }, 'Update Statement of Account', `Modifying tuition fees, subsidy discounts, or existing installment records for ${s.lastName}, ${s.firstName} requires Administrator credentials.`);
            return;
        }
        proceedToggleSOAEditMode(s);
    } else {
        proceedToggleSOAEditMode(s);
    }
}
window.toggleSOAEditMode = toggleSOAEditMode;

function renderSOAEditRows(s) {
    const tableBody = document.getElementById('soaPaymentTableBody');
    if (!tableBody) return;
    const payments = Array.isArray(s.payments) ? s.payments : [];

    // Ensure action column is displayed in edit mode
    document.querySelectorAll('.soa-action-col').forEach(el => el.style.display = '');

    if (payments.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="6" class="empty-state" style="text-align:center; padding:18px;">
                    <i class="fas fa-receipt" style="font-size:1.5rem; color:#94a3b8; margin-bottom:6px;"></i>
                    <p style="color:#64748b; font-size:0.85rem; margin:0 0 10px 0;">No installment records entered yet.</p>
                    <button type="button" class="btn-sm btn-primary" onclick="addSOAPaymentRow()">
                        <i class="fas fa-plus-circle"></i> Add First Payment Item
                    </button>
                </td>
            </tr>
        `;
        return;
    }

    tableBody.innerHTML = payments.map((p, idx) => `
        <tr data-payment-index="${idx}">
            <td style="text-align:center; font-weight:600;">${idx + 1}</td>
            <td>
                <input type="text" class="input-inline" value="${escHtml(p.term || '')}" placeholder="e.g. Installment ${idx + 1}" onchange="updateSOAPaymentField(${idx}, 'term', this.value)" style="width:100%; padding:6px 8px; border:1px solid #cbd5e1; border-radius:4px; font-size:0.85rem;">
            </td>
            <td>
                <input type="text" class="input-inline" value="${escHtml(p.orNumber || '')}" placeholder="e.g. OR-1234" onchange="updateSOAPaymentField(${idx}, 'orNumber', this.value)" style="width:100%; padding:6px 8px; border:1px solid #cbd5e1; border-radius:4px; font-size:0.85rem; font-family:monospace;">
            </td>
            <td>
                <input type="date" class="input-inline" value="${p.date || ''}" onchange="updateSOAPaymentField(${idx}, 'date', this.value)" style="width:100%; padding:6px 8px; border:1px solid #cbd5e1; border-radius:4px; font-size:0.85rem;">
            </td>
            <td>
                <input type="number" class="input-inline" style="width:100%; padding:6px 8px; border:1px solid #cbd5e1; border-radius:4px; font-size:0.85rem; text-align:right; font-weight:700; color:#16a34a;" value="${p.amount !== undefined ? p.amount : 0}" min="0" step="any" onchange="updateSOAPaymentField(${idx}, 'amount', Number(this.value))">
            </td>
            <td style="text-align:center; vertical-align:middle;">
                <button type="button" class="btn-icon delete btn-delete-payment" onclick="deleteSOAPaymentRow(${idx})" title="Delete Payment Item #${idx + 1}" style="color:#ef4444; background:#fee2e2; border:1px solid #fca5a5; width:30px; height:30px; border-radius:6px; display:inline-flex; align-items:center; justify-content:center; cursor:pointer;">
                    <i class="fas fa-trash-alt"></i>
                </button>
            </td>
        </tr>
    `).join('') + `
        <tr>
            <td colspan="6" style="text-align:center; padding:10px; background:#f8fafc;">
                <button type="button" class="btn-sm btn-primary" onclick="addSOAPaymentRow()" style="display:inline-flex; align-items:center; gap:6px;">
                    <i class="fas fa-plus-circle"></i> Add Payment Item
                </button>
            </td>
        </tr>
    `;
}
window.renderSOAEditRows = renderSOAEditRows;

function updateSOALiveTotals(s) {
    if (!s) return;
    const tuition = Number(s.tuitionFee) || DEFAULT_BASE_TUITION;
    const isEsc = (s.escGrantee === 'YES');
    const isDisc = (isEsc || s.isDiscounted === 'YES');
    const discount = (s.isDiscounted === 'YES' && Number(s.discountAmount) > 0)
        ? Number(s.discountAmount)
        : (isEsc ? 9000 : 0);
    const net = Math.max(0, tuition - discount);
    const payments = Array.isArray(s.payments) ? s.payments : [];
    const totalPaid = payments.reduce((acc, p) => acc + (Number(p.amount) || 0), 0);
    const remainingBalance = Math.max(0, net - totalPaid);
    s.totalPaid = totalPaid;
    s.remainingBalance = remainingBalance;

    if (typeof currentSOAStudentId === 'undefined' || currentSOAStudentId !== s.id) {
        return;
    }

    const setT = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.textContent = val;
    };

    setT('soaTotalPaidVal', '\u20B1' + totalPaid.toLocaleString('en-PH', { minimumFractionDigits: 2 }));
    setT('soaInstallmentsCount', `${payments.length} installment${payments.length !== 1 ? 's' : ''}`);
    setT('soaRemainingBalanceVal', '\u20B1' + remainingBalance.toLocaleString('en-PH', { minimumFractionDigits: 2 }));
    setT('soaFootTotalPaid', '\u20B1' + totalPaid.toLocaleString('en-PH', { minimumFractionDigits: 2 }));
    setT('soaFootRemainingBalance', '\u20B1' + remainingBalance.toLocaleString('en-PH', { minimumFractionDigits: 2 }));

    const statusPill = document.getElementById('soaStatusPill');
    const balCard = document.getElementById('soaBalanceCard');
    const balSymbol = document.getElementById('soaBalanceSymbol');
    if (remainingBalance === 0) {
        if (statusPill) { statusPill.textContent = 'PAID'; statusPill.className = 'soa-status-pill paid settled'; }
        if (balCard) balCard.className = 'soa-stat-card card-balance soa-balance-hero settled';
        if (balSymbol) balSymbol.innerHTML = '<i class="fas fa-check-circle"></i>';
    } else if (totalPaid > 0) {
        if (statusPill) { statusPill.textContent = 'PARTIAL'; statusPill.className = 'soa-status-pill partial'; }
        if (balCard) balCard.className = 'soa-stat-card card-balance soa-balance-hero partial';
        if (balSymbol) balSymbol.innerHTML = '<i class="fas fa-clock"></i>';
    } else {
        if (statusPill) { statusPill.textContent = 'UNPAID'; statusPill.className = 'soa-status-pill unpaid unsettled'; }
        if (balCard) balCard.className = 'soa-stat-card card-balance soa-balance-hero unsettled';
        if (balSymbol) balSymbol.innerHTML = '<i class="fas fa-exclamation-circle"></i>';
    }
}
window.updateSOALiveTotals = updateSOALiveTotals;

function proceedToggleSOAEditMode(s) {
    const btn = document.getElementById('btnToggleSOAEdit') || document.getElementById('btnUpdateSOA');
    const btnText = document.getElementById('btnUpdateSOAText');
    const btnBottom = document.getElementById('btnUpdateSOABottom');
    const btnBottomText = document.getElementById('btnUpdateSOABottomText');
    const adjustCard = document.getElementById('soaTuitionAdjustCard');

    if (currentSOAMode === 'view') {
        currentSOAMode = 'edit';
        if (btnText) btnText.textContent = 'Save / Done Editing';
        else if (btn) btn.innerHTML = '<i class="fas fa-check"></i> Done Editing';
        if (btnBottomText) btnBottomText.textContent = 'Save / Done Editing';
        else if (btnBottom) btnBottom.innerHTML = '<i class="fas fa-check"></i> Save / Done Editing';
        if (adjustCard) {
            adjustCard.style.display = 'block';
            const qTuition = document.getElementById('soaQuickTuition');
            const qDisc = document.getElementById('soaQuickDiscounted');
            const qAmt = document.getElementById('soaQuickDiscountAmt');
            const qAmtGroup = document.getElementById('soaQuickDiscountAmtGroup');

            if (qTuition) qTuition.value = Number(s.tuitionFee) || DEFAULT_BASE_TUITION;
            const isEsc = (s.escGrantee === 'YES');
            const isDisc = (isEsc || s.isDiscounted === 'YES');
            if (qDisc) qDisc.value = isDisc ? 'YES' : 'NO';
            if (qAmt) qAmt.value = Number(s.discountAmount) || (isEsc ? 9000 : 0);
            if (qAmtGroup) qAmtGroup.style.display = isDisc ? 'flex' : 'none';
        }

        renderSOAEditRows(s);
    } else {
        currentSOAMode = 'view';
        if (btnText) btnText.textContent = 'Update SOA';
        else if (btn) btn.innerHTML = '<i class="fas fa-edit"></i> Update SOA';
        if (btnBottomText) btnBottomText.textContent = 'Update SOA';
        else if (btnBottom) btnBottom.innerHTML = '<i class="fas fa-edit"></i> Update SOA';
        if (adjustCard) adjustCard.style.display = 'none';

        document.querySelectorAll('.soa-action-col').forEach(el => el.style.display = 'none');
        saveStudents();
        openSOAModal(s.id);
        refreshSOAPage();
        showToast('Statement of Account updated successfully!', 'success');
    }
}
window.proceedToggleSOAEditMode = proceedToggleSOAEditMode;

function updateSOAPaymentField(idx, field, value) {
    if (guardAuditorReadOnly('editing SOA payment records')) return;
    const s = findStudent(currentSOAStudentId);
    if (!s || !Array.isArray(s.payments) || !s.payments[idx]) return;
    s.payments[idx][field] = value;
    updateSOALiveTotals(s);
    saveStudents();
}
window.updateSOAPaymentField = updateSOAPaymentField;

function deleteSOAPaymentRow(idx) {
    if (guardAuditorReadOnly('deleting SOA payment records')) return;
    const s = findStudent(currentSOAStudentId);
    if (!s || !Array.isArray(s.payments) || !s.payments[idx]) return;

    const p = s.payments[idx];
    const pTitle = p.term || `Installment #${idx + 1}`;
    const pAmt = Number(p.amount) || 0;

    requestAdminAuth(() => {
        proceedDeleteSOAPaymentRow(s, idx, p, pTitle, pAmt);
    }, 'Delete SOA Payment Item', `Deleting payment item "${pTitle}" (₱${pAmt.toLocaleString('en-PH', { minimumFractionDigits: 2 })}) for ${s.lastName}, ${s.firstName} is an audited financial operation. Administrator credentials verification is strictly required to proceed.`, true);
}

function proceedDeleteSOAPaymentRow(s, idx, p, pTitle, pAmt) {
    if (!s || !Array.isArray(s.payments) || !s.payments[idx]) return;

    const pOr = (p.orNumber || '').trim();
    const pDate = p.date || '';

    if (!confirm(`Are you sure you want to delete payment item "${pTitle}" (₱${pAmt.toLocaleString('en-PH', { minimumFractionDigits: 2 })})? This action will also automatically remove the matching transaction from Daily Cash In & Out Flow.`)) {
        return;
    }

    // Automatically remove matching transaction from Daily Cash In & Out Flow
    try {
        const cfEntries = getCashFlowEntries();
        let deletedCf = null;

        const updatedCf = cfEntries.filter(cf => {
            if (deletedCf) return true; // Delete at most one matching entry per deleted SOA installment

            const matchesRef = pOr && cf.refNo && cf.refNo.trim().toLowerCase() === pOr.toLowerCase();
            const matchesAmount = Math.abs((Number(cf.amount) || 0) - pAmt) < 0.01;
            const matchesDate = !pDate || !cf.date || cf.date === pDate;
            const matchesStudent = (cf.studentId && cf.studentId === s.id) ||
                                   (cf.entity && cf.entity.toLowerCase().includes((s.lastName || '').toLowerCase()));

            if (matchesRef && (matchesStudent || matchesAmount)) {
                deletedCf = cf;
                return false;
            }
            if (!pOr && matchesStudent && matchesAmount && matchesDate) {
                deletedCf = cf;
                return false;
            }
            return true;
        });

        if (deletedCf) {
            saveCashFlowEntries(updatedCf);
            if (typeof logActivity === 'function') {
                logActivity('Cash Flow Auto-Sync Deletion', `Auto-deleted Cash Flow transaction ${deletedCf.refNo} (₱${formatNumber(deletedCf.amount)}) due to SOA deletion for ${s.lastName}, ${s.firstName}`, deletedCf);
            }
            if (typeof refreshCashFlowPage === 'function') {
                refreshCashFlowPage();
            }
        }
    } catch(err) {
        console.error('Error auto-syncing SOA payment deletion to Cash Flow:', err);
    }

    s.payments.splice(idx, 1);
    updateSOALiveTotals(s);
    saveStudents();
    renderSOAEditRows(s);
    if (typeof refreshClearancePage === 'function') refreshClearancePage();
    showToast(`Payment item "${pTitle}" deleted and synchronized with Daily Cash Flow.`, 'info');
}
window.deleteSOAPaymentRow = deleteSOAPaymentRow;

function addSOAPaymentRow() {
    if (guardAuditorReadOnly('adding SOA payment records')) return;
    const s = findStudent(currentSOAStudentId);
    if (!s) return;
    if (!Array.isArray(s.payments)) s.payments = [];
    s.payments.push({
        id: 'PAY-' + Date.now(),
        term: 'Installment ' + (s.payments.length + 1),
        orNumber: 'OR-' + String(Math.floor(1000 + Math.random() * 9000)),
        date: new Date().toISOString().split('T')[0],
        amount: 500,
        notes: `Installment payment for S.Y. ${s.schoolYear || '2026-2027'}`
    });
    updateSOALiveTotals(s);
    saveStudents();
    renderSOAEditRows(s);
    showToast('New payment installment added.', 'info');
}
window.addSOAPaymentRow = addSOAPaymentRow;
window.showAddPaymentModal = addSOAPaymentRow;

function toggleTuitionAdjustForm() {
    const body = document.getElementById('soaAdjustBody');
    const chevron = document.getElementById('adjustChevron');
    if (!body) return;
    if (body.style.display === 'none') {
        body.style.display = 'block';
        if (chevron) chevron.className = 'fas fa-chevron-up';
    } else {
        body.style.display = 'none';
        if (chevron) chevron.className = 'fas fa-chevron-down';
    }
}

function onQuickDiscountChange() {
    const val = document.getElementById('soaQuickDiscounted')?.value;
    const group = document.getElementById('soaQuickDiscountAmtGroup');
    if (group) group.style.display = (val === 'YES') ? 'flex' : 'none';
}

function saveQuickTuitionSettings() {
    if (guardAuditorReadOnly('modifying tuition settings')) return;
    const s = findStudent(currentSOAStudentId);
    if (!s) return;

    if (!isAdmin()) {
        requestAdminAuth(() => {
            proceedSaveQuickTuitionSettings(s);
        }, 'Adjust Tuition & Subsidy Rates', 'Modifying official tuition assessments or subsidy rates requires Administrator credentials.');
        return;
    }
    proceedSaveQuickTuitionSettings(s);
}

function proceedSaveQuickTuitionSettings(s) {
    const newTuition = Number(document.getElementById('soaQuickTuition')?.value) || DEFAULT_BASE_TUITION;
    const isDisc = document.getElementById('soaQuickDiscounted')?.value || 'NO';
    const discAmt = (isDisc === 'YES') ? (Number(document.getElementById('soaQuickDiscountAmt')?.value) || 0) : 0;

    s.tuitionFee = newTuition;
    s.isDiscounted = isDisc;
    s.discountAmount = discAmt;

    const payments = Array.isArray(s.payments) ? s.payments : [];
    const totalPaid = payments.reduce((acc, p) => acc + (Number(p.amount) || 0), 0);
    s.remainingBalance = Math.max(0, (newTuition - discAmt) - totalPaid);

    saveStudents();
    openSOAModal(s.id);
    refreshSOAPage();
    showToast('Tuition fee & discount rates updated successfully!', 'success');
}

// ======================== EDIT PROFILE ========================

// ======================== ACCOUNT RESTRICTIONS & ADMIN AUTHORIZATION ========================

let pendingAdminAuthCallback = null;

function requestAdminAuth(onSuccess, actionTitle, actionDescription, forcePrompt = false) {
    if (guardAuditorReadOnly(actionTitle ? actionTitle.toLowerCase() : 'modifying system records')) return;
    if (!forcePrompt && isAdmin()) {
        if (typeof onSuccess === 'function') onSuccess();
        return;
    }

    pendingAdminAuthCallback = onSuccess;

    const modal = document.getElementById('adminAuthModal');
    if (!modal) {
        const u = prompt('Administrator Authorization Required.\nEnter Admin Username:');
        const p = prompt('Enter Admin Password:');
        if (u && p && u.trim().toLowerCase() === 'admin' && p.trim() === 'admin123') {
            showToast('Administrator authorization granted.', 'success');
            if (typeof onSuccess === 'function') onSuccess();
        } else {
            showToast('Invalid administrator credentials. Access denied.', 'error');
        }
        return;
    }

    const titleSpan = document.querySelector('#adminAuthTitle span');
    if (titleSpan && actionTitle) {
        titleSpan.textContent = `Authorization Required: ${actionTitle}`;
    }
    const subEl = document.getElementById('adminAuthSubtitle');
    if (subEl) {
        subEl.textContent = actionDescription || 'Administrator credentials required to verify and authorize this action.';
    }

    const userInput = document.getElementById('adminAuthUsername');
    const passInput = document.getElementById('adminAuthPassword');
    const errEl = document.getElementById('adminAuthError');
    if (userInput) userInput.value = '';
    if (passInput) passInput.value = '';
    if (errEl) {
        errEl.style.display = 'none';
        errEl.classList.remove('show');
    }

    openModal('adminAuthModal');
    if (userInput) setTimeout(() => userInput.focus(), 150);
}
window.requestAdminAuth = requestAdminAuth;

function closeAdminAuthModal() {
    closeModal('adminAuthModal');
    pendingAdminAuthCallback = null;
    const errEl = document.getElementById('adminAuthError');
    if (errEl) {
        errEl.style.display = 'none';
        errEl.classList.remove('show');
    }
}
window.closeAdminAuthModal = closeAdminAuthModal;

function executeAdminAuth() {
    const userInput = document.getElementById('adminAuthUsername');
    const passInput = document.getElementById('adminAuthPassword');
    const errEl = document.getElementById('adminAuthError');
    const errMsg = document.getElementById('adminAuthErrorMsg');

    const u = (userInput ? userInput.value : '').trim();
    const p = (passInput ? passInput.value : '').trim();

    // Verify against School President / Admin credentials (strict case match)
    if (u === 'admin' && p === 'admin123') {
        closeModal('adminAuthModal', true);
        document.documentElement.classList.add('user-logged-in');
        document.body.classList.remove('app-hidden');
        showToast('Administrator authorization granted.', 'success');

        const cb = pendingAdminAuthCallback;
        pendingAdminAuthCallback = null;
        if (typeof cb === 'function') {
            cb();
        }
    } else {
        if (errEl) {
            errEl.style.display = 'flex';
            errEl.classList.add('show');
            if (errMsg) errMsg.textContent = 'Invalid administrator credentials. Access denied.';
        }
        if (passInput) {
            passInput.value = '';
            passInput.focus();
        }
    }
}
window.executeAdminAuth = executeAdminAuth;

function handleImportClick() {
    if (guardAuditorReadOnly('importing student data')) return;
    if (!isAdmin()) {
        requestAdminAuth(() => {
            const input = document.getElementById('importFileInput');
            if (input) input.click();
        }, 'Import Student Data', 'Importing or overwriting student records into the database requires Administrator credentials.');
        return;
    }
    const input = document.getElementById('importFileInput');
    if (input) input.click();
}
window.handleImportClick = handleImportClick;

function editStudent(id) {
    if (guardAuditorReadOnly('editing student records')) {
        viewStudent(id);
        return;
    }
    if (typeof isTeacher === 'function' && isTeacher()) {
        showToast('Teacher account has view-only permissions. Modifying student records is restricted.', 'info');
        viewStudent(id);
        return;
    }

    const s = findStudent(id);
    if (!s) {
        console.warn('Student record not found for edit:', id);
        if (typeof showToast === 'function') showToast('Student record not found for edit.', 'warning');
        return;
    }

    if (!isAdmin()) {
        requestAdminAuth(() => {
            proceedEditStudent(s);
        }, 'Edit Student Record', `Registrar account can enroll/encode new students once. Modifying or editing the enrolled record of ${s.lastName}, ${s.firstName} (LRN: ${s.lrn}) requires Administrator credentials.`);
    } else {
        proceedEditStudent(s);
    }
}
window.editStudent = editStudent;
window.realEditStudent = editStudent;

function proceedEditStudent(s) {
    const setVal = (elemId, val) => {
        const el = document.getElementById(elemId);
        if (el) el.value = (val !== undefined && val !== null) ? val : '';
    };

    setVal('editStudentId', s.id);
    setVal('lrn', s.lrn);

    const sySelect = document.getElementById('formSchoolYear');
    if (sySelect) {
        sySelect.value = s.schoolYear || '2026-2027';
    }

    setVal('escGrantee', (s.escGrantee || 'NO').toUpperCase());
    setVal('escNumber', s.escNumber || '');

    setVal('lastName', (s.lastName || '').toUpperCase());
    setVal('firstName', (s.firstName || '').toUpperCase());
    setVal('middleName', (s.middleName || '').toUpperCase());
    setVal('suffix', (s.suffix || '').toUpperCase());
    setVal('gradeLevel', s.gradeLevel);
    setVal('section', s.section);
    setVal('gender', s.gender);
    setVal('dateOfBirth', s.dateOfBirth);
    setVal('age', s.age || '');

    // Cascading geographic location selectors
    setBirthPlaceValues(s.birthRegion || s.birthRegionCode, s.birthProvince || s.birthProvinceCode, s.birthMunicipality || s.birthMunicipalityCode, s.birthBarangay, s.birthPlace);
    setAddressValues(s.addressRegion || s.addressRegionCode, s.addressProvince || s.addressProvinceCode, s.addressMunicipality || s.addressMunicipalityCode, s.addressBarangay, s.addressStreet, s.address);

    const relSelect = document.getElementById('religion');
    const relOtherContainer = document.getElementById('religionOtherContainer');
    const relOtherInput = document.getElementById('religionOther');
    if (relSelect) {
        const hasOpt = Array.from(relSelect.options).some(o => o.value === s.religion);
        if (hasOpt) {
            relSelect.value = s.religion;
            if (relOtherContainer) relOtherContainer.style.display = 'none';
            if (relOtherInput) relOtherInput.value = '';
        } else if (s.religion) {
            relSelect.value = 'Other';
            if (relOtherContainer) relOtherContainer.style.display = 'block';
            if (relOtherInput) relOtherInput.value = s.religion;
        } else {
            relSelect.value = 'Roman Catholic';
            if (relOtherContainer) relOtherContainer.style.display = 'none';
            if (relOtherInput) relOtherInput.value = '';
        }
    }
    setVal('motherTongue', s.motherTongue || 'Tagalog');
    setVal('enrollmentStatus', s.enrollmentStatus || 'Active');

    const finisherGroup = document.getElementById('jhsFinisherGroup');
    const finisherCheck = document.getElementById('isJhsFinisher');
    if (finisherGroup) {
        if (String(s.gradeLevel) === '10') {
            finisherGroup.style.display = 'block';
            if (finisherCheck) {
                finisherCheck.checked = !!(s.isJhsFinisher || ['graduated', 'completed', 'alumni'].includes((s.enrollmentStatus || '').toLowerCase()));
            }
        } else {
            finisherGroup.style.display = 'none';
            if (finisherCheck) finisherCheck.checked = false;
        }
    }

    setVal('contactNumber', s.contactNumber || '');
    setVal('email', s.email || '');

    setVal('fatherName', s.fatherName || '');
    setVal('fatherOccupation', s.fatherOccupation || '');
    setVal('fatherContact', s.fatherContact || '');
    setVal('motherName', s.motherName || '');
    setVal('motherOccupation', s.motherOccupation || '');
    setVal('motherContact', s.motherContact || '');
    setVal('guardianName', s.guardianName || '');
    setVal('guardianRelationship', s.guardianRelationship || '');
    setVal('guardianContact', s.guardianContact || '');

    setVal('emergencyName', s.emergencyName || '');
    setVal('emergencyRelation', s.emergencyRelation || 'Parent / Guardian');
    setVal('emergencyContact', s.emergencyContact || '');

    setVal('previousSchool', s.previousSchool || '');
    setVal('previousSchoolAddress', s.previousSchoolAddress || '');
    setVal('remarks', s.remarks || '');

    // Tuition and discount
    setVal('tuitionFee', s.tuitionFee || DEFAULT_BASE_TUITION);
    setVal('isDiscounted', s.isDiscounted || 'NO');
    setVal('discountAmount', s.discountAmount || 0);

    const discGroup = document.getElementById('discountAmountGroup');
    if (discGroup) discGroup.style.display = (s.isDiscounted === 'YES') ? 'block' : 'none';

    // Restore Student Photo
    const photoToRestore = isValidPhotoString(s.photo) ? s.photo : getStudentPhoto(s);
    if (isValidPhotoString(photoToRestore)) {
        s.photo = photoToRestore;
        setPhotoPreview(photoToRestore);
    } else {
        s.photo = '';
        removeCurrentPhoto(false);
    }

    // Restore Documents
    if (s.birthCertDoc && s.birthCertDoc.data) {
        setDocCardState('birthCert', s.birthCertDoc);
    } else {
        removeCurrentDoc('birthCert', false);
    }

    if (s.torDoc && s.torDoc.data) {
        setDocCardState('tor', s.torDoc);
    } else {
        removeCurrentDoc('tor', false);
    }

    if (s.studentCardDoc && s.studentCardDoc.data) {
        setDocCardState('card', s.studentCardDoc);
    } else {
        removeCurrentDoc('card', false);
    }

    const isEsc = (s.escGrantee || 'NO').toUpperCase() === 'YES';
    toggleEscDocFields(isEsc);

    if (s.escAnnexDDoc && s.escAnnexDDoc.data) {
        setDocCardState('escAnnexD', s.escAnnexDDoc);
    } else {
        removeCurrentDoc('escAnnexD', false);
    }

    if (s.escAnnexFDoc && s.escAnnexFDoc.data) {
        setDocCardState('escAnnexF', s.escAnnexFDoc);
    } else {
        removeCurrentDoc('escAnnexF', false);
    }

    // Restore Signature
    if (s.signature) {
        setSignatureState(s.signature);
    } else {
        clearSignaturePad(false);
    }

    // Clean up any guest QR restrictions and overlays so the entire application is visible
    document.documentElement.classList.remove('direct-profile-view', 'guest-qr-view');
    document.body.classList.remove('direct-profile-view', 'guest-qr-view', 'app-hidden');
    document.documentElement.classList.add('user-logged-in');

    const qrBanner = document.getElementById('qrProfileClosedBanner');
    if (qrBanner) qrBanner.style.display = 'none';

    // Clear any search query params (like ?student= or ?id=) that trigger guest-qr locks
    try {
        if (window.history && window.history.replaceState) {
            window.history.replaceState(null, null, window.location.pathname + '#add-student');
        }
    } catch(e) {}

    // Forcibly close viewModal and mobile QR modal without triggering QR lock
    closeModal('viewModal', true);
    closeModal('learnerMobileModal', true);
    const vm = document.getElementById('viewModal');
    if (vm) vm.classList.remove('show', 'active');
    const lm = document.getElementById('learnerMobileModal');
    if (lm) lm.classList.remove('show', 'active');
    if (!document.querySelector('.modal-overlay.show, .modal-overlay.active')) {
        document.body.style.overflow = '';
    }

    // Navigate to add-student tab
    navigateTo('add-student');

    // Ensure form headers, buttons and breadcrumb reflect Edit Student Record
    const titleEl = document.getElementById('formTitle');
    if (titleEl) titleEl.textContent = 'Edit Student Record';
    const descEl = document.getElementById('formDesc');
    if (descEl) descEl.textContent = `Editing: ${s.firstName} ${s.lastName} (LRN: ${s.lrn})`;
    const btnSubmit = document.getElementById('btnSubmitForm');
    if (btnSubmit) btnSubmit.innerHTML = '<i class="fas fa-save"></i> Update Student Record';
    const btnCancel = document.getElementById('btnCancelEdit');
    if (btnCancel) btnCancel.style.display = 'inline-block';
    const breadcrumbEl = document.getElementById('topUtilityPageTitle');
    if (breadcrumbEl) breadcrumbEl.textContent = 'Edit Student Record';

    // Ensure page-add-student is active and visible via CSS class (never inline display:block which stacks pages)
    const targetPage = document.getElementById('page-add-student');
    if (targetPage) {
        document.querySelectorAll('.page').forEach(p => {
            p.classList.remove('active');
            p.style.display = '';
        });
        targetPage.classList.add('active');
    }
    const navItem = document.querySelector('.nav-item[data-page="add-student"]');
    if (navItem) {
        document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
        navItem.classList.add('active');
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(`Editing student record for ${s.firstName} ${s.lastName}.`, 'info');
}

// ======================== DELETE MODAL & EXECUTION ========================

function confirmDelete(id) {
    if (guardAuditorReadOnly('deleting student records')) return;
    if (typeof isTeacher === 'function' && isTeacher()) {
        showToast('Teacher account has view-only permissions. Deleting records is strictly prohibited.', 'warning');
        return;
    }

    const s = findStudent(id);
    if (!s) {
        console.warn('Student record not found for delete:', id);
        return;
    }

    // Strictly ask again for admin username and password regardless of who is logged in
    requestAdminAuth(() => {
        proceedConfirmDelete(s);
    }, 'Delete Student Record', `Deleting the permanent official record of ${s.lastName}, ${s.firstName} (LRN: ${s.lrn || 'N/A'}) is an audited administrative operation. Administrator credentials verification is strictly required to proceed.`, true);
}
window.confirmDelete = confirmDelete;
window.realConfirmDelete = confirmDelete;

function proceedConfirmDelete(s) {
    deleteTargetId = s.id;
    window.deleteTargetId = s.id;
    const nameEl = document.getElementById('deleteStudentName');
    if (nameEl) {
        nameEl.textContent = `Are you sure you want to delete the record of ${s.firstName} ${s.lastName} (LRN: ${s.lrn})? This action will remove the student from all tables and cannot be undone.`;
    }
    openModal('deleteModal');
}

function executeConfirmDelete() {
    if (guardAuditorReadOnly('deleting student records')) return;
    if (!deleteTargetId) return;

    const target = findStudent(deleteTargetId);
    const targetId = target ? target.id : deleteTargetId;
    const stripped = String(targetId).replace(/^STU-/, '');

    students = students.filter(s => s.id !== targetId && s.id !== stripped && s.id !== ('STU-' + stripped));
    saveStudents();
    if (target) {
        logActivity('Student Deletion', `Permanently deleted record of ${target.lastName}, ${target.firstName} (LRN: ${target.lrn || 'N/A'})`, target);
    }
    deleteTargetId = null;
    window.deleteTargetId = null;

    closeModal('deleteModal');
    closeModal('viewModal');
    refreshAll();
    showToast('Student record deleted successfully.', 'info');
}

// ======================== MODALS & CONTROLS ========================

function initModals() {
    const closeV = document.getElementById('closeViewModal');
    if (closeV) {
        closeV.onclick = (e) => {
            if (e) {
                try {
                    e.preventDefault();
                    e.stopPropagation();
                } catch(err) {}
            }
            const isQrView = document.documentElement.classList.contains('direct-profile-view') || 
                             document.documentElement.classList.contains('guest-qr-view') ||
                             (typeof getStudentIdFromUrl === 'function' && Boolean(getStudentIdFromUrl()));
            if (isQrView) {
                handleQrProfileClose();
            } else {
                closeModal('viewModal');
            }
        };
    }

    const closeD = document.getElementById('closeDeleteModal');
    if (closeD) closeD.onclick = () => { deleteTargetId = null;
    window.deleteTargetId = null; closeModal('deleteModal'); };

    const btnEditFromView = document.getElementById('btnEditFromView');
    if (btnEditFromView) {
        btnEditFromView.onclick = (e) => {
            if (e) e.preventDefault();
            const id = (typeof currentViewId !== 'undefined' && currentViewId) || window.currentViewId;
            if (id) {
                closeModal('viewModal', true);
                editStudent(id);
            }
        };
    }

    const btnConfirmDelete = document.getElementById('btnConfirmDelete');
    if (btnConfirmDelete) btnConfirmDelete.onclick = executeConfirmDelete;

    const closeSOA = document.getElementById('closeSOAModal');
    if (closeSOA) closeSOA.onclick = () => closeModal('soaModal');

    const btnPrintSOA = document.getElementById('btnPrintSOA');
    if (btnPrintSOA) btnPrintSOA.onclick = printSOAModal;

    const btnConfirmAdmin = document.getElementById('btnConfirmAdminAuth');
    if (btnConfirmAdmin) btnConfirmAdmin.onclick = executeAdminAuth;

    const closeAdmin = document.getElementById('closeAdminAuthModal');
    if (closeAdmin) closeAdmin.onclick = closeAdminAuthModal;

    const toggleAdminPass = document.getElementById('toggleAdminAuthPassword');
    const adminPassInput = document.getElementById('adminAuthPassword');
    if (toggleAdminPass && adminPassInput) {
        toggleAdminPass.onclick = () => {
            const isPass = adminPassInput.type === 'password';
            adminPassInput.type = isPass ? 'text' : 'password';
            toggleAdminPass.innerHTML = isPass ? '<i class="fas fa-eye-slash"></i>' : '<i class="fas fa-eye"></i>';
        };
    }

    const adminUserInput = document.getElementById('adminAuthUsername');
    if (adminUserInput) {
        adminUserInput.onkeydown = (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                if (adminPassInput) adminPassInput.focus();
            }
        };
    }
    if (adminPassInput) {
        adminPassInput.onkeydown = (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                executeAdminAuth();
            }
        };
    }

    const btnUpdateSOABottom = document.getElementById('btnUpdateSOABottom');
    if (btnUpdateSOABottom) btnUpdateSOABottom.onclick = toggleSOAEditMode;

    const btnToggleSOAEdit = document.getElementById('btnUpdateSOA') || document.getElementById('btnToggleSOAEdit');
    if (btnToggleSOAEdit) btnToggleSOAEdit.onclick = toggleSOAEditMode;

    const btnPrintProfile = document.getElementById('btnPrintProfile');
    if (btnPrintProfile) {
        btnPrintProfile.onclick = function(e) {
            if (e && e.preventDefault) e.preventDefault();
            printStudentRecord();
        };
    }

    // Overlay click closes modals
    document.querySelectorAll('.modal-overlay').forEach(modal => {
        modal.onclick = (e) => {
            if (e.target === modal) {
                const isQrView = (modal.id === 'viewModal' || modal.id === 'learnerMobileModal') &&
                                 (document.documentElement.classList.contains('direct-profile-view') || 
                                  document.documentElement.classList.contains('guest-qr-view') ||
                                  (typeof getStudentIdFromUrl === 'function' && Boolean(getStudentIdFromUrl())));
                if (isQrView) {
                    handleQrProfileClose();
                    return;
                }
                if (modal.id === 'deleteModal') {
                    deleteTargetId = null;
                    window.deleteTargetId = null;
                }
                closeModal(modal.id);
            }
        };
    });

    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') {
            const isQrView = document.documentElement.classList.contains('direct-profile-view') || 
                             document.documentElement.classList.contains('guest-qr-view') ||
                             (typeof getStudentIdFromUrl === 'function' && Boolean(getStudentIdFromUrl()));
            if (isQrView) {
                handleQrProfileClose();
                return;
            }
            deleteTargetId = null;
            window.deleteTargetId = null;
            document.querySelectorAll('.modal-overlay.show, .modal-overlay.active').forEach(m => closeModal(m.id));
        }
    });
}

function openModal(id) {
    const m = document.getElementById(id);
    if (!m) return;
    m.classList.add('show', 'active');
    document.body.style.overflow = 'hidden';
}

function handleQrProfileClose() {
    // 1. Immediately attempt to close the window or tab
    try {
        window.close();
    } catch(e) {}
    try {
        window.open('', '_self').close();
    } catch(e) {}

    // 2. Hide modals and lock down any login overlay so NOTHING redirects to login
    try {
        const viewModal = document.getElementById('viewModal');
        if (viewModal) {
            viewModal.classList.remove('show', 'active');
            viewModal.style.setProperty('display', 'none', 'important');
        }
        const mobileModal = document.getElementById('learnerMobileModal');
        if (mobileModal) {
            mobileModal.classList.remove('show', 'active');
            mobileModal.style.setProperty('display', 'none', 'important');
        }
        const loginOverlay = document.getElementById('loginOverlay');
        if (loginOverlay) {
            loginOverlay.classList.add('hidden');
            loginOverlay.style.setProperty('display', 'none', 'important');
        }
    } catch(e) {}

    // 3. Immediately render clean fallback state if browser security prevents closing
    let closeOverlay = document.getElementById('qrProfileClosedBanner');
    if (!closeOverlay) {
        closeOverlay = document.createElement('div');
        closeOverlay.id = 'qrProfileClosedBanner';
        closeOverlay.style.cssText = 'position:fixed; inset:0; z-index:99999999; display:flex; align-items:center; justify-content:center; background:#0b192c; color:#f8fafc; font-family:"Plus Jakarta Sans",system-ui,-apple-system,sans-serif; padding:20px; text-align:center;';
        closeOverlay.innerHTML = `
            <div style="background:rgba(255,255,255,0.07); border:1.5px solid rgba(255,255,255,0.18); border-radius:20px; padding:36px 28px; max-width:400px; width:92%; box-shadow:0 24px 50px rgba(0,0,0,0.6); backdrop-filter:blur(16px); -webkit-backdrop-filter:blur(16px); animation:fadeIn 0.3s ease;">
                <div style="width:68px; height:68px; border-radius:50%; background:rgba(16,185,129,0.18); border:2px solid #10b981; color:#10b981; display:flex; align-items:center; justify-content:center; font-size:32px; margin:0 auto 18px; box-shadow:0 0 20px rgba(16,185,129,0.3);">
                    <i class="fas fa-check" style="font-size:28px;"></i>
                </div>
                <h2 style="font-size:1.25rem; font-weight:800; margin:0 0 8px; color:#ffffff; letter-spacing:-0.01em;">Profile Session Ended</h2>
                <p style="font-size:0.88rem; color:#94a3b8; line-height:1.55; margin:0 0 24px;">
                    You have finished viewing this learner's verified academic profile.<br><strong style="color:#e2e8f0;">You may now safely close this browser window or tab.</strong>
                </p>
                <button type="button" onclick="try{window.close();}catch(e){} setTimeout(function(){try{window.open('','_self').close();}catch(e){}},50);" style="background:linear-gradient(135deg, #10b981, #059669); color:#ffffff; border:none; padding:12px 28px; border-radius:10px; font-weight:700; font-size:0.95rem; cursor:pointer; box-shadow:0 4px 14px rgba(16,185,129,0.4); display:inline-flex; align-items:center; gap:8px;">
                    <i class="fas fa-times-circle"></i> Close Tab
                </button>
            </div>
        `;
        document.body.appendChild(closeOverlay);
    } else {
        closeOverlay.style.display = 'flex';
    }
}
window.handleQrProfileClose = handleQrProfileClose;

function closeModal(id, forceClose = false) {
    if (!forceClose) {
        const isQrView = (id === 'viewModal' || id === 'learnerMobileModal') && 
                         (document.documentElement.classList.contains('direct-profile-view') || 
                          document.documentElement.classList.contains('guest-qr-view') ||
                          (typeof getStudentIdFromUrl === 'function' && Boolean(getStudentIdFromUrl())));
        const isLoggedIn = document.documentElement.classList.contains('user-logged-in') || 
                           (typeof getCurrentUser === 'function' && Boolean(getCurrentUser()));
        if (isQrView && !isLoggedIn) {
            handleQrProfileClose();
            return;
        }
    }
    const m = document.getElementById(id);
    if (!m) return;
    m.classList.remove('show', 'active');
    if (!document.querySelector('.modal-overlay.show, .modal-overlay.active')) {
        document.body.style.overflow = '';
    }
}

// ======================== GEOGRAPHIC SELECTORS ========================

function populateRegionSelect(selectEl, selectedVal, placeholder = '-- Select Region --') {
    if (!selectEl || typeof PH_GEO_DATA === 'undefined') return;
    const regions = PH_GEO_DATA.getRegions();
    selectEl.innerHTML = `<option value="">${placeholder}</option>` +
        regions.map(r => {
            const isSel = (r.code === selectedVal || r.name === selectedVal || r.regionName === selectedVal);
            return `<option value="${r.code}" ${isSel ? 'selected' : ''}>${r.name}</option>`;
        }).join('');
    if (selectedVal) {
        const matched = regions.find(r => r.code === selectedVal || r.name === selectedVal || r.regionName === selectedVal);
        if (matched) selectEl.value = matched.code;
    }
}

function populateProvinceSelect(selectEl, regionVal, selectedVal, placeholder = '-- Select Province / City --') {
    if (!selectEl || typeof PH_GEO_DATA === 'undefined') return;

    let provs = [];
    if (regionVal) {
        const provObjs = PH_GEO_DATA.getProvincesOfRegion(regionVal);
        provs = provObjs.map(p => p.name);
    }
    if (provs.length === 0) {
        provs = typeof PH_GEO_DATA.getAllProvinces === 'function'
            ? PH_GEO_DATA.getAllProvinces()
            : (typeof PH_GEO_DATA.getProvinces === 'function' ? PH_GEO_DATA.getProvinces() : []);
    }

    selectEl.disabled = false;
    selectEl.innerHTML = `<option value="">${placeholder}</option>` +
        provs.map(p => `<option value="${p}" ${p === selectedVal ? 'selected' : ''}>${p}</option>`).join('');
    if (selectedVal) selectEl.value = selectedVal;
}

function populateMunicipalitySelect(muniEl, provVal, selectedVal, placeholder = '-- Select Municipality / City --') {
    if (!muniEl || typeof PH_GEO_DATA === 'undefined') return;
    const munis = provVal ? PH_GEO_DATA.getMunicipalities(provVal) : [];
    muniEl.disabled = false;
    muniEl.innerHTML = `<option value="">${placeholder}</option>` +
        munis.map(m => `<option value="${m}" ${m === selectedVal ? 'selected' : ''}>${m}</option>`).join('');
    if (selectedVal && munis.includes(selectedVal)) muniEl.value = selectedVal;
    else if (!selectedVal) muniEl.value = '';
}

function populateBarangaySelect(brgyEl, muniVal, provVal, selectedVal, placeholder = '-- Select Barangay --') {
    if (!brgyEl || typeof PH_GEO_DATA === 'undefined') return;
    const brgys = muniVal ? PH_GEO_DATA.getBarangays(muniVal, provVal) : [];
    brgyEl.disabled = false;
    brgyEl.innerHTML = `<option value="">${placeholder}</option>` +
        brgys.map(b => `<option value="${b}" ${b === selectedVal ? 'selected' : ''}>${b}</option>`).join('');
    if (selectedVal && brgys.includes(selectedVal)) brgyEl.value = selectedVal;
    else if (!selectedVal) brgyEl.value = '';
}

function updateBirthPlaceHidden() {
    const p = document.getElementById('birthProvince')?.value || '';
    const m = document.getElementById('birthMunicipality')?.value || '';
    const b = document.getElementById('birthBarangay')?.value || '';
    const hidden = document.getElementById('birthPlace');
    if (hidden) {
        const parts = [b, m, p].filter(Boolean);
        hidden.value = parts.join(', ');
    }
}

function updateAddressHidden() {
    const s = document.getElementById('addrStreet')?.value || '';
    const b = document.getElementById('addrBarangay')?.value || '';
    const m = document.getElementById('addrMunicipality')?.value || '';
    const p = document.getElementById('addrProvince')?.value || '';
    const hidden = document.getElementById('address');
    if (hidden) {
        const parts = [s, b, m, p].filter(Boolean);
        hidden.value = parts.join(', ');
    }
}

function initGeoDropdowns() {
    if (typeof PH_GEO_DATA === 'undefined') return;

    const bReg = document.getElementById('birthRegion');
    const bProv = document.getElementById('birthProvince');
    const bMuni = document.getElementById('birthMunicipality');
    const bBrgy = document.getElementById('birthBarangay');

    const aReg = document.getElementById('addrRegion');
    const aProv = document.getElementById('addrProvince');
    const aMuni = document.getElementById('addrMunicipality');
    const aBrgy = document.getElementById('addrBarangay');

    // Initialize with blank prompts and clean cascaded state
    populateRegionSelect(bReg, '', '-- Select Region --');
    populateProvinceSelect(bProv, '', '', '-- Select Province --');
    populateMunicipalitySelect(bMuni, '', '', '-- Select Province First --');
    populateBarangaySelect(bBrgy, '', '', '', '-- Select City/Municipality First --');
    updateBirthPlaceHidden();

    populateRegionSelect(aReg, '', '-- Select Region --');
    populateProvinceSelect(aProv, '', '', '-- Select Province --');
    populateMunicipalitySelect(aMuni, '', '', '-- Select Province First --');
    populateBarangaySelect(aBrgy, '', '', '', '-- Select City/Municipality First --');
    updateAddressHidden();

    // Cascading Listeners for Place of Birth
    if (bReg) bReg.onchange = () => handleBirthRegionChange(bReg.value);
    if (bProv) bProv.onchange = () => handleBirthProvinceChange(bProv.value);
    if (bMuni) bMuni.onchange = () => handleBirthMunicipalityChange(bMuni.value);
    if (bBrgy) bBrgy.onchange = () => handleBirthBarangayChange(bBrgy.value);

    // Cascading Listeners for Address
    if (aReg) aReg.onchange = () => handleAddrRegionChange(aReg.value);
    if (aProv) aProv.onchange = () => handleAddrProvinceChange(aProv.value);
    if (aMuni) aMuni.onchange = () => handleAddrMunicipalityChange(aMuni.value);
    if (aBrgy) aBrgy.onchange = () => handleAddrBarangayChange(aBrgy.value);
}

function handleBirthRegionChange(val) {
    const bProv = document.getElementById('birthProvince');
    const bMuni = document.getElementById('birthMunicipality');
    const bBrgy = document.getElementById('birthBarangay');
    if (typeof populateProvinceSelect === 'function') {
        populateProvinceSelect(bProv, val, '', '-- Select Province --');
        populateMunicipalitySelect(bMuni, '', '', '-- Select Province First --');
        populateBarangaySelect(bBrgy, '', '', '', '-- Select City/Municipality First --');
        updateBirthPlaceHidden();
    }
}

function handleBirthProvinceChange(val) {
    const bReg = document.getElementById('birthRegion');
    const bMuni = document.getElementById('birthMunicipality');
    const bBrgy = document.getElementById('birthBarangay');
    if (val && typeof PH_GEO_DATA !== 'undefined' && bReg) {
        const regObj = PH_GEO_DATA.getRegionOfProvince(val);
        if (regObj && (!bReg.value || bReg.value !== regObj.code)) {
            bReg.value = regObj.code;
        }
    }
    if (typeof populateMunicipalitySelect === 'function') {
        populateMunicipalitySelect(bMuni, val, '', val ? '-- Select Municipality / City --' : '-- Select Province First --');
        populateBarangaySelect(bBrgy, '', val, '', '-- Select City/Municipality First --');
        updateBirthPlaceHidden();
    }
}

function handleBirthMunicipalityChange(val) {
    const bProv = document.getElementById('birthProvince');
    const bBrgy = document.getElementById('birthBarangay');
    const pVal = bProv ? bProv.value : '';
    if (typeof populateBarangaySelect === 'function') {
        populateBarangaySelect(bBrgy, val, pVal, '', val ? '-- Select Barangay --' : '-- Select City/Municipality First --');
        updateBirthPlaceHidden();
    }
}

function handleBirthBarangayChange(val) {
    updateBirthPlaceHidden();
}

function handleAddrRegionChange(val) {
    const aProv = document.getElementById('addrProvince');
    const aMuni = document.getElementById('addrMunicipality');
    const aBrgy = document.getElementById('addrBarangay');
    if (typeof populateProvinceSelect === 'function') {
        populateProvinceSelect(aProv, val, '', '-- Select Province --');
        populateMunicipalitySelect(aMuni, '', '', '-- Select Province First --');
        populateBarangaySelect(aBrgy, '', '', '', '-- Select City/Municipality First --');
        updateAddressHidden();
    }
}

function handleAddrProvinceChange(val) {
    const aReg = document.getElementById('addrRegion');
    const aMuni = document.getElementById('addrMunicipality');
    const aBrgy = document.getElementById('addrBarangay');
    if (val && typeof PH_GEO_DATA !== 'undefined' && aReg) {
        const regObj = PH_GEO_DATA.getRegionOfProvince(val);
        if (regObj && (!aReg.value || aReg.value !== regObj.code)) {
            aReg.value = regObj.code;
        }
    }
    if (typeof populateMunicipalitySelect === 'function') {
        populateMunicipalitySelect(aMuni, val, '', val ? '-- Select Municipality / City --' : '-- Select Province First --');
        populateBarangaySelect(aBrgy, '', val, '', '-- Select City/Municipality First --');
        updateAddressHidden();
    }
}

function handleAddrMunicipalityChange(val) {
    const aProv = document.getElementById('addrProvince');
    const aBrgy = document.getElementById('addrBarangay');
    const pVal = aProv ? aProv.value : '';
    if (typeof populateBarangaySelect === 'function') {
        populateBarangaySelect(aBrgy, val, pVal, '', val ? '-- Select Barangay --' : '-- Select City/Municipality First --');
        updateAddressHidden();
    }
}

function handleAddrBarangayChange(val) {
    updateAddressHidden();
}

window.handleBirthRegionChange = handleBirthRegionChange;
window.handleBirthProvinceChange = handleBirthProvinceChange;
window.handleBirthMunicipalityChange = handleBirthMunicipalityChange;
window.handleBirthBarangayChange = handleBirthBarangayChange;
window.handleAddrRegionChange = handleAddrRegionChange;
window.handleAddrProvinceChange = handleAddrProvinceChange;
window.handleAddrMunicipalityChange = handleAddrMunicipalityChange;
window.handleAddrBarangayChange = handleAddrBarangayChange;

function handleReligionChange(val) {
    const container = document.getElementById('religionOtherContainer');
    const input = document.getElementById('religionOther');
    if (!container) return;
    const isOther = (val === 'Other' || val === 'Others' || val === "Other's" || String(val).toLowerCase().startsWith('other'));
    if (isOther) {
        container.style.display = 'block';
        if (input) input.focus();
    } else {
        container.style.display = 'none';
        if (input) input.value = '';
    }
}

function setBirthPlaceValues(region, prov, muni, brgy, raw) {
    if (typeof PH_GEO_DATA === 'undefined') return;

    let rVal = region;
    const pVal = prov || 'Batangas';
    const mVal = muni || 'San Jose';
    const bVal = brgy || 'Poblacion';

    if (!rVal && pVal) {
        const regObj = PH_GEO_DATA.getRegionOfProvince(pVal);
        if (regObj) rVal = regObj.code;
    }
    if (!rVal) rVal = '04';

    populateRegionSelect(document.getElementById('birthRegion'), rVal);
    populateProvinceSelect(document.getElementById('birthProvince'), rVal, pVal);
    populateMunicipalitySelect(document.getElementById('birthMunicipality'), pVal, mVal);
    populateBarangaySelect(document.getElementById('birthBarangay'), mVal, pVal, bVal);

    const rawEl = document.getElementById('birthPlace');
    if (rawEl) rawEl.value = raw || `${bVal}, ${mVal}, ${pVal}`;
}

function setAddressValues(region, prov, muni, brgy, street, raw) {
    if (typeof PH_GEO_DATA === 'undefined') return;

    let rVal = region;
    const pVal = prov || 'Batangas';
    const mVal = muni || 'San Jose';
    const bVal = brgy || 'Poblacion';

    if (!rVal && pVal) {
        const regObj = PH_GEO_DATA.getRegionOfProvince(pVal);
        if (regObj) rVal = regObj.code;
    }
    if (!rVal) rVal = '04';

    populateRegionSelect(document.getElementById('addrRegion'), rVal);
    populateProvinceSelect(document.getElementById('addrProvince'), rVal, pVal);
    populateMunicipalitySelect(document.getElementById('addrMunicipality'), pVal, mVal);
    populateBarangaySelect(document.getElementById('addrBarangay'), mVal, pVal, bVal);

    const streetEl = document.getElementById('addrStreet');
    if (streetEl) streetEl.value = street || '';

    const rawEl = document.getElementById('address');
    if (rawEl) rawEl.value = raw || (street ? `${street}, ${bVal}, ${mVal}, ${pVal}` : `${bVal}, ${mVal}, ${pVal}`);
}

// ======================== PHOTO, DOCUMENT & SIGNATURE UPLOADS ========================

function formatBytes(bytes) {
    if (!bytes || bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

// Student Profile Photo: Camera state & Client-side compression
let studentPhotoCameraStream = null;
let studentPhotoCameraFacing = 'user'; // 'user' (front/webcam) or 'environment' (rear camera)

function compressAndResizeImage(source, maxWidth, maxHeight, quality, callback) {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const q = quality || 0.82;
    const maxW = maxWidth || 400;
    const maxH = maxHeight || 400;

    function processImg(img) {
        let width = img.naturalWidth || img.videoWidth || img.width;
        let height = img.naturalHeight || img.videoHeight || img.height;
        if (!width || !height) {
            callback(null, new Error('Invalid image dimensions'));
            return;
        }

        let targetWidth = width;
        let targetHeight = height;
        if (targetWidth > maxW || targetHeight > maxH) {
            if (targetWidth / targetHeight > maxW / maxH) {
                targetHeight = Math.round((targetHeight * maxW) / targetWidth);
                targetWidth = maxW;
            } else {
                targetWidth = Math.round((targetWidth * maxH) / targetHeight);
                targetHeight = maxH;
            }
        }

        canvas.width = targetWidth;
        canvas.height = targetHeight;

        // Ensure white background so transparency in PNG doesn't turn black in JPEG
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, targetWidth, targetHeight);
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

        // Convert to JPEG at ~80% quality for optimal size & sharpness; auto-recompress if > 650 KB
        let dataUrl = canvas.toDataURL('image/jpeg', q);
        if (dataUrl.length > 650000) {
            dataUrl = canvas.toDataURL('image/jpeg', 0.6);
        }
        callback(dataUrl);
    }

    if (source instanceof HTMLVideoElement) {
        let vWidth = source.videoWidth || 640;
        let vHeight = source.videoHeight || 480;
        let cropSize = Math.min(vWidth, vHeight);
        let startX = (vWidth - cropSize) / 2;
        let startY = (vHeight - cropSize) / 2;

        let outDim = Math.min(maxW, cropSize);
        canvas.width = outDim;
        canvas.height = outDim;

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, outDim, outDim);
        ctx.drawImage(source, startX, startY, cropSize, cropSize, 0, 0, outDim, outDim);

        const dataUrl = canvas.toDataURL('image/jpeg', q);
        callback(dataUrl);
    } else if (source instanceof File || source instanceof Blob) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const img = new Image();
            img.onload = () => processImg(img);
            img.onerror = () => callback(e.target.result);
            img.src = e.target.result;
        };
        reader.onerror = () => callback(null, new Error('Failed to read file'));
        reader.readAsDataURL(source);
    } else if (typeof source === 'string') {
        const img = new Image();
        img.onload = () => processImg(img);
        img.onerror = () => callback(source);
        img.src = source;
    } else {
        processImg(source);
    }
}

function optimizeImage(file, maxWidth, maxHeight, quality, callback) {
    compressAndResizeImage(file, maxWidth || 1200, maxHeight || 1200, quality || 0.8, callback);
}

async function startStudentPhotoCamera() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        showToast('Camera is not supported on this browser or device.', 'error');
        return;
    }

    const container = document.getElementById('photoCameraContainer');
    const video = document.getElementById('photoCameraVideo');
    const placeholder = document.getElementById('photoPlaceholder');
    const previewImg = document.getElementById('photoPreviewImg');

    stopStudentPhotoCamera();

    if (placeholder) placeholder.style.display = 'none';
    if (previewImg) previewImg.style.display = 'none';
    if (container) container.style.display = 'block';

    try {
        const constraints = {
            video: {
                facingMode: studentPhotoCameraFacing,
                width: { ideal: 720 },
                height: { ideal: 720 }
            },
            audio: false
        };

        let stream;
        try {
            stream = await navigator.mediaDevices.getUserMedia(constraints);
        } catch(fallbackErr) {
            stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        }

        studentPhotoCameraStream = stream;
        if (video) {
            video.srcObject = stream;
            video.play().catch(e => console.warn('Video play interrupted:', e));
        }
    } catch(err) {
        console.error('Camera access error:', err);
        stopStudentPhotoCamera();
        showToast('Unable to access camera: ' + (err.message || 'Permission denied or device not found.'), 'error');
    }
}

function stopStudentPhotoCamera() {
    if (studentPhotoCameraStream) {
        try {
            studentPhotoCameraStream.getTracks().forEach(track => track.stop());
        } catch(e) {}
        studentPhotoCameraStream = null;
    }

    const video = document.getElementById('photoCameraVideo');
    if (video) video.srcObject = null;

    const container = document.getElementById('photoCameraContainer');
    if (container) container.style.display = 'none';

    const hidden = document.getElementById('studentPhoto');
    const previewImg = document.getElementById('photoPreviewImg');
    const placeholder = document.getElementById('photoPlaceholder');

    if (hidden && hidden.value) {
        if (previewImg) previewImg.style.display = 'block';
        if (placeholder) placeholder.style.display = 'none';
    } else {
        if (previewImg) previewImg.style.display = 'none';
        if (placeholder) placeholder.style.display = 'flex';
    }
}

function switchStudentCameraFacing() {
    studentPhotoCameraFacing = (studentPhotoCameraFacing === 'user') ? 'environment' : 'user';
    startStudentPhotoCamera();
}

function captureStudentPhoto() {
    const video = document.getElementById('photoCameraVideo');
    if (!video || !studentPhotoCameraStream) {
        showToast('Camera is not active.', 'warning');
        return;
    }

    const spinner = document.getElementById('photoLoadingSpinner');
    const indicator = document.getElementById('photoUploadingIndicator');
    const progressFill = document.getElementById('photoProgressFill');

    if (spinner) spinner.style.display = 'flex';
    if (indicator) indicator.style.display = 'block';
    if (progressFill) progressFill.style.width = '50%';

    compressAndResizeImage(video, 400, 400, 0.82, function(dataUrl) {
        stopStudentPhotoCamera();
        if (progressFill) progressFill.style.width = '100%';
        setTimeout(() => {
            if (spinner) spinner.style.display = 'none';
            if (indicator) indicator.style.display = 'none';
            if (progressFill) progressFill.style.width = '0%';
            setPhotoPreview(dataUrl);
            showToast('Instant photo captured & optimized successfully!', 'success');
        }, 200);
    });
}

function retakeStudentPhoto() {
    startStudentPhotoCamera();
}

function setPhotoPreview(dataUrl) {
    if (!isValidPhotoString(dataUrl)) {
        removeCurrentPhoto(false);
        return;
    }
    const hidden = document.getElementById('studentPhoto');
    if (hidden) hidden.value = dataUrl;

    const img = document.getElementById('photoPreviewImg');
    const placeholder = document.getElementById('photoPlaceholder');
    const badge = document.getElementById('photoUploadedBadge');
    const viewBtn = document.getElementById('btnPreviewPhoto');
    const retakeBtn = document.getElementById('btnRetakePhoto');
    const removeBtn = document.getElementById('btnRemovePhoto');
    const spinner = document.getElementById('photoLoadingSpinner');
    const indicator = document.getElementById('photoUploadingIndicator');

    if (spinner) spinner.style.display = 'none';
    if (indicator) indicator.style.display = 'none';

    if (img) {
        img.onerror = function() {
            this.style.display = 'none';
            if (placeholder) placeholder.style.display = 'flex';
        };
        img.src = resolveAssetUrl(dataUrl);
        img.style.display = 'block';
    }
    if (placeholder) placeholder.style.display = 'none';
    if (badge) badge.style.display = 'flex';
    if (viewBtn) viewBtn.style.display = 'inline-flex';
    if (retakeBtn) retakeBtn.style.display = 'inline-flex';
    if (removeBtn) removeBtn.style.display = 'inline-flex';
}

function removeCurrentPhoto(showFeedback = true) {
    if (typeof stopStudentPhotoCamera === 'function') stopStudentPhotoCamera();

    const hidden = document.getElementById('studentPhoto');
    const input = document.getElementById('studentPhotoInput');
    const img = document.getElementById('photoPreviewImg');
    const placeholder = document.getElementById('photoPlaceholder');
    const badge = document.getElementById('photoUploadedBadge');
    const viewBtn = document.getElementById('btnPreviewPhoto');
    const retakeBtn = document.getElementById('btnRetakePhoto');
    const removeBtn = document.getElementById('btnRemovePhoto');
    const spinner = document.getElementById('photoLoadingSpinner');
    const indicator = document.getElementById('photoUploadingIndicator');

    if (hidden) hidden.value = '';
    if (input) input.value = '';
    if (img) {
        img.src = '';
        img.style.display = 'none';
    }
    if (placeholder) placeholder.style.display = 'flex';
    if (badge) badge.style.display = 'none';
    if (viewBtn) viewBtn.style.display = 'none';
    if (retakeBtn) retakeBtn.style.display = 'none';
    if (removeBtn) removeBtn.style.display = 'none';
    if (spinner) spinner.style.display = 'none';
    if (indicator) indicator.style.display = 'none';

    if (showFeedback) {
        try {
            const editId = document.getElementById('editStudentId')?.value;
            if (editId) {
                const s = findStudent(editId);
                if (s) {
                    markPhotoDeleted(s);
                    enforceDeletedPhoto(s);
                    saveStudents({ immediate: true });
                }
            }
        } catch(e) {}
        showToast('Student photo removed.', 'info');
    }
}

function previewCurrentPhoto() {
    const photo = document.getElementById('studentPhoto')?.value;
    if (!photo) {
        showToast('No photo uploaded to preview.', 'warning');
        return;
    }
    viewDocumentInModal('Student Profile Photo', 'Official Identification Picture', {
        data: photo,
        name: 'student_photo.jpg',
        type: 'image/jpeg'
    });
}

function initPhotoUpload() {
    const input = document.getElementById('studentPhotoInput');
    const card = document.getElementById('photoUploaderCard');
    const indicator = document.getElementById('photoUploadingIndicator');
    const progressFill = document.getElementById('photoProgressFill');
    const spinner = document.getElementById('photoLoadingSpinner');
    const removeBtn = document.getElementById('btnRemovePhoto');

    function processPhoto(file) {
        if (!file) return;
        if (!file.type.startsWith('image/')) {
            showToast('Please upload an image file (JPG, PNG, WebP).', 'warning');
            return;
        }

        if (spinner) spinner.style.display = 'flex';
        if (indicator) indicator.style.display = 'block';
        if (progressFill) progressFill.style.width = '35%';

        optimizeImage(file, 400, 400, 0.82, function(dataUrl) {
            if (progressFill) progressFill.style.width = '100%';
            setTimeout(() => {
                if (spinner) spinner.style.display = 'none';
                if (indicator) indicator.style.display = 'none';
                if (progressFill) progressFill.style.width = '0%';
                setPhotoPreview(dataUrl);
                showToast('Student photo uploaded & compressed successfully!', 'success');
            }, 250);
        });
    }

    if (input) {
        input.onchange = function(e) {
            const file = e.target.files[0];
            if (file) processPhoto(file);
        };
    }

    if (card) {
        card.ondragover = function(e) {
            e.preventDefault();
            card.classList.add('drag-active');
        };
        card.ondragleave = function(e) {
            e.preventDefault();
            card.classList.remove('drag-active');
        };
        card.ondrop = function(e) {
            e.preventDefault();
            card.classList.remove('drag-active');
            if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                processPhoto(e.dataTransfer.files[0]);
            }
        };
    }

    if (removeBtn) {
        removeBtn.onclick = function() {
            removeCurrentPhoto(true);
        };
    }
}

function validateDocumentFile(file, inputEl) {
    if (!file) return false;

    const fileName = file.name || '';
    const fileType = (file.type || '').toLowerCase();
    const hasPdfExt = fileName.toLowerCase().endsWith('.pdf');
    const isPdfMime = fileType === 'application/pdf' || fileType.includes('pdf') || (!fileType && hasPdfExt);
    const isPdf = hasPdfExt && isPdfMime;
    const isUnderLimit = typeof file.size === 'number' && file.size <= 3 * 1024 * 1024;

    if (!isPdf || !isUnderLimit) {
        if (inputEl) {
            try { inputEl.value = ''; } catch(e) {}
        }
        showToast('File rejected: Only PDF files up to 3 MB are allowed for cloud sync.', 'error');
        return false;
    }
    return true;
}
window.validateDocumentFile = validateDocumentFile;

function toggleEscDocFields(isEsc) {
    const annexD = document.getElementById('escAnnexDCardUploader');
    const annexF = document.getElementById('escAnnexFCardUploader');
    const displayStyle = isEsc ? 'block' : 'none';
    if (annexD) annexD.style.display = displayStyle;
    if (annexF) annexF.style.display = displayStyle;
}
window.toggleEscDocFields = toggleEscDocFields;

function setDocCardState(type, doc) {
    const dataEl = document.getElementById(`${type}DocData`);
    const nameEl = document.getElementById(`${type}DocName`);
    const typeEl = document.getElementById(`${type}DocType`);
    const sizeEl = document.getElementById(`${type}DocSize`);
    const dateEl = document.getElementById(`${type}DocDate`);

    if (dataEl) dataEl.value = doc.data || '';
    if (nameEl) nameEl.value = doc.name || 'Document.pdf';
    if (typeEl) typeEl.value = doc.type || 'application/pdf';
    if (sizeEl) sizeEl.value = doc.size || 'Attached';
    if (dateEl) dateEl.value = doc.date || '';

    const dropzone = document.getElementById(`${type}Dropzone`);
    const fileCard = document.getElementById(`${type}FileCard`);
    const fileNameDisplay = document.getElementById(`${type}FileNameDisplay`);
    const fileSizeDisplay = document.getElementById(`${type}FileSizeDisplay`);
    const uploadTimeDisplay = document.getElementById(`${type}UploadTimeDisplay`);
    const iconDisplay = document.getElementById(`${type}IconDisplay`);

    if (dropzone) dropzone.style.display = 'none';
    if (fileCard) fileCard.style.display = 'block';
    if (fileNameDisplay) fileNameDisplay.textContent = doc.name || 'Document on file';
    if (fileSizeDisplay) fileSizeDisplay.textContent = doc.size || 'Attached';
    if (uploadTimeDisplay) uploadTimeDisplay.textContent = doc.date ? ('Uploaded ' + formatDate(doc.date)) : 'On File';

    if (iconDisplay) {
        const isPdf = (doc.type && doc.type.includes('pdf')) || (doc.name && doc.name.toLowerCase().endsWith('.pdf'));
        iconDisplay.className = isPdf ? 'fas fa-file-pdf' : 'fas fa-file-image';
        iconDisplay.style.color = isPdf ? '#ef4444' : '#3b82f6';
    }
}

function removeCurrentDoc(type, showFeedback = true) {
    const dataEl = document.getElementById(`${type}DocData`);
    const nameEl = document.getElementById(`${type}DocName`);
    const typeEl = document.getElementById(`${type}DocType`);
    const sizeEl = document.getElementById(`${type}DocSize`);
    const dateEl = document.getElementById(`${type}DocDate`);
    const fileInput = document.getElementById(`${type}FileInput`);

    if (dataEl) dataEl.value = '';
    if (nameEl) nameEl.value = '';
    if (typeEl) typeEl.value = '';
    if (sizeEl) sizeEl.value = '';
    if (dateEl) dateEl.value = '';
    if (fileInput) fileInput.value = '';

    const dropzone = document.getElementById(`${type}Dropzone`);
    const fileCard = document.getElementById(`${type}FileCard`);
    const indicator = document.getElementById(`${type}UploadingIndicator`);

    if (dropzone) dropzone.style.display = 'block';
    if (fileCard) fileCard.style.display = 'none';
    if (indicator) indicator.style.display = 'none';

    if (showFeedback) showToast('Document removed.', 'info');
}

function previewCurrentDoc(type) {
    const data = document.getElementById(`${type}DocData`)?.value;
    const name = document.getElementById(`${type}DocName`)?.value || 'Document';
    const docType = document.getElementById(`${type}DocType`)?.value || 'application/pdf';

    if (!data) {
        showToast('No document file attached.', 'warning');
        return;
    }

    const titles = {
        birthCert: 'PSA / NSO Birth Certificate',
        tor: 'Transcript of Records (SF10 / Form 137)',
        card: 'Student Report Card (SF9 / Form 138)',
        escAnnexD: 'ESC Application Form - Annex D',
        escAnnexF: "Affidavit of Family’s Financial Capacity - Annex F"
    };

    viewDocumentInModal(titles[type] || 'Document Preview', name, {
        data: data,
        name: name,
        type: docType
    });
}

function initDocUploads() {
    ['birthCert', 'tor', 'card', 'escAnnexD', 'escAnnexF'].forEach(type => {
        const fileInput = document.getElementById(`${type}FileInput`);
        const dropzone = document.getElementById(`${type}Dropzone`);
        const indicator = document.getElementById(`${type}UploadingIndicator`);
        const progressFill = document.getElementById(`${type}ProgressFill`);

        function processFile(file) {
            if (!file) return;

            // Strict validation: .pdf only and max 5 MB
            if (!validateDocumentFile(file, fileInput)) {
                return;
            }

            if (indicator) indicator.style.display = 'block';
            if (progressFill) progressFill.style.width = '30%';

            const reader = new FileReader();
            reader.onload = function(e) {
                if (progressFill) progressFill.style.width = '100%';
                setTimeout(() => {
                    if (indicator) indicator.style.display = 'none';
                    if (progressFill) progressFill.style.width = '0%';
                    setDocCardState(type, {
                        data: e.target.result,
                        name: file.name,
                        type: 'application/pdf',
                        size: formatBytes(file.size),
                        date: new Date().toISOString()
                    });
                    showToast(`${file.name} uploaded successfully!`, 'success');
                }, 250);
            };
            reader.onerror = function() {
                if (indicator) indicator.style.display = 'none';
                if (progressFill) progressFill.style.width = '0%';
                if (fileInput) fileInput.value = '';
                showToast('Failed to read the file. Please try again.', 'error');
            };
            reader.readAsDataURL(file);
        }

        if (fileInput) {
            fileInput.onchange = function(e) {
                const file = e.target.files && e.target.files[0];
                if (file) processFile(file);
            };
        }

        if (dropzone) {
            dropzone.ondragover = function(e) {
                e.preventDefault();
                dropzone.classList.add('drag-active');
            };
            dropzone.ondragleave = function(e) {
                e.preventDefault();
                dropzone.classList.remove('drag-active');
            };
            dropzone.ondrop = function(e) {
                e.preventDefault();
                dropzone.classList.remove('drag-active');
                if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                    processFile(e.dataTransfer.files[0]);
                }
            };
        }
    });
}

// Student E-Signature Drawing & Upload
let isDrawingSig = false;
let sigHasStrokes = false;
let isSigLocked = false;

function lockSignaturePad(locked = true) {
    isSigLocked = !!locked;
    const canvas = document.getElementById('signaturePad');
    const container = document.getElementById('sigCanvasContainer');
    const overlay = document.getElementById('sigLockedOverlay');
    const statusTag = document.getElementById('sigStatusTag');
    const saveBtn = document.getElementById('btnSaveSig');

    if (canvas) {
        if (isSigLocked) {
            canvas.classList.add('sig-pad-locked');
            canvas.style.cursor = 'not-allowed';
        } else {
            canvas.classList.remove('sig-pad-locked');
            canvas.style.cursor = 'crosshair';
        }
    }
    if (container) {
        if (isSigLocked) {
            container.classList.add('is-locked');
        } else {
            container.classList.remove('is-locked');
        }
    }
    if (overlay) {
        overlay.style.display = isSigLocked ? 'flex' : 'none';
    }
    if (isSigLocked) {
        if (statusTag) {
            statusTag.classList.add('signed');
            statusTag.innerHTML = '<i class="fas fa-lock" style="color:#16a34a;"></i> Signature on record (Locked)';
        }
        if (saveBtn) {
            saveBtn.innerHTML = '<i class="fas fa-check"></i> Signature Saved';
            saveBtn.classList.remove('btn-primary');
            saveBtn.classList.add('btn-secondary');
            saveBtn.disabled = true;
            saveBtn.style.opacity = '0.7';
            saveBtn.style.cursor = 'not-allowed';
        }
    } else {
        if (saveBtn) {
            saveBtn.innerHTML = '<i class="fas fa-save"></i> Save Signature';
            saveBtn.classList.remove('btn-secondary');
            saveBtn.classList.add('btn-primary');
            saveBtn.disabled = false;
            saveBtn.style.opacity = '1';
            saveBtn.style.cursor = 'pointer';
        }
    }
}

function saveSignaturePad() {
    const canvas = document.getElementById('signaturePad');
    const hidden = document.getElementById('studentSignature');
    if (!sigHasStrokes && (!hidden || !hidden.value)) {
        showToast('Please draw or upload a signature first before saving.', 'warning');
        return;
    }
    if (canvas && sigHasStrokes) {
        let sigDataUrl = canvas.toDataURL('image/png');
        if (sigDataUrl.length > 180000) {
            const webpUrl = canvas.toDataURL('image/webp', 0.85);
            if (webpUrl && webpUrl.startsWith('data:image/webp') && webpUrl.length < sigDataUrl.length) {
                sigDataUrl = webpUrl;
            }
        }
        if (hidden) hidden.value = sigDataUrl;
    }
    lockSignaturePad(true);
    const viewBtn = document.getElementById('btnViewSig');
    const removeBtn = document.getElementById('btnRemoveSig');
    const badge = document.getElementById('sigUploadedBadge');
    if (viewBtn) viewBtn.style.display = 'inline-flex';
    if (removeBtn) removeBtn.style.display = 'inline-flex';
    if (badge) badge.style.display = 'flex';
    showToast('Signature saved on record. Pad locked.', 'success');
}

function setSignatureState(dataUrl) {
    const hidden = document.getElementById('studentSignature');
    if (hidden) hidden.value = dataUrl;

    const canvas = document.getElementById('signaturePad');
    const prompt = document.getElementById('sigPrompt');
    const viewBtn = document.getElementById('btnViewSig');
    const removeBtn = document.getElementById('btnRemoveSig');
    const badge = document.getElementById('sigUploadedBadge');
    const statusTag = document.getElementById('sigStatusTag');

    if (prompt) prompt.style.display = 'none';
    if (viewBtn) viewBtn.style.display = 'inline-flex';
    if (removeBtn) removeBtn.style.display = 'inline-flex';
    if (badge) badge.style.display = 'flex';

    if (canvas && dataUrl) {
        const ctx = canvas.getContext('2d');
        const img = new Image();
        img.onload = function() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            const scale = Math.min((canvas.width - 20) / img.width, (canvas.height - 20) / img.height, 1);
            const w = img.width * scale;
            const h = img.height * scale;
            const x = (canvas.width - w) / 2;
            const y = (canvas.height - h) / 2;
            ctx.drawImage(img, x, y, w, h);
            sigHasStrokes = true;
            lockSignaturePad(true);
        };
        img.src = dataUrl;
    } else {
        lockSignaturePad(true);
    }
}

function clearSignaturePad(showFeedback = true) {
    const canvas = document.getElementById('signaturePad');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    sigHasStrokes = false;
    isDrawingSig = false;

    const hidden = document.getElementById('studentSignature');
    if (hidden) hidden.value = '';

    const sigInput = document.getElementById('sigImgFileInput');
    if (sigInput) sigInput.value = '';

    const prompt = document.getElementById('sigPrompt');
    if (prompt) prompt.style.display = 'flex';

    const viewBtn = document.getElementById('btnViewSig');
    if (viewBtn) viewBtn.style.display = 'none';

    const removeBtn = document.getElementById('btnRemoveSig');
    if (removeBtn) removeBtn.style.display = 'none';

    const badge = document.getElementById('sigUploadedBadge');
    if (badge) badge.style.display = 'none';

    const statusTag = document.getElementById('sigStatusTag');
    if (statusTag) {
        statusTag.classList.remove('signed');
        statusTag.innerHTML = '<i class="fas fa-pen"></i> No signature yet';
    }

    lockSignaturePad(false);

    if (showFeedback) showToast('Signature cleared. Pad unlocked for drawing.', 'info');
}

function removeCurrentSig() {
    clearSignaturePad(true);
}

function previewCurrentSig() {
    const sig = document.getElementById('studentSignature')?.value;
    if (!sig) {
        showToast('No signature to preview.', 'warning');
        return;
    }
    viewDocumentInModal('Student E-Signature', 'Digital Signature Record', {
        data: sig,
        name: 'student_signature.png',
        type: 'image/png'
    });
}

function initSignaturePad() {
    const canvas = document.getElementById('signaturePad');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');

    function getPos(e) {
        const rect = canvas.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        return {
            x: (clientX - rect.left) * scaleX,
            y: (clientY - rect.top) * scaleY
        };
    }

    function startDrawing(e) {
        if (isSigLocked) {
            if (e && e.cancelable) e.preventDefault();
            showToast('Signature is saved and locked. Press "Clear Pad" to sign again.', 'info');
            return;
        }
        if (e.touches) e.preventDefault();
        isDrawingSig = true;
        const pos = getPos(e);
        ctx.beginPath();
        ctx.moveTo(pos.x, pos.y);
        ctx.lineWidth = 2.5;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = '#0f172a';
    }

    function draw(e) {
        if (!isDrawingSig || isSigLocked) return;
        if (e.touches) e.preventDefault();
        const pos = getPos(e);
        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();

        if (!sigHasStrokes) {
            sigHasStrokes = true;
            const prompt = document.getElementById('sigPrompt');
            if (prompt) prompt.style.display = 'none';
            const viewBtn = document.getElementById('btnViewSig');
            if (viewBtn) viewBtn.style.display = 'inline-flex';
            const removeBtn = document.getElementById('btnRemoveSig');
            if (removeBtn) removeBtn.style.display = 'inline-flex';
            const statusTag = document.getElementById('sigStatusTag');
            if (statusTag) statusTag.innerHTML = '<i class="fas fa-pencil-alt" style="color:#2563eb;"></i> Drawing signature...';
        }
    }

    function stopDrawing(e) {
        if (!isDrawingSig) return;
        isDrawingSig = false;
        const hidden = document.getElementById('studentSignature');
        if (hidden && sigHasStrokes) {
            hidden.value = canvas.toDataURL('image/png');
        }
        if (sigHasStrokes && !isSigLocked) {
            const statusTag = document.getElementById('sigStatusTag');
            if (statusTag) statusTag.innerHTML = '<i class="fas fa-pen-fancy" style="color:#2563eb;"></i> Signature drawn (Click Save)';
        }
    }

    canvas.onmousedown = startDrawing;
    canvas.onmousemove = draw;
    canvas.onmouseup = stopDrawing;
    canvas.onmouseleave = stopDrawing;

    canvas.addEventListener('touchstart', startDrawing, { passive: false });
    canvas.addEventListener('touchmove', draw, { passive: false });
    canvas.addEventListener('touchend', stopDrawing, { passive: false });

    const sigInput = document.getElementById('sigImgFileInput');
    if (sigInput) {
        sigInput.onchange = function(e) {
            const file = e.target.files[0];
            if (!file) return;
            if (!file.type.startsWith('image/')) {
                showToast('Please upload a valid image file for the signature.', 'warning');
                return;
            }

            const indicator = document.getElementById('sigUploadingIndicator');
            const progressFill = document.getElementById('sigProgressFill');
            if (indicator) indicator.style.display = 'block';
            if (progressFill) progressFill.style.width = '30%';

            optimizeImage(file, 600, 250, 0.9, function(dataUrl) {
                if (progressFill) progressFill.style.width = '100%';
                setTimeout(() => {
                    if (indicator) indicator.style.display = 'none';
                    if (progressFill) progressFill.style.width = '0%';
                    setSignatureState(dataUrl);
                    showToast('Signature image uploaded successfully.', 'success');
                }, 200);
            });
        };
    }
}

// ======================== AUTOMATIC EMAIL ALERTS (NODEMAILER / GMAIL SMTP) ========================

let _lastAlertEmailTimestamp = 0;
let _lastAlertEmailKey = '';

async function sendNewDataEmailAlert(payload) {
    if (!payload) return;
    try {
        _lastAlertEmailTimestamp = Date.now();
        if (payload.title) {
            _lastAlertEmailKey = `${payload.category || ''}|${payload.title}|${payload.action || ''}`;
        }
        const currentUser = (typeof getCurrentUser === 'function') ? getCurrentUser() : null;
        let submittedBy = 'Authorized User';
        if (currentUser) {
            const roleName = currentUser.name || currentUser.username || 'Staff';
            const roleTitle = currentUser.role || 'System Encoder';
            submittedBy = `${roleName} (${roleTitle})`;
        }

        const now = new Date();
        const submittedAt = now.toLocaleString('en-PH', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true
        });

        const alertData = {
            category: payload.category || 'School Registry',
            action: payload.action || 'New Data Encoded',
            title: payload.title || 'Record Entry',
            submittedAt: submittedAt,
            submittedBy: submittedBy,
            details: payload.details || {}
        };

        // Determine API URL based on protocol (Vercel / standard HTTP or local file)
        let apiUrl = '/api/send-alert';
        if (typeof window !== 'undefined' && window.location && window.location.protocol === 'file:') {
            apiUrl = 'http://localhost:3000/api/send-alert';
        }

        console.log(`[Email Alert] Sending instant email notification to ADMIN_EMAIL for: ${alertData.title}`);

        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(alertData)
        });

        if (response.ok) {
            const result = await response.json();
            console.log('[Email Alert] Email successfully dispatched via Gmail SMTP:', result);
        } else {
            const errRes = await response.json().catch(() => ({}));
            console.warn('[Email Alert] Alert service responded with status', response.status, errRes);
        }
    } catch (err) {
        // Log cleanly to console; never disrupt or crash the app's core saving workflow
        console.warn('[Email Alert] Could not reach email alert service:', err.message);
    }
}
window.sendNewDataEmailAlert = sendNewDataEmailAlert;

// ======================== FORM SUBMISSION ========================

function initForm() {
    initPhotoUpload();
    initDocUploads();
    initSignaturePad();

    const form = document.getElementById('studentForm');
    if (!form) return;

    ['lastName', 'firstName', 'middleName'].forEach(fieldId => {
        const el = document.getElementById(fieldId);
        if (el && !el.dataset.upperBound) {
            el.dataset.upperBound = '1';
            el.addEventListener('input', () => {
                const start = el.selectionStart;
                const end = el.selectionEnd;
                const upper = el.value.toUpperCase();
                if (el.value !== upper) {
                    el.value = upper;
                    try {
                        if (typeof start === 'number' && typeof end === 'number') {
                            el.setSelectionRange(start, end);
                        }
                    } catch (e) {}
                }
            });
        }
    });

    const dobInput = document.getElementById('dateOfBirth');
    if (dobInput) {
        dobInput.addEventListener('change', () => {
            const dob = new Date(dobInput.value);
            if (!isNaN(dob)) {
                const today = new Date();
                let age = today.getFullYear() - dob.getFullYear();
                const m = today.getMonth() - dob.getMonth();
                if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--;
                const ageInput = document.getElementById('age');
                if (ageInput) ageInput.value = Math.max(0, age);
            }
        });
    }

    const discSelect = document.getElementById('isDiscounted');
    if (discSelect) {
        discSelect.addEventListener('change', () => {
            const group = document.getElementById('discountAmountGroup');
            if (group) group.style.display = (discSelect.value === 'YES') ? 'block' : 'none';
        });
    }

    const escSelect = document.getElementById('escGrantee');
    if (escSelect) {
        escSelect.addEventListener('change', () => {
            const isEsc = (escSelect.value === 'YES');
            const escGroup = document.getElementById('escNumberGroup');
            if (escGroup) escGroup.style.display = isEsc ? 'block' : 'none';
            toggleEscDocFields(isEsc);

            if (isEsc) {
                if (discSelect) discSelect.value = 'YES';
                const group = document.getElementById('discountAmountGroup');
                if (group) group.style.display = 'block';
                const discAmtInput = document.getElementById('discountAmount');
                if (discAmtInput && (!discAmtInput.value || Number(discAmtInput.value) === 0)) {
                    discAmtInput.value = 9000;
                }
            }
        });
    }

    let isSubmittingStudentForm = false;
    form.onsubmit = (e) => {
        if (e && typeof e.preventDefault === 'function') e.preventDefault();
        if (guardAuditorReadOnly('enrolling or editing students')) return false;
        if (isSubmittingStudentForm) return false;
        isSubmittingStudentForm = true;
        const submitBtnEl = document.getElementById('btnSubmitForm');
        if (submitBtnEl) submitBtnEl.disabled = true;
        try {
            const lrnEl = document.getElementById('lrn');
            const lrnVal = (lrnEl ? lrnEl.value : '').trim();
            const lastName = (document.getElementById('lastName')?.value || '').trim().toUpperCase();
            const firstName = (document.getElementById('firstName')?.value || '').trim().toUpperCase();
            const gradeLevel = document.getElementById('gradeLevel')?.value || '7';
            const section = (document.getElementById('section')?.value || (GRADE_SECTIONS[document.getElementById('gradeLevel')?.value] || 'Jade')).trim();

            if (!lrnVal || !lastName || !firstName) {
                showToast('Please fill out LRN, Last Name, and First Name.', 'error');
                return false;
            }

            const editId = (document.getElementById('editStudentId')?.value || '').trim();
            let targetStudent = null;
            let index = -1;

            if (editId) {
                targetStudent = findStudent(editId);
                if (targetStudent) {
                    index = students.indexOf(targetStudent);
                }
            }

            // Resilient fallback: If editStudentId was not set or mismatched, verify via form state and LRN
            if (index === -1) {
                const btnSubmit = document.getElementById('btnSubmitForm');
                const isEditMode = (btnSubmit && btnSubmit.textContent.includes('Update')) || 
                                   (document.getElementById('formTitle')?.textContent.includes('Edit'));
                if (isEditMode && lrnVal) {
                    targetStudent = findStudent(lrnVal);
                    if (targetStudent) {
                        index = students.indexOf(targetStudent);
                    }
                }
            }

            if (index !== -1 && targetStudent) {
                const prev = students[index];
                const formData = collectFormData();
                if (prev.isJhsFinisher && !formData.isJhsFinisher && String(formData.gradeLevel) === '10' && ['graduated', 'completed', 'alumni'].includes((formData.enrollmentStatus || '').toLowerCase())) {
                    formData.isJhsFinisher = true;
                    formData.completionSchoolYear = prev.completionSchoolYear || formData.schoolYear;
                }
                const updated = normalizeStudentNames({ ...prev, ...formData, id: prev.id, dateModified: new Date().toISOString() });
                students[index] = updated;
                if (updated.photo) {
                    unmarkPhotoDeleted(updated);
                    persistStudentPhoto(updated, updated.photo);
                } else {
                    delete updated.blobPhoto;
                    delete updated.photoKey;
                    delete updated._photoUpdatedAt;
                    if (prev.photo || prev.blobPhoto || isPhotoDeleted(prev)) {
                        markPhotoDeleted(updated);
                    }
                }
                enforceDeletedPhoto(updated);
                if (updated.birthCertDoc) {
                    persistStudentDoc(updated, 'birthcert', updated.birthCertDoc);
                } else if (prev.birthCertDoc) {
                    markDocDeleted(updated, 'birthcert');
                }

                if (updated.torDoc) {
                    persistStudentDoc(updated, 'tor', updated.torDoc);
                } else if (prev.torDoc) {
                    markDocDeleted(updated, 'tor');
                }

                if (updated.studentCardDoc) {
                    persistStudentDoc(updated, 'card', updated.studentCardDoc);
                } else if (prev.studentCardDoc) {
                    markDocDeleted(updated, 'card');
                }

                if (updated.escAnnexDDoc) {
                    persistStudentDoc(updated, 'escannexd', updated.escAnnexDDoc);
                } else if (prev.escAnnexDDoc) {
                    markDocDeleted(updated, 'escannexd');
                }

                if (updated.escAnnexFDoc) {
                    persistStudentDoc(updated, 'escannexf', updated.escAnnexFDoc);
                } else if (prev.escAnnexFDoc) {
                    markDocDeleted(updated, 'escannexf');
                }

                if (updated.signature) {
                    persistStudentDoc(updated, 'signature', { data: updated.signature, name: 'signature.png', type: 'image/png', size: 'Attached', dateUploaded: new Date().toISOString() });
                } else if (prev.signature) {
                    markDocDeleted(updated, 'signature');
                }

                enforceDeletedDocs(updated);
                saveStudents({ immediate: true });
                if (updated.signature) {
                    lockSignaturePad(true);
                }
                showToast('Student record updated successfully!', 'success');
                if (typeof logActivity === 'function') {
                    try { logActivity('Student Updated', `Updated profile records for ${updated.lastName}, ${updated.firstName} (LRN: ${updated.lrn})`, updated); } catch(e){}
                }

                // Instant email notification to ADMIN_EMAIL via nodemailer
                try {
                    sendNewDataEmailAlert({
                        category: 'Student Information System',
                        action: 'Student Record Updated',
                        title: `${updated.lastName}, ${updated.firstName} (LRN: ${updated.lrn})`,
                        details: {
                            'Student LRN': updated.lrn,
                            'Full Name': `${updated.lastName}, ${updated.firstName} ${updated.middleName || ''} ${updated.extension || ''}`.trim(),
                            'Grade Level': `Grade ${updated.gradeLevel}`,
                            'Section': updated.section || 'N/A',
                            'School Year': updated.schoolYear || currentSchoolYear || '2026-2027',
                            'Enrollment Status': updated.enrollmentStatus || 'Active',
                            'Gender': updated.gender || 'N/A',
                            'Date of Birth': updated.dateOfBirth || 'N/A',
                            'Age': updated.age || 'N/A',
                            'Permanent Address': updated.address || 'N/A',
                            'Contact Number': updated.contactNumber || 'N/A',
                            'Email Address': updated.email || 'N/A',
                            'Mother Name': updated.motherName || 'N/A',
                            'Father Name': updated.fatherName || 'N/A',
                            'Guardian Name': updated.guardianName || 'N/A',
                            'Guardian Contact': updated.guardianContact || 'N/A',
                            'Assessed Base Tuition': updated.tuitionFee,
                            'Discount Status': updated.isDiscounted === 'YES' ? `Yes (₱${updated.discountAmount})` : 'None',
                            'Net Assessed Tuition': updated.netTuition,
                            'ESC Grantee': updated.escGrantee || 'NO',
                            'ESC Number': updated.escNumber || 'N/A'
                        }
                    });
                } catch(e) {}

                // Reset form state for next use and return to All Students tab
                try { resetForm(); } catch(e) {}
                try { refreshAll(); } catch(e) {}
                navigateTo('students');
                return false;
            } else if (editId) {
                showToast('Student record not found for update.', 'error');
                return false;
            } else {
                const newStudent = { ...collectFormData(), id: generateId(), dateCreated: new Date().toISOString(), dateModified: new Date().toISOString() };
                students.unshift(newStudent);
                if (newStudent.photo) persistStudentPhoto(newStudent, newStudent.photo);
                if (newStudent.birthCertDoc) persistStudentDoc(newStudent, 'birthcert', newStudent.birthCertDoc);
                if (newStudent.torDoc) persistStudentDoc(newStudent, 'tor', newStudent.torDoc);
                if (newStudent.studentCardDoc) persistStudentDoc(newStudent, 'card', newStudent.studentCardDoc);
                if (newStudent.escAnnexDDoc) persistStudentDoc(newStudent, 'escannexd', newStudent.escAnnexDDoc);
                if (newStudent.escAnnexFDoc) persistStudentDoc(newStudent, 'escannexf', newStudent.escAnnexFDoc);
                if (newStudent.signature) persistStudentDoc(newStudent, 'signature', { data: newStudent.signature, name: 'signature.png', type: 'image/png', size: 'Attached', dateUploaded: new Date().toISOString() });
                saveStudents({ immediate: true });
                showToast(`Student ${newStudent.firstName} ${newStudent.lastName} enrolled successfully! Generated dedicated Mobile QR Pass.`, 'success');
                if (typeof logActivity === 'function') {
                    logActivity('Student Enrolled', `New student ${newStudent.firstName} ${newStudent.lastName} (LRN: ${newStudent.lrn}) enrolled in Grade ${newStudent.gradeLevel} - ${newStudent.section || 'General'}`, newStudent);
                }

                // Instant email notification to ADMIN_EMAIL via nodemailer
                sendNewDataEmailAlert({
                    category: 'Student Information System',
                    action: 'New Student Enrolled',
                    title: `${newStudent.lastName}, ${newStudent.firstName} (LRN: ${newStudent.lrn})`,
                    details: {
                        'Student LRN': newStudent.lrn,
                        'Full Name': `${newStudent.lastName}, ${newStudent.firstName} ${newStudent.middleName || ''} ${newStudent.extension || ''}`.trim(),
                        'Grade Level': `Grade ${newStudent.gradeLevel}`,
                        'Section': newStudent.section || 'N/A',
                        'School Year': newStudent.schoolYear || currentSchoolYear || '2026-2027',
                        'Enrollment Status': newStudent.enrollmentStatus || 'Active',
                        'Gender': newStudent.gender || 'N/A',
                        'Date of Birth': newStudent.dateOfBirth || 'N/A',
                        'Age': newStudent.age || 'N/A',
                        'Place of Birth': newStudent.placeOfBirth || 'N/A',
                        'Religion': newStudent.religion || 'N/A',
                        'Permanent Address': newStudent.address || 'N/A',
                        'Contact Number': newStudent.contactNumber || 'N/A',
                        'Email Address': newStudent.email || 'N/A',
                        'Mother Name': newStudent.motherName || 'N/A',
                        'Mother Contact': newStudent.motherContact || 'N/A',
                        'Father Name': newStudent.fatherName || 'N/A',
                        'Father Contact': newStudent.fatherContact || 'N/A',
                        'Guardian Name': newStudent.guardianName || 'N/A',
                        'Guardian Contact': newStudent.guardianContact || 'N/A',
                        'Base Tuition Fee': newStudent.tuitionFee,
                        'Discount Applied': newStudent.isDiscounted === 'YES' ? `₱${newStudent.discountAmount}` : 'None',
                        'Net Tuition Payable': newStudent.netTuition,
                        'ESC Grantee': newStudent.escGrantee || 'NO',
                        'ESC Number': newStudent.escNumber || 'N/A',
                        'Enrolled Date': newStudent.dateCreated
                    }
                });

                resetForm();
                refreshAll();
                navigateTo('students');
                setTimeout(() => {
                    openLearnerMobilePass(newStudent.id);
                }, 300);
                return false;
            }
        } catch (err) {
            console.error('Error submitting student form:', err);
            showToast('An error occurred while saving the student record. Please try again.', 'error');
            return false;
        } finally {
            isSubmittingStudentForm = false;
            const submitBtnEl = document.getElementById('btnSubmitForm');
            if (submitBtnEl) submitBtnEl.disabled = false;
        }

        resetForm();
        refreshAll();
        navigateTo('students');
        return false;
    };
    window.handleStudentFormSubmit = form.onsubmit;
}

function collectFormData() {
    const getV = (id) => (document.getElementById(id)?.value || '').trim();
    const addrP = getV('addrProvince') || 'Batangas';
    const addrM = getV('addrMunicipality') || 'San Jose';
    const addrB = getV('addrBarangay') || 'Poblacion';
    const addrS = getV('addrStreet');
    const fullAddr = addrS ? `${addrS}, ${addrB}, ${addrM}, ${addrP}` : `${addrB}, ${addrM}, ${addrP}`;

    const birthP = getV('birthProvince') || 'Batangas';
    const birthM = getV('birthMunicipality') || 'San Jose';
    const birthB = getV('birthBarangay') || 'Poblacion';
    const fullBirth = `${birthB}, ${birthM}, ${birthP}`;

    const birthR = getV('birthRegion') || '04';
    const addrR = getV('addrRegion') || '04';

    const relVal = getV('religion');
    const relOther = getV('religionOther');
    const finalRel = (relVal === 'Other' && relOther) ? relOther : (relVal || 'Roman Catholic');

    const tuition = Number(getV('tuitionFee')) || DEFAULT_BASE_TUITION;
    const isDisc = getV('isDiscounted') || 'NO';
    const discAmt = isDisc === 'YES' ? (Number(getV('discountAmount')) || 0) : 0;
    const net = Math.max(0, tuition - discAmt);

    let photo = document.getElementById('studentPhoto')?.value || '';
    if (!isValidPhotoString(photo)) photo = '';
    const editId = document.getElementById('editStudentId')?.value;
    if (!photo && editId) {
        const existingStudent = findStudent(editId);
        if (existingStudent) {
            const candidate = isValidPhotoString(existingStudent.photo) ? existingStudent.photo : getStudentPhoto(existingStudent);
            photo = isValidPhotoString(candidate) ? candidate : '';
        }
    }
    const signature = document.getElementById('studentSignature')?.value || '';

    const bcData = document.getElementById('birthCertDocData')?.value;
    const birthCertDoc = bcData ? {
        data: bcData,
        name: document.getElementById('birthCertDocName')?.value || 'BirthCertificate.pdf',
        type: document.getElementById('birthCertDocType')?.value || 'application/pdf',
        size: document.getElementById('birthCertDocSize')?.value || 'Attached',
        date: document.getElementById('birthCertDocDate')?.value || new Date().toISOString()
    } : null;

    const torData = document.getElementById('torDocData')?.value;
    const torDoc = torData ? {
        data: torData,
        name: document.getElementById('torDocName')?.value || 'TranscriptOfRecords.pdf',
        type: document.getElementById('torDocType')?.value || 'application/pdf',
        size: document.getElementById('torDocSize')?.value || 'Attached',
        date: document.getElementById('torDocDate')?.value || new Date().toISOString()
    } : null;

    const cardData = document.getElementById('cardDocData')?.value;
    const studentCardDoc = cardData ? {
        data: cardData,
        name: document.getElementById('cardDocName')?.value || 'ReportCard.pdf',
        type: document.getElementById('cardDocType')?.value || 'application/pdf',
        size: document.getElementById('cardDocSize')?.value || 'Attached',
        date: document.getElementById('cardDocDate')?.value || new Date().toISOString()
    } : null;

    const annexDData = document.getElementById('escAnnexDDocData')?.value;
    const escAnnexDDoc = annexDData ? {
        data: annexDData,
        name: document.getElementById('escAnnexDDocName')?.value || 'ESC_Annex_D.pdf',
        type: document.getElementById('escAnnexDDocType')?.value || 'application/pdf',
        size: document.getElementById('escAnnexDDocSize')?.value || 'Attached',
        date: document.getElementById('escAnnexDDocDate')?.value || new Date().toISOString()
    } : null;

    const annexFData = document.getElementById('escAnnexFDocData')?.value;
    const escAnnexFDoc = annexFData ? {
        data: annexFData,
        name: document.getElementById('escAnnexFDocName')?.value || 'ESC_Annex_F.pdf',
        type: document.getElementById('escAnnexFDocType')?.value || 'application/pdf',
        size: document.getElementById('escAnnexFDocSize')?.value || 'Attached',
        date: document.getElementById('escAnnexFDocDate')?.value || new Date().toISOString()
    } : null;

    const enrolledGrade = getV('gradeLevel') || '7';
    const statusVal = getV('enrollmentStatus') || 'Active';
    const finisherCheck = document.getElementById('isJhsFinisher')?.checked;
    const isG10 = String(enrolledGrade) === '10';
    const isCompletedStatus = ['completed', 'graduated', 'alumni'].includes(statusVal.toLowerCase());
    const isFinisher = isG10 && (finisherCheck || isCompletedStatus);

    const formSy = (() => {
        let syVal = getV('formSchoolYear');
        if (syVal === '__custom__' || syVal === 'custom') {
            const cVal = (getV('customSchoolYear') || '').trim();
            if (cVal) {
                registerCustomSchoolYear(cVal);
                return cVal;
            }
            return currentSchoolYear || '2026-2027';
        }
        return syVal || currentSchoolYear || '2026-2027';
    })();

    return {
        lrn: getV('lrn'),
        schoolYear: formSy,
        escGrantee: getV('escGrantee') || 'NO',
        escNumber: getV('escNumber'),
        lastName: getV('lastName').toUpperCase(),
        firstName: getV('firstName').toUpperCase(),
        middleName: getV('middleName').toUpperCase(),
        suffix: getV('suffix').toUpperCase(),
        gradeLevel: getV('gradeLevel') || '7',
        section: getV('section') || (GRADE_SECTIONS[getV('gradeLevel')] || 'Jade'),
        gender: getV('gender') || 'Male',
        dateOfBirth: getV('dateOfBirth'),
        age: getV('age'),
        birthRegion: birthR,
        birthProvince: birthP,
        birthMunicipality: birthM,
        birthBarangay: birthB,
        birthPlace: fullBirth,
        religion: finalRel,
        motherTongue: getV('motherTongue') || 'Tagalog',
        enrollmentStatus: getV('enrollmentStatus') || 'Active',
        addressRegion: addrR,
        addressProvince: addrP,
        addressMunicipality: addrM,
        addressBarangay: addrB,
        addressStreet: addrS,
        address: fullAddr,
        contactNumber: getV('contactNumber'),
        email: getV('email'),
        fatherName: getV('fatherName'),
        fatherOccupation: getV('fatherOccupation'),
        fatherContact: getV('fatherContact'),
        motherName: getV('motherName'),
        motherOccupation: getV('motherOccupation'),
        motherContact: getV('motherContact'),
        guardianName: getV('guardianName'),
        guardianRelationship: getV('guardianRelationship'),
        guardianContact: getV('guardianContact'),
        emergencyName: getV('emergencyName'),
        emergencyRelation: getV('emergencyRelation') || 'Parent / Guardian',
        emergencyContact: getV('emergencyContact'),
        previousSchool: getV('previousSchool'),
        previousSchoolAddress: getV('previousSchoolAddress'),
        remarks: getV('remarks'),
        tuitionFee: tuition,
        isDiscounted: isDisc,
        discountAmount: discAmt,
        remainingBalance: net,
        totalPaid: 0,
        payments: [],
        photo: photo,
        signature: signature,
        birthCertDoc: birthCertDoc,
        torDoc: torDoc,
        studentCardDoc: studentCardDoc,
        escAnnexDDoc: escAnnexDDoc,
        escAnnexFDoc: escAnnexFDoc,
        isJhsFinisher: isFinisher,
        completionSchoolYear: isFinisher ? formSy : undefined
    };
}

function resetForm() {
    const form = document.getElementById('studentForm');
    if (form) form.reset();
    const editId = document.getElementById('editStudentId');
    if (editId) editId.value = '';
    const ageEl = document.getElementById('age');
    if (ageEl) ageEl.value = '';
    const titleEl = document.getElementById('formTitle');
    if (titleEl) titleEl.textContent = 'Enroll New Student';
    const descEl = document.getElementById('formDesc');
    if (descEl) descEl.textContent = 'Fill out all required fields to register a new student.';
    const btnSubmit = document.getElementById('btnSubmitForm');
    if (btnSubmit) {
        btnSubmit.disabled = false;
        btnSubmit.innerHTML = '<i class="fas fa-save"></i> Save Student Record';
    }
    const btnCancel = document.getElementById('btnCancelEdit');
    if (btnCancel) btnCancel.style.display = 'none';

    const formSy = document.getElementById('formSchoolYear');
    if (formSy) formSy.value = currentSchoolYear || '2026-2027';
    const customSy = document.getElementById('customSchoolYear');
    if (customSy) {
        customSy.value = '';
        customSy.style.display = 'none';
    }

    const discGroup = document.getElementById('discountAmountGroup');
    const discAmt = document.getElementById('discountAmount');
    if (discGroup) discGroup.style.display = 'none';
    if (discAmt) discAmt.value = '0';

    const finisherGroup = document.getElementById('jhsFinisherGroup');
    const finisherCheck = document.getElementById('isJhsFinisher');
    if (finisherGroup) finisherGroup.style.display = 'none';
    if (finisherCheck) finisherCheck.checked = false;

    toggleEscDocFields(false);
    const escGroup = document.getElementById('escNumberGroup');
    if (escGroup) escGroup.style.display = 'none';

    const sigIndicator = document.getElementById('sigUploadingIndicator');
    if (sigIndicator) sigIndicator.style.display = 'none';

    removeCurrentPhoto(false);
    removeCurrentDoc('birthCert', false);
    removeCurrentDoc('tor', false);
    removeCurrentDoc('card', false);
    removeCurrentDoc('escAnnexD', false);
    removeCurrentDoc('escAnnexF', false);
    clearSignaturePad(false);

    const relOtherContainer = document.getElementById('religionOtherContainer');
    const relOtherInput = document.getElementById('religionOther');
    if (relOtherContainer) relOtherContainer.style.display = 'none';
    if (relOtherInput) relOtherInput.value = '';

    try { initGeoDropdowns(); } catch (geoErr) { console.warn('initGeoDropdowns warning:', geoErr); }
}

// ======================== FILTERS & EXPORT/IMPORT ========================

function initFilters() {
    const searchInput = document.getElementById('searchInput');
    if (searchInput) searchInput.oninput = () => { currentPage = 1; refreshStudentsTable(); };

    const filterSY = document.getElementById('filterSchoolYear');
    if (filterSY) {
        filterSY.onchange = () => {
            currentSchoolYear = filterSY.value;
            setGlobalSchoolYear(filterSY.value, false);
        };
    }

    const filterGrade = document.getElementById('filterGrade');
    if (filterGrade) filterGrade.onchange = () => { currentPage = 1; refreshStudentsTable(); };

    const filterSec = document.getElementById('filterSection');
    if (filterSec) filterSec.onchange = () => { currentPage = 1; refreshStudentsTable(); };

    const filterGen = document.getElementById('filterGender');
    if (filterGen) filterGen.onchange = () => { currentPage = 1; refreshStudentsTable(); };

    const filterStat = document.getElementById('filterStatus');
    if (filterStat) filterStat.onchange = () => { currentPage = 1; refreshStudentsTable(); };

    const filterEsc = document.getElementById('filterEsc');
    if (filterEsc) filterEsc.onchange = () => { currentPage = 1; refreshStudentsTable(); };

    const filterProv = document.getElementById('filterProvince');
    if (filterProv) filterProv.onchange = () => { currentPage = 1; refreshStudentsTable(); };

    const filterMuni = document.getElementById('filterMunicipality');
    if (filterMuni) filterMuni.onchange = () => { currentPage = 1; refreshStudentsTable(); };

    // Initialize clickable sorting on table headers
    initTableSorting();

    const actSearch = document.getElementById('activitySearchInput');
    const actCat = document.getElementById('activityFilterCategory');
    const actAcc = document.getElementById('activityFilterAccount');
    const actDate = document.getElementById('activityFilterDate');
    if (actSearch) actSearch.oninput = refreshActivitiesPage;
    if (actCat) actCat.onchange = refreshActivitiesPage;
    if (actAcc) actAcc.onchange = refreshActivitiesPage;
    if (actDate) actDate.onchange = refreshActivitiesPage;

    const clearBtn = document.getElementById('btnClearFilters');
    if (clearBtn) {
        clearBtn.onclick = () => {
            if (searchInput) searchInput.value = '';
            if (filterGrade) filterGrade.value = '';
            if (filterSec) filterSec.value = '';
            if (filterGen) filterGen.value = '';
            if (filterStat) filterStat.value = '';
            if (filterEsc) filterEsc.value = '';
            if (filterProv) filterProv.value = '';
            if (filterMuni) filterMuni.value = '';
            sortField = 'lastName';
            sortDir = 'asc';
            currentPage = 1;
            refreshStudentsTable();
        };
    }

    document.querySelectorAll('.grade-search').forEach(input => {
        input.oninput = () => refreshGradeTable(input.dataset.grade);
    });

    document.querySelectorAll('.grade-section-filter').forEach(select => {
        select.onchange = () => refreshGradeTable(select.dataset.grade);
    });

    document.querySelectorAll('.grade-sy-filter').forEach(select => {
        select.onchange = () => refreshGradeTable(select.dataset.grade);
    });

    const dashSY = document.getElementById('dashboardSchoolYear');
    if (dashSY) {
        dashSY.onchange = () => setGlobalSchoolYear(dashSY.value, false);
    }
}

// ======================== GLOBAL BUTTON UTILITIES & RECOVERY ========================

function navigateToDashboardFromLogo() {
    navigateTo('dashboard');
}
window.navigateToDashboardFromLogo = navigateToDashboardFromLogo;

function cancelEdit() {
    resetForm();
    navigateTo('students');
    showToast('Editing cancelled.', 'info');
}
window.cancelEdit = cancelEdit;

function clearAllFilters() {
    const searchInput = document.getElementById('searchInput');
    const filterGrade = document.getElementById('filterGrade');
    const filterSec = document.getElementById('filterSection');
    const filterGen = document.getElementById('filterGender');
    const filterStat = document.getElementById('filterStatus');
    const filterEsc = document.getElementById('filterEsc');
    const filterProv = document.getElementById('filterProvince');
    const filterMuni = document.getElementById('filterMunicipality');

    if (searchInput) searchInput.value = '';
    if (filterGrade) filterGrade.value = '';
    if (filterSec) filterSec.value = '';
    if (filterGen) filterGen.value = '';
    if (filterStat) filterStat.value = '';
    if (filterEsc) filterEsc.value = '';
    if (filterProv) filterProv.value = '';
    if (filterMuni) filterMuni.value = '';
    sortField = 'lastName';
    sortDir = 'asc';
    currentPage = 1;
    refreshStudentsTable();
    showToast('All filters have been reset.', 'info');
}
window.clearAllFilters = clearAllFilters;

function toggleLoginPassword() {
    const pEl = document.getElementById('loginPassword');
    const btn = document.getElementById('togglePassword');
    if (!pEl) return;
    const isPass = pEl.type === 'password';
    pEl.type = isPass ? 'text' : 'password';
    if (btn) btn.innerHTML = isPass ? '<i class="fas fa-eye-slash"></i>' : '<i class="fas fa-eye"></i>';
}
window.toggleLoginPassword = toggleLoginPassword;

function toggleAdminPassVisibility() {
    const pEl = document.getElementById('adminAuthPassword');
    const btn = document.getElementById('toggleAdminAuthPassword');
    if (!pEl) return;
    const isPass = pEl.type === 'password';
    pEl.type = isPass ? 'text' : 'password';
    if (btn) btn.innerHTML = isPass ? '<i class="fas fa-eye-slash"></i>' : '<i class="fas fa-eye"></i>';
}
window.toggleAdminPassVisibility = toggleAdminPassVisibility;

// ======================== PAYMENT INSTALLMENT MODAL WORKFLOW ========================

function showAddPaymentModal() {
    if (guardAuditorReadOnly('recording payment installments')) return;
    const s = findStudent(currentSOAStudentId);
    if (!s) {
        showToast('Please select a student Statement of Account first.', 'warning');
        return;
    }

    const nameEl = document.getElementById('payModalStudentName');
    if (nameEl) nameEl.textContent = `${s.lastName}, ${s.firstName} ${s.middleName || ''}`;
    const lrnEl = document.getElementById('payModalStudentLRN');
    if (lrnEl) lrnEl.textContent = s.lrn;

    const dateInput = document.getElementById('payDate');
    if (dateInput) dateInput.value = new Date().toISOString().split('T')[0];

    const orInput = document.getElementById('payOrNumber');
    if (orInput) orInput.value = 'OR-' + Math.floor(1000 + Math.random() * 9000);

    const amtInput = document.getElementById('payAmount');
    if (amtInput) amtInput.value = '';

    const termInput = document.getElementById('payTerm');
    if (termInput) termInput.value = '1st Monthly Installment';

    openModal('addPaymentModal');
}
window.showAddPaymentModal = showAddPaymentModal;

function submitInstallmentPayment() {
    if (guardAuditorReadOnly('recording payment installments')) return;
    const s = findStudent(currentSOAStudentId);
    if (!s) return;

    const dateVal = document.getElementById('payDate')?.value || new Date().toISOString().split('T')[0];
    const orVal = (document.getElementById('payOrNumber')?.value || '').trim();
    const amtVal = Number(document.getElementById('payAmount')?.value) || 0;
    const termVal = document.getElementById('payTerm')?.value || 'Installment';

    if (!amtVal || amtVal <= 0) {
        showToast('Please enter a valid payment amount greater than zero.', 'error');
        return;
    }

    if (!Array.isArray(s.payments)) s.payments = [];
    const newPayment = {
        id: 'PAY-' + Date.now(),
        term: termVal,
        orNumber: orVal || ('OR-' + Math.floor(1000 + Math.random() * 9000)),
        date: dateVal,
        amount: amtVal,
        notes: `Payment for S.Y. ${s.schoolYear || '2026-2027'}`
    };
    s.payments.push(newPayment);

    updateSOALiveTotals(s);
    saveStudents();
    logActivity('Statement of Account', `Recorded payment installment: ${termVal} (\u20B1${amtVal.toLocaleString('en-PH', { minimumFractionDigits: 2 })})`, s);

    // Instant email notification to ADMIN_EMAIL via nodemailer
    sendNewDataEmailAlert({
        category: 'Statement of Account (SOA)',
        action: 'Payment Installment Encoded',
        title: `₱${amtVal.toLocaleString('en-PH', { minimumFractionDigits: 2 })} - ${s.lastName}, ${s.firstName} (${termVal})`,
        details: {
            'Student Name': `${s.lastName}, ${s.firstName}`,
            'Student LRN': s.lrn,
            'Grade & Section': `Grade ${s.gradeLevel} - ${s.section}`,
            'Payment Term / Category': termVal,
            'Official Receipt (OR) No.': newPayment.orNumber,
            'Payment Date': dateVal,
            'Amount Paid': amtVal,
            'School Year': s.schoolYear || currentSchoolYear || '2026-2027',
            'Payment Notes': newPayment.notes
        }
    });

    closeModal('addPaymentModal');
    if (currentSOAMode === 'edit') {
        renderSOAEditRows(s);
    } else {
        openSOAModal(s.id);
    }
    refreshSOAPage();
    showToast('Payment recorded successfully!', 'success');
}
window.submitInstallmentPayment = submitInstallmentPayment;

// ======================== AUDIT LOGS & CURRENT ACTIVITIES ENGINE ========================

const ACTIVITIES_KEY = 'mdsj_activities';

function getActivities() {
    try {
        const stored = localStorage.getItem(ACTIVITIES_KEY);
        if (stored !== null && stored !== undefined) {
            const parsed = JSON.parse(stored);
            if (Array.isArray(parsed)) return parsed;
        }
    } catch (e) {}
    return [];
}

function clearActivities() {
    try {
        localStorage.setItem(ACTIVITIES_KEY, JSON.stringify([]));
        if (!window._isHydratingCloudState && !window._isInitializingLocalSeed && typeof pushAppStateToCloud === 'function') {
            pushAppStateToCloud('activities', []);
        }
    } catch (e) {}
    refreshActivitiesPage();
    showToast('Current activities cleared successfully.', 'info');
}
window.clearActivities = clearActivities;

function confirmClearActivities() {
    if (guardAuditorReadOnly('clearing activity logs')) return;
    // Only Administrator accounts can clear history
    requestAdminAuth(() => {
        if (confirm('Are you sure you want to permanently clear all Current Activities logs? This action cannot be undone.')) {
            clearActivities();
        }
    }, 'Clear Activity History', 'Clearing audit and activity history logs is restricted to School Administrators. Administrator verification is required to proceed.', true);
}
window.confirmClearActivities = confirmClearActivities;

function logActivity(category, actionDesc, student = null) {
    const user = getCurrentUser() || { username: 'admin', role: 'School President' };
    const activities = getActivities();
    const newAct = {
        id: 'ACT-' + Date.now(),
        timestamp: new Date().toISOString(),
        account: user.username || 'admin',
        role: user.role || 'Administrator',
        category: category || 'System Event',
        targetName: student ? `${student.lastName}, ${student.firstName}` : 'System',
        lrn: student ? student.lrn : '\u2014',
        studentId: student ? student.id : '',
        details: actionDesc
    };
    activities.unshift(newAct);
    if (activities.length > 250) activities.pop();
    try {
        localStorage.setItem(ACTIVITIES_KEY, JSON.stringify(activities));
        if (!window._isHydratingCloudState && !window._isInitializingLocalSeed && typeof pushAppStateToCloud === 'function') {
            pushAppStateToCloud('activities', activities);
        }
    } catch (e) {}

    const actPage = document.getElementById('page-activities');
    if (actPage && actPage.classList.contains('active')) {
        refreshActivitiesPage();
    }

    // Automatic email alert notification for any encoded data across all records
    try {
        const actKey = `${category || ''}|${actionDesc || ''}`;
        const timeDiff = Date.now() - _lastAlertEmailTimestamp;
        if (timeDiff > 2000 || !_lastAlertEmailKey.includes(actionDesc || '')) {
            _lastAlertEmailTimestamp = Date.now();
            _lastAlertEmailKey = actKey;
            sendNewDataEmailAlert({
                category: category || 'General Activity',
                action: 'Data Saved / Updated',
                title: `${category || 'Record'}: ${actionDesc || 'Data Encoding'}`,
                details: {
                    activityCategory: category,
                    actionDescription: actionDesc,
                    targetStudent: student ? `${student.lastName}, ${student.firstName} (LRN: ${student.lrn || '—'})` : 'General System / Account',
                    gradeLevel: student ? (student.gradeLevel || '—') : '—',
                    section: student ? (student.section || '—') : '—',
                    encodedBy: (user.username || 'admin') + ' (' + (user.role || 'Staff') + ')'
                }
            });
        }
    } catch (e) {
        console.warn('[Activity Alert] Error dispatching auto alert:', e);
    }
}
window.logActivity = logActivity;

function refreshActivitiesPage(silent = false) {
    const tbody = document.getElementById('activitiesTableBody');
    if (!tbody) return;

    // Reset filters to default view on refresh
    const searchInput = document.getElementById('activitySearchInput');
    const filterCat = document.getElementById('activityFilterCategory');
    const filterAcc = document.getElementById('activityFilterAccount');
    const filterDate = document.getElementById('activityFilterDate');
    if (!silent) {
        if (searchInput && searchInput.value) searchInput.value = '';
        if (filterCat) filterCat.value = 'ALL';
        if (filterAcc) filterAcc.value = 'ALL';
        if (filterDate) filterDate.value = 'ALL';
    }

    let acts = getActivities();

    const search = searchInput ? searchInput.value.toLowerCase().trim() : '';
    const cat = filterCat ? filterCat.value : 'ALL';
    const acc = filterAcc ? filterAcc.value : 'ALL';
    const dateRange = filterDate ? filterDate.value : 'ALL';

    const statTotal = document.getElementById('statTotalActivities');
    const statProfile = document.getElementById('statProfileUpdates');
    const statFinancial = document.getElementById('statFinancialActivities');
    const statAccounts = document.getElementById('statActiveAccounts');

    if (statTotal) statTotal.textContent = acts.length;
    if (statProfile) statProfile.textContent = acts.filter(a => a.category === 'Learner Profile' || a.category === 'Enrollment').length;
    if (statFinancial) statFinancial.textContent = acts.filter(a => a.category === 'Statement of Account').length;
    if (statAccounts) statAccounts.textContent = '2';

    if (cat !== 'ALL') acts = acts.filter(a => a.category === cat);
    if (acc !== 'ALL') acts = acts.filter(a => (a.account || '').toLowerCase() === acc.toLowerCase());
    if (search) {
        acts = acts.filter(a =>
            (a.targetName || '').toLowerCase().includes(search) ||
            String(a.lrn || '').includes(search) ||
            (a.details || '').toLowerCase().includes(search) ||
            (a.account || '').toLowerCase().includes(search)
        );
    }
    if (dateRange !== 'ALL') {
        const now = Date.now();
        const oneDay = 86400000;
        if (dateRange === 'today') acts = acts.filter(a => (now - new Date(a.timestamp).getTime()) <= oneDay);
        else if (dateRange === 'week') acts = acts.filter(a => (now - new Date(a.timestamp).getTime()) <= (7 * oneDay));
        else if (dateRange === 'month') acts = acts.filter(a => (now - new Date(a.timestamp).getTime()) <= (30 * oneDay));
    }

    const emptyState = document.getElementById('activitiesEmptyState');
    if (acts.length === 0) {
        tbody.innerHTML = '';
        if (emptyState) emptyState.style.display = 'block';
    } else {
        if (emptyState) emptyState.style.display = 'none';
        tbody.innerHTML = acts.map(a => {
            const dateStr = a.timestamp ? new Date(a.timestamp).toLocaleString('en-PH', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '\u2014';
            const catBadge = (a.category === 'Statement of Account')
                ? '<span class="status-badge active" style="background:#e0f2fe; color:#0369a1; font-size:0.72rem; padding:2.5px 6px; font-weight:700;"><i class="fas fa-file-invoice-dollar"></i> SOA</span>'
                : ((a.category === 'Enrollment')
                    ? '<span class="status-badge active" style="background:#dcfce7; color:#15803d; font-size:0.72rem; padding:2.5px 6px; font-weight:700;"><i class="fas fa-user-plus"></i> Enrollment</span>'
                    : '<span class="status-badge active" style="background:#fef3c7; color:#b45309; font-size:0.72rem; padding:2.5px 6px; font-weight:700;"><i class="fas fa-user-edit"></i> Profile</span>');

            const quickBtn = a.studentId
                ? `<button type="button" class="btn-icon view" onclick="viewStudent('${a.studentId}')" title="View Learner Profile" style="background:#e0f2fe; color:#0284c7; width:25px; height:25px; border-radius:4px; font-size:0.74rem;"><i class="fas fa-eye"></i></button>`
                : '\u2014';

            return `
                <tr>
                    <td><small style="color:#64748b; font-weight:600; font-size:0.71rem;">${dateStr}</small></td>
                    <td><strong style="font-size:0.82rem; color:#0f172a;">${escHtml(a.account || 'Staff')}</strong><br><small class="text-muted" style="font-size:0.71rem;">${escHtml(a.role || '')}</small></td>
                    <td style="text-align:center;">${catBadge}</td>
                    <td><strong style="font-size:0.82rem; color:#0f172a;">${escHtml(a.targetName || '\u2014')}</strong><br><small class="text-muted" style="font-size:0.71rem;">LRN: ${escHtml(a.lrn || '\u2014')}</small></td>
                    <td style="font-size:0.81rem; color:#334155;">${escHtml(a.details || '')}</td>
                    <td class="text-center actions-cell" style="text-align:center; white-space:nowrap;">${quickBtn}</td>
                </tr>
            `;
        }).join('');
    }

    if (!silent) {
        showToast(`Activity logs refreshed (${acts.length} event${acts.length === 1 ? '' : 's'}).`, 'info');
    }
}
window.refreshActivitiesPage = refreshActivitiesPage;

function resetActivityFilters() {
    const searchInput = document.getElementById('activitySearchInput');
    const filterCat = document.getElementById('activityFilterCategory');
    const filterAcc = document.getElementById('activityFilterAccount');
    const filterDate = document.getElementById('activityFilterDate');
    if (searchInput) searchInput.value = '';
    if (filterCat) filterCat.value = 'ALL';
    if (filterAcc) filterAcc.value = 'ALL';
    if (filterDate) filterDate.value = 'ALL';
    refreshActivitiesPage();
    showToast('Activity filters reset.', 'info');
}
window.resetActivityFilters = resetActivityFilters;

function exportActivitiesCSV() {
    const acts = getActivities();
    if (acts.length === 0) {
        showToast('No activities to export.', 'info');
        return;
    }
    const headers = ['Timestamp', 'Account', 'Role', 'Category', 'Target Learner', 'LRN', 'Details'];
    const rows = acts.map(a => [
        `"${a.timestamp}"`,
        `"${a.account}"`,
        `"${a.role}"`,
        `"${a.category}"`,
        `"${a.targetName}"`,
        `"${a.lrn}"`,
        `"${(a.details || '').replace(/"/g, '""')}"`
    ]);
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `MDSJFI_Activity_Logs_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Activity logs exported to CSV successfully.', 'success');
}
window.exportActivitiesCSV = exportActivitiesCSV;

function initExportImport() {
    const btnExp = document.getElementById('btnExportAll');
    if (btnExp) btnExp.onclick = openExportOptionsModal;

    const btnExpFiltered = document.getElementById('btnExportFiltered');
    if (btnExpFiltered) btnExpFiltered.onclick = openExportOptionsModal;

    const btnImp = document.getElementById('btnImportData');
    const impFile = document.getElementById('importFileInput');
    if (btnImp) {
        btnImp.onclick = handleImportClick;
    }
    if (impFile) {
        impFile.onchange = importData;
    }

    const btnExpOpt = document.getElementById('btnOpenExportOptions') || document.getElementById('btnExportAll');
    if (btnExpOpt) btnExpOpt.onclick = openExportOptionsModal;
}

function openExportOptionsModal(defaultScope) {
    if (defaultScope) {
        const val = (defaultScope === 'soa' || defaultScope === 'financial') ? 'financial_matrix' : defaultScope;
        const targetRadio = document.querySelector(`input[name="exportScope"][value="${val}"]`);
        if (targetRadio) {
            targetRadio.checked = true;
        }
    }
    updateExportSummary();
    openModal('exportOptionsModal');
}

function updateExportSummary() {
    const scopeEl = document.querySelector('input[name="exportScope"]:checked');
    const formatEl = document.querySelector('input[name="exportFormat"]:checked');
    const scope = scopeEl ? scopeEl.value : 'all';
    const format = formatEl ? formatEl.value : 'csv';

    const bAll = document.getElementById('exportBadgeAll');
    if (bAll) bAll.textContent = `${students.length} Records`;

    const sy = currentSchoolYear || '2026-2027';
    const syStudents = students.filter(s => s.schoolYear === sy);
    const bSy = document.getElementById('exportBadgeSy2026');
    if (bSy) bSy.textContent = `${syStudents.length} Records`;

    ['7', '8', '9', '10'].forEach(g => {
        const badge = document.getElementById(`exportBadgeG${g}`);
        if (badge) {
            const count = students.filter(s => String(s.gradeLevel) === g).length;
            badge.textContent = `${count} Records`;
        }
    });

    const bFin = document.getElementById('exportBadgeFin');
    if (bFin) bFin.textContent = `${syStudents.length} Accounts`;

    const summaryText = document.getElementById('exportSummaryText');
    if (summaryText) {
        let count = students.length;
        if (scope === 'sy2026') count = syStudents.length;
        else if (scope === 'grade7') count = students.filter(s => String(s.gradeLevel) === '7').length;
        else if (scope === 'grade8') count = students.filter(s => String(s.gradeLevel) === '8').length;
        else if (scope === 'grade9') count = students.filter(s => String(s.gradeLevel) === '9').length;
        else if (scope === 'grade10') count = students.filter(s => String(s.gradeLevel) === '10').length;
        else if (scope === 'financial_matrix') count = syStudents.length;

        summaryText.innerHTML = `<i class="fas fa-check-circle" style="color:#16a34a;"></i> Ready to export <strong>${count}</strong> record(s) as <strong>.${format.toUpperCase()}</strong>`;
    }
}

function executeExportWithOptions() {
    const scopeEl = document.querySelector('input[name="exportScope"]:checked');
    const formatEl = document.querySelector('input[name="exportFormat"]:checked');
    const scope = scopeEl ? scopeEl.value : 'all';
    const format = formatEl ? formatEl.value : 'csv';

    let exportSet = [...students];
    let filePrefix = 'MDSJ_Students_All';

    if (scope === 'sy2026') {
        const sy = currentSchoolYear || '2026-2027';
        exportSet = students.filter(s => s.schoolYear === sy);
        filePrefix = `MDSJ_Students_SY${sy.replace('-', '_')}`;
    } else if (scope === 'grade7') {
        exportSet = students.filter(s => String(s.gradeLevel) === '7');
        filePrefix = 'MDSJ_Students_Grade7';
    } else if (scope === 'grade8') {
        exportSet = students.filter(s => String(s.gradeLevel) === '8');
        filePrefix = 'MDSJ_Students_Grade8';
    } else if (scope === 'grade9') {
        exportSet = students.filter(s => String(s.gradeLevel) === '9');
        filePrefix = 'MDSJ_Students_Grade9';
    } else if (scope === 'grade10') {
        exportSet = students.filter(s => String(s.gradeLevel) === '10');
        filePrefix = 'MDSJ_Students_Grade10';
    } else if (scope === 'financial_matrix') {
        exportSet = students.map(s => {
            const tuition = Number(s.tuitionFee) || DEFAULT_BASE_TUITION;
            const discount = (s.isDiscounted === 'YES') ? (Number(s.discountAmount) || 0) : 0;
            const net = Math.max(0, tuition - discount);
            const payments = Array.isArray(s.payments) ? s.payments : [];
            const paid = payments.reduce((acc, p) => acc + (Number(p.amount) || 0), 0);
            const bal = Math.max(0, net - paid);
            return {
                lrn: s.lrn,
                studentName: `${s.lastName}, ${s.firstName} ${s.middleName || ''}`.trim(),
                gradeLevel: s.gradeLevel,
                section: s.section,
                schoolYear: s.schoolYear,
                tuitionFee: tuition,
                discountAmount: discount,
                netPayable: net,
                totalPaid: paid,
                remainingBalance: bal,
                status: bal === 0 ? 'Fully Paid' : (paid > 0 ? 'Partial' : 'Unpaid')
            };
        });
        filePrefix = 'MDSJ_Financial_Matrix';
    }

    if (exportSet.length === 0) {
        showToast('No records found for selected export scope.', 'warning');
        return;
    }

    const timestamp = getDateStr();
    if (format === 'json') {
        const blob = new Blob([JSON.stringify(exportSet, null, 2)], { type: 'application/json' });
        downloadBlob(blob, `${filePrefix}_${timestamp}.json`);
    } else {
        const keys = Object.keys(exportSet[0]).filter(k => k !== 'photo' && k !== 'signature' && k !== 'birthCertDoc' && k !== 'torDoc' && k !== 'studentCardDoc' && k !== 'escAnnexDDoc' && k !== 'escAnnexFDoc');
        const csvHeader = keys.join(',');
        const csvRows = exportSet.map(row => {
            return keys.map(k => {
                let val = row[k] === undefined || row[k] === null ? '' : String(row[k]);
                val = val.replace(/"/g, '""');
                if (val.includes(',') || val.includes('\n') || val.includes('"')) {
                    val = `"${val}"`;
                }
                return val;
            }).join(',');
        });
        const csvContent = '\uFEFF' + [csvHeader, ...csvRows].join('\r\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        downloadBlob(blob, `${filePrefix}_${timestamp}.csv`);
    }

    closeModal('exportOptionsModal');
    showToast(`Exported ${exportSet.length} records successfully.`, 'success');
}

function downloadBlob(blob, filename) {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function exportAllData() {
    if (students.length === 0) {
        showToast('No data to export.', 'warning');
        return;
    }
    const blob = new Blob([JSON.stringify(students, null, 2)], { type: 'application/json' });
    downloadBlob(blob, `MDSJ_Students_SY2026_${getDateStr()}.json`);
    showToast(`Exported ${students.length} student records.`, 'success');
}

function parseCSV(text) {
    const lines = text.split(/\r\n|\n/).filter(line => line.trim().length > 0);
    if (lines.length < 2) return [];

    function parseLine(line) {
        const result = [];
        let cur = '';
        let inQuotes = false;
        for (let i = 0; i < line.length; i++) {
            const char = line[i];
            if (char === '"') {
                if (inQuotes && line[i + 1] === '"') {
                    cur += '"';
                    i++;
                } else {
                    inQuotes = !inQuotes;
                }
            } else if (char === ',' && !inQuotes) {
                result.push(cur.trim());
                cur = '';
            } else {
                cur += char;
            }
        }
        result.push(cur.trim());
        return result;
    }

    const headers = parseLine(lines[0]).map(h => h.toLowerCase().replace(/[^a-z0-9]/g, ''));
    const rows = [];
    for (let i = 1; i < lines.length; i++) {
        const vals = parseLine(lines[i]);
        if (vals.length === 0 || (vals.length === 1 && !vals[0])) continue;
        const obj = {};
        headers.forEach((h, idx) => {
            obj[h] = vals[idx] !== undefined ? vals[idx] : '';
        });
        rows.push(obj);
    }
    return rows;
}

function mapRawToStudent(raw) {
    if (!raw || typeof raw !== 'object') return null;

    // Build case-insensitive, alphanumeric-normalized key-value dictionary
    const clean = {};
    for (const k in raw) {
        if (Object.prototype.hasOwnProperty.call(raw, k)) {
            const normKey = String(k).toLowerCase().replace(/[^a-z0-9]/g, '');
            clean[normKey] = String(raw[k] !== undefined && raw[k] !== null ? raw[k] : '').trim();
        }
    }

    // Comprehensive LRN resolution
    let lrn = clean.lrn || clean.learnerreferencenumber || clean.learnerreferenceno || clean.lrnno ||
              clean.studentlrn || clean.studentnumber || clean.studentno || clean.studentid || clean.id || '';

    // Name resolution
    let lastName = clean.lastname || clean.surname || clean.familyname || clean.last || '';
    let firstName = clean.firstname || clean.givenname || clean.first || '';
    let middleName = clean.middlename || clean.middle || clean.mi || '';
    let suffix = clean.suffix || '';

    // If separate name fields are not found, parse full name column
    if (!lastName && !firstName) {
        const fullName = clean.name || clean.studentname || clean.fullname || clean.learnername || clean.learnerfullname || '';
        if (fullName) {
            if (fullName.includes(',')) {
                const parts = fullName.split(',');
                lastName = parts[0].trim();
                const rest = (parts[1] || '').trim().split(/\s+/);
                firstName = rest[0] || '';
                middleName = rest.slice(1).join(' ') || '';
            } else {
                const parts = fullName.trim().split(/\s+/);
                if (parts.length === 1) {
                    lastName = parts[0];
                    firstName = parts[0];
                } else if (parts.length === 2) {
                    firstName = parts[0];
                    lastName = parts[1];
                } else {
                    firstName = parts[0];
                    middleName = parts.slice(1, -1).join(' ');
                    lastName = parts[parts.length - 1];
                }
            }
        }
    }

    if (!lrn) {
        if (lastName || firstName) {
            // Auto-generate unique LRN if name exists so the student is never dropped
            lrn = 'LRN-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
        } else {
            return null; // Empty row
        }
    }

    // Grade resolution (7, 8, 9, 10)
    let grade = '7';
    const rawGrade = clean.gradelevel || clean.grade || clean.yearlevel || clean.year || clean.level || '';
    const gradeMatch = String(rawGrade).match(/10|[789]/);
    if (gradeMatch) {
        grade = gradeMatch[0];
    }

    // Section resolution
    const section = clean.section || (GRADE_SECTIONS && GRADE_SECTIONS[grade]) || 'Jade';

    // Gender resolution
    let gender = 'Male';
    const rawGender = (clean.gender || clean.sex || '').toLowerCase();
    if (rawGender.startsWith('f')) gender = 'Female';
    else if (rawGender.startsWith('m')) gender = 'Male';

    // School Year
    const sy = clean.schoolyear || clean.sy || currentSchoolYear || '2026-2027';

    // ESC Grantee
    const rawEsc = (clean.escgrantee || clean.esc || clean.grantee || '').toUpperCase();
    const esc = (rawEsc.includes('Y') || rawEsc.includes('TRUE')) ? 'YES' : 'NO';

    // Status
    const status = clean.status || clean.enrollmentstatus || 'Active';

    // Tuition, payments, etc.
    const baseTuition = Number(clean.tuitionfee || clean.tuition || clean.basetuition) || DEFAULT_BASE_TUITION;
    const discountAmount = esc === 'YES' ? 9000 : (Number(clean.discountamount || clean.discount) || 0);
    const isDiscounted = (esc === 'YES' || discountAmount > 0) ? 'YES' : 'NO';
    const totalPaid = Number(clean.totalpaid || clean.paid) || 0;
    const remainingBalance = Math.max(0, baseTuition - discountAmount - totalPaid);

    return {
        id: generateId(),
        lrn: String(lrn).trim(),
        schoolYear: sy,
        escGrantee: esc,
        escNumber: clean.escnumber || (esc === 'YES' ? ('ESC-' + lrn) : ''),
        lastName: (lastName || 'STUDENT').trim().toUpperCase(),
        firstName: (firstName || 'RECORD').trim().toUpperCase(),
        middleName: middleName.trim().toUpperCase(),
        suffix: suffix.trim().toUpperCase(),
        gradeLevel: grade,
        section: section.trim(),
        gender: gender,
        dateOfBirth: clean.dateofbirth || clean.dob || clean.birthdate || '2012-01-01',
        age: clean.age || '14',
        birthProvince: clean.birthprovince || 'Batangas',
        birthMunicipality: clean.birthmunicipality || 'San Jose',
        birthBarangay: clean.birthbarangay || 'Poblacion',
        birthPlace: clean.birthplace || 'San Jose, Batangas',
        religion: clean.religion || 'Roman Catholic',
        motherTongue: clean.mothertongue || 'Tagalog',
        enrollmentStatus: status,
        addressProvince: clean.addressprovince || 'Batangas',
        addressMunicipality: clean.addressmunicipality || 'San Jose',
        addressBarangay: clean.addressbarangay || 'Poblacion',
        addressStreet: clean.addressstreet || '',
        address: clean.address || 'Poblacion, San Jose, Batangas',
        contactNumber: clean.contactnumber || clean.contact || clean.phone || '',
        email: clean.email || '',
        fatherName: clean.fathername || '',
        fatherOccupation: clean.fatheroccupation || '',
        fatherContact: clean.fathercontact || '',
        motherName: clean.mothername || '',
        motherOccupation: clean.motheroccupation || '',
        motherContact: clean.mothercontact || '',
        guardianName: clean.guardianname || '',
        guardianRelationship: clean.guardianrelationship || '',
        guardianContact: clean.guardiancontact || '',
        emergencyName: clean.emergencyname || '',
        emergencyRelation: clean.emergencyrelation || 'Parent / Guardian',
        emergencyContact: clean.emergencycontact || '',
        previousSchool: clean.previousschool || '',
        previousSchoolAddress: clean.previousschooladdress || '',
        remarks: clean.remarks || 'Imported via Data Management',
        tuitionFee: baseTuition,
        isDiscounted: isDiscounted,
        discountAmount: discountAmount,
        remainingBalance: remainingBalance,
        totalPaid: totalPaid,
        payments: [],
        dateCreated: new Date().toISOString(),
        dateModified: new Date().toISOString()
    };
}

function processImportedRecords(records) {
    let count = 0;
    records.forEach(s => {
        if (!s) return;
        // If LRN is missing but student has a name or student number, assign a unique identifier
        if (!s.lrn) {
            if (s.studentNumber) {
                s.lrn = String(s.studentNumber).replace(/[^0-9]/g, '');
            } else if (s.lastName || s.firstName) {
                s.lrn = 'LRN' + Date.now().toString().slice(-8) + Math.floor(Math.random() * 1000);
            } else {
                return;
            }
        }
        const lrn = String(s.lrn).trim();
        const existingIdx = students.findIndex(existing => String(existing.lrn).trim() === lrn || existing.id === s.id);

        if (!s.id) s.id = generateId();
        if (!s.schoolYear) s.schoolYear = currentSchoolYear || '2026-2027';
        if (!s.tuitionFee) s.tuitionFee = DEFAULT_BASE_TUITION;
        if (!s.payments) s.payments = [];
        normalizeStudentNames(s);

        if (existingIdx !== -1) {
            students[existingIdx] = { ...students[existingIdx], ...s, dateModified: new Date().toISOString() };
        } else {
            students.unshift({ ...s, dateCreated: new Date().toISOString(), dateModified: new Date().toISOString() });
        }
        count++;
    });

    saveStudents();
    refreshAll();
    navigateTo('students');
    return count;
}

function importData(e) {
    if (guardAuditorReadOnly('importing student data')) {
        if (e && e.target) e.target.value = '';
        return;
    }
    const file = e.target.files[0];
    if (!file) return;

    const fileName = file.name.toLowerCase();

    if (fileName.endsWith('.json')) {
        const reader = new FileReader();
        reader.onload = function(event) {
            try {
                let imported = JSON.parse(event.target.result);
                if (!Array.isArray(imported) && imported.students && Array.isArray(imported.students)) {
                    imported = imported.students;
                }
                if (!Array.isArray(imported)) throw new Error('Invalid JSON format');

                const count = processImportedRecords(imported);
                showToast(`Imported ${count} student record(s) from JSON.`, 'success');
            } catch (err) {
                showToast('Invalid JSON file format.', 'error');
            }
        };
        reader.readAsText(file);
    } else if (fileName.endsWith('.csv')) {
        const reader = new FileReader();
        reader.onload = function(event) {
            try {
                const rows = parseCSV(event.target.result);
                if (rows.length === 0) {
                    showToast('No records found in CSV file.', 'warning');
                    return;
                }
                const mapped = rows.map(mapRawToStudent).filter(Boolean);
                const count = processImportedRecords(mapped);
                showToast(`Imported ${count} student record(s) from CSV.`, 'success');
            } catch (err) {
                showToast('Failed to parse CSV file: ' + err.message, 'error');
            }
        };
        reader.readAsText(file);
    } else if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls')) {
        const parseExcel = () => {
            const reader = new FileReader();
            reader.onload = function(event) {
                try {
                    const data = new Uint8Array(event.target.result);
                    const workbook = XLSX.read(data, { type: 'array' });
                    const firstSheetName = workbook.SheetNames[0];
                    const worksheet = workbook.Sheets[firstSheetName];
                    const json = XLSX.utils.sheet_to_json(worksheet, { defval: '' });
                    if (!json || json.length === 0) {
                        showToast('No records found in Excel sheet.', 'warning');
                        return;
                    }
                    const mapped = json.map(mapRawToStudent).filter(Boolean);
                    const count = processImportedRecords(mapped);
                    showToast(`Imported ${count} student record(s) from Excel!`, 'success');
                } catch (err) {
                    showToast('Failed to parse Excel file: ' + err.message, 'error');
                }
            };
            reader.readAsArrayBuffer(file);
        };

        if (window.XLSX) {
            parseExcel();
        } else {
            showToast('Loading Excel processing engine...', 'info');
            const script = document.createElement('script');
            script.src = 'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js';
            script.onload = parseExcel;
            script.onerror = () => showToast('Could not load Excel engine. Please save as CSV and re-upload.', 'error');
            document.head.appendChild(script);
        }
    } else {
        showToast('Unsupported file type. Please upload a JSON, CSV, or XLSX file.', 'warning');
    }

    e.target.value = '';
}

function toggleMobileSidebar(force) {
    const sb = document.getElementById('sidebar');
    const bd = document.getElementById('sidebarBackdrop');
    if (!sb) return;
    const shouldOpen = (force !== undefined) ? !!force : !sb.classList.contains('open');
    if (shouldOpen) {
        sb.classList.add('open');
        if (bd) bd.classList.add('active');
        document.body.classList.add('mobile-sidebar-open');
    } else {
        sb.classList.remove('open');
        if (bd) bd.classList.remove('active');
        document.body.classList.remove('mobile-sidebar-open');
    }
}
window.toggleMobileSidebar = toggleMobileSidebar;

function initMobileMenu() {
    const ham = document.getElementById('hamburger');
    if (ham) {
        ham.onclick = (e) => {
            if (e) e.stopPropagation();
            toggleMobileSidebar();
        };
    }
    const bd = document.getElementById('sidebarBackdrop');
    if (bd) {
        bd.onclick = () => toggleMobileSidebar(false);
    }
}

// ======================== UTILITIES & REFRESH ========================

function refreshAll() {
    try { refreshDashboard(); } catch (e) { console.error('Dashboard refresh err:', e); }
    try { refreshStudentsTable(); } catch (e) { console.error('Students table refresh err:', e); }
    try { refreshSOAPage(); } catch (e) { console.error('SOA page refresh err:', e); }
    try { refreshGradeTable('7'); } catch (e) { console.error('Grade 7 table refresh err:', e); }
    try { refreshGradeTable('8'); } catch (e) { console.error('Grade 8 table refresh err:', e); }
    try { refreshGradeTable('9'); } catch (e) { console.error('Grade 9 table refresh err:', e); }
    try { refreshGradeTable('10'); } catch (e) { console.error('Grade 10 table refresh err:', e); }
    try { refreshArchiveTable(); } catch (e) { console.error('Archive table refresh err:', e); }
    try { refreshCashFlowPage(); } catch (e) { console.error('Cash flow refresh err:', e); }
    try { refreshClearancePage(); } catch (e) { console.error('Clearance refresh err:', e); }
    try { refreshPayrollPage(); } catch (e) { console.error('Payroll refresh err:', e); }
    try { refreshTeachersPage(); } catch (e) { console.error('Teachers refresh err:', e); }
    try { updatePayrollArchivesBadge(); } catch (e) { console.error('Payroll archives badge err:', e); }
}

function escHtml(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

function formatDate(dateStr) {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    if (isNaN(d)) return dateStr;
    return d.toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric' });
}

function getDateStr() {
    const d = new Date();
    return `${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}`;
}

function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const icons = { success: 'fa-check-circle', error: 'fa-exclamation-circle', warning: 'fa-exclamation-triangle', info: 'fa-info-circle' };
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <i class="fas ${icons[type] || icons.info}"></i>
        <span class="toast-msg">${escHtml(message)}</span>
        <button type="button" class="toast-close" onclick="this.parentElement.remove()">&times;</button>
    `;
    container.appendChild(toast);
    setTimeout(() => {
        toast.style.animation = 'slideOut 0.3s ease forwards';
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

function printSOAPageSummary() {
    const sy = currentSchoolYear || '2026-2027';
    const cohort = students.filter(s => s.schoolYear === sy);

    let totalAssessed = 0;
    let totalDiscount = 0;
    let totalPaid = 0;
    let totalBalance = 0;

    const rowsHtml = cohort.map((s, idx) => {
        const tuition = Number(s.tuitionFee) || DEFAULT_BASE_TUITION;
        const isEsc = (s.escGrantee === 'YES');
        const isDisc = (isEsc || s.isDiscounted === 'YES');
        const discount = (s.isDiscounted === 'YES' && Number(s.discountAmount) > 0)
            ? Number(s.discountAmount)
            : (isEsc ? 9000 : 0);
        const net = Math.max(0, tuition - discount);
        const payments = Array.isArray(s.payments) ? s.payments : [];
        const paid = payments.reduce((acc, p) => acc + (Number(p.amount) || 0), 0);
        const bal = Math.max(0, net - paid);

        totalAssessed += tuition;
        totalDiscount += discount;
        totalPaid += paid;
        totalBalance += bal;

        const statusText = bal === 0 ? 'Fully Paid' : (paid > 0 ? 'Partial' : 'Unpaid');

        return `
            <tr>
                <td style="text-align:center;">${idx + 1}</td>
                <td><code>${escHtml(s.lrn)}</code></td>
                <td><strong>${escHtml(s.lastName)}, ${escHtml(s.firstName)} ${escHtml(s.middleName || '')}</strong></td>
                <td style="text-align:center;">Grade ${escHtml(s.gradeLevel)} - ${escHtml(s.section)}</td>
                <td style="text-align:right;">₱${tuition.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</td>
                <td style="text-align:right;">${discount > 0 ? ('-₱' + discount.toLocaleString('en-PH', { minimumFractionDigits: 2 })) : '—'}</td>
                <td style="text-align:right; font-weight:700;">₱${net.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</td>
                <td style="text-align:right; color:#16a34a; font-weight:600;">₱${paid.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</td>
                <td style="text-align:right; color:#dc2626; font-weight:700;">₱${bal.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</td>
                <td style="text-align:center;">${statusText}</td>
            </tr>
        `;
    }).join('');

    const netPayableTotal = Math.max(0, totalAssessed - totalDiscount);

    const container = document.getElementById('printableFinancialSummaryContainer');
    if (!container) return;

    container.innerHTML = `
        <div class="fin-print-header">
            <div class="fin-print-brand">
                <img src="school-logo.png" alt="MDSJ Logo" class="fin-print-logo">
                <div class="fin-print-title-block">
                    <h1>Montessori de San Jose Foundation Inc.</h1>
                    <p>0696 P. Burgos St., Brgy. Pag-asa, San Jose, Occidental Mindoro &bull; Recognized by the Department of Education</p>
                </div>
            </div>
            <div class="fin-print-meta">
                <strong>OFFICIAL FINANCIAL REPORT</strong>
                <div>Date Issued: ${new Date().toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
            </div>
        </div>

        <div class="fin-report-banner">
            <h2>Statement of Account &amp; Comprehensive Financial Matrix</h2>
            <span>Official S.Y. ${escHtml(sy)} • ${cohort.length} Enrolled Learners</span>
        </div>

        <div class="fin-metrics-grid">
            <div class="fin-metric-box">
                <span>Total Tuition Assessed</span>
                <strong>₱${totalAssessed.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</strong>
                <small>${cohort.length} total students</small>
            </div>
            <div class="fin-metric-box">
                <span>Discounts &amp; Subsidies</span>
                <strong style="color:#d97706;">₱${totalDiscount.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</strong>
                <small>ESC &amp; institutional grants</small>
            </div>
            <div class="fin-metric-box">
                <span>Total Collections</span>
                <strong style="color:#16a34a;">₱${totalPaid.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</strong>
                <small>Actual payments received</small>
            </div>
            <div class="fin-metric-box">
                <span>Outstanding Balances</span>
                <strong style="color:#dc2626;">₱${totalBalance.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</strong>
                <small>Remaining receivables</small>
            </div>
        </div>

        <table class="fin-table">
            <thead>
                <tr>
                    <th style="width:30px; text-align:center;">#</th>
                    <th>LRN</th>
                    <th>Student Name</th>
                    <th style="text-align:center;">Grade &amp; Section</th>
                    <th style="text-align:right;">Tuition</th>
                    <th style="text-align:right;">Discount</th>
                    <th style="text-align:right;">Net Due</th>
                    <th style="text-align:right;">Total Paid</th>
                    <th style="text-align:right;">Balance</th>
                    <th style="text-align:center;">Status</th>
                </tr>
            </thead>
            <tbody>
                ${rowsHtml}
            </tbody>
            <tfoot>
                <tr>
                    <th colspan="4" style="text-align:right;">GRAND TOTALS:</th>
                    <th style="text-align:right;">₱${totalAssessed.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</th>
                    <th style="text-align:right;">₱${totalDiscount.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</th>
                    <th style="text-align:right;">₱${netPayableTotal.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</th>
                    <th style="text-align:right; color:#16a34a;">₱${totalPaid.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</th>
                    <th style="text-align:right; color:#dc2626;">₱${totalBalance.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</th>
                    <th></th>
                </tr>
            </tfoot>
        </table>

        <!-- Signatories: CARRELLE B. COLEGADO & NIÑO ALOYSIUS B. COLEGADO -->
        <div class="financial-summary-signatories">
            <div class="fin-sig-block">
                <div class="fin-sig-caption">Prepared / Certified by:</div>
                <div class="fin-sig-line"></div>
                <strong class="fin-sig-name">CARRELLE B. COLEGADO</strong>
                <span class="fin-sig-role">Registrar/In-Charge, Accounting</span>
            </div>
            <div class="fin-sig-block">
                <div class="fin-sig-caption">Approved by:</div>
                <div class="fin-sig-line"></div>
                <strong class="fin-sig-name">NI&Ntilde;O ALOYSIUS B. COLEGADO</strong>
                <span class="fin-sig-role">School President</span>
            </div>
        </div>
    `;

    document.body.classList.remove('printing-profile', 'printing-soa');
    document.body.classList.add('printing-financial-summary');

    const cleanup = () => {
        document.body.classList.remove('printing-financial-summary');
        window.removeEventListener('afterprint', cleanup);
    };

    window.addEventListener('afterprint', cleanup);

    setTimeout(() => {
        window.print();
        setTimeout(cleanup, 1200);
    }, 80);
}

// ======================== GLOBAL ATTACHMENTS & CLICK DELEGATION ========================

window.viewStudent = viewStudent;
window.realViewStudent = viewStudent;
window.openSOAModal = openSOAModal;
window.realOpenSOAModal = openSOAModal;
window.editStudent = editStudent;
window.realEditStudent = editStudent;
window.confirmDelete = confirmDelete;
window.realConfirmDelete = confirmDelete;
window.executeConfirmDelete = executeConfirmDelete;
window.realExecuteConfirmDelete = executeConfirmDelete;
window.printStudentRecord = printStudentRecord;
window.realPrintStudentRecord = printStudentRecord;
window.printSOAModal = printSOAModal;
window.realPrintSOAModal = printSOAModal;
window.toggleSOAEditMode = toggleSOAEditMode;
window.realToggleSOAEditMode = toggleSOAEditMode;
window.printSOAPageSummary = printSOAPageSummary;
window.fullPrintSOAPageSummary = printSOAPageSummary;
window.openModal = openModal;
window.closeModal = closeModal;
window.navigateTo = navigateTo;
window.fullNavigateTo = navigateTo;
window.showApp = showApp;
window.refreshAll = refreshAll;
window.findStudent = findStudent;
window.setGlobalSchoolYear = setGlobalSchoolYear;

// Upload & Document Preview Window Attachments
window.previewCurrentPhoto = previewCurrentPhoto;
window.removeCurrentPhoto = removeCurrentPhoto;
window.previewCurrentDoc = previewCurrentDoc;
window.removeCurrentDoc = removeCurrentDoc;
window.clearSignaturePad = clearSignaturePad;
window.removeCurrentSig = removeCurrentSig;
window.previewCurrentSig = previewCurrentSig;
window.saveSignaturePad = saveSignaturePad;
window.lockSignaturePad = lockSignaturePad;
window.previewDocData = previewDocData;
window.viewDocumentInModal = viewDocumentInModal;
window.openExportOptionsModal = openExportOptionsModal;
window.fullOpenExportOptionsModal = openExportOptionsModal;
window.updateExportSummary = updateExportSummary;
window.executeExportWithOptions = executeExportWithOptions;
window.handleReligionChange = handleReligionChange;
window.handleBirthRegionChange = handleBirthRegionChange;
window.handleAddrRegionChange = handleAddrRegionChange;
window.importData = importData;
window.exportAllData = exportAllData;
window.toggleTuitionAdjustForm = toggleTuitionAdjustForm;
window.onQuickDiscountChange = onQuickDiscountChange;
window.saveQuickTuitionSettings = saveQuickTuitionSettings;

// ======================== DAILY CASH IN AND OUT FLOW ENGINE ========================

const CASH_FLOW_KEY = 'mdsj_cash_flow';

function loadCashFlowInitialData() {
    if (typeof window !== 'undefined' && Array.isArray(window.SEED_CASH_FLOW_DATA) && window.SEED_CASH_FLOW_DATA.length > 0) {
        return JSON.parse(JSON.stringify(window.SEED_CASH_FLOW_DATA));
    }
    return [];
}

function getCashFlowEntries() {
    try {
        const stored = localStorage.getItem(CASH_FLOW_KEY);
        if (stored) {
            const parsed = JSON.parse(stored);
            if (Array.isArray(parsed) && parsed.length >= 100) {
                return parsed;
            }
        }
    } catch (e) {
        console.error('Error reading cash flow storage:', e);
    }
    const initial = loadCashFlowInitialData();
    if (Array.isArray(initial) && initial.length > 0) {
        saveCashFlowEntries(initial, { syncToCloud: false });
        return initial;
    }
    return [];
}

function saveCashFlowEntries(entries, options = {}) {
    let tracked = null;
    const isUserEdit = !window._isHydratingCloudState && !window._isInitializingLocalSeed && (!options || options.syncToCloud !== false);
    const listToSave = (isUserEdit && typeof prepareTrackedArraySave === 'function')
        ? ((tracked = prepareTrackedArraySave(CASH_FLOW_KEY, 'cash_flow', entries)).list)
        : entries;
    try {
        localStorage.setItem(CASH_FLOW_KEY, JSON.stringify(listToSave));
        if (isUserEdit && typeof pushAppStateToCloud === 'function') {
            pushAppStateToCloud('cash_flow', listToSave, Boolean(options && options.immediate), tracked && tracked.deletedIds);
        }
    } catch (e) {
        console.error('Error saving cash flow storage:', e);
    }
}

function refreshCashFlowPage() {
    const allEntries = getCashFlowEntries();
    const syFilterVal = document.getElementById('cashFlowSyFilter')?.value || '2026-2027';
    
    // Filter by school year for stats if selected
    const syEntries = (syFilterVal && syFilterVal !== 'ALL')
        ? allEntries.filter(e => (e.schoolYear || '2026-2027') === syFilterVal)
        : allEntries;

    // Calculate KPIs
    let totalIn = 0;
    let totalOut = 0;
    syEntries.forEach(e => {
        const amt = parseFloat(e.amount) || 0;
        if (e.type === 'IN') totalIn += amt;
        else if (e.type === 'OUT') totalOut += amt;
    });
    const netBalance = totalIn - totalOut;

    const elTotalIn = document.getElementById('statTotalCashIn');
    const elTotalOut = document.getElementById('statTotalCashOut');
    const elNet = document.getElementById('statNetCashBalance');
    const elNetSub = document.getElementById('statNetBalanceSub');
    const elCount = document.getElementById('statCashFlowTxnCount');

    if (elTotalIn) elTotalIn.innerHTML = `&#8369;${formatNumber(totalIn)}`;
    if (elTotalOut) elTotalOut.innerHTML = `&#8369;${formatNumber(totalOut)}`;
    if (elNet) {
        elNet.innerHTML = `&#8369;${formatNumber(netBalance)}`;
        elNet.style.color = netBalance >= 0 ? '#15803d' : '#dc2626';
    }
    if (elNetSub) {
        elNetSub.textContent = netBalance >= 0 ? 'Operating Cash Surplus' : 'Net Cash Deficit';
    }
    if (elCount) elCount.textContent = syEntries.length;

    // Filter entries for table
    filterCashFlow();
}

function filterCashFlow() {
    const allEntries = getCashFlowEntries();
    const syFilterVal = document.getElementById('cashFlowSyFilter')?.value || '2026-2027';
    const searchVal = (document.getElementById('cashFlowSearch')?.value || '').toLowerCase().trim();
    const typeVal = document.getElementById('cashFlowTypeFilter')?.value || 'ALL';
    const dateVal = document.getElementById('cashFlowDateFilter')?.value || '';

    const filtered = allEntries.filter(e => {
        if (syFilterVal && syFilterVal !== 'ALL' && (e.schoolYear || '2026-2027') !== syFilterVal) return false;
        if (typeVal !== 'ALL' && e.type !== typeVal) return false;
        if (dateVal && e.date !== dateVal) return false;
        if (searchVal) {
            const targetStr = `${e.refNo || ''} ${e.entity || ''} ${e.category || ''} ${e.remarks || ''} ${e.receivedBy || ''} ${e.encodedBy || ''} ${e.encoder || ''} ${e.method || ''}`.toLowerCase();
            if (!targetStr.includes(searchVal)) return false;
        }
        return true;
    });

    renderCashFlowTable(filtered);
}

function renderCashFlowTable(list) {
    const tbody = document.getElementById('cashFlowTableBody');
    if (!tbody) return;

    if (!list || list.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="10" style="text-align: center; padding: 36px 16px; color: #64748b;">
                    <i class="fas fa-folder-open" style="font-size: 2rem; color: #94a3b8; display: block; margin-bottom: 8px;"></i>
                    <strong>No Cash Flow records found</strong>
                    <p style="font-size: 0.85rem; margin-top: 4px;">Try clearing your date, school year, or search filter, or click "New Encoding" to record a transaction.</p>
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = list.map(item => {
        const isIn = item.type === 'IN';
        const badgeClass = isIn ? 'cf-badge in' : 'cf-badge out';
        const badgeIcon = isIn ? '<i class="fas fa-arrow-down"></i>' : '<i class="fas fa-arrow-up"></i>';
        const badgeText = isIn ? 'Cash In' : 'Cash Out';
        const amtClass = isIn ? 'cf-amount-in' : 'cf-amount-out';
        const sign = isIn ? '+' : '-';
        const formattedAmount = `${sign}&#8369;${formatNumber(item.amount)}`;

        // Official Receiver & Encoder formatting
        let recBadge = '<span style="color:#94a3b8; font-size:0.68rem;">—</span>';
        const rawRec = (item.receivedBy && item.receivedBy !== '—') 
            ? item.receivedBy 
            : (isIn ? (item.encoder && item.encoder.includes('Niño') ? '1. School President' : '2. Registrar/Accounting') : '');

        if (rawRec && rawRec !== '—') {
            if (rawRec.includes('President')) {
                recBadge = '<span class="status-badge" style="background:#e0f2fe; color:#0369a1; font-weight:700; padding:2px 5px;" title="1. School President"><i class="fas fa-user-tie"></i> Pres.</span>';
            } else if (rawRec.includes('Registrar') || rawRec.includes('Accounting')) {
                recBadge = '<span class="status-badge" style="background:#fef3c7; color:#92400e; font-weight:700; padding:2px 5px;" title="2. Registrar / Accounting"><i class="fas fa-cash-register"></i> Reg.</span>';
            } else {
                recBadge = `<span class="status-badge" style="background:#f8fafc; color:#0f172a; font-weight:600; padding:2px 5px; border-radius:4px; display:inline-block; max-width:100%; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; vertical-align:middle; border:1px solid #cbd5e1;" title="${escapeHtml(rawRec)}">${escapeHtml(rawRec)}</span>`;
            }
        }
        const rawEnc = item.encodedBy || (item.encoder && item.encoder.includes('Niño') ? '1. School President' : '2. Registrar/Accounting');

        const encBadge = rawEnc.includes('President')
            ? '<span class="status-badge" style="background:#e0f2fe; color:#0369a1; font-weight:700; padding:2px 5px;" title="1. School President"><i class="fas fa-user-shield"></i> Pres.</span>'
            : '<span class="status-badge" style="background:#f1f5f9; color:#334155; font-weight:700; padding:2px 5px;" title="2. Registrar / Accounting"><i class="fas fa-user-edit"></i> Reg.</span>';

        let actionBtns = `
            <button type="button" class="btn-icon view" title="View Transaction" onclick="viewCashFlowTransaction('${item.id}')" style="background:#e0f2fe; color:#0284c7;">
                <i class="fas fa-eye"></i>
            </button>
        `;
        if ((typeof isTeacher !== 'function' || !isTeacher()) && (typeof isAuditor !== 'function' || !isAuditor())) {
            actionBtns += `
                <button type="button" class="btn-icon edit" title="Edit Transaction" onclick="openNewCashFlowModal('${item.id}')" style="background:#eff6ff; color:#2563eb;">
                    <i class="fas fa-edit"></i>
                </button>
                <button type="button" class="btn-icon delete" title="Delete Transaction" onclick="deleteCashFlowEntry('${item.id}')" style="background:#fee2e2; color:#dc2626;">
                    <i class="fas fa-trash-alt"></i>
                </button>
            `;
        }

        return `
            <tr data-cf-id="${item.id}">
                <td>
                    <div style="font-weight: 600; color: #1e293b; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${item.date}</div>
                    <div style="color: #64748b; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${item.time || ''}</div>
                </td>
                <td style="text-align:center;">
                    <span class="${badgeClass}">${badgeIcon} ${badgeText}</span>
                </td>
                <td>
                    <span style="font-family: monospace; font-weight: 700; color: #0f172a; display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${escapeHtml(item.refNo)}">${escapeHtml(item.refNo)}</span>
                </td>
                <td>
                    <div style="font-weight: 600; color: #1e293b; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${escapeHtml(item.category)}">${escapeHtml(item.category)}</div>
                    ${item.remarks ? `<div style="color: #64748b; font-style: italic; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${escapeHtml(item.remarks)}">${escapeHtml(item.remarks)}</div>` : ''}
                </td>
                <td>
                    <div style="font-weight: 500; color: #334155; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${escapeHtml((isIn && (item.studentId || matchStudentForCashFlow(item.entity, item.schoolYear, item.studentId))) ? String(item.entity || '').toUpperCase() : item.entity)}">${escapeHtml((isIn && (item.studentId || matchStudentForCashFlow(item.entity, item.schoolYear, item.studentId))) ? String(item.entity || '').toUpperCase() : item.entity)}</div>
                </td>
                <td style="text-align:center;">
                    <span style="display:inline-block; max-width:100%; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; padding: 2px 5px; border-radius: 4px; background: #f1f5f9; color: #475569; font-weight: 600;" title="${escapeHtml(item.method || 'Cash')}">
                        ${escapeHtml(item.method || 'Cash')}
                    </span>
                </td>
                <td class="text-right ${amtClass}" style="font-weight: 700;">
                    ${formattedAmount}
                </td>
                <td style="text-align:center;">
                    ${recBadge}
                </td>
                <td style="text-align:center;">
                    ${encBadge}
                </td>
                <td class="text-center actions-cell">
                    ${actionBtns}
                </td>
            </tr>
        `;
    }).join('');
}

function setCashFlowDateQuick(range) {
    const dateInput = document.getElementById('cashFlowDateFilter');
    if (!dateInput) return;

    if (range === 'today') {
        dateInput.value = new Date().toISOString().split('T')[0];
    } else if (range === 'all') {
        dateInput.value = '';
    } else if (range === 'this_month') {
        dateInput.value = '';
    }
    filterCashFlow();
}

function openNewCashFlowModal(editId = null) {
    if (guardAuditorReadOnly('encoding or editing cash flow transactions')) return;
    if (typeof isTeacher === 'function' && isTeacher()) {
        showToast('Access Restricted: Teachers cannot encode cash flow transactions.', 'warning');
        return;
    }
    if (typeof canEncodeCashFlow === 'function' && !canEncodeCashFlow()) {
        showToast('Access Denied: Only Registrar and Administrator accounts can encode cash transactions.', 'error');
        return;
    }

    const form = document.getElementById('cashFlowForm');
    if (form) form.reset();

    populateCashFlowStudentDropdown();

    const cfEditId = document.getElementById('cfEditId');
    const title = document.getElementById('cashFlowModalTitle');
    const btnSubmit = document.querySelector('#cashFlowModal button[type="submit"]');

    if (editId) {
        const entries = getCashFlowEntries();
        const target = entries.find(e => e.id === editId);
        if (!target) return;

        if (cfEditId) cfEditId.value = target.id;
        if (title) title.textContent = `Edit Transaction: ${target.refNo}`;
        if (btnSubmit) btnSubmit.innerHTML = '<i class="fas fa-save"></i> Update Transaction';

        const cfType = document.getElementById('cfType');
        if (cfType) {
            cfType.value = target.type || 'IN';
            onCashFlowTypeSelectChange(target.type || 'IN');
        }
        const cfSy = document.getElementById('cfSchoolYear');
        if (cfSy) cfSy.value = target.schoolYear || currentSchoolYear || '2026-2027';

        const matchedTargetStudent = matchStudentForCashFlow(target.entity, target.schoolYear, target.studentId);
        const cfPayerType = document.getElementById('cfPayerType');
        if (cfPayerType) {
            const pType = matchedTargetStudent ? 'enrolled' : 'other';
            cfPayerType.value = pType;
            onCashFlowPayerTypeChange(pType);
        }

        const cfDate = document.getElementById('cfDate');
        if (cfDate) cfDate.value = target.date || '';
        const cfCategory = document.getElementById('cfCategory');
        if (cfCategory) cfCategory.value = target.category || '';
        const cfRefNo = document.getElementById('cfRefNo');
        if (cfRefNo) cfRefNo.value = target.refNo || '';
        const cfEntity = document.getElementById('cfEntity');
        if (cfEntity) cfEntity.value = target.entity || '';
        const cfAmount = document.getElementById('cfAmount');
        if (cfAmount) cfAmount.value = target.amount || '';
        const cfMethod = document.getElementById('cfMethod');
        if (cfMethod) cfMethod.value = target.method || 'Cash';
        const cfReceivedBy = document.getElementById('cfReceivedBy');
        const cfReceivedByText = document.getElementById('cfReceivedByText');
        const cfApprovedBy = document.getElementById('cfApprovedBy');
        const cfApprovedByCustom = document.getElementById('cfApprovedByText') || document.getElementById('cfApprovedByCustom');
        if (target.type === 'OUT') {
            if (cfReceivedByText) cfReceivedByText.value = (target.receivedBy && target.receivedBy !== '—') ? target.receivedBy : '';
            if (target.approvedBy) {
                if (target.approvedBy.includes('President')) {
                    if (cfApprovedBy) cfApprovedBy.value = '1. School President';
                    if (cfApprovedByCustom) cfApprovedByCustom.style.display = 'none';
                } else if (target.approvedBy.includes('Registrar') || target.approvedBy.includes('Accounting')) {
                    if (cfApprovedBy) cfApprovedBy.value = '2. Registrar/Accounting';
                    if (cfApprovedByCustom) cfApprovedByCustom.style.display = 'none';
                } else {
                    if (cfApprovedBy) cfApprovedBy.value = 'custom';
                    if (cfApprovedByCustom) {
                        cfApprovedByCustom.style.display = 'block';
                        cfApprovedByCustom.value = target.approvedBy;
                    }
                }
            } else {
                if (cfApprovedBy) cfApprovedBy.value = '1. School President';
                if (cfApprovedByCustom) cfApprovedByCustom.style.display = 'none';
            }
        } else {
            if (cfReceivedBy) cfReceivedBy.value = target.receivedBy || '2. Registrar/Accounting';
        }
        const cfEncodedBy = document.getElementById('cfEncodedBy');
        if (cfEncodedBy) cfEncodedBy.value = target.encodedBy || '2. Registrar/Accounting';
        const cfRemarks = document.getElementById('cfRemarks');
        if (cfRemarks) cfRemarks.value = target.remarks || '';
        const cfStudentSelect = document.getElementById('cfStudentSelect');
        if (cfStudentSelect) cfStudentSelect.value = matchedTargetStudent ? matchedTargetStudent.id : (target.studentId || '');
    } else {
        if (cfEditId) cfEditId.value = '';
        if (title) title.textContent = 'New Cash Flow Transaction';
        if (btnSubmit) btnSubmit.innerHTML = '<i class="fas fa-save"></i> Save Transaction';

        const cfDate = document.getElementById('cfDate');
        if (cfDate) cfDate.value = new Date().toISOString().split('T')[0];

        const cfSy = document.getElementById('cfSchoolYear');
        if (cfSy) cfSy.value = currentSchoolYear || '2026-2027';

        const cfPayerType = document.getElementById('cfPayerType');
        if (cfPayerType) {
            cfPayerType.value = 'enrolled';
            onCashFlowPayerTypeChange('enrolled');
        }

        const cfType = document.getElementById('cfType');
        if (cfType) {
            cfType.value = 'IN';
            onCashFlowTypeSelectChange('IN');
        }

        const cfReceivedByText = document.getElementById('cfReceivedByText');
        if (cfReceivedByText) cfReceivedByText.value = '';

        const cfApprovedBy = document.getElementById('cfApprovedBy');
        if (cfApprovedBy) cfApprovedBy.value = '1. School President';
        const cfApprovedByCustom = document.getElementById('cfApprovedByText') || document.getElementById('cfApprovedByCustom');
        if (cfApprovedByCustom) {
            cfApprovedByCustom.value = '';
            cfApprovedByCustom.style.display = 'none';
        }

        const curU = (typeof getCurrentUser === 'function') ? getCurrentUser() : null;
        const isPres = curU && (curU.username === 'admin' || (curU.role && curU.role.includes('President')));
        const cfReceivedBy = document.getElementById('cfReceivedBy');
        const cfEncodedBy = document.getElementById('cfEncodedBy');
        if (cfReceivedBy) cfReceivedBy.value = isPres ? '1. School President' : '2. Registrar/Accounting';
        if (cfEncodedBy) cfEncodedBy.value = isPres ? '1. School President' : '2. Registrar/Accounting';
    }

    const modal = document.getElementById('cashFlowModal');
    if (modal) modal.style.display = 'flex';
}

function populateCashFlowStudentDropdown() {
    const select = document.getElementById('cfStudentSelect');
    if (!select) return;

    const enrolled = (students || []).slice();

    // Sort active students first, then by Last Name, First Name
    enrolled.sort((a, b) => {
        const aInactive = ['Inactive', 'Transferred', 'Dropped'].includes(a.enrollmentStatus) ? 1 : 0;
        const bInactive = ['Inactive', 'Transferred', 'Dropped'].includes(b.enrollmentStatus) ? 1 : 0;
        if (aInactive !== bInactive) return aInactive - bInactive;
        return (a.lastName || '').localeCompare(b.lastName || '');
    });

    let html = '<option value="">-- Choose Enrolled Learner --</option>';
    enrolled.forEach(s => {
        const full = `${s.lastName || ''}, ${s.firstName || ''} ${s.middleName || ''}`.trim();
        const syTag = s.schoolYear ? ` • S.Y. ${s.schoolYear}` : '';
        html += `<option value="${s.id}" data-name="${escHtml(full)}" data-grade="${escHtml(s.gradeLevel)}" data-section="${escHtml(s.section)}" data-lrn="${escHtml(s.lrn)}">
            ${escHtml(full)} (Grade ${escHtml(s.gradeLevel)} - ${escHtml(s.section)}${escHtml(syTag)})
        </option>`;
    });

    select.innerHTML = html;
}

function onCashFlowPayerTypeChange(val) {
    const group = document.getElementById('cfEnrolledStudentGroup');
    const entityInput = document.getElementById('cfEntity');
    const entityLabel = document.getElementById('cfEntityLabel');
    const catSelect = document.getElementById('cfCategory');

    if (val === 'enrolled') {
        if (group) group.style.display = 'block';
        if (entityLabel) entityLabel.innerHTML = 'Received From (Payer / Student Name) <span class="required" style="color:#ef4444;">*</span>';
        if (entityInput) {
            entityInput.placeholder = 'Select student from dropdown above or edit name';
        }
        if (catSelect && document.getElementById('cfType')?.value === 'IN') {
            catSelect.value = 'Tuition Fee Collection';
        }
    } else if (val === 'former') {
        if (group) group.style.display = 'none';
        if (entityLabel) entityLabel.innerHTML = 'Former Student / Alumni Name <span class="required" style="color:#ef4444;">*</span>';
        if (entityInput) {
            entityInput.value = '';
            entityInput.placeholder = 'e.g. Dela Cruz, Maria (Former Student / Requesting Academic Records)';
            entityInput.focus();
        }
        if (catSelect && document.getElementById('cfType')?.value === 'IN') {
            catSelect.value = 'Miscellaneous & Other Fees';
        }
    } else {
        if (group) group.style.display = 'none';
        const type = document.getElementById('cfType')?.value || 'IN';
        if (entityLabel) {
            entityLabel.innerHTML = (type === 'IN')
                ? 'Received From (Payer Name / Agency) <span class="required" style="color:#ef4444;">*</span>'
                : 'Paid To (Payee / Vendor / Supplier) <span class="required" style="color:#ef4444;">*</span>';
        }
        if (entityInput) {
            entityInput.value = '';
            entityInput.placeholder = (type === 'IN') ? 'e.g. DepEd / PEAC / Sponsor' : 'e.g. PLDT / Batangas Electric / Supplier';
            entityInput.focus();
        }
    }
}

function onCashFlowStudentSelectChange(studentId) {
    const entityInput = document.getElementById('cfEntity');
    const catSelect = document.getElementById('cfCategory');
    if (!studentId) {
        if (entityInput) entityInput.value = '';
        return;
    }

    const s = findStudent(studentId);
    if (!s) return;

    const fullName = `${s.lastName || ''}, ${s.firstName || ''} ${s.middleName || ''}`.trim();
    if (entityInput) entityInput.value = fullName;

    // Default category to Tuition Fee Collection
    if (catSelect && document.getElementById('cfType')?.value === 'IN') {
        catSelect.value = 'Tuition Fee Collection';
    }
}

function closeCashFlowModal() {
    const modal = document.getElementById('cashFlowModal');
    if (modal) modal.style.display = 'none';
}

function onApprovedByChange(val) {
    const customInp = document.getElementById('cfApprovedByText') || document.getElementById('cfApprovedByCustom');
    if (customInp) {
        if (val === 'custom') {
            customInp.style.display = 'block';
            customInp.required = true;
            customInp.focus();
        } else {
            customInp.style.display = 'none';
            customInp.required = false;
        }
    }
}
window.onApprovedByChange = onApprovedByChange;

function onCashFlowTypeSelectChange(type) {
    const catSelect = document.getElementById('cfCategory');
    const entityLabel = document.getElementById('cfEntityLabel');
    const entityInput = document.getElementById('cfEntity');
    const receivedByGroup = document.getElementById('cfReceivedByGroup');
    const receivedBySelect = document.getElementById('cfReceivedBy');
    const receivedByText = document.getElementById('cfReceivedByText');
    const encodedByGroup = document.getElementById('cfEncodedByGroup');
    const approvedByGroup = document.getElementById('cfApprovedByGroup');
    const approvedBySelect = document.getElementById('cfApprovedBy');
    const approvedByCustom = document.getElementById('cfApprovedByCustom');

    if (type === 'IN') {
        if (entityLabel) entityLabel.innerHTML = 'Received From (Payer / Student Name) <span class="required" style="color:#ef4444;">*</span>';
        if (entityInput) entityInput.placeholder = 'e.g. Juan Dela Cruz / Maria Santos';

        // Show "Received By" dropdown selection for Cash In
        if (receivedByGroup) receivedByGroup.style.display = '';
        if (receivedBySelect) {
            receivedBySelect.style.display = '';
            receivedBySelect.required = true;
            if (!receivedBySelect.value) receivedBySelect.value = '2. Registrar/Accounting';
        }
        if (receivedByText) {
            receivedByText.style.display = 'none';
            receivedByText.required = false;
        }
        if (encodedByGroup) encodedByGroup.style.gridColumn = '';

        if (approvedByGroup) approvedByGroup.style.display = 'none';
        if (approvedBySelect) approvedBySelect.required = false;
        if (approvedByCustom) approvedByCustom.required = false;
        const approvedByTextEl = document.getElementById('cfApprovedByText');
        if (approvedByTextEl) {
            approvedByTextEl.required = false;
            approvedByTextEl.style.display = 'none';
        }

        if (catSelect) {
            catSelect.innerHTML = `
                <option value="Tuition Fee Collection" selected>Tuition Fee Collection</option>
                <option value="Downpayment / Registration">Downpayment / Registration</option>
                <option value="Miscellaneous & Other Fees">Miscellaneous &amp; Other Fees</option>
                <option value="ESC Grant Subsidy PEAC">ESC Grant Subsidy PEAC</option>
                <option value="Books & Uniforms">Books &amp; Uniforms</option>
                <option value="Graduation / Moving Up Fee">Graduation / Moving Up Fee</option>
                <option value="Other Inflow">Other Cash In</option>
            `;
        }
    } else {
        if (entityLabel) entityLabel.innerHTML = 'Paid To (Payee / Vendor / Supplier) <span class="required" style="color:#ef4444;">*</span>';
        if (entityInput) entityInput.placeholder = 'e.g. Pandayan Bookshop / PLDT Enterprise';

        // Automatically open new field for "Received by" without dropdown just for encode
        if (receivedByGroup) receivedByGroup.style.display = '';
        if (receivedBySelect) {
            receivedBySelect.style.display = 'none';
            receivedBySelect.required = false;
        }
        if (receivedByText) {
            receivedByText.style.display = '';
            receivedByText.required = true;
            receivedByText.placeholder = 'e.g. Recipient Name / Payee Representative';
        }
        if (encodedByGroup) encodedByGroup.style.gridColumn = '';

        // Cash Out adds field for Approved by
        if (approvedByGroup) approvedByGroup.style.display = '';
        if (approvedBySelect) {
            approvedBySelect.required = true;
            if (!approvedBySelect.value) approvedBySelect.value = '1. School President';
            onApprovedByChange(approvedBySelect.value);
        }

        if (catSelect) {
            catSelect.innerHTML = `
                <option value="Office & Instructional Supplies" selected>Office &amp; Instructional Supplies</option>
                <option value="Utilities & Communication">Utilities &amp; Communication (Electric, Water, Internet)</option>
                <option value="Building Maintenance & Repairs">Building Maintenance &amp; Repairs</option>
                <option value="Faculty & Staff Honorarium">Faculty &amp; Staff Honorarium</option>
                <option value="DepEd & PEAC Accreditation Fees">DepEd &amp; PEAC Accreditation Fees</option>
                <option value="Laboratory & IT Equipment">Laboratory &amp; IT Equipment</option>
                <option value="Refund / Overpayment">Refund / Overpayment</option>
                <option value="Other Outflow">Other Cash Out</option>
            `;
        }
    }
}

function normalizePersonText(str) {
    return String(str || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

function matchStudentForCashFlow(entity, schoolYear, explicitStudentId = '') {
    if (explicitStudentId) {
        const direct = findStudent(explicitStudentId);
        if (direct) return direct;
    }

    const normEntity = normalizePersonText(entity);
    const compactEntity = normEntity.replace(/\s+/g, '');
    if (!compactEntity) return null;

    const candidates = (students || []).slice().sort((a, b) => {
        const aSyMatch = (!schoolYear || a.schoolYear === schoolYear) ? 0 : 1;
        const bSyMatch = (!schoolYear || b.schoolYear === schoolYear) ? 0 : 1;
        if (aSyMatch !== bSyMatch) return aSyMatch - bSyMatch;
        const aArchived = isStudentArchived(a) ? 1 : 0;
        const bArchived = isStudentArchived(b) ? 1 : 0;
        return aArchived - bArchived;
    });

    // 1. Direct LRN or student number match in entity string
    const digitTokens = String(entity || '').match(/\d{6,14}/g) || [];
    for (const dt of digitTokens) {
        const byId = candidates.find(s => String(s.lrn || '').trim() === dt || String(s.studentNumber || '').trim() === dt);
        if (byId) return byId;
    }

    // 2. Full name match (supports "Last, First Middle", "First Last", and diacritic stripping like Muaña -> Muana)
    for (const s of candidates) {
        const last = normalizePersonText(s.lastName).replace(/\s+/g, '');
        const firstFull = normalizePersonText(s.firstName).replace(/\s+/g, '');
        const firstTokens = normalizePersonText(s.firstName).split(' ').filter(t => t.length >= 2);
        if (!last || !firstFull) continue;
        if (compactEntity.includes(last) && compactEntity.includes(firstFull)) {
            return s;
        }
        if (firstTokens.length > 0 && compactEntity.includes(last) && compactEntity.includes(firstTokens[0])) {
            return s;
        }
    }

    return null;
}

function isPlaceholderOrRef(refNo) {
    const r = String(refNo || '').trim().toLowerCase();
    return !r || r === 'or-n/a' || r === 'n/a' || r === 'na' || r === 'none' || r === '-';
}

function findMatchingSOAPaymentIndex(payments, cfEntry) {
    if (!Array.isArray(payments) || !cfEntry) return -1;
    const byCfId = payments.findIndex(p => p && p.cashFlowId && p.cashFlowId === cfEntry.id);
    if (byCfId !== -1) return byCfId;

    const refLower = String(cfEntry.refNo || '').trim().toLowerCase();
    const cfAmt = Number(cfEntry.amount) || 0;
    const cfDate = cfEntry.date || '';

    return payments.findIndex(p => {
        if (!p) return false;
        const pOr = String(p.orNumber || '').trim().toLowerCase();
        const sameAmt = Math.abs((Number(p.amount) || 0) - cfAmt) < 0.01;
        const sameDate = !cfDate || !p.date || p.date === cfDate;
        if (!isPlaceholderOrRef(refLower) && pOr === refLower && sameAmt && sameDate) return true;
        return false;
    });
}

function removeCashFlowEntryFromSOA(cfEntry) {
    if (!cfEntry || cfEntry.type !== 'IN') return false;
    const student = matchStudentForCashFlow(cfEntry.entity, cfEntry.schoolYear, cfEntry.studentId);
    if (!student || !Array.isArray(student.payments)) return false;

    const idx = findMatchingSOAPaymentIndex(student.payments, cfEntry);
    if (idx === -1) return false;

    student.payments.splice(idx, 1);
    if (typeof updateSOALiveTotals === 'function') updateSOALiveTotals(student);
    if (typeof saveStudents === 'function') saveStudents();

    const soaModal = document.getElementById('soaModal');
    if (soaModal && (soaModal.classList.contains('show') || soaModal.classList.contains('active')) && currentSOAStudentId === student.id) {
        openSOAModal(student.id);
    }
    return true;
}

function syncCashFlowEntryToSOA(entry, previousEntry = null) {
    if (!entry) return { student: null, synced: false };

    const matchedStudent = (entry.type === 'IN')
        ? matchStudentForCashFlow(entry.entity, entry.schoolYear, entry.studentId)
        : null;

    // Clean up previous student's payment if transaction was reassigned or changed to Cash Out
    if (previousEntry && previousEntry.type === 'IN') {
        const prevStudent = matchStudentForCashFlow(previousEntry.entity, previousEntry.schoolYear, previousEntry.studentId);
        if (prevStudent && (!matchedStudent || prevStudent.id !== matchedStudent.id || entry.type !== 'IN')) {
            removeCashFlowEntryFromSOA(previousEntry);
        }
    }

    if (entry.type !== 'IN' || !matchedStudent) {
        return { student: matchedStudent, synced: false };
    }

    entry.studentId = matchedStudent.id;
    if (!Array.isArray(matchedStudent.payments)) matchedStudent.payments = [];

    const existingIdx = previousEntry
        ? findMatchingSOAPaymentIndex(matchedStudent.payments, previousEntry)
        : findMatchingSOAPaymentIndex(matchedStudent.payments, entry);

    const amtVal = Number(entry.amount) || 0;
    const recLabel = entry.receivedBy ? ` (Received by ${entry.receivedBy})` : '';
    const paymentNotes = entry.remarks
        ? `${entry.remarks}${recLabel}`
        : `Payment recorded via Daily Cash Flow${recLabel}`;

    if (existingIdx !== -1) {
        const prevPay = matchedStudent.payments[existingIdx] || {};
        const keepTerm = (entry.category && !entry.category.includes('Tuition'))
            ? entry.category
            : (prevPay.term || `Installment ${existingIdx + 1}`);
        matchedStudent.payments[existingIdx] = {
            ...prevPay,
            id: prevPay.id || ('PAY-' + Date.now()),
            cashFlowId: entry.id,
            term: keepTerm,
            orNumber: entry.refNo,
            date: entry.date,
            amount: amtVal,
            method: entry.method || prevPay.method || 'Cash',
            notes: paymentNotes
        };
    } else {
        const nextInstallmentNum = matchedStudent.payments.length + 1;
        const installmentTerm = (entry.category && entry.category.includes('Tuition'))
            ? `Installment ${nextInstallmentNum}`
            : (entry.category || `Installment ${nextInstallmentNum}`);

        matchedStudent.payments.push({
            id: 'PAY-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
            cashFlowId: entry.id,
            term: installmentTerm,
            orNumber: entry.refNo,
            date: entry.date,
            amount: amtVal,
            method: entry.method || 'Cash',
            notes: paymentNotes
        });
    }

    if (typeof updateSOALiveTotals === 'function') {
        updateSOALiveTotals(matchedStudent);
    }
    if (typeof saveStudents === 'function') {
        saveStudents();
    }

    const soaModal = document.getElementById('soaModal');
    if (soaModal && (soaModal.classList.contains('show') || soaModal.classList.contains('active')) && currentSOAStudentId === matchedStudent.id) {
        openSOAModal(matchedStudent.id);
    }

    return { student: matchedStudent, synced: true };
}

function reconcileUserCashFlowInflowsToSOA() {
    if (window._reconcilingCashFlowToSOA) return false;
    window._reconcilingCashFlowToSOA = true;
    let changed = false;
    try {
        const entries = getCashFlowEntries();
        if (!Array.isArray(entries) || entries.length === 0) return false;
        const seedIds = new Set(
            (typeof window !== 'undefined' && Array.isArray(window.SEED_CASH_FLOW_DATA))
                ? window.SEED_CASH_FLOW_DATA.map(s => s && s.id).filter(Boolean)
                : []
        );

        let cfChanged = false;
        entries.forEach(entry => {
            if (!entry || entry.type !== 'IN') return;
            const isUserEncoded = !seedIds.has(entry.id) || Boolean(entry.studentId);
            if (!isUserEncoded) return;
            const student = matchStudentForCashFlow(entry.entity, entry.schoolYear, entry.studentId);
            if (!student) return;
            if (!Array.isArray(student.payments)) student.payments = [];
            const idx = findMatchingSOAPaymentIndex(student.payments, entry);
            if (idx === -1) {
                const res = syncCashFlowEntryToSOA(entry, null);
                if (res && res.synced) {
                    changed = true;
                    cfChanged = true;
                }
            }
        });
        if (cfChanged) {
            saveCashFlowEntries(entries);
        }
    } catch (e) {
        console.warn('reconcileUserCashFlowInflowsToSOA warning:', e);
    } finally {
        window._reconcilingCashFlowToSOA = false;
    }
    return changed;
}
window.reconcileUserCashFlowInflowsToSOA = reconcileUserCashFlowInflowsToSOA;

function handleSaveCashFlow(e) {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();

    if (typeof canEncodeCashFlow === 'function' && !canEncodeCashFlow()) {
        showToast('Access Restricted: Only Registrar and Administrator can encode cash transactions.', 'error');
        return;
    }

    const type = document.getElementById('cfType')?.value || 'IN';
    const date = document.getElementById('cfDate')?.value || new Date().toISOString().split('T')[0];
    const category = document.getElementById('cfCategory')?.value || 'General';
    const refNo = (document.getElementById('cfRefNo')?.value || '').trim();
    const entity = (document.getElementById('cfEntity')?.value || '').trim();
    const amountVal = parseFloat(document.getElementById('cfAmount')?.value);
    const method = document.getElementById('cfMethod')?.value || 'Cash';
    const remarks = (document.getElementById('cfRemarks')?.value || '').trim();
    const schoolYear = document.getElementById('cfSchoolYear')?.value || currentSchoolYear || '2026-2027';
    const receivedBy = (type === 'OUT') 
        ? ((document.getElementById('cfReceivedByText')?.value || document.getElementById('cfReceivedBy')?.value || '').trim() || '—') 
        : ((document.getElementById('cfReceivedBy')?.value || document.getElementById('cfReceivedByText')?.value || '2. Registrar/Accounting').trim());
    const encodedBy = document.getElementById('cfEncodedBy')?.value || '2. Registrar/Accounting';

    let approvedBy = '';
    if (type === 'OUT') {
        const apprSel = document.getElementById('cfApprovedBy');
        const apprCus = document.getElementById('cfApprovedByText') || document.getElementById('cfApprovedByCustom');
        if (apprSel && apprSel.value === 'custom') {
            approvedBy = apprCus ? apprCus.value.trim() : '';
        } else if (apprSel) {
            approvedBy = apprSel.value;
        }
        if (!approvedBy) approvedBy = '1. School President';
    }

    const selectedStudentId = document.getElementById('cfStudentSelect')?.value || '';

    if (!refNo) {
        showToast('Please enter an Official Receipt or Reference Number.', 'warning');
        document.getElementById('cfRefNo')?.focus();
        return;
    }
    if (!entity) {
        showToast('Please specify the Payer or Payee name.', 'warning');
        document.getElementById('cfEntity')?.focus();
        return;
    }
    if (isNaN(amountVal) || amountVal <= 0) {
        showToast('Please enter a valid amount greater than 0.00.', 'warning');
        document.getElementById('cfAmount')?.focus();
        return;
    }

    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });

    const matchedStudent = (type === 'IN') ? matchStudentForCashFlow(entity, schoolYear, selectedStudentId) : null;
    const payerTypeVal = document.getElementById('cfPayerType')?.value || '';
    const finalEntity = (matchedStudent || payerTypeVal === 'enrolled' || payerTypeVal === 'former') ? entity.toUpperCase() : entity;

    const cfEditIdVal = document.getElementById('cfEditId')?.value;
    const entries = getCashFlowEntries();

    if (cfEditIdVal) {
        const existingIdx = entries.findIndex(e => e.id === cfEditIdVal);
        if (existingIdx !== -1) {
            const prevSnapshot = { ...entries[existingIdx] };
            entries[existingIdx].type = type;
            entries[existingIdx].date = date;
            entries[existingIdx].schoolYear = schoolYear;
            entries[existingIdx].category = category;
            entries[existingIdx].refNo = refNo;
            entries[existingIdx].entity = finalEntity;
            entries[existingIdx].amount = amountVal;
            entries[existingIdx].method = method;
            entries[existingIdx].receivedBy = receivedBy;
            entries[existingIdx].approvedBy = (type === 'OUT') ? approvedBy : '';
            entries[existingIdx].encodedBy = encodedBy;
            entries[existingIdx].remarks = remarks;
            entries[existingIdx].studentId = matchedStudent ? matchedStudent.id : '';

            const syncRes = syncCashFlowEntryToSOA(entries[existingIdx], prevSnapshot);
            const soaNotice = syncRes.synced && syncRes.student
                ? ` & updated ${syncRes.student.lastName}'s Statement of Account`
                : '';
            saveCashFlowEntries(entries);

            // Instant email notification to ADMIN_EMAIL via nodemailer
            sendNewDataEmailAlert({
                category: 'Daily Cash Flow Ledger',
                action: 'Cash Flow Transaction Updated',
                title: `₱${amountVal.toLocaleString('en-PH', { minimumFractionDigits: 2 })} - ${entity} (${refNo})`,
                details: {
                    'Transaction Type': type === 'IN' ? 'Cash In (Collection / Payment Received)' : 'Cash Out (Expense / Disbursement)',
                    'Reference / OR No.': refNo,
                    'Payer / Payee': entity,
                    'Amount': amountVal,
                    'Category': category,
                    'Payment Method': method,
                    'Transaction Date': date,
                    'School Year': schoolYear,
                    'Received By': receivedBy,
                    'Encoded By': encodedBy,
                    'Remarks / Description': remarks || 'N/A'
                }
            });

            if (typeof logActivity === 'function') {
                logActivity('Cash Flow Updated', `Updated transaction ${refNo} (${type === 'IN' ? 'Inflow' : 'Outflow'} of ₱${formatNumber(amountVal)})${soaNotice}`, (syncRes.student || matchedStudent) || { lastName: entity, firstName: '', lrn: refNo });
            }
            closeCashFlowModal();
            refreshCashFlowPage();
            if (typeof refreshSOAPage === 'function') refreshSOAPage();
            if (typeof refreshClearancePage === 'function') refreshClearancePage();
            if (typeof refreshStudentsTable === 'function') refreshStudentsTable();
            if (typeof refreshDashboard === 'function') refreshDashboard();
            showToast(`Transaction updated successfully${soaNotice}!`, 'success');
            return;
        }
    }

    const newEntry = {
        id: 'CF-' + Date.now(),
        type: type,
        date: date,
        time: timeStr,
        schoolYear: schoolYear,
        category: category,
        refNo: refNo,
        entity: finalEntity,
        amount: amountVal,
        method: method,
        receivedBy: receivedBy,
        approvedBy: (type === 'OUT') ? approvedBy : '',
        encodedBy: encodedBy,
        encoder: encodedBy.includes('President') ? 'Niño Aloysius B. Colegado' : 'Carrelle B. Colegado',
        remarks: remarks,
        studentId: matchedStudent ? matchedStudent.id : '',
        createdAt: now.toISOString()
    };

    const syncRes = syncCashFlowEntryToSOA(newEntry, null);
    const soaSyncNotice = syncRes.synced && syncRes.student
        ? ` & automatically posted to ${syncRes.student.lastName}'s Statement of Account`
        : '';

    entries.unshift(newEntry);
    saveCashFlowEntries(entries);

    // Instant email notification to ADMIN_EMAIL via nodemailer
    sendNewDataEmailAlert({
        category: 'Daily Cash Flow Ledger',
        action: `New Cash ${type === 'IN' ? 'Inflow (Collection)' : 'Outflow (Disbursement)'} Encoded`,
        title: `₱${amountVal.toLocaleString('en-PH', { minimumFractionDigits: 2 })} - ${entity} (${refNo})`,
        details: {
            'Transaction Type': type === 'IN' ? 'Cash In (Collection / Payment Received)' : 'Cash Out (Expense / Disbursement)',
            'Reference / OR No.': refNo,
            'Payer / Payee': entity,
            'Amount': amountVal,
            'Category': category,
            'Payment Method': method,
            'Transaction Date': `${date} ${timeStr}`,
            'School Year': schoolYear,
            'Received By': receivedBy,
            'Encoded By': encodedBy,
            'Remarks / Description': remarks || 'N/A'
        }
    });

    // Log this action to Current Activities
    if (typeof logActivity === 'function') {
        const actionDesc = type === 'IN'
            ? `Recorded Cash IN of ₱${formatNumber(amountVal)} from ${entity} (${category}) - Ref: ${refNo} [Received: ${receivedBy}, Encoded: ${encodedBy}]${soaSyncNotice}`
            : `Recorded Cash OUT of ₱${formatNumber(amountVal)} to ${entity} (${category}) - Ref: ${refNo} [Disbursed by: ${receivedBy}, Encoded: ${encodedBy}]`;
        logActivity('Cash Flow Transaction', actionDesc, (syncRes.student || matchedStudent) || { lastName: entity, firstName: '', lrn: refNo });
    }

    closeCashFlowModal();
    refreshCashFlowPage();
    if (typeof refreshSOAPage === 'function') refreshSOAPage();
    if (typeof refreshClearancePage === 'function') refreshClearancePage();
    if (typeof refreshStudentsTable === 'function') refreshStudentsTable();
    if (typeof refreshDashboard === 'function') refreshDashboard();

    showToast(`Cash ${type === 'IN' ? 'In' : 'Out'} transaction saved successfully${soaSyncNotice}!`, 'success');
}

function deleteCashFlowEntry(id) {
    if (guardAuditorReadOnly('deleting cash flow transactions')) return;
    if (typeof isTeacher === 'function' && isTeacher()) {
        showToast('Access Restricted: Teachers cannot delete cash flow transactions.', 'warning');
        return;
    }

    const entries = getCashFlowEntries();
    const target = entries.find(e => e.id === id);
    if (!target) return;

    requestAdminAuth(() => {
        proceedDeleteCashFlowEntry(target);
    }, 'Delete Cash Flow Transaction', `Deleting Cash Flow transaction ${target.refNo} (${target.type === 'IN' ? 'Cash In' : 'Cash Out'} of ₱${formatNumber(target.amount)}) is an audited financial transaction. Administrator credentials verification is strictly required to proceed.`, true);
}

function proceedDeleteCashFlowEntry(target) {
    if (!confirm(`Are you sure you want to DELETE transaction ${target.refNo} (${target.type === 'IN' ? 'Cash In' : 'Cash Out'} of ₱${formatNumber(target.amount)})?\n\nThis will remove the transaction from the Cash Flow ledger.`)) {
        return;
    }

    const entries = getCashFlowEntries();
    const updated = entries.filter(e => e.id !== target.id);
    saveCashFlowEntries(updated);

    const removedFromSoa = removeCashFlowEntryFromSOA(target);

    if (typeof logActivity === 'function') {
        logActivity('Cash Flow Deletion', `Deleted Cash Flow transaction ${target.refNo} (${target.type === 'IN' ? 'Inflow' : 'Outflow'} of ₱${formatNumber(target.amount)})${removedFromSoa ? ' (Synced removal from SOA)' : ''}`, target);
    }

    refreshCashFlowPage();
    if (typeof refreshSOAPage === 'function') refreshSOAPage();
    if (typeof refreshClearancePage === 'function') refreshClearancePage();
    showToast(`Transaction record deleted successfully${removedFromSoa ? ' and removed from student SOA' : ''}.`, 'info');
}

function exportCashFlowCSV() {
    const entries = getCashFlowEntries();
    if (!entries || entries.length === 0) {
        showToast('No Cash Flow records available to export.', 'warning');
        return;
    }

    const headers = ['Transaction ID', 'Date', 'Time', 'Flow Type', 'Ref / OR No.', 'Category / Particulars', 'Payer / Payee', 'Payment Method', 'Amount (PHP)', 'Received By', 'Encoded By', 'Remarks'];
    const rows = entries.map(e => [
        `"${e.id || ''}"`,
        `"${e.date || ''}"`,
        `"${e.time || ''}"`,
        `"${e.type === 'IN' ? 'Cash In (Collection)' : 'Cash Out (Disbursement)'}"`,
        `"${(e.refNo || '').replace(/"/g, '""')}"`,
        `"${(e.category || '').replace(/"/g, '""')}"`,
        `"${(e.entity || '').replace(/"/g, '""')}"`,
        `"${e.method || 'Cash'}"`,
        e.amount ? Number(e.amount).toFixed(2) : '0.00',
        `"${(e.receivedBy || '').replace(/"/g, '""')}"`,
        `"${(e.encodedBy || e.encoder || '').replace(/"/g, '""')}"`,
        `"${(e.remarks || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `MDSJFI_Cash_Flow_Journal_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast('Cash Flow ledger exported successfully as CSV.', 'success');
}

function printCashFlowReport() {
    const entries = getCashFlowEntries();
    let totalIn = 0;
    let totalOut = 0;
    entries.forEach(e => {
        const amt = parseFloat(e.amount) || 0;
        if (e.type === 'IN') totalIn += amt;
        else if (e.type === 'OUT') totalOut += amt;
    });
    const net = totalIn - totalOut;

    const printWin = window.open('', '_blank', 'width=950,height=750');
    if (!printWin) {
        window.print();
        return;
    }

    const tableRows = entries.map((e, idx) => `
        <tr>
            <td style="padding:6px 8px; border-bottom:1px solid #e2e8f0; font-size:12px;">${idx + 1}</td>
            <td style="padding:6px 8px; border-bottom:1px solid #e2e8f0; font-size:12px;">${e.date} ${e.time || ''}</td>
            <td style="padding:6px 8px; border-bottom:1px solid #e2e8f0; font-size:12px; font-weight:bold; color:${e.type === 'IN' ? '#16a34a' : '#dc2626'};">${e.type === 'IN' ? 'INFLOW' : 'OUTFLOW'}</td>
            <td style="padding:6px 8px; border-bottom:1px solid #e2e8f0; font-size:12px; font-family:monospace;">${escapeHtml(e.refNo)}</td>
            <td style="padding:6px 8px; border-bottom:1px solid #e2e8f0; font-size:12px;"><strong>${escapeHtml(e.category)}</strong><br><small style="color:#64748b;">${escapeHtml(e.remarks || '')}</small></td>
            <td style="padding:6px 8px; border-bottom:1px solid #e2e8f0; font-size:12px;">${escapeHtml(e.entity)}</td>
            <td style="padding:6px 8px; border-bottom:1px solid #e2e8f0; font-size:12px;">${escapeHtml(e.method || 'Cash')}</td>
            <td style="padding:6px 8px; border-bottom:1px solid #e2e8f0; font-size:12px; text-align:right; font-weight:bold; color:${e.type === 'IN' ? '#16a34a' : '#dc2626'};">&#8369;${formatNumber(e.amount)}</td>
        </tr>
    `).join('');

    printWin.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>MDSJFI - Daily Cash Flow Summary Report</title>
            <style>
                body { font-family: Arial, sans-serif; margin: 24px; color: #1e293b; }
                .header { text-align: center; border-bottom: 2px solid #0b2545; padding-bottom: 12px; margin-bottom: 18px; }
                .header h2 { margin: 0; color: #0b2545; font-size: 20px; text-transform: uppercase; }
                .header p { margin: 4px 0 0 0; font-size: 13px; color: #64748b; }
                .summary-cards { display: flex; justify-content: space-between; gap: 12px; margin-bottom: 18px; }
                .card { flex: 1; border: 1px solid #cbd5e1; border-radius: 6px; padding: 10px 14px; text-align: center; }
                .card h4 { margin: 0; font-size: 11px; text-transform: uppercase; color: #64748b; }
                .card p { margin: 6px 0 0 0; font-size: 18px; font-weight: bold; }
                table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
                th { background: #f1f5f9; padding: 8px; font-size: 11px; text-transform: uppercase; text-align: left; border-bottom: 2px solid #cbd5e1; }
                .footer { display: flex; justify-content: space-between; margin-top: 40px; font-size: 12px; }
                .sig-box { text-align: center; width: 220px; border-top: 1px solid #000; padding-top: 6px; }
            </style>
        </head>
        <body>
            <div class="header">
                <h2>Montessori de San Jose Foundation Inc.</h2>
                <p>0696 P. Burgos St., Brgy. Pag-asa, San Jose, Occidental Mindoro &bull; Recognized by the Department of Education</p>
                <h3 style="margin: 8px 0 0 0; color: #134074; font-size: 16px;">DAILY CASH IN AND OUT FLOW JOURNAL REPORT</h3>
                <p style="font-size: 11px; color: #64748b;">Generated on: ${new Date().toLocaleString()}</p>
            </div>

            <div class="summary-cards">
                <div class="card" style="border-top: 3px solid #16a34a;">
                    <h4>Total Cash Inflow</h4>
                    <p style="color: #16a34a;">&#8369;${formatNumber(totalIn)}</p>
                </div>
                <div class="card" style="border-top: 3px solid #dc2626;">
                    <h4>Total Cash Outflow</h4>
                    <p style="color: #dc2626;">&#8369;${formatNumber(totalOut)}</p>
                </div>
                <div class="card" style="border-top: 3px solid #0284c7;">
                    <h4>Net Cash Balance</h4>
                    <p style="color: ${net >= 0 ? '#15803d' : '#dc2626'};">&#8369;${formatNumber(net)}</p>
                </div>
                <div class="card" style="border-top: 3px solid #64748b;">
                    <h4>Total Transactions</h4>
                    <p style="color: #1e293b;">${entries.length}</p>
                </div>
            </div>

            <table>
                <thead>
                    <tr>
                        <th style="width: 30px;">#</th>
                        <th style="width: 120px;">Date &amp; Time</th>
                        <th style="width: 75px;">Type</th>
                        <th style="width: 100px;">Ref / OR #</th>
                        <th>Category / Particulars</th>
                        <th style="width: 180px;">Payer / Payee</th>
                        <th style="width: 80px;">Method</th>
                        <th style="width: 100px; text-align: right;">Amount</th>
                    </tr>
                </thead>
                <tbody>
                    ${tableRows}
                </tbody>
            </table>

            <div class="footer" style="display: flex; justify-content: space-between; margin-top: 45px; font-size: 12px; gap: 20px;">
                <div class="sig-box" style="text-align: center; flex: 1; border-top: 1.5px solid #0f172a; padding-top: 6px;">
                    <strong>Prepared &amp; Encoded By:</strong><br><br>
                    <span style="font-weight: bold; font-size: 13px;">CARRELLE B. COLEGADO</span><br>
                    <small style="color: #64748b;">Registrar / In-Charge</small>
                </div>
                <div class="sig-box" style="text-align: center; flex: 1; border-top: 1.5px solid #0f172a; padding-top: 6px;">
                    <strong>Checked &amp; Audited By:</strong><br><br>
                    <span style="font-weight: bold; font-size: 13px;">ACCOUNTING</span><br>
                    <small style="color: #64748b;">Accounting Office</small>
                </div>
                <div class="sig-box" style="text-align: center; flex: 1; border-top: 1.5px solid #0f172a; padding-top: 6px;">
                    <strong>Approved &amp; Certified Official:</strong><br><br>
                    <span style="font-weight: bold; font-size: 13px;">NIÑO ALOYSIUS B. COLEGADO</span><br>
                    <small style="color: #64748b;">School President</small>
                </div>
            </div>
            <script>
                window.onload = function() { window.print(); };
            </script>
        </body>
        </html>
    `);
    printWin.document.close();
}

function viewCashFlowTransaction(id) {
    const entries = getCashFlowEntries();
    const item = entries.find(e => e.id === id);
    if (!item) {
        showToast('Cash flow transaction record not found.', 'warning');
        return;
    }

    const isIn = item.type === 'IN';
    const typeBadge = document.getElementById('vcfTypeBadge');
    if (typeBadge) {
        typeBadge.innerHTML = isIn 
            ? '<span class="status-badge" style="background:#dcfce7; color:#15803d; font-weight:700; padding:4px 10px; border-radius:12px; font-size:0.78rem;"><i class="fas fa-arrow-down"></i> Cash In (Collection)</span>'
            : '<span class="status-badge" style="background:#fee2e2; color:#b91c1c; font-weight:700; padding:4px 10px; border-radius:12px; font-size:0.78rem;"><i class="fas fa-arrow-up"></i> Cash Out (Disbursement)</span>';
    }

    const iconWrap = document.getElementById('vcfIconWrap');
    if (iconWrap) {
        iconWrap.style.background = isIn ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)';
        iconWrap.innerHTML = isIn ? '<i class="fas fa-hand-holding-usd" style="color:#86efac;"></i>' : '<i class="fas fa-money-bill-wave" style="color:#fca5a5;"></i>';
    }

    const titleEl = document.getElementById('vcfTitle');
    if (titleEl) {
        titleEl.textContent = isIn ? 'Cash In (Collection) Details' : 'Cash Out (Disbursement) Details';
    }

    const refEl = document.getElementById('vcfRefNo');
    if (refEl) refEl.textContent = item.refNo || '—';

    const amtEl = document.getElementById('vcfAmount');
    if (amtEl) {
        amtEl.textContent = `${isIn ? '+' : '-'}₱${formatNumber(item.amount)}`;
        amtEl.style.color = isIn ? '#15803d' : '#dc2626';
    }

    const methodEl = document.getElementById('vcfMethod');
    if (methodEl) methodEl.innerHTML = `<i class="fas fa-wallet"></i> Payment Method: <strong>${escapeHtml(item.method || 'Cash')}</strong>`;

    const dtEl = document.getElementById('vcfDateTime');
    if (dtEl) dtEl.textContent = `${item.date || '—'} ${item.time ? 'at ' + item.time : ''}`;

    const syEl = document.getElementById('vcfSchoolYear');
    if (syEl) syEl.textContent = item.schoolYear || currentSchoolYear || '2026-2027';

    const entLabel = document.getElementById('vcfEntityLabel');
    if (entLabel) entLabel.textContent = isIn ? 'Received From (Payer / Student Name)' : 'Paid To (Payee / Vendor / Supplier)';

    const entEl = document.getElementById('vcfEntity');
    if (entEl) entEl.textContent = item.entity || '—';

    const catEl = document.getElementById('vcfCategory');
    if (catEl) catEl.textContent = item.category || '—';

    const rawRec = (item.receivedBy && item.receivedBy !== '—') 
        ? item.receivedBy 
        : (isIn ? (item.encoder && item.encoder.includes('Niño') ? '1. School President (Niño Aloysius B. Colegado)' : '2. Registrar/Accounting (Carrelle B. Colegado)') : '—');
    const recEl = document.getElementById('vcfReceivedBy');
    if (recEl) recEl.textContent = rawRec;

    const rawEnc = item.encodedBy || (item.encoder && item.encoder.includes('Niño') ? '1. School President (Niño Aloysius B. Colegado)' : '2. Registrar/Accounting (Carrelle B. Colegado)');
    const encEl = document.getElementById('vcfEncodedBy');
    if (encEl) encEl.textContent = rawEnc;

    const remEl = document.getElementById('vcfRemarks');
    if (remEl) remEl.textContent = item.remarks || 'None';

    const apprRow = document.getElementById('vcfApprovedByRow');
    const apprEl = document.getElementById('vcfApprovedBy');
    if (apprRow && apprEl) {
        if (!isIn && item.approvedBy) {
            apprRow.style.display = 'flex';
            apprEl.textContent = item.approvedBy;
        } else {
            apprRow.style.display = 'none';
        }
    }

    const printBtn = document.getElementById('btnVcfPrint');
    if (printBtn) {
        printBtn.onclick = function() {
            printCashFlowVoucher(item.id);
        };
    }

    openModal('viewCashFlowModal');
}
window.viewCashFlowTransaction = viewCashFlowTransaction;

function printCashFlowVoucher(id) {
    const entries = getCashFlowEntries();
    const item = entries.find(e => e.id === id);
    if (!item) {
        showToast('Transaction record not found.', 'warning');
        return;
    }

    const printWin = window.open('', '_blank', 'width=880,height=750');
    if (!printWin) {
        showToast('Please allow popup windows to print transaction voucher.', 'warning');
        return;
    }

    const isIn = item.type === 'IN';
    const docTitle = isIn ? 'OFFICIAL CASH RECEIPT VOUCHER' : 'OFFICIAL CASH DISBURSEMENT VOUCHER';
    const badgeColor = isIn ? '#16a34a' : '#dc2626';
    const sy = item.schoolYear || currentSchoolYear || '2026-2027';
    const nowStr = new Date().toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' });

    const rawRec = (item.receivedBy && item.receivedBy !== '—') 
        ? item.receivedBy 
        : (isIn ? (item.encoder && item.encoder.includes('Niño') ? 'Niño Aloysius B. Colegado' : 'Carrelle B. Colegado') : 'Official Signatory');

    const rawEnc = (item.encoder && item.encoder.includes('Niño')) 
        ? 'Niño Aloysius B. Colegado' 
        : (item.encodedBy && item.encodedBy.includes('President') ? 'Niño Aloysius B. Colegado' : (item.encoder || 'Carrelle B. Colegado'));

    let rawAppr = item.approvedBy || '';
    if (!rawAppr) {
        rawAppr = 'Niño Aloysius B. Colegado';
    } else if (rawAppr.includes('President') || rawAppr.includes('Niño') || rawAppr.includes('Nino')) {
        rawAppr = 'Niño Aloysius B. Colegado';
    } else if (rawAppr.includes('Registrar') || rawAppr.includes('Carrelle') || rawAppr.includes('Accounting')) {
        rawAppr = 'Carrelle B. Colegado';
    }

    function isSameSignatory(enc, rec) {
        if (!enc || !rec) return false;
        const e = enc.toString().trim().toLowerCase();
        const r = rec.toString().trim().toLowerCase();
        if (e === r) return true;
        if ((e.includes('president') || e.includes('niño') || e.includes('nino') || e.includes('colegado, niño') || e.includes('colegado, nino')) && 
            (r.includes('president') || r.includes('niño') || r.includes('nino') || r.includes('colegado, niño') || r.includes('colegado, nino'))) return true;
        if ((e.includes('registrar') || e.includes('carrelle') || e.includes('accounting')) && 
            (r.includes('registrar') || r.includes('carrelle') || r.includes('accounting'))) return true;
        return false;
    }

    const isOut = (item.type || '').toUpperCase() === 'OUT';
    const isSame = isOut ? isSameSignatory(rawEnc, rawAppr) : isSameSignatory(rawEnc, rawRec);

    let sigHtml = '';
    if (isSame) {
        const singleLabel = isOut ? 'Encoded &amp; Approved By:' : 'Encoded &amp; Received By:';
        const singleSubtitle = isOut ? 'Official Encoder / Authorized Signatory' : 'Official Encoder / Authorized Signatory / Recipient';
        sigHtml = `
            <div class="signatures" style="margin-top: 35px; display: flex; justify-content: flex-start; page-break-inside: avoid;">
                <div class="sig-box" style="text-align: center; width: 44%;">
                    <div class="sig-label" style="font-size: 11px; font-weight: bold; color: #334155; margin-bottom: 28px; text-align: left;">${singleLabel}</div>
                    <div class="sig-line" style="border-top: 1.5px solid #000; margin-bottom: 4px;"></div>
                    <div class="sig-name" style="font-weight: bold; font-size: 13px;">${escapeHtml(rawEnc)}</div>
                    <div class="sig-title" style="font-size: 11px; color: #475569;">${singleSubtitle}</div>
                </div>
            </div>
        `;
    } else {
        const rightLabel = isOut ? 'Approved By:' : 'Received By:';
        const rightName = isOut ? rawAppr : rawRec;
        const rightSubtitle = isOut ? 'Authorized Signatory / School Approver' : 'Authorized Signatory / Recipient';
        sigHtml = `
            <div class="signatures" style="margin-top: 35px; display: flex; justify-content: space-between; page-break-inside: avoid;">
                <div class="sig-box" style="text-align: center; width: 44%;">
                    <div class="sig-label" style="font-size: 11px; font-weight: bold; color: #334155; margin-bottom: 28px; text-align: left;">Encoded By:</div>
                    <div class="sig-line" style="border-top: 1.5px solid #000; margin-bottom: 4px;"></div>
                    <div class="sig-name">${escapeHtml(rawEnc)}</div>
                    <div class="sig-title">Official Encoder / Accounting Staff</div>
                </div>
                <div class="sig-box" style="text-align: center; width: 44%;">
                    <div class="sig-label" style="font-size: 11px; font-weight: bold; color: #334155; margin-bottom: 28px; text-align: left;">${rightLabel}</div>
                    <div class="sig-line" style="border-top: 1.5px solid #000; margin-bottom: 4px;"></div>
                    <div class="sig-name">${escapeHtml(rightName)}</div>
                    <div class="sig-title">${rightSubtitle}</div>
                </div>
            </div>
        `;
    }

    printWin.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>MDSJFI - ${docTitle} (${escapeHtml(item.refNo)})</title>
            <style>
                body { font-family: Arial, sans-serif; margin: 24px; color: #1e293b; background: #fff; }
                .header { display: flex; align-items: center; justify-content: center; gap: 16px; border-bottom: 2px solid #0b2545; padding-bottom: 12px; margin-bottom: 16px; }
                .header h2 { margin: 0; color: #0b2545; font-size: 20px; text-transform: uppercase; letter-spacing: 0.5px; }
                .header p { margin: 3px 0 0 0; font-size: 12px; color: #64748b; }
                .meta-bar { display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 16px; background: #f8fafc; padding: 10px 14px; border-radius: 6px; border: 1px solid #e2e8f0; }
                .voucher-card { border: 2px solid #cbd5e1; border-radius: 8px; padding: 20px; margin-bottom: 16px; background: #fff; }
                .row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px dashed #e2e8f0; font-size: 13px; }
                .row .label { color: #64748b; font-weight: 600; width: 220px; }
                .row .val { color: #0f172a; font-weight: bold; flex: 1; }
                .amount-highlight { font-size: 20px; color: ${badgeColor}; }
                .signatures { margin-top: 35px; display: flex; justify-content: space-between; page-break-inside: avoid; }
                .sig-box { text-align: center; width: 44%; }
                .sig-label { font-size: 11px; font-weight: bold; color: #334155; margin-bottom: 28px; text-align: left; }
                .sig-line { border-top: 1.5px solid #000; margin-bottom: 4px; }
                .sig-name { font-weight: bold; font-size: 13px; }
                .sig-title { font-size: 11px; color: #475569; }
                @media print {
                    @page { size: portrait; margin: 12mm; }
                    body { margin: 0; }
                    .no-print-bar { display: none !important; }
                }
            </style>
        </head>
        <body>
            <div class="no-print-bar" style="position: sticky; top: 0; left: 0; right: 0; z-index: 9999; background: #0b2545; color: #fff; padding: 10px 18px; display: flex; justify-content: space-between; align-items: center; box-shadow: 0 2px 8px rgba(0,0,0,0.25); margin: -24px -24px 20px -24px;">
                <div style="font-weight: 700; font-size: 13.5px; display: flex; align-items: center; gap: 8px;">
                    <img src="school-logo.png" style="width: 24px; height: 24px; object-fit: contain;">
                    <span>MDSJFI Official Voucher Preview</span>
                </div>
                <div style="display: flex; gap: 8px;">
                    <button onclick="window.print()" style="background: #16a34a; color: #fff; border: none; padding: 6px 14px; border-radius: 4px; font-weight: bold; cursor: pointer; font-size: 12px; display: flex; align-items: center; gap: 6px;">
                        <i class="fas fa-print"></i> Print Voucher
                    </button>
                    <button onclick="exportDocToPdf()" style="background: #0284c7; color: #fff; border: none; padding: 6px 14px; border-radius: 4px; font-weight: bold; cursor: pointer; font-size: 12px; display: flex; align-items: center; gap: 6px;">
                        <i class="fas fa-file-pdf"></i> Export as PDF
                    </button>
                    <button onclick="window.close()" style="background: #475569; color: #fff; border: none; padding: 6px 14px; border-radius: 4px; font-weight: bold; cursor: pointer; font-size: 12px;">
                        Close
                    </button>
                </div>
            </div>
            <div class="header">
                <img src="school-logo.png" alt="MDSJFI Official Logo" style="height:65px; width:65px; object-fit:contain;" onerror="this.src='logo.jpg'; this.onerror=null;">
                <div style="text-align:center;">
                    <h2>MONTESSORI DE SAN JOSE FOUNDATION INC.</h2>
                    <p style="margin: 2px 0 0 0; font-size: 12px; color: #475569;">0696 P. Burgos St., Brgy. Pag-asa, San Jose, Occidental Mindoro</p>
                    <p style="margin: 3px 0 0 0; font-size: 12px; font-weight: bold; color: #0b2545;">School Year ${sy}</p>
                    <h3 style="margin: 6px 0 0 0; color: #1e293b; font-size: 15px; letter-spacing: 0.5px; text-transform:uppercase;">${docTitle}</h3>
                    <p style="margin: 2px 0 0 0; font-size: 11px; color: #0b2545; font-weight: bold;">Daily Cash In &amp; Out Journal &bull; Printed: ${nowStr}</p>
                </div>
            </div>

            <div class="meta-bar">
                <div><strong>Flow Type:</strong> <span style="color:${badgeColor}; font-weight:bold;">${isIn ? 'Cash In (Collection / Income)' : 'Cash Out (Disbursement / Expense)'}</span></div>
                <div><strong>Ref / OR No.:</strong> <span style="font-family:monospace; font-weight:bold;">${escapeHtml(item.refNo)}</span></div>
            </div>

            <div class="voucher-card">
                <div class="row">
                    <span class="label">Date &amp; Time Recorded:</span>
                    <span class="val">${item.date} ${item.time ? 'at ' + item.time : ''}</span>
                </div>
                <div class="row">
                    <span class="label">${isIn ? 'Received From (Payer):' : 'Paid To (Payee / Vendor):'}</span>
                    <span class="val" style="font-size:14px;">${escapeHtml(item.entity)}</span>
                </div>
                <div class="row">
                    <span class="label">Category / Particulars:</span>
                    <span class="val">${escapeHtml(item.category)}</span>
                </div>
                <div class="row">
                    <span class="label">Payment Method:</span>
                    <span class="val">${escapeHtml(item.method || 'Cash')}</span>
                </div>
                <div class="row">
                    <span class="label">Remarks / Description:</span>
                    <span class="val" style="font-weight:normal; color:#334155;">${escapeHtml(item.remarks || 'None')}</span>
                </div>
                ${isOut && item.approvedBy ? `
                <div class="row">
                    <span class="label">Approved By:</span>
                    <span class="val">${escapeHtml(item.approvedBy)}</span>
                </div>
                ` : ''}
                ${isOut && item.receivedBy && item.receivedBy !== '—' ? `
                <div class="row">
                    <span class="label">Received By (Payee Representative):</span>
                    <span class="val">${escapeHtml(item.receivedBy)}</span>
                </div>
                ` : ''}
                <div class="row" style="border-bottom: 2px solid #0b2545; padding: 14px 0;">
                    <span class="label" style="font-size: 15px;">TOTAL AMOUNT TRANSACTED:</span>
                    <span class="val amount-highlight">&#8369;${formatNumber(item.amount)}</span>
                </div>
            </div>

            ${sigHtml}

            <script src="https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js"></script>
            <script>
                function exportDocToPdf() {
                    if (typeof html2pdf !== 'undefined') {
                        const bar = document.querySelector('.no-print-bar');
                        if (bar) bar.style.display = 'none';
                        const opt = {
                            margin: [10, 10, 10, 10],
                            filename: ('MDSJFI_Voucher_' + '${escapeHtml(item.refNo)}').replace(/[^a-z0-9_\\-\\.]/gi, '_') + '.pdf',
                            image: { type: 'jpeg', quality: 0.98 },
                            html2canvas: { scale: 2, useCORS: true },
                            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
                        };
                        html2pdf().set(opt).from(document.body).save().then(() => {
                            if (bar) bar.style.display = 'flex';
                        }).catch(() => {
                            if (bar) bar.style.display = 'flex';
                            window.print();
                        });
                    } else {
                        window.print();
                    }
                }
            </script>
        </body>
        </html>
    `);
    printWin.document.close();
}

function handleImportCashFlowClick() {
    if (guardAuditorReadOnly('importing cash flow data')) return;
    if (typeof isTeacher === 'function' && isTeacher()) {
        showToast('Access Restricted: Teachers cannot import cash transactions.', 'warning');
        return;
    }
    const input = document.getElementById('cashFlowFileInput');
    if (input) input.click();
}

function importCashFlowFile(event) {
    if (guardAuditorReadOnly('importing cash flow data')) {
        if (event && event.target) event.target.value = '';
        return;
    }
    const file = event.target.files && event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const content = e.target.result;
            const imported = parseCashFlowCsv(content);
            if (!imported || imported.length === 0) {
                showToast('No valid cash flow transactions recognized in file.', 'warning');
                return;
            }

            const current = getCashFlowEntries();
            const existingRefs = new Set(current.map(c => `${c.type}_${c.refNo}_${c.date}`));
            let addedCount = 0;

            imported.forEach(item => {
                const key = `${item.type}_${item.refNo}_${item.date}`;
                if (!existingRefs.has(key)) {
                    current.push(item);
                    existingRefs.add(key);
                    addedCount++;
                    if (item.type === 'IN') {
                        syncCashFlowEntryToSOA(item, null);
                    }
                }
            });

            // Sort descending by date
            current.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
            saveCashFlowEntries(current);
            refreshCashFlowPage();
            if (typeof refreshSOAPage === 'function') refreshSOAPage();
            if (typeof refreshClearancePage === 'function') refreshClearancePage();

            if (typeof logActivity === 'function') {
                logActivity('Cash Flow Import', `Imported ${addedCount} transactions from ${file.name}`);
            }

            showToast(`Successfully imported ${addedCount} new cash flow transactions!`, 'success');
        } catch (err) {
            console.error('Import cash flow error:', err);
            showToast('Failed to process cash flow file: ' + err.message, 'error');
        } finally {
            event.target.value = '';
        }
    };
    reader.readAsText(file);
}

function parseCashFlowCsv(raw) {
    const lines = raw.split(/\r?\n/);
    const parsed = [];
    let section = 'ALL';

    const parseRow = (line) => {
        const res = [];
        let cur = '';
        let inQuotes = false;
        for (let i = 0; i < line.length; i++) {
            const c = line[i];
            if (c === '"') {
                if (inQuotes && line[i + 1] === '"') {
                    cur += '"';
                    i++;
                } else {
                    inQuotes = !inQuotes;
                }
            } else if (c === ',' && !inQuotes) {
                res.push(cur.trim());
                cur = '';
            } else {
                cur += c;
            }
        }
        res.push(cur.trim());
        return res;
    };

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;
        if (line.includes('MDSJFI DAILY CASH INFLOW TRACKER')) {
            section = 'IN';
            continue;
        }
        if (line.includes('MDSJFI DAILY CASH OUTFLOW')) {
            section = 'OUT';
            continue;
        }

        const cols = parseRow(line);

        // Standard Exported CSV format
        if (cols.length >= 9 && (cols[3] === 'Cash In (Collection)' || cols[3] === 'Cash Out (Disbursement)' || cols[3] === 'IN' || cols[3] === 'OUT')) {
            const flowType = (cols[3].includes('In') || cols[3] === 'IN') ? 'IN' : 'OUT';
            const amt = parseFloat((cols[8] || '0').replace(/,/g, '')) || 0;
            if (amt > 0) {
                parsed.push({
                    id: cols[0] || ('CF-' + Date.now() + '-' + parsed.length),
                    type: flowType,
                    date: cols[1] || new Date().toISOString().split('T')[0],
                    time: cols[2] || '08:00 AM',
                    refNo: cols[4] || 'N/A',
                    category: cols[5] || 'General',
                    entity: cols[6] || 'N/A',
                    method: cols[7] || 'Cash',
                    amount: amt,
                    encoder: cols[9] || 'Registrar Staff',
                    remarks: cols[10] || '',
                    createdAt: (cols[1] || new Date().toISOString().split('T')[0]) + 'T08:00:00.000Z'
                });
            }
            continue;
        }

        // Multi-tracker Inflow template format
        if (section === 'IN' || (!line.includes('MDSJFI DAILY CASH') && cols[0] && cols[0].startsWith('2026-') && cols.length >= 11 && !cols[1].startsWith('DV-'))) {
            if (cols[0] && cols[0].startsWith('202')) {
                const dateClean = cols[0].replace('2026-06-026', '2026-06-26').replace('2026-0615', '2026-06-15');
                const amt = parseFloat((cols[10] || '0').replace(/,/g, '')) || 0;
                if (amt > 0) {
                    const grade = cols[4] || '';
                    const remarks = [cols[7] || '', grade ? `(${grade})` : '', cols[14] || ''].filter(Boolean).join(' - ');
                    parsed.push({
                        id: 'CF-IN-' + Date.now() + '-' + parsed.length,
                        type: 'IN',
                        date: dateClean,
                        time: '08:30 AM',
                        category: cols[6] || 'Tuition / Fee Collection',
                        refNo: cols[1] || 'OR-N/A',
                        entity: cols[3] || 'Student / Payor',
                        amount: amt,
                        method: cols[8] || 'Cash',
                        remarks: remarks,
                        encoder: cols[13] || 'Rea Mea Asong',
                        createdAt: dateClean + 'T08:30:00.000Z'
                    });
                }
            }
        } else if (section === 'OUT' || (cols[0] && cols[0].startsWith('2026-') && cols[1] && cols[1].startsWith('DV-'))) {
            // Multi-tracker Outflow template format
            if (cols[0] && cols[0].startsWith('202')) {
                const amt = parseFloat((cols[7] || '0').replace(/,/g, '')) || 0;
                if (amt > 0) {
                    const remParts = [cols[4] || '', cols[9] ? `Paid by ${cols[9]}` : '', cols[8] ? `Approved by ${cols[8]}` : ''].filter(Boolean);
                    parsed.push({
                        id: 'CF-OUT-' + Date.now() + '-' + parsed.length,
                        type: 'OUT',
                        date: cols[0],
                        time: '09:00 AM',
                        category: cols[3] || 'School Expenses',
                        refNo: cols[1] || 'DV-N/A',
                        entity: cols[2] || 'Payee / Supplier',
                        amount: amt,
                        method: cols[5] || 'Cash',
                        remarks: remParts.join(' | '),
                        encoder: cols[9] || 'Cashier',
                        createdAt: cols[0] + 'T09:00:00.000Z'
                    });
                }
            }
        }
    }
    return parsed;
}

window.handleImportCashFlowClick = handleImportCashFlowClick;
window.importCashFlowFile = importCashFlowFile;
window.openNewCashFlowModal = openNewCashFlowModal;
window.closeCashFlowModal = closeCashFlowModal;
window.onCashFlowTypeSelectChange = onCashFlowTypeSelectChange;
window.onCashFlowPayerTypeChange = onCashFlowPayerTypeChange;
window.onCashFlowStudentSelectChange = onCashFlowStudentSelectChange;
window.populateCashFlowStudentDropdown = populateCashFlowStudentDropdown;
window.handleSaveCashFlow = handleSaveCashFlow;
window.refreshCashFlowPage = refreshCashFlowPage;
window.filterCashFlow = filterCashFlow;
window.setCashFlowDateQuick = setCashFlowDateQuick;
window.deleteCashFlowEntry = deleteCashFlowEntry;
window.exportCashFlowCSV = exportCashFlowCSV;
window.printCashFlowReport = printCashFlowReport;
window.printCashFlowVoucher = printCashFlowVoucher;
window.startStudentPhotoCamera = startStudentPhotoCamera;
window.stopStudentPhotoCamera = stopStudentPhotoCamera;
window.switchStudentCameraFacing = switchStudentCameraFacing;
window.captureStudentPhoto = captureStudentPhoto;
window.retakeStudentPhoto = retakeStudentPhoto;
window.compressAndResizeImage = compressAndResizeImage;

// ======================== EXAMINATION CLEARANCE ENGINE & OVERRIDES ========================

function getExamOverrides() {
    try {
        const raw = localStorage.getItem('mdsj_exam_overrides');
        if (raw !== null) {
            const parsed = JSON.parse(raw);
            if (parsed && typeof parsed === 'object') {
                return parsed;
            }
        }
        // Seed default promissory notes and exam overrides for learners with outstanding balances ONLY on first initial launch
        const defaultOverrides = {
            "STU-2026-07001": {
                status: "OVERRIDDEN",
                reason: "Promissory Note Filed (Approved by Administration)",
                authorizedBy: "NIÑO ALOYSIUS B. COLEGADO (School President)",
                dueDate: "2026-11-15",
                notes: "Parent promised to settle remaining ₱500 balance on or before Nov 15, 2026.",
                updatedAt: "2026-10-24T08:00:00.000Z",
                dateStr: "2026-10-24"
            },
            "STU-2026-07002": {
                status: "OVERRIDDEN",
                reason: "Learner Made Partial Payment",
                authorizedBy: "CARRELLE B. COLEGADO (Registrar / Accounting)",
                dueDate: "2026-11-20",
                notes: "Partial payment made. Remaining ₱2,500 to be settled in 2 installments.",
                updatedAt: "2026-10-24T08:00:00.000Z",
                dateStr: "2026-10-24"
            },
            "STU-2026-10010": {
                status: "OVERRIDDEN",
                reason: "Promissory Note Filed (Approved by Administration)",
                authorizedBy: "CARRELLE B. COLEGADO (Registrar / Accounting)",
                dueDate: "2026-11-10",
                notes: "Official promissory note signed by parents on file at Registrar office.",
                updatedAt: "2026-10-24T08:00:00.000Z",
                dateStr: "2026-10-24"
            }
        };
        saveExamOverrides(defaultOverrides, { syncToCloud: false });
        return defaultOverrides;
    } catch(e) {
        return {};
    }
}

function saveExamOverrides(overrides, options = {}) {
    try {
        localStorage.setItem('mdsj_exam_overrides', JSON.stringify(overrides));
        if (!window._isHydratingCloudState && !window._isInitializingLocalSeed && (!options || options.syncToCloud !== false) && typeof pushAppStateToCloud === 'function') {
            pushAppStateToCloud('exam_overrides', overrides, Boolean(options && options.immediate));
        }
    } catch(e) {
        console.error('Error saving exam clearance overrides:', e);
    }
}

function getStudentExamOverride(studentId) {
    if (!studentId) return null;
    const overrides = getExamOverrides();
    const rawId = String(studentId).trim();
    const cleanId = rawId.replace(/^STU-/, '');
    if (overrides[rawId]) return overrides[rawId];
    if (overrides[cleanId]) return overrides[cleanId];
    if (overrides['STU-' + cleanId]) return overrides['STU-' + cleanId];
    const s = findStudent(studentId);
    if (s && s.studentNumber && overrides[s.studentNumber]) return overrides[s.studentNumber];
    if (s && s.lrn && overrides[s.lrn]) return overrides[s.lrn];
    return (s && s.examOverride) ? s.examOverride : null;
}

function getClearanceRosterData() {
    const syFilter = document.getElementById('clearanceFilterSy');
    const selectedSy = syFilter ? syFilter.value : (currentSchoolYear || '2026-2027');

    let cohort = (students || []).filter(s => s.enrollmentStatus !== 'Inactive' && s.enrollmentStatus !== 'Transferred' && s.enrollmentStatus !== 'Dropped');
    if (selectedSy && selectedSy !== 'ALL') {
        cohort = cohort.filter(s => (s.schoolYear || '2026-2027') === selectedSy);
    }

    const overrides = getExamOverrides();

    return cohort.map(s => {
        const tuition = Number(s.tuitionFee) || DEFAULT_BASE_TUITION;
        const isEsc = (s.escGrantee === 'YES');
        const isDisc = (isEsc || s.isDiscounted === 'YES');
        const discount = (s.isDiscounted === 'YES' && Number(s.discountAmount) > 0)
            ? Number(s.discountAmount)
            : (isEsc ? 9000 : 0);
        const net = Math.max(0, tuition - discount);
        const payments = Array.isArray(s.payments) ? s.payments : [];
        const totalPaid = payments.reduce((acc, p) => acc + (Number(p.amount) || 0), 0);
        const remainingBalance = Math.max(0, net - totalPaid);

        // Clearance rule: A learner is CLEARED if remainingBalance === 0 OR authorized override exists
        const sRawId = String(s.id || '').trim();
        const sCleanId = sRawId.replace(/^STU-/, '');
        const override = overrides[sRawId] || overrides[sCleanId] || overrides['STU-' + sCleanId] || (s.studentNumber && (overrides[s.studentNumber] || overrides['STU-' + String(s.studentNumber).replace(/^STU-/, '')])) || s.examOverride || null;
        const isOverridden = Boolean(override && override.status === 'OVERRIDDEN');
        const isCleared = (remainingBalance === 0) || isOverridden;

        return {
            student: s,
            id: s.id,
            lrn: s.lrn,
            fullName: `${s.lastName || ''}, ${s.firstName || ''} ${s.middleName || ''}`.trim(),
            gradeLevel: s.gradeLevel,
            section: s.section,
            schoolYear: s.schoolYear || '2026-2027',
            isEsc: isEsc,
            tuition: tuition,
            discount: discount,
            netTuition: net,
            totalPaid: totalPaid,
            remainingBalance: remainingBalance,
            isCleared: isCleared,
            isOverridden: isOverridden,
            override: override
        };
    });
}

function refreshClearancePage() {
    const data = getClearanceRosterData();
    const totalCount = data.length;
    const clearedCount = data.filter(d => d.isCleared).length;
    const pendingCount = totalCount - clearedCount;
    const clearanceRate = totalCount > 0 ? Math.round((clearedCount / totalCount) * 100) : 0;
    const promissoryCount = data.filter(d => d.isOverridden).length;

    const elTotal = document.getElementById('statClearanceTotal');
    const elCleared = document.getElementById('statClearanceCleared');
    const elPending = document.getElementById('statClearancePending');
    const elRate = document.getElementById('statClearanceRate');
    const elSySub = document.getElementById('statClearanceSySub');
    const syFilter = document.getElementById('clearanceFilterSy');
    const badgeAll = document.getElementById('badgeClearanceAllCount');
    const badgePromissory = document.getElementById('badgeClearancePromissoryCount');

    if (elTotal) elTotal.textContent = totalCount;
    if (elCleared) elCleared.textContent = clearedCount;
    if (elPending) elPending.textContent = pendingCount;
    if (elRate) elRate.textContent = clearanceRate + '%';
    if (badgeAll) badgeAll.textContent = totalCount;
    if (badgePromissory) badgePromissory.textContent = promissoryCount;

    if (elSySub && syFilter) {
        const qVal = document.getElementById('clearanceFilterQuarter')?.value || '4th';
        elSySub.textContent = (syFilter.value === 'ALL') ? `${qVal} Quarter &bull; All School Years` : `${qVal} Qtr &bull; S.Y. ${syFilter.value}`;
    }

    filterClearanceTable();
    renderPromissoryClearanceTable();
}

function switchClearanceSubTab(tabName) {
    const btnAll = document.getElementById('tabBtnClearanceAll');
    const btnPromissory = document.getElementById('tabBtnClearancePromissory');
    const contAll = document.getElementById('clearanceAllTabContainer');
    const contPromissory = document.getElementById('clearancePromissoryTabContainer');
    const actPromissory = document.getElementById('promissoryTabActionContainer');

    if (tabName === 'promissory') {
        if (btnAll) {
            btnAll.classList.remove('active');
            btnAll.style.background = '#f1f5f9';
            btnAll.style.color = '#475569';
        }
        if (btnPromissory) {
            btnPromissory.classList.add('active');
            btnPromissory.style.background = '#0b2545';
            btnPromissory.style.color = '#fff';
        }
        if (contAll) {
            contAll.classList.add('tab-hidden');
            contAll.style.display = 'none';
        }
        if (contPromissory) {
            contPromissory.classList.remove('tab-hidden');
            contPromissory.style.display = 'flex';
        }
        if (actPromissory) actPromissory.style.display = 'block';
        renderPromissoryClearanceTable();
    } else {
        if (btnAll) {
            btnAll.classList.add('active');
            btnAll.style.background = '#0b2545';
            btnAll.style.color = '#fff';
        }
        if (btnPromissory) {
            btnPromissory.classList.remove('active');
            btnPromissory.style.background = '#f1f5f9';
            btnPromissory.style.color = '#475569';
        }
        if (contAll) {
            contAll.classList.remove('tab-hidden');
            contAll.style.display = 'flex';
        }
        if (contPromissory) {
            contPromissory.classList.add('tab-hidden');
            contPromissory.style.display = 'none';
        }
        if (actPromissory) actPromissory.style.display = 'none';
        filterClearanceTable();
    }
}

function getCountdownBadge(dueDateStr) {
    if (!dueDateStr) {
        return '<span class="badge" style="background:#f1f5f9; color:#64748b; font-size:0.63rem; padding:1.5px 4px; border-radius:3px; font-weight:600;"><i class="fas fa-calendar-minus"></i> Prior to Exam</span>';
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const parts = dueDateStr.split('-');
    if (parts.length !== 3) {
        return `<span class="badge" style="background:#e0f2fe; color:#0369a1; font-size:0.63rem; padding:1.5px 4px; border-radius:3px;">${escapeHtml(dueDateStr)}</span>`;
    }
    const target = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
    const diffTime = target.getTime() - today.getTime();
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays > 1) {
        return `<span class="badge" style="background:#fef3c7; color:#92400e; font-size:0.63rem; padding:1.5px 5px; border-radius:3px; font-weight:700; border:1px solid #fde68a; display:inline-flex; align-items:center; gap:3px;"><i class="fas fa-hourglass-half" style="color:#d97706; font-size:0.60rem;"></i> ${diffDays}d left</span>`;
    } else if (diffDays === 1) {
        return `<span class="badge" style="background:#ffedd5; color:#c2410c; font-size:0.63rem; padding:1.5px 5px; border-radius:3px; font-weight:700; border:1px solid #fed7aa; display:inline-flex; align-items:center; gap:3px;"><i class="fas fa-exclamation-circle" style="color:#ea580c; font-size:0.60rem;"></i> Due Tomorrow</span>`;
    } else if (diffDays === 0) {
        return `<span class="badge badge-due-today" style="background:#fee2e2; color:#b91c1c; font-size:0.63rem; padding:1.5px 5px; border-radius:3px; font-weight:700; border:1px solid #fca5a5; display:inline-flex; align-items:center; gap:3px;"><i class="fas fa-bell" style="color:#dc2626; font-size:0.60rem;"></i> Due Today</span>`;
    } else {
        const overdueDays = Math.abs(diffDays);
        return `<span class="badge" style="background:#7f1d1d; color:#fee2e2; font-size:0.63rem; padding:1.5px 5px; border-radius:3px; font-weight:700; display:inline-flex; align-items:center; gap:3px;"><i class="fas fa-exclamation-triangle" style="color:#f87171; font-size:0.60rem;"></i> ${overdueDays}d overdue</span>`;
    }
}

function renderClearanceTableHead() {
    const thead = document.getElementById('clearanceTableHead');
    if (!thead) return;
    const isUserTeacher = (typeof isTeacher === 'function' && isTeacher());
    if (isUserTeacher) {
        thead.innerHTML = `
            <tr>
                <th style="width: 4%; text-align:center;">#</th>
                <th style="width: 34%;">Learner Name &amp; LRN</th>
                <th style="width: 18%; text-align:center;">Grade &amp; Section</th>
                <th style="width: 12%; text-align:center;">ESC Status</th>
                <th style="width: 18%; text-align:center;">Exam Clearance Status</th>
                <th style="width: 14%; text-align:center;">Actions</th>
            </tr>
        `;
    } else {
        thead.innerHTML = `
            <tr>
                <th style="width: 3.5%; text-align:center;">#</th>
                <th style="width: 21.5%;">Learner Name &amp; LRN</th>
                <th style="width: 10.5%; text-align:center;">Grade &amp; Section</th>
                <th style="width: 7.5%; text-align:center;">ESC Status</th>
                <th style="width: 9%;" class="text-right">Net Tuition</th>
                <th style="width: 9%;" class="text-right">Total Paid</th>
                <th style="width: 10%;" class="text-right">SOA Balance</th>
                <th style="width: 14.5%; text-align:center;">Exam Clearance Status</th>
                <th style="width: 14.5%; text-align:center;">Actions</th>
            </tr>
        `;
    }
}
window.renderClearanceTableHead = renderClearanceTableHead;

function renderPromissoryTableHead() {
    const thead = document.getElementById('promissoryTableHead');
    if (!thead) return;
    const isUserTeacher = (typeof isTeacher === 'function' && isTeacher());
    if (isUserTeacher) {
        thead.innerHTML = `
            <tr>
                <th style="width: 3.5%; text-align:center;">#</th>
                <th style="width: 19%;">Learner Name &amp; LRN</th>
                <th style="width: 10%; text-align:center;">Grade &amp; Section</th>
                <th style="width: 17%;">Override Basis / Reason</th>
                <th style="width: 15%;">Authorized By</th>
                <th style="width: 9.5%; text-align:center;">Promised Pay Date</th>
                <th style="width: 9%; text-align:center;">Remaining Days</th>
                <th style="width: 11%;">Remarks &amp; Agreement Terms</th>
                <th style="width: 6%; text-align:center;">Actions</th>
            </tr>
        `;
    } else {
        thead.innerHTML = `
            <tr>
                <th style="width: 3%; text-align:center;">#</th>
                <th style="width: 17%;">Learner Name &amp; LRN</th>
                <th style="width: 9%; text-align:center;">Grade &amp; Section</th>
                <th style="width: 7.5%;" class="text-right">Balance (&#8369;)</th>
                <th style="width: 15%;">Override Basis / Reason</th>
                <th style="width: 13%;">Authorized By</th>
                <th style="width: 8.5%; text-align:center;">Promised Pay Date</th>
                <th style="width: 8%; text-align:center;">Remaining Days</th>
                <th style="width: 10%;">Remarks &amp; Agreement Terms</th>
                <th style="width: 9%; text-align:center;">Actions</th>
            </tr>
        `;
    }
}
window.renderPromissoryTableHead = renderPromissoryTableHead;

function renderPromissoryClearanceTable() {
    const tbody = document.getElementById('promissoryTableBody');
    if (!tbody) return;

    renderPromissoryTableHead();

    const data = getClearanceRosterData();
    const searchVal = (document.getElementById('clearanceSearchInput')?.value || '').toLowerCase().trim();
    const gradeVal = document.getElementById('clearanceFilterGrade')?.value || '';

    const promissoryList = data.filter(item => {
        if (!item.isOverridden) return false;
        if (gradeVal && String(item.gradeLevel) !== String(gradeVal)) return false;
        if (searchVal) {
            const str = `${item.fullName} ${item.lrn} ${item.gradeLevel} ${item.section} ${(item.override && item.override.reason) || ''}`.toLowerCase();
            if (!str.includes(searchVal)) return false;
        }
        return true;
    });

    const isUserTeacher = (typeof isTeacher === 'function' && isTeacher());

    if (promissoryList.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="${isUserTeacher ? 9 : 10}" style="text-align: center; padding: 40px 16px; color: #64748b;">
                    <i class="fas fa-handshake-slash" style="font-size: 2.2rem; color: #94a3b8; display: block; margin-bottom: 10px;"></i>
                    <strong style="font-size:0.95rem; color:#1e293b;">No Promissory Notes or Clearance Overrides on File</strong>
                    <p style="font-size: 0.85rem; margin-top: 4px; max-width:540px; margin-left:auto; margin-right:auto;">
                        When an Admin (School President) or Registrar grants an examination clearance override or records a promissory agreement for a learner with an outstanding balance, they will appear here with live countdown tracking.
                    </p>
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = promissoryList.map((item, idx) => {
        const ov = item.override || {};
        const countdownHtml = getCountdownBadge(ov.dueDate);

        const isUserAuditor = (typeof isAuditor === 'function' && isAuditor());
        let actionBtns = isUserTeacher ? `
            <button type="button" class="btn-icon" onclick="viewStudent('${item.id}')" title="View Learner Profile" style="background:#f1f5f9; color:#0b2545; width:21px; height:21px; border-radius:3px; font-size:0.62rem; margin:0 1px;">
                <i class="fas fa-eye"></i>
            </button>
        ` : (isUserAuditor ? `
            <button type="button" class="btn-icon soa" onclick="openSOAModal('${item.id}')" title="View Statement of Account" style="background:#ecfdf5; color:#15803d; width:21px; height:21px; border-radius:3px; font-size:0.62rem; margin:0 1px;">
                <i class="fas fa-file-invoice-dollar"></i>
            </button>
        ` : `
            <button type="button" class="btn-icon soa" onclick="openSOAModal('${item.id}')" title="View Statement of Account" style="background:#ecfdf5; color:#15803d; width:21px; height:21px; border-radius:3px; font-size:0.62rem; margin:0 1px;">
                <i class="fas fa-file-invoice-dollar"></i>
            </button>
            <button type="button" class="btn-icon edit" onclick="openClearanceOverrideModal('${item.id}')" title="Edit Override Terms or Promised Date" style="background:#fef3c7; color:#d97706; width:21px; height:21px; border-radius:3px; font-size:0.62rem; margin:0 1px;">
                <i class="fas fa-user-edit"></i>
            </button>
            <button type="button" class="btn-icon delete" onclick="revokeClearanceOverrideById('${item.id}')" title="Revoke Clearance Override (Admin Authorization Required)" style="background:#fee2e2; color:#dc2626; width:21px; height:21px; border-radius:3px; font-size:0.62rem; margin:0 1px;">
                <i class="fas fa-trash-alt"></i>
            </button>
        `);

        const balanceCell = isUserTeacher ? '' : `
            <td class="text-right text-danger" style="font-weight:700; font-size:0.69rem;">
                &#8369;${formatNumber(item.remainingBalance)}
            </td>
        `;

        return `
            <tr>
                <td style="color:#64748b; font-size:0.68rem; font-weight:600; text-align:center;">${idx + 1}</td>
                <td>
                    <div style="font-weight:700; color:#0b2545; font-size:0.71rem; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;" title="${escapeHtml(item.fullName)}">${escapeHtml(item.fullName)}</div>
                    <div style="font-size:0.63rem; color:#64748b; font-family:monospace; margin-top:1px;">LRN: ${escapeHtml(item.lrn)}</div>
                </td>
                <td style="text-align:center;">
                    <span class="badge-grade" style="font-weight:600; font-size:0.65rem; white-space:nowrap; padding:1.5px 4px;">Grade ${escapeHtml(item.gradeLevel)} - ${escapeHtml(item.section)}</span>
                </td>
                ${balanceCell}
                <td style="overflow:hidden;">
                    <span style="display:inline-block; max-width:100%; padding:1.5px 4px; border-radius:3px; background:#fef3c7; color:#92400e; font-weight:700; font-size:0.65rem; border:1px solid #fde68a; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; box-sizing:border-box; vertical-align:middle;" title="${escapeHtml(ov.reason || 'Promissory Note Filed')}">
                        <i class="fas fa-file-signature"></i> ${escapeHtml(ov.reason || 'Promissory Note Filed')}
                    </span>
                </td>
                <td style="overflow:hidden;">
                    <div style="font-weight:600; font-size:0.69rem; color:#1e293b; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;" title="${escapeHtml(ov.authorizedBy || 'Administration')}">
                        <i class="fas fa-user-check" style="color:#0284c7; margin-right:2px; font-size:0.62rem;"></i>${escapeHtml(ov.authorizedBy || 'Administration')}
                    </div>
                    <div style="font-size:0.62rem; color:#64748b; margin-top:1px;">Granted: ${escapeHtml(ov.dateStr || '—')}</div>
                </td>
                <td style="font-weight:600; font-size:0.69rem; color:#0f172a; white-space:nowrap; text-align:center;">
                    ${ov.dueDate ? `<i class="fas fa-calendar-day" style="color:#0284c7; margin-right:2px; font-size:0.62rem;"></i>${escapeHtml(ov.dueDate)}` : '<span style="color:#94a3b8; font-style:italic;">Before Exams</span>'}
                </td>
                <td style="text-align:center;">
                    ${countdownHtml}
                </td>
                <td>
                    <div style="font-size:0.66rem; color:#334155; line-height:1.2; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;" title="${escapeHtml(ov.notes || 'No remarks')}">
                        ${escapeHtml(ov.notes || 'No remarks')}
                    </div>
                </td>
                <td class="text-center actions-cell" style="white-space:nowrap !important; overflow:visible !important;">
                    ${actionBtns}
                </td>
            </tr>
        `;
    }).join('');
}

function filterClearanceTable() {
    const tbody = document.getElementById('clearanceTableBody');
    if (!tbody) return;

    renderClearanceTableHead();

    const data = getClearanceRosterData();
    const searchVal = (document.getElementById('clearanceSearchInput')?.value || '').toLowerCase().trim();
    const gradeVal = document.getElementById('clearanceFilterGrade')?.value || '';
    const statusVal = document.getElementById('clearanceFilterStatus')?.value || 'ALL';

    const filtered = data.filter(item => {
        if (gradeVal && String(item.gradeLevel) !== String(gradeVal)) return false;
        if (statusVal === 'CLEARED' && !item.isCleared) return false;
        if (statusVal === 'PENDING' && item.isCleared) return false;
        if (searchVal) {
            const str = `${item.fullName} ${item.lrn} ${item.gradeLevel} ${item.section}`.toLowerCase();
            if (!str.includes(searchVal)) return false;
        }
        return true;
    });

    const isUserTeacher = (typeof isTeacher === 'function' && isTeacher());

    if (filtered.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="${isUserTeacher ? 6 : 9}" style="text-align: center; padding: 36px 16px; color: #64748b;">
                    <i class="fas fa-clipboard-list" style="font-size: 2rem; color: #94a3b8; display: block; margin-bottom: 8px;"></i>
                    <strong>No students found for this clearance criteria</strong>
                    <p style="font-size: 0.85rem; margin-top: 4px;">Try clearing filters or search term.</p>
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = filtered.map((item, idx) => {
        const escBadge = item.isEsc
            ? '<span class="status-badge" style="background:#dcfce7; color:#15803d; font-weight:700; font-size:0.75rem; padding:2px 6px;"><i class="fas fa-award"></i> ESC</span>'
            : '<span class="status-badge" style="background:#f1f5f9; color:#64748b; font-size:0.75rem; padding:2px 6px;">Non-ESC</span>';

        let clearanceBadge = '';
        if (item.remainingBalance === 0) {
            clearanceBadge = `
                <span class="status-badge" style="background:#dcfce7; color:#15803d; font-weight:800; font-size:0.75rem; padding:2.5px 7px; border-radius:4px; border:1px solid #86efac; display:inline-flex; align-items:center; gap:3px; white-space:nowrap;" title="Full Tuition Settled">
                    <i class="fas fa-check-circle" style="color:#16a34a; font-size:0.72rem;"></i> CLEARED
                </span>`;
        } else if (item.isOverridden) {
            const ov = item.override || {};
            const tip = `Override: ${ov.reason || 'Promissory Agreement'} | Authorized by: ${ov.authorizedBy || 'Administration'}${ov.dueDate ? ' | Due: ' + ov.dueDate : ''}`;
            clearanceBadge = `
                <span class="status-badge" style="background:#fef3c7; color:#92400e; font-weight:800; font-size:0.75rem; padding:2.5px 7px; border-radius:4px; border:1px solid #fde68a; display:inline-flex; align-items:center; gap:3px; white-space:nowrap;" title="${escHtml(tip)}">
                    <i class="fas fa-file-signature" style="color:#d97706; font-size:0.72rem;"></i> OVERRIDE
                </span>`;
        } else {
            clearanceBadge = `
                <span class="status-badge" style="background:#fee2e2; color:#b91c1c; font-weight:800; font-size:0.75rem; padding:2.5px 7px; border-radius:4px; border:1px solid #fca5a5; display:inline-flex; align-items:center; gap:3px; white-space:nowrap;" title="Balance: ₱${formatNumber(item.remainingBalance)}">
                    <i class="fas fa-times-circle" style="color:#dc2626; font-size:0.72rem;"></i> NOT CLEARED
                </span>`;
        }

        // Action buttons: Teacher sees View Profile; Auditor sees View & SOA; Admin and Registrar see SOA and Override buttons
        const isUserAuditor = (typeof isAuditor === 'function' && isAuditor());
        let actionsHtml = '';
        if (isUserTeacher) {
            actionsHtml = `
                <button type="button" class="btn-icon" onclick="viewStudent('${item.id}')" title="View Learner Profile" style="background:#f1f5f9; color:#0b2545; width:26px; height:26px; border-radius:4px; font-size:0.76rem; margin:0 2px;">
                    <i class="fas fa-eye"></i>
                </button>
            `;
        } else {
            let overrideBtn = '';
            if (!isUserAuditor) {
                if (item.isOverridden) {
                    overrideBtn = `
                        <button type="button" class="btn-icon edit" onclick="openClearanceOverrideModal('${item.id}')" title="Edit Override Terms or Promised Date" style="background:#fef3c7; color:#d97706; width:26px; height:26px; border-radius:4px; font-size:0.76rem; margin:0 2px;">
                            <i class="fas fa-user-edit"></i>
                        </button>
                        <button type="button" class="btn-icon delete" onclick="revokeClearanceOverrideById('${item.id}')" title="Revoke Clearance Override (Admin Authorization Required)" style="background:#fee2e2; color:#dc2626; width:26px; height:26px; border-radius:4px; font-size:0.76rem; margin:0 2px;">
                            <i class="fas fa-trash-alt"></i>
                        </button>
                    `;
                } else if (item.remainingBalance > 0) {
                    overrideBtn = `
                        <button type="button" class="btn-icon" onclick="openClearanceOverrideModal('${item.id}')" title="Authorize Exam Clearance Override (Promissory Note / Partial Payment)" style="background:#e0f2fe; color:#0284c7; width:26px; height:26px; border-radius:4px; font-size:0.76rem; margin:0 2px;">
                            <i class="fas fa-user-shield"></i>
                        </button>
                    `;
                }
            }
            actionsHtml = `
                <button type="button" class="btn-icon soa" onclick="openSOAModal('${item.id}')" title="View Student Statement of Account" style="background:#ecfdf5; color:#15803d; width:26px; height:26px; border-radius:4px; font-size:0.76rem; margin:0 2px;">
                    <i class="fas fa-file-invoice-dollar"></i>
                </button>
                ${overrideBtn}
            `;
        }

        const financialCells = isUserTeacher ? '' : `
            <td class="text-right" style="font-weight:600; color:#1e293b; font-size:0.83rem;">₱${formatNumber(item.netTuition)}</td>
            <td class="text-right text-success" style="font-weight:700; font-size:0.83rem;">₱${formatNumber(item.totalPaid)}</td>
            <td class="text-right text-danger" style="font-weight:700; font-size:0.83rem;">₱${formatNumber(item.remainingBalance)}</td>
        `;

        return `
            <tr>
                <td style="color:#64748b; font-size:0.82rem; font-weight:600; text-align:center;">${idx + 1}</td>
                <td>
                    <div style="font-weight:700; color:#1e293b; font-size:0.86rem; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;" title="${escapeHtml(item.fullName)}">${escapeHtml(item.fullName)}</div>
                    <div style="font-size:0.78rem; color:#64748b; font-family:monospace; margin-top:1px;">LRN: ${escapeHtml(item.lrn)}</div>
                </td>
                <td style="text-align:center;">
                    <span class="badge-grade" style="font-weight:600; font-size:0.78rem; white-space:nowrap; padding:2px 7px;">Grade ${escapeHtml(item.gradeLevel)} - ${escapeHtml(item.section)}</span>
                </td>
                <td style="text-align:center;">${escBadge}</td>
                ${financialCells}
                <td style="text-align:center;">
                    ${clearanceBadge}
                </td>
                <td class="text-center actions-cell" style="white-space:nowrap !important; overflow:visible !important;">
                    ${actionsHtml}
                </td>
            </tr>
        `;
    }).join('');
}

// Clearance Override Modal Handlers
function openClearanceOverrideModal(studentId) {
    if (guardAuditorReadOnly('granting or editing clearance overrides')) return;
    if (typeof isTeacher === 'function' && isTeacher()) {
        showToast('Access Restricted: Only School President and Registrar/Accounting accounts can override student exam clearance.', 'warning');
        return;
    }

    const s = findStudent(studentId);
    if (!s) {
        showToast('Student record not found.', 'error');
        return;
    }

    const tuition = Number(s.tuitionFee) || DEFAULT_BASE_TUITION;
    const isEsc = (s.escGrantee === 'YES');
    const discount = (s.isDiscounted === 'YES' && Number(s.discountAmount) > 0)
        ? Number(s.discountAmount)
        : (isEsc ? 9000 : 0);
    const net = Math.max(0, tuition - discount);
    const payments = Array.isArray(s.payments) ? s.payments : [];
    const totalPaid = payments.reduce((acc, p) => acc + (Number(p.amount) || 0), 0);
    const remainingBalance = Math.max(0, net - totalPaid);

    const elId = document.getElementById('overrideStudentId');
    const elName = document.getElementById('overrideStudentName');
    const elLrn = document.getElementById('overrideStudentLrn');
    const elGradeSec = document.getElementById('overrideStudentGradeSection');
    const elSy = document.getElementById('overrideStudentSy');
    const elBal = document.getElementById('overrideStudentBalance');

    if (elId) elId.value = s.id;
    if (elName) elName.textContent = `${s.lastName || ''}, ${s.firstName || ''} ${s.middleName || ''}`.trim();
    if (elLrn) elLrn.textContent = s.lrn || '—';
    if (elGradeSec) elGradeSec.textContent = `Grade ${s.gradeLevel} - ${s.section}`;
    if (elSy) elSy.textContent = s.schoolYear || '2026-2027';
    if (elBal) elBal.innerHTML = `&#8369;${formatNumber(remainingBalance)}`;

    const existingOverride = getStudentExamOverride(s.id);
    const selReason = document.getElementById('overrideReason');
    const selAuth = document.getElementById('overrideAuthorizedBy');
    const inpDue = document.getElementById('overrideDueDate');
    const txtNotes = document.getElementById('overrideNotes');
    const btnRevoke = document.getElementById('btnRevokeClearanceOverride');
    const btnSave = document.getElementById('btnSaveClearanceOverride');

    // Pre-select current logged-in role
    let defaultAuth = 'CARRELLE B. COLEGADO (Registrar/Accounting)';
    try {
        const user = getCurrentUser();
        if (user && (user.username === 'admin' || (user.role && user.role.toLowerCase().includes('president')))) {
            defaultAuth = 'NIÑO ALOYSIUS B. COLEGADO (School President)';
        }
    } catch(e) {}

    if (existingOverride && existingOverride.status === 'OVERRIDDEN') {
        if (selReason) selReason.value = existingOverride.reason || 'Promissory Note Filed';
        if (selAuth) selAuth.value = existingOverride.authorizedBy || defaultAuth;
        if (inpDue) inpDue.value = existingOverride.dueDate || '';
        if (txtNotes) txtNotes.value = existingOverride.notes || '';
        if (btnRevoke) btnRevoke.style.display = 'inline-flex';
        if (btnSave) btnSave.innerHTML = '<i class="fas fa-check-shield"></i> Update Clearance Override';
    } else {
        if (selReason) selReason.selectedIndex = 0;
        if (selAuth) selAuth.value = defaultAuth;
        if (inpDue) inpDue.value = '';
        if (txtNotes) txtNotes.value = '';
        if (btnRevoke) btnRevoke.style.display = 'none';
        if (btnSave) btnSave.innerHTML = '<i class="fas fa-check-shield"></i> Grant Clearance Override';
    }

    const modal = document.getElementById('clearanceOverrideModal');
    if (modal) {
        modal.style.display = 'flex';
        modal.classList.add('show', 'active');
    }
}

function closeClearanceOverrideModal() {
    const modal = document.getElementById('clearanceOverrideModal');
    if (modal) {
        modal.style.display = 'none';
        modal.classList.remove('show', 'active');
    }
}

function handleSaveClearanceOverride(e) {
    if (e && e.preventDefault) e.preventDefault();
    if (guardAuditorReadOnly('saving clearance overrides')) return;

    if (typeof isTeacher === 'function' && isTeacher()) {
        showToast('Access Restricted: Teachers cannot grant clearance overrides.', 'warning');
        return;
    }

    const studentId = document.getElementById('overrideStudentId')?.value;
    if (!studentId) return;

    const s = findStudent(studentId);
    if (!s) return;

    const reason = document.getElementById('overrideReason')?.value || 'Promissory Note Filed';
    const authorizedBy = document.getElementById('overrideAuthorizedBy')?.value || 'CARRELLE B. COLEGADO (Registrar/Accounting)';
    const dueDate = document.getElementById('overrideDueDate')?.value || '';
    const notes = document.getElementById('overrideNotes')?.value || '';

    const overrideObj = {
        status: 'OVERRIDDEN',
        studentId: s.id,
        lrn: s.lrn,
        reason: reason,
        authorizedBy: authorizedBy,
        dueDate: dueDate,
        notes: notes,
        createdAt: new Date().toISOString(),
        dateStr: new Date().toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric' })
    };

    // Save in storage map
    const overrides = getExamOverrides();
    overrides[s.id] = overrideObj;
    saveExamOverrides(overrides);

    // Also attach to student object
    s.examOverride = overrideObj;
    if (typeof saveStudents === 'function') saveStudents();

    // Instant email notification to ADMIN_EMAIL via nodemailer
    sendNewDataEmailAlert({
        category: 'Exam Clearance & Permits',
        action: 'Exam Clearance Override Granted',
        title: `${s.lastName}, ${s.firstName} (Grade ${s.gradeLevel} - ${s.section})`,
        details: {
            'Student LRN': s.lrn,
            'Student Name': `${s.lastName}, ${s.firstName}`,
            'Grade & Section': `Grade ${s.gradeLevel} - ${s.section}`,
            'Override Reason': reason,
            'Authorized By': authorizedBy,
            'Promissory Due Date': dueDate || 'N/A',
            'Notes / Terms': notes || 'N/A',
            'Granted On': overrideObj.dateStr
        }
    });

    // Audit Log
    if (typeof logActivity === 'function') {
        logActivity('Clearance Override Granted', `Authorized exam clearance for ${s.lastName}, ${s.firstName} (${reason} - Auth: ${authorizedBy})`, overrideObj);
    }

    closeClearanceOverrideModal();
    refreshClearancePage();
    showToast(`Exam clearance override granted for ${s.lastName}, ${s.firstName}.`, 'success');
}

function handleRevokeClearanceOverride() {
    const studentId = document.getElementById('overrideStudentId')?.value;
    if (!studentId) return;
    revokeClearanceOverrideById(studentId);
}

function revokeClearanceOverrideById(studentId) {
    if (guardAuditorReadOnly('revoking clearance overrides')) return;
    if (typeof isTeacher === 'function' && isTeacher()) {
        showToast('Access Restricted: Teachers cannot revoke clearance overrides.', 'warning');
        return;
    }
    const s = findStudent(studentId);
    if (!s) {
        showToast('Student record not found.', 'error');
        return;
    }

    requestAdminAuth(() => {
        proceedRevokeClearanceOverride(s);
    }, 'Revoke Clearance Override', `Revoking the examination clearance override for ${s.lastName}, ${s.firstName} requires Administrator credentials verification.`, true);
}

function proceedRevokeClearanceOverride(s) {
    if (!confirm(`Are you sure you want to REVOKE the examination clearance override for ${s.lastName}, ${s.firstName}?`)) {
        return;
    }

    const overrides = getExamOverrides();
    const rawId = String(s.id || '').trim();
    const cleanId = rawId.replace(/^STU-/, '');

    // Delete all ID variants from overrides dictionary
    delete overrides[rawId];
    delete overrides[cleanId];
    delete overrides['STU-' + cleanId];
    if (s.studentNumber) {
        delete overrides[String(s.studentNumber).trim()];
        delete overrides['STU-' + String(s.studentNumber).replace(/^STU-/, '')];
    }
    if (s.lrn) delete overrides[String(s.lrn).trim()];

    saveExamOverrides(overrides, { immediate: true });

    delete s.examOverride;
    s.examOverride = null;

    if (typeof students !== 'undefined' && Array.isArray(students)) {
        const found = students.find(st => st.id === s.id || st.studentNumber === s.studentNumber || (s.lrn && st.lrn === s.lrn));
        if (found) {
            delete found.examOverride;
            found.examOverride = null;
        }
    }
    if (typeof saveStudents === 'function') saveStudents({ immediate: true });

    if (typeof logActivity === 'function') {
        logActivity('Clearance Override Revoked', `Revoked exam clearance override for ${s.lastName}, ${s.firstName}`, { studentId: s.id, lrn: s.lrn });
    }

    closeClearanceOverrideModal();
    refreshClearancePage();
    showToast(`Exam clearance override revoked for ${s.lastName}, ${s.firstName}.`, 'info');
}

function revokeAllClearanceOverrides() {
    if (guardAuditorReadOnly('revoking clearance overrides')) return;
    if (typeof isTeacher === 'function' && isTeacher()) {
        showToast('Access Restricted: Teachers cannot revoke clearance overrides.', 'warning');
        return;
    }
    const overrides = getExamOverrides();
    const count = Object.keys(overrides).length;
    if (count === 0) {
        showToast('No active clearance overrides or promissory notes found to revoke.', 'info');
        return;
    }

    requestAdminAuth(() => {
        if (!confirm(`Are you sure you want to permanently REVOKE ALL (${count}) examination clearance overrides and promissory agreements?`)) {
            return;
        }

        saveExamOverrides({}, { immediate: true });

        if (typeof students !== 'undefined' && Array.isArray(students)) {
            students.forEach(st => {
                delete st.examOverride;
                st.examOverride = null;
            });
            if (typeof saveStudents === 'function') saveStudents({ immediate: true });
        }

        if (typeof logActivity === 'function') {
            logActivity('All Clearance Overrides Revoked', `Revoked all ${count} exam clearance overrides & promissory agreements`, {});
        }

        refreshClearancePage();
        showToast(`All ${count} examination clearance overrides have been permanently revoked.`, 'info');
    }, 'Revoke All Clearance Overrides', 'Enter Administrator credentials (admin / admin123) to permanently revoke all examination clearance overrides.', true);
}

function exportClearanceCSV() {
    const data = getClearanceRosterData();
    if (!data || data.length === 0) {
        showToast('No student clearance records available to export.', 'warning');
        return;
    }

    const syVal = document.getElementById('clearanceFilterSy')?.value || currentSchoolYear || '2026-2027';
    const isUserTeacher = (typeof isTeacher === 'function' && isTeacher());

    const headers = isUserTeacher
        ? ['#', 'LRN', 'Learner Full Name', 'Grade Level', 'Section', 'School Year', 'ESC Grantee', 'Exam Clearance Status', 'Override Details / Notes']
        : ['#', 'LRN', 'Learner Full Name', 'Grade Level', 'Section', 'School Year', 'ESC Grantee', 'Net Tuition (PHP)', 'Total Paid (PHP)', 'Remaining Balance (PHP)', 'Exam Clearance Status', 'Override Details / Notes'];

    const rows = data.map((d, i) => {
        let statusText = 'NOT CLEARED (WITH BALANCE)';
        let overrideNotes = '';
        if (d.remainingBalance === 0) {
            statusText = 'CLEARED (PAID IN FULL)';
        } else if (d.isOverridden) {
            const ov = d.override || {};
            statusText = `CLEARED (OVERRIDE: ${ov.reason || 'Promissory Agreement'})`;
            overrideNotes = `Authorized by: ${ov.authorizedBy || ''}; Due: ${ov.dueDate || 'N/A'}; Notes: ${ov.notes || ''}`;
        }

        if (isUserTeacher) {
            return [
                i + 1,
                `"${d.lrn || ''}"`,
                `"${d.fullName.replace(/"/g, '""')}"`,
                `"Grade ${d.gradeLevel}"`,
                `"${(d.section || '').replace(/"/g, '""')}"`,
                `"${d.schoolYear}"`,
                `"${d.isEsc ? 'YES' : 'NO'}"`,
                `"${statusText}"`,
                `"${overrideNotes.replace(/"/g, '""')}"`
            ];
        }

        return [
            i + 1,
            `"${d.lrn || ''}"`,
            `"${d.fullName.replace(/"/g, '""')}"`,
            `"Grade ${d.gradeLevel}"`,
            `"${(d.section || '').replace(/"/g, '""')}"`,
            `"${d.schoolYear}"`,
            `"${d.isEsc ? 'YES' : 'NO'}"`,
            d.netTuition.toFixed(2),
            d.totalPaid.toFixed(2),
            d.remainingBalance.toFixed(2),
            `"${statusText}"`,
            `"${overrideNotes.replace(/"/g, '""')}"`
        ];
    });

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `MDSJFI_Student_Clearance_Examination_Roster_${syVal}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast('Examination Clearance roster exported as CSV.', 'success');
}

function printClearanceRoster() {
    const data = getClearanceRosterData();
    const syVal = document.getElementById('clearanceFilterSy')?.value || currentSchoolYear || '2026-2027';
    const isUserTeacher = (typeof isTeacher === 'function' && isTeacher());
    const clearedCount = data.filter(d => d.isCleared).length;
    const pendingCount = data.length - clearedCount;

    const printWin = window.open('', '_blank', 'width=980,height=780');
    if (!printWin) {
        window.print();
        return;
    }

    const tableRows = data.map((d, idx) => {
        let statusLabel = 'NOT CLEARED';
        let statusColor = '#dc2626';
        if (d.remainingBalance === 0) {
            statusLabel = 'CLEARED (PAID)';
            statusColor = '#16a34a';
        } else if (d.isOverridden) {
            statusLabel = `CLEARED (${d.override?.reason || 'OVERRIDE'})`;
            statusColor = '#d97706';
        }

        const tdFinancials = isUserTeacher ? '' : `
            <td style="padding:6px 8px; border-bottom:1px solid #e2e8f0; font-size:12px; text-align:right;">&#8369;${formatNumber(d.netTuition)}</td>
            <td style="padding:6px 8px; border-bottom:1px solid #e2e8f0; font-size:12px; text-align:right; color:#15803d; font-weight:bold;">&#8369;${formatNumber(d.totalPaid)}</td>
            <td style="padding:6px 8px; border-bottom:1px solid #e2e8f0; font-size:12px; text-align:right; color:#dc2626; font-weight:bold;">&#8369;${formatNumber(d.remainingBalance)}</td>
        `;

        return `
        <tr>
            <td style="padding:6px 8px; border-bottom:1px solid #e2e8f0; font-size:12px;">${idx + 1}</td>
            <td style="padding:6px 8px; border-bottom:1px solid #e2e8f0; font-size:12px; font-family:monospace;">${escapeHtml(d.lrn)}</td>
            <td style="padding:6px 8px; border-bottom:1px solid #e2e8f0; font-size:12px;"><strong>${escapeHtml(d.fullName)}</strong></td>
            <td style="padding:6px 8px; border-bottom:1px solid #e2e8f0; font-size:12px;">Grade ${escapeHtml(d.gradeLevel)} - ${escapeHtml(d.section)}</td>
            <td style="padding:6px 8px; border-bottom:1px solid #e2e8f0; font-size:12px;">${d.isEsc ? 'YES' : 'NO'}</td>
            ${tdFinancials}
            <td style="padding:6px 8px; border-bottom:1px solid #e2e8f0; font-size:11px; text-align:center; font-weight:bold; color:${statusColor};">
                ${statusLabel}
            </td>
        </tr>
    `;
    }).join('');

    const thFinancials = isUserTeacher ? '' : `
        <th style="text-align:right;">Tuition</th>
        <th style="text-align:right;">Paid</th>
        <th style="text-align:right;">Balance</th>
    `;

    printWin.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>MDSJFI - Official Student Clearance (Examination) Roster (S.Y. ${syVal})</title>
            <style>
                body { font-family: Arial, sans-serif; margin: 24px; color: #1e293b; }
                .header { text-align: center; border-bottom: 2px solid #0b2545; padding-bottom: 12px; margin-bottom: 16px; }
                .header h2 { margin: 0; color: #0b2545; font-size: 20px; text-transform: uppercase; }
                .header p { margin: 4px 0 0 0; font-size: 13px; color: #64748b; }
                .meta-bar { display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 14px; background: #f8fafc; padding: 8px 12px; border-radius: 6px; }
                table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 12px; }
                th { background: #0b2545; color: #fff; padding: 7px 8px; text-align: left; font-size: 11px; text-transform: uppercase; }
                .signatures { margin-top: 36px; display: flex; justify-content: space-between; page-break-inside: avoid; }
                .sig-box { text-align: center; width: 42%; }
                .sig-label { font-size: 11px; font-weight: bold; color: #334155; margin-bottom: 30px; text-align: left; }
                .sig-line { border-top: 1.5px solid #000; margin-bottom: 4px; }
                .sig-name { font-weight: bold; font-size: 13px; }
                .sig-title { font-size: 11px; color: #475569; }
                @media print {
                    @page { size: portrait; margin: 12mm; }
                    body { margin: 0; }
                }
            </style>
        </head>
        <body>
            <div class="header" style="display: flex; align-items: center; justify-content: center; gap: 16px; border-bottom: 2px solid #0b2545; padding-bottom: 12px; margin-bottom: 16px;">
                <img src="school-logo.png" alt="MDSJFI Official Logo" style="height:65px; width:65px; object-fit:contain;" onerror="this.src='logo.jpg'; this.onerror=null;">
                <div style="text-align:center;">
                    <h2 style="margin: 0; color: #0b2545; font-size: 20px; text-transform: uppercase;">MONTESSORI DE SAN JOSE FOUNDATION INC.</h2>
                    <p style="margin: 3px 0 0 0; font-size: 12px; color: #475569;">0696 P. Burgost St., Brgy. Pag-asa, San Jose, Occidental Mindoro</p>
                    <p style="margin: 2px 0 0 0; font-size: 12px; font-weight: bold; color: #0b2545;">School Year ${syVal}</p>
                    <h3 style="margin: 6px 0 0 0; color: #1e293b; font-size: 15px; letter-spacing: 0.5px;">OFFICIAL STUDENT CLEARANCE (EXAMINATION) ROSTER</h3>
                    <p style="margin: 2px 0 0 0; font-size: 11px; font-weight: bold; color: #64748b;">Generated: ${new Date().toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                </div>
            </div>
            <div class="meta-bar">
                <div><strong>Total Learners:</strong> ${data.length} Enrolled</div>
                <div><strong>Cleared for Exam:</strong> <span style="color:#16a34a; font-weight:bold;">${clearedCount}</span></div>
                <div><strong>Pending Clearance:</strong> <span style="color:#dc2626; font-weight:bold;">${pendingCount}</span></div>
            </div>
            <table>
                <thead>
                    <tr>
                        <th style="width:30px;">#</th>
                        <th>LRN</th>
                        <th>Learner Name</th>
                        <th>Grade &amp; Section</th>
                        <th>ESC</th>
                        ${thFinancials}
                        <th style="text-align:center;">Exam Status</th>
                    </tr>
                </thead>
                <tbody>
                    ${tableRows}
                </tbody>
            </table>
            <div class="signatures">
                <div class="sig-box">
                    <div class="sig-label">Prepared by:</div>
                    <div class="sig-line"></div>
                    <div class="sig-name">CARRELLE B. COLEGADO</div>
                    <div class="sig-title">Registrar / In-Charge, Accounting</div>
                </div>
                <div class="sig-box">
                    <div class="sig-label">Approved by:</div>
                    <div class="sig-line"></div>
                    <div class="sig-name">NI&Ntilde;O ALOYSIUS B. COLEGADO</div>
                    <div class="sig-title">School President</div>
                </div>
            </div>
        </body>
        </html>
    `);
    printWin.document.close();
    printWin.focus();
    setTimeout(() => {
        printWin.print();
    }, 400);
}

// ======================== PAGE REFRESH TRANSITION & SHORTCUTS ========================

function triggerSmoothPageRefresh() {
    const overlay = document.getElementById('appRefreshOverlay');
    if (overlay) overlay.classList.add('active');

    setTimeout(() => {
        try {
            const page = sessionStorage.getItem('mdsj_active_page') || 
                         localStorage.getItem('mdsj_active_page') ||
                         (window.location.hash ? window.location.hash.replace('#', '') : 'dashboard');
            refreshAll();
            if (typeof navigateTo === 'function') {
                navigateTo(page);
            }
            if (typeof showToast === 'function') {
                showToast('All records, ledgers, and views refreshed successfully.', 'success');
            }
        } catch(err) {
            console.error('Error during smooth refresh:', err);
        }

        setTimeout(() => {
            if (overlay) overlay.classList.remove('active');
        }, 360);
    }, 300);
}
window.triggerSmoothPageRefresh = triggerSmoothPageRefresh;

// Intercept F5 and Ctrl+R to play smooth animated refresh overlay and refresh all data
window.addEventListener('keydown', function(e) {
    if ((e.key === 'F5' || ((e.ctrlKey || e.metaKey) && (e.key === 'r' || e.key === 'R'))) && !e.shiftKey) {
        e.preventDefault();
        triggerSmoothPageRefresh();
    }
});

window.getExamOverrides = getExamOverrides;
window.saveExamOverrides = saveExamOverrides;
window.getStudentExamOverride = getStudentExamOverride;
window.openClearanceOverrideModal = openClearanceOverrideModal;
window.closeClearanceOverrideModal = closeClearanceOverrideModal;
window.handleSaveClearanceOverride = handleSaveClearanceOverride;
window.handleRevokeClearanceOverride = handleRevokeClearanceOverride;
window.revokeClearanceOverrideById = revokeClearanceOverrideById;
window.revokeAllClearanceOverrides = revokeAllClearanceOverrides;

window.getClearanceRosterData = getClearanceRosterData;
window.refreshClearancePage = refreshClearancePage;
window.filterClearanceTable = filterClearanceTable;
window.exportClearanceCSV = exportClearanceCSV;
window.printClearanceRoster = printClearanceRoster;

// Automatically scope print view if browser print shortcut (Ctrl+P) is pressed
window.addEventListener('beforeprint', function() {
    const soaModal = document.getElementById('soaModal');
    const viewModal = document.getElementById('viewModal');
    if (soaModal && (soaModal.classList.contains('show') || soaModal.classList.contains('active'))) {
        document.body.classList.remove('printing-profile', 'printing-financial-summary');
        document.body.classList.add('printing-soa');
    } else if (viewModal && (viewModal.classList.contains('show') || viewModal.classList.contains('active'))) {
        const id = currentViewId || window.currentViewId;
        const s = findStudent(id);
        if (s) {
            renderPrintableStudentProfile(s);
        }
        document.body.classList.remove('printing-soa', 'printing-financial-summary');
        document.body.classList.add('printing-profile');
    }
});

window.addEventListener('afterprint', function() {
    document.body.classList.remove('printing-soa', 'printing-profile', 'printing-financial-summary');
});

// ======================== FACULTY & STAFF PAYROLL MANAGEMENT ========================

const PAYROLL_STORAGE_KEY = 'mdsj_faculty_payroll';

const DEFAULT_FACULTY_MEMBERS = [
    {
        id: 'EMP-T001',
        employeeNo: 'T001',
        name: 'Rosabelyn R. Esteban',
        position: 'AP Teacher',
        department: 'Junior High School Faculty',
        dailyRate: 363.60,
        daysAttended15th: 11,
        daysAttended30th: 11,
        monthlySalary: 7999.20,
        cutoff15th: 3999.60,
        cutoff30th: 3999.60,
        incentive: 1000,
        bonus: 2000,
        payoutSchedule: 'Semi-Monthly (15th & 30th)',
        schoolYear: '2026-2027',
        employmentStatus: 'Active',
        dateHired: '2024-06-10',
        gender: 'Female',
        dob: '1992-08-14',
        civilStatus: 'Single',
        phone: '0917-823-4512',
        email: 'r.esteban@mdsjfi.edu.ph',
        address: 'Poblacion, San Jose, Occidental Mindoro',
        prcNo: 'PRC-0849201',
        prcExpiry: '2027-08-14',
        degree: 'Bachelor of Secondary Education (BSEd)',
        major: 'Araling Panlipunan / Social Studies',
        schoolGraduated: 'Occidental Mindoro State College',
        sss: '34-1284920-1',
        philhealth: '12-049281729-1',
        pagibig: '1210-4829-1928',
        tin: '312-849-201-000',
        advisoryClass: 'Grade 7 - Jade',
        subjects: 'Araling Panlipunan 7, 8, 9, 10',
        emergencyName: 'Remedios Esteban',
        emergencyRelation: 'Mother',
        emergencyPhone: '0918-234-5678',
        photo: 't001-avatar.jpg'
    },
    {
        id: 'EMP-T002',
        employeeNo: 'T002',
        name: 'Mica Mae B. Barel',
        position: 'Science, MAPEH & ESP Teacher',
        department: 'Junior High School Faculty',
        dailyRate: 363.60,
        daysAttended15th: 11,
        daysAttended30th: 11,
        monthlySalary: 7999.20,
        cutoff15th: 3999.60,
        cutoff30th: 3999.60,
        incentive: 1000,
        bonus: 2000,
        payoutSchedule: 'Semi-Monthly (15th & 30th)',
        schoolYear: '2026-2027',
        employmentStatus: 'Active',
        dateHired: '2024-06-10',
        gender: 'Female',
        dob: '1994-03-22',
        civilStatus: 'Single',
        phone: '0919-456-7890',
        email: 'm.barel@mdsjfi.edu.ph',
        address: 'Brgy. Pag-asa, San Jose, Occidental Mindoro',
        prcNo: 'PRC-0918273',
        prcExpiry: '2028-03-22',
        degree: 'Bachelor of Secondary Education (BSEd)',
        major: 'General Science & MAPEH',
        schoolGraduated: 'Batangas State University',
        sss: '34-2918273-4',
        philhealth: '12-192837465-2',
        pagibig: '1210-9182-7364',
        tin: '421-918-273-000',
        advisoryClass: 'Grade 8 - Emerald',
        subjects: 'Science 7, Science 8, MAPEH 8, ESP 8',
        emergencyName: 'Manuel Barel',
        emergencyRelation: 'Father',
        emergencyPhone: '0920-123-4567',
        photo: 't002-avatar.jpg'
    },
    {
        id: 'EMP-T004',
        employeeNo: 'T004',
        name: 'Lucky Irich M. Bartolo',
        position: 'TLE, ESP & MAPEH Teacher',
        department: 'Junior High School Faculty',
        dailyRate: 363.60,
        daysAttended15th: 11,
        daysAttended30th: 11,
        monthlySalary: 7999.20,
        cutoff15th: 3999.60,
        cutoff30th: 3999.60,
        incentive: 1000,
        bonus: 2000,
        payoutSchedule: 'Semi-Monthly (15th & 30th)',
        schoolYear: '2026-2027',
        employmentStatus: 'Active',
        dateHired: '2024-06-10',
        gender: 'Female',
        dob: '1995-11-05',
        civilStatus: 'Single',
        phone: '0927-345-6789',
        email: 'l.bartolo@mdsjfi.edu.ph',
        address: 'Brgy. Central, San Jose, Occidental Mindoro',
        prcNo: 'PRC-1029384',
        prcExpiry: '2027-11-05',
        degree: 'Bachelor of Technology and Livelihood Education (BTLEd)',
        major: 'Home Economics & TLE',
        schoolGraduated: 'Occidental Mindoro State College',
        sss: '34-3029384-5',
        philhealth: '12-203948576-3',
        pagibig: '1210-2039-4857',
        tin: '532-029-384-000',
        advisoryClass: 'Grade 9 - Ruby',
        subjects: 'TLE 7, 8, 9, 10, ESP 9, MAPEH 9',
        emergencyName: 'Irene Bartolo',
        emergencyRelation: 'Mother',
        emergencyPhone: '0928-456-7890',
        photo: 't004-avatar.jpg'
    },
    {
        id: 'EMP-T005',
        employeeNo: 'T005',
        name: 'Genelyn P. Aguilana',
        position: 'Filipino & ESP Teacher',
        department: 'Junior High School Faculty',
        dailyRate: 363.60,
        daysAttended15th: 11,
        daysAttended30th: 11,
        monthlySalary: 7999.20,
        cutoff15th: 3999.60,
        cutoff30th: 3999.60,
        incentive: 1000,
        bonus: 2000,
        payoutSchedule: 'Semi-Monthly (15th & 30th)',
        schoolYear: '2026-2027',
        employmentStatus: 'Active',
        dateHired: '2024-06-10',
        gender: 'Female',
        dob: '1991-05-18',
        civilStatus: 'Married',
        phone: '0939-567-8901',
        email: 'g.aguilana@mdsjfi.edu.ph',
        address: 'Brgy. Bagong Sikat, San Jose, Occidental Mindoro',
        prcNo: 'PRC-0782910',
        prcExpiry: '2026-05-18',
        degree: 'Bachelor of Secondary Education (BSEd)',
        major: 'Filipino Language & Literature',
        schoolGraduated: 'Philippine Normal University',
        sss: '34-4829102-6',
        philhealth: '12-384920182-4',
        pagibig: '1210-4829-1029',
        tin: '643-829-102-000',
        advisoryClass: 'None',
        subjects: 'Filipino 7, 8, 9, 10, ESP 7, 10',
        emergencyName: 'Eduardo Aguilana',
        emergencyRelation: 'Spouse',
        emergencyPhone: '0930-678-9012',
        photo: 't005-avatar.jpg'
    },
    {
        id: 'EMP-T006',
        employeeNo: 'T006',
        name: 'Rea Mea M. Asong',
        position: 'English & ESP Teacher',
        department: 'Junior High School Faculty',
        dailyRate: 363.60,
        daysAttended15th: 11,
        daysAttended30th: 11,
        monthlySalary: 7999.20,
        cutoff15th: 3999.60,
        cutoff30th: 3999.60,
        incentive: 1000,
        bonus: 2000,
        payoutSchedule: 'Semi-Monthly (15th & 30th)',
        schoolYear: '2026-2027',
        employmentStatus: 'Active',
        dateHired: '2024-06-10',
        gender: 'Female',
        dob: '1993-09-30',
        civilStatus: 'Single',
        phone: '0945-678-9012',
        email: 'r.asong@mdsjfi.edu.ph',
        address: 'Brgy. San Roque, San Jose, Occidental Mindoro',
        prcNo: 'PRC-0891029',
        prcExpiry: '2028-09-30',
        degree: 'Bachelor of Secondary Education (BSEd)',
        major: 'English Language Education',
        schoolGraduated: 'Occidental Mindoro State College',
        sss: '34-5891029-7',
        philhealth: '12-492019283-5',
        pagibig: '1210-5891-0293',
        tin: '754-891-029-000',
        advisoryClass: 'None',
        subjects: 'English 7, 8, 9, 10',
        emergencyName: 'Merlita Asong',
        emergencyRelation: 'Mother',
        emergencyPhone: '0946-789-0123',
        photo: 't006-avatar.jpg'
    },
    {
        id: 'EMP-T007',
        employeeNo: 'T007',
        name: 'Mara Lykka G. Fabrigas',
        position: 'Math & MAPEH Teacher',
        department: 'Junior High School Faculty',
        dailyRate: 363.60,
        daysAttended15th: 11,
        daysAttended30th: 11,
        monthlySalary: 7999.20,
        cutoff15th: 3999.60,
        cutoff30th: 3999.60,
        incentive: 1000,
        bonus: 2000,
        payoutSchedule: 'Semi-Monthly (15th & 30th)',
        schoolYear: '2026-2027',
        employmentStatus: 'Active',
        dateHired: '2024-06-10',
        gender: 'Female',
        dob: '1996-01-12',
        civilStatus: 'Single',
        phone: '0956-789-0123',
        email: 'm.fabrigas@mdsjfi.edu.ph',
        address: 'Brgy. Caminawit, San Jose, Occidental Mindoro',
        prcNo: 'PRC-1192830',
        prcExpiry: '2029-01-12',
        degree: 'Bachelor of Secondary Education (BSEd)',
        major: 'Mathematics Education',
        schoolGraduated: 'Batangas State University',
        sss: '34-6192830-8',
        philhealth: '12-503928174-6',
        pagibig: '1210-6192-8304',
        tin: '865-192-830-000',
        advisoryClass: 'Grade 10 - Diamond',
        subjects: 'Mathematics 7, 8, 9, 10, MAPEH 10',
        emergencyName: 'Gary Fabrigas',
        emergencyRelation: 'Father',
        emergencyPhone: '0950-890-1234',
        photo: 't007-avatar.jpg'
    },
    {
        id: 'EMP-T008',
        employeeNo: 'T008',
        name: 'Ganito P. Cansuncad',
        position: 'School Principal',
        department: 'School Administration & Faculty',
        dailyRate: 363.60,
        daysAttended15th: 11,
        daysAttended30th: 11,
        monthlySalary: 7999.20,
        cutoff15th: 3999.60,
        cutoff30th: 3999.60,
        incentive: 1000,
        bonus: 2000,
        payoutSchedule: 'Semi-Monthly (15th & 30th)',
        schoolYear: '2026-2027',
        employmentStatus: 'Active',
        dateHired: '2023-08-01',
        gender: 'Male',
        dob: '1980-04-25',
        civilStatus: 'Married',
        phone: '0998-901-2345',
        email: 'principal@mdsjfi.edu.ph',
        address: '0696 P. Burgost St., Brgy. Pag-asa, San Jose, Occidental Mindoro',
        prcNo: 'PRC-0482910',
        prcExpiry: '2028-04-25',
        degree: 'Master of Arts in Education (MAEd) & BSEd',
        major: 'Educational Management',
        schoolGraduated: 'Philippine Normal University',
        sss: '34-0482910-9',
        philhealth: '12-004829102-7',
        pagibig: '1210-0482-9102',
        tin: '102-482-910-000',
        advisoryClass: 'Administration Overseer',
        subjects: 'School Leadership & Administration',
        emergencyName: 'Grace Cansuncad',
        emergencyRelation: 'Spouse',
        emergencyPhone: '0999-012-3456',
        photo: 'principal-avatar.jpg'
    }
];

function getPayrollEmployees() {
    let list = [];
    try {
        const stored = localStorage.getItem(PAYROLL_STORAGE_KEY);
        if (stored) {
            const parsed = JSON.parse(stored);
            if (Array.isArray(parsed) && parsed.length > 0) list = parsed;
        }
    } catch(e) {
        console.error('Error loading payroll roster:', e);
    }

    if (!list || list.length === 0) {
        list = JSON.parse(JSON.stringify(DEFAULT_FACULTY_MEMBERS));
        savePayrollEmployees(list, { syncToCloud: false });
        return list;
    }

    // Auto-migrate to guarantee updated teacher subjects, daily rate ₱363.60, schoolYear 2026-2027, and IDs
    let needsSave = false;
    list.forEach(emp => {
        if (!emp.id && emp.employeeNo) {
            emp.id = 'EMP-' + emp.employeeNo;
            needsSave = true;
        }
        if (!emp.schoolYear || emp.schoolYear === '2025-2026') {
            emp.schoolYear = '2026-2027';
            needsSave = true;
        }
    });
    DEFAULT_FACULTY_MEMBERS.forEach(defEmp => {
        const existing = list.find(e => e.employeeNo === defEmp.employeeNo || e.id === defEmp.id);
        if (existing) {
            const isCustomized = Boolean(
                existing.profileCustomized ||
                existing.profileLocked ||
                existing.teacherEditedOnce ||
                (typeof localStorage !== 'undefined' && localStorage.getItem('mdsj_teacher_profile_saved_' + existing.id) === 'true')
            );
            Object.keys(defEmp).forEach(k => {
                if (k === 'photo') return;
                if (existing[k] === undefined || existing[k] === null || (!isCustomized && existing[k] === '' && k !== 'remarks')) {
                    existing[k] = defEmp[k];
                    needsSave = true;
                }
            });
            if (!existing.schoolYear || existing.schoolYear === '2025-2026') {
                existing.schoolYear = '2026-2027';
                needsSave = true;
            }
            if (!existing.id) {
                existing.id = defEmp.id;
                needsSave = true;
            }
            if (existing.photo === undefined || (!isCustomized && !existing.photo && !existing._photoRemoved && defEmp.photo)) {
                existing.photo = existing._photoRemoved ? '' : (defEmp.photo || '');
                needsSave = true;
            }
            if (existing.position === undefined || existing.position === null) {
                existing.position = defEmp.position;
                needsSave = true;
            }
            if (existing.dailyRate === undefined || existing.dailyRate === null || isNaN(Number(existing.dailyRate))) {
                existing.dailyRate = defEmp.dailyRate || 363.60;
                needsSave = true;
            }
            if (existing.daysAttended15th === undefined) {
                existing.daysAttended15th = 11;
                needsSave = true;
            }
            if (existing.daysAttended30th === undefined) {
                existing.daysAttended30th = 11;
                needsSave = true;
            }
            if (existing.incentive === undefined) {
                existing.incentive = defEmp.incentive || 1000;
                needsSave = true;
            }
            if (existing.bonus === undefined) {
                existing.bonus = defEmp.bonus || 2000;
                needsSave = true;
            }
            const c15 = Math.round((Number(existing.daysAttended15th) * Number(existing.dailyRate)) * 100) / 100;
            const c30 = Math.round((Number(existing.daysAttended30th) * Number(existing.dailyRate)) * 100) / 100;
            if (existing.cutoff15th !== c15 || existing.cutoff30th !== c30) {
                existing.cutoff15th = c15;
                existing.cutoff30th = c30;
                existing.monthlySalary = Math.round((c15 + c30) * 100) / 100;
                needsSave = true;
            }
        } else {
            list.push(JSON.parse(JSON.stringify(defEmp)));
            needsSave = true;
        }
    });

    if (needsSave) {
        savePayrollEmployees(list, { syncToCloud: false });
    }
    return list;
}

function savePayrollEmployees(list, options = {}) {
    let tracked = null;
    const isUserEdit = !window._isHydratingCloudState && !window._isInitializingLocalSeed && (!options || options.syncToCloud !== false);
    const listToSave = (isUserEdit && typeof prepareTrackedArraySave === 'function')
        ? ((tracked = prepareTrackedArraySave(PAYROLL_STORAGE_KEY, 'faculty_payroll', list)).list)
        : list;
    try {
        localStorage.setItem(PAYROLL_STORAGE_KEY, JSON.stringify(listToSave));
        if (isUserEdit && typeof pushAppStateToCloud === 'function') {
            pushAppStateToCloud('faculty_payroll', listToSave, Boolean(options && options.immediate), tracked && tracked.deletedIds);
        }
    } catch(e) {
        console.error('Error saving payroll roster:', e);
    }
}

function updateEmployeeDays(empId, cutoff, value) {
    if (guardAuditorReadOnly('modifying payroll attendance')) return;
    if (typeof isTeacher === 'function' && isTeacher()) {
        showToast('Access Restricted: Teachers cannot modify attendance records.', 'warning');
        return;
    }
    const days = Math.max(0, Math.min(31, parseFloat(value) || 0));
    const all = getPayrollEmployees();
    const emp = all.find(e => e.id === empId || e.employeeNo === empId);
    if (!emp) return;

    const rate = Number(emp.dailyRate) || 363.60;
    if (cutoff === '15th') {
        emp.daysAttended15th = days;
        emp.cutoff15th = Math.round(days * rate * 100) / 100;
    } else {
        emp.daysAttended30th = days;
        emp.cutoff30th = Math.round(days * rate * 100) / 100;
    }
    const c15 = (emp.cutoff15th !== undefined) ? Number(emp.cutoff15th) : (Number(emp.daysAttended15th || 11) * rate);
    const c30 = (emp.cutoff30th !== undefined) ? Number(emp.cutoff30th) : (Number(emp.daysAttended30th || 11) * rate);
    emp.monthlySalary = Math.round((c15 + c30) * 100) / 100;

    savePayrollEmployees(all);
    refreshPayrollPage();
    showToast(`Updated attendance for ${emp.name}: ${days} days (${cutoff} payout = ₱${formatNumber(cutoff === '15th' ? c15 : c30)}).`, 'success');
}

function updateEmployeeIncentive(empId, value) {
    updateEmployeeBonusAmount(empId, value);
}

function updateEmployeeBonus(empId, value) {
    updateEmployeeBonusAmount(empId, value);
}

function updateEmployeeBonusAmount(empId, value) {
    if (guardAuditorReadOnly('modifying payroll bonus amounts')) return;
    if (typeof isTeacher === 'function' && isTeacher()) {
        showToast('Access Restricted: Teachers cannot modify bonus/incentive amounts.', 'warning');
        return;
    }
    const val = Math.max(0, parseFloat(value) || 0);
    const all = getPayrollEmployees();
    const emp = all.find(e => e.id === empId || e.employeeNo === empId);
    if (!emp) return;

    emp.bonusAmount = val;
    emp.bonus = val;
    savePayrollEmployees(all);
    filterPayrollTable();
    showToast(`Updated amount for ${emp.name}: ₱${formatNumber(val)}.`, 'success');
}

function updateEmployeeBonusType(empId, value) {
    if (guardAuditorReadOnly('modifying payroll bonus types')) return;
    if (typeof isTeacher === 'function' && isTeacher()) {
        showToast('Access Restricted: Teachers cannot modify bonus/incentive types.', 'warning');
        return;
    }
    const val = String(value || 'Incentive').trim();
    const all = getPayrollEmployees();
    const emp = all.find(e => e.id === empId || e.employeeNo === empId);
    if (!emp) return;

    emp.bonusType = val;
    savePayrollEmployees(all);
    showToast(`Updated grant type for ${emp.name}: ${val}.`, 'success');
}

function updateEmployeeBonusRemarks(empId, value) {
    if (guardAuditorReadOnly('modifying payroll remarks')) return;
    if (typeof isTeacher === 'function' && isTeacher()) {
        showToast('Access Restricted: Teachers cannot modify remarks.', 'warning');
        return;
    }
    const val = String(value || '').trim();
    const all = getPayrollEmployees();
    const emp = all.find(e => e.id === empId || e.employeeNo === empId);
    if (!emp) return;

    emp.bonusRemarks = val;
    savePayrollEmployees(all);
    showToast(`Updated remarks for ${emp.name}.`, 'success');
}

const PAYROLL_EXCLUSIONS_KEY = 'mdsj_payroll_exclusions';
const PAYROLL_SHEETS_KEY = 'mdsj_payroll_sheets';
let payrollAddModalSelectedIds = new Set();
let activePayrollSheetEmpIds = new Map();

function resetPayrollActiveEntries() {
    activePayrollSheetEmpIds = new Map();
    payrollAddModalSelectedIds.clear();
}
window.resetPayrollActiveEntries = resetPayrollActiveEntries;

function getDefaultPayrollTitle(cutoffVal) {
    const c = String(cutoffVal || '15th').toLowerCase();
    if (c === '30th') return '30th Day Payout (16th - 30th/31st)';
    if (c === 'bonus') return 'Incentives / Bonus';
    return '15th Day Payout (1st - 15th)';
}

function getPayrollSheetsMap() {
    try {
        const raw = localStorage.getItem(PAYROLL_SHEETS_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed;
        }
    } catch (e) {}
    return {};
}

function savePayrollSheetsMap(mapObj, options = {}) {
    try {
        localStorage.setItem(PAYROLL_SHEETS_KEY, JSON.stringify(mapObj || {}));
        if (typeof pushAppStateToCloud === 'function' && (!options || options.syncToCloud !== false)) {
            pushAppStateToCloud('payroll_sheets', mapObj || {}, Boolean(options && options.immediate));
        }
    } catch (e) {
        console.error('Error saving payroll sheets:', e);
    }
}

function getPayrollSheetEntry(syVal, monthVal, cutoffVal) {
    const map = getPayrollSheetsMap();
    const key = getPayrollSheetKey(syVal, monthVal, cutoffVal);
    const entry = map[key];
    const memIds = activePayrollSheetEmpIds.get(key) || [];
    if (entry && typeof entry === 'object') {
        return {
            title: typeof entry.title === 'string' && entry.title.trim() ? entry.title : getDefaultPayrollTitle(cutoffVal),
            empIds: memIds
        };
    }
    return {
        title: getDefaultPayrollTitle(cutoffVal),
        empIds: memIds
    };
}

function isIncludedInPayrollSheet(empId, syVal, monthVal, cutoffVal) {
    if (!empId) return false;
    const entry = getPayrollSheetEntry(syVal, monthVal, cutoffVal);
    return entry.empIds.includes(String(empId));
}

function syncPayrollTitleInput(syVal, monthVal, cutoffVal) {
    const titleEl = document.getElementById('payrollSheetTitleInput');
    if (!titleEl) return;
    const c = cutoffVal || document.getElementById('payrollCutoffFilter')?.value || currentPayrollSubTab || '15th';
    const entry = getPayrollSheetEntry(syVal, monthVal, c);
    titleEl.value = entry.title || getDefaultPayrollTitle(c);
}

function getCurrentPayrollTitle() {
    const titleEl = document.getElementById('payrollSheetTitleInput');
    const val = String(titleEl?.value || '').trim();
    if (val) return val;
    const c = document.getElementById('payrollCutoffFilter')?.value || currentPayrollSubTab || '15th';
    return getDefaultPayrollTitle(c);
}

function updatePayrollSheetTitle(value) {
    const map = getPayrollSheetsMap();
    const key = getPayrollSheetKey();
    const prev = getPayrollSheetEntry();
    map[key] = {
        title: String(value || ''),
        empIds: prev.empIds
    };
    savePayrollSheetsMap(map);
}
window.updatePayrollSheetTitle = updatePayrollSheetTitle;

function openPayrollAddFacultyModal() {
    if (guardAuditorReadOnly('adding faculty to payroll')) return;
    if (typeof isTeacher === 'function' && isTeacher()) {
        showToast('Access Restricted: Teachers cannot modify payroll sheets.', 'warning');
        return;
    }
    payrollAddModalSelectedIds.clear();
    const modal = document.getElementById('payrollAddFacultyModal');
    const searchEl = document.getElementById('payrollAddFacultySearch');
    const selectAllEl = document.getElementById('payrollAddFacultySelectAll');
    const subEl = document.getElementById('payrollAddFacultySubtitle');
    if (searchEl) searchEl.value = '';
    if (selectAllEl) selectAllEl.checked = false;
    if (subEl) subEl.textContent = `Target Sheet: ${getCurrentPayrollTitle()}`;
    renderPayrollAddFacultyList();
    if (modal) modal.style.display = 'flex';
}
window.openPayrollAddFacultyModal = openPayrollAddFacultyModal;

function closePayrollAddFacultyModal() {
    const modal = document.getElementById('payrollAddFacultyModal');
    if (modal) modal.style.display = 'none';
}
window.closePayrollAddFacultyModal = closePayrollAddFacultyModal;

function updateAddFacultySelectedCount() {
    const countEl = document.getElementById('payrollAddFacultySelectedCount');
    if (countEl) countEl.textContent = `${payrollAddModalSelectedIds.size} selected`;
}

function toggleAddFacultyCheckbox(empId, checked) {
    const id = String(empId || '');
    if (!id) return;
    if (checked) payrollAddModalSelectedIds.add(id);
    else payrollAddModalSelectedIds.delete(id);
    updateAddFacultySelectedCount();
}
window.toggleAddFacultyCheckbox = toggleAddFacultyCheckbox;

function toggleSelectAllAddFaculty(checked) {
    const allEmployees = getPayrollEmployees();
    const sheetIds = new Set(getPayrollSheetEntry().empIds);
    const q = String(document.getElementById('payrollAddFacultySearch')?.value || '').toLowerCase().trim();
    const available = allEmployees.filter(emp => {
        if (sheetIds.has(String(emp.id))) return false;
        if (!q) return true;
        return `${emp.employeeNo || ''} ${emp.name || ''} ${emp.position || ''}`.toLowerCase().includes(q);
    });
    if (checked) {
        available.forEach(emp => payrollAddModalSelectedIds.add(String(emp.id)));
    } else {
        available.forEach(emp => payrollAddModalSelectedIds.delete(String(emp.id)));
    }
    renderPayrollAddFacultyList();
}
window.toggleSelectAllAddFaculty = toggleSelectAllAddFaculty;

function renderPayrollAddFacultyList() {
    const listEl = document.getElementById('payrollAddFacultyList');
    if (!listEl) return;
    const allEmployees = getPayrollEmployees();
    const sheetIds = new Set(getPayrollSheetEntry().empIds);
    const q = String(document.getElementById('payrollAddFacultySearch')?.value || '').toLowerCase().trim();

    const filtered = allEmployees.filter(emp => {
        if (!q) return true;
        return `${emp.employeeNo || ''} ${emp.name || ''} ${emp.position || ''} ${emp.department || ''}`.toLowerCase().includes(q);
    });

    if (filtered.length === 0) {
        listEl.innerHTML = `<div style="text-align:center; padding:24px; color:#64748b;">No matching teachers or faculty found.</div>`;
        updateAddFacultySelectedCount();
        return;
    }

    listEl.innerHTML = filtered.map(emp => {
        const idStr = String(emp.id);
        const alreadyAdded = sheetIds.has(idStr);
        const checked = payrollAddModalSelectedIds.has(idStr);
        return `
            <label style="display:flex; align-items:center; justify-content:space-between; gap:10px; padding:10px 12px; border:1px solid ${alreadyAdded ? '#bbf7d0' : '#e2e8f0'}; background:${alreadyAdded ? '#f0fdf4' : '#fff'}; border-radius:8px; cursor:${alreadyAdded ? 'default' : 'pointer'};">
                <div style="display:flex; align-items:center; gap:10px; min-width:0;">
                    <input type="checkbox" ${alreadyAdded ? 'checked disabled' : (checked ? 'checked' : '')} onchange="toggleAddFacultyCheckbox('${escapeHtml(idStr)}', this.checked)">
                    <div style="min-width:0;">
                        <div style="font-weight:700; font-size:0.86rem; color:#0f172a;">${escapeHtml(emp.name)} <span style="font-family:monospace; font-size:0.76rem; color:#475569;">(${escapeHtml(emp.employeeNo)})</span></div>
                        <div style="font-size:0.76rem; color:#64748b;">${escapeHtml(emp.position || 'Faculty')} &bull; ₱${formatNumber(Number(emp.dailyRate) || 363.60)}/day</div>
                    </div>
                </div>
                ${alreadyAdded ? '<span style="font-size:0.72rem; font-weight:700; color:#15803d; background:#dcfce7; padding:2px 8px; border-radius:999px; white-space:nowrap;">Already in Sheet</span>' : ''}
            </label>
        `;
    }).join('');
    updateAddFacultySelectedCount();
}
window.renderPayrollAddFacultyList = renderPayrollAddFacultyList;

function confirmAddSelectedFacultyToPayroll() {
    if (payrollAddModalSelectedIds.size === 0) {
        showToast('Please select at least one teacher or faculty member to add.', 'warning');
        return;
    }
    const key = getPayrollSheetKey();
    const prev = getPayrollSheetEntry();
    const mergedIds = Array.from(new Set([...prev.empIds, ...Array.from(payrollAddModalSelectedIds)]));
    activePayrollSheetEmpIds.set(key, mergedIds);
    const addedCount = mergedIds.length - prev.empIds.length;
    closePayrollAddFacultyModal();
    refreshPayrollPage();
    showToast(`Added ${addedCount} faculty member(s) to this payroll sheet.`, 'success');
}
window.confirmAddSelectedFacultyToPayroll = confirmAddSelectedFacultyToPayroll;

function getPayrollSheetKey(syVal, monthVal, cutoffVal) {
    const sy = syVal || document.getElementById('payrollFilterSy')?.value || '2026-2027';
    const month = monthVal || document.getElementById('payrollFilterMonth')?.value || 'ALL';
    const cutoffSelect = document.getElementById('payrollCutoffFilter');
    const cutoff = cutoffVal || (cutoffSelect && cutoffSelect.value) || (typeof currentPayrollSubTab !== 'undefined' ? currentPayrollSubTab : '15th') || '15th';
    return `${sy}|${month}|${cutoff}`;
}

function getPayrollExclusionsMap() {
    try {
        const raw = localStorage.getItem(PAYROLL_EXCLUSIONS_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed;
        }
    } catch (e) {}
    return {};
}

function savePayrollExclusionsMap(mapObj, options = {}) {
    try {
        localStorage.setItem(PAYROLL_EXCLUSIONS_KEY, JSON.stringify(mapObj || {}));
        if (typeof pushAppStateToCloud === 'function' && (!options || options.syncToCloud !== false)) {
            pushAppStateToCloud('payroll_exclusions', mapObj || {}, Boolean(options && options.immediate));
        }
    } catch (e) {
        console.error('Error saving payroll exclusions:', e);
    }
}

function getExcludedIdsForCurrentPayroll(syVal, monthVal, cutoffVal) {
    const map = getPayrollExclusionsMap();
    const key = getPayrollSheetKey(syVal, monthVal, cutoffVal);
    const list = Array.isArray(map[key]) ? map[key] : [];
    return new Set(list.map(v => String(v)));
}

function isExcludedFromCurrentPayroll(empId, syVal, monthVal, cutoffVal) {
    if (!empId) return false;
    return getExcludedIdsForCurrentPayroll(syVal, monthVal, cutoffVal).has(String(empId));
}

function updateRestorePayrollExcludedBtn() {
    const btn = document.getElementById('btnRestorePayrollExcluded');
    const badge = document.getElementById('badgePayrollExcludedCount');
    if (!btn) return;
    const isRestricted = (typeof isTeacher === 'function' && isTeacher()) || (typeof isAuditor === 'function' && isAuditor());
    const count = getExcludedIdsForCurrentPayroll().size;
    if (count > 0 && !isRestricted) {
        btn.style.display = 'inline-flex';
        if (badge) badge.textContent = String(count);
    } else {
        btn.style.display = 'none';
    }
}
window.updateRestorePayrollExcludedBtn = updateRestorePayrollExcludedBtn;

function restoreAllExcludedForCurrentPayroll() {
    if (guardAuditorReadOnly('restoring removed faculty to payroll')) return;
    if (typeof isTeacher === 'function' && isTeacher()) return;
    const map = getPayrollExclusionsMap();
    const key = getPayrollSheetKey();
    const prevCount = Array.isArray(map[key]) ? map[key].length : 0;
    if (prevCount === 0) return;
    delete map[key];
    savePayrollExclusionsMap(map, { immediate: true });
    refreshPayrollPage();
    showToast(`Restored ${prevCount} removed faculty member(s) to this payroll sheet.`, 'success');
}
window.restoreAllExcludedForCurrentPayroll = restoreAllExcludedForCurrentPayroll;

function refreshPayrollPage() {
    const allEmployees = getPayrollEmployees();
    const syFilterVal = document.getElementById('payrollFilterSy')?.value || '2026-2027';
    const monthVal = document.getElementById('payrollFilterMonth')?.value || 'ALL';
    const cutoffSelect = document.getElementById('payrollCutoffFilter');
    const cutoffVal = (cutoffSelect && cutoffSelect.value) ? cutoffSelect.value : (currentPayrollSubTab || '15th');

    syncPayrollTitleInput(syFilterVal, monthVal, cutoffVal);

    const syEmployees = ((syFilterVal && syFilterVal !== 'ALL')
        ? allEmployees.filter(e => (e.schoolYear || '2026-2027') === syFilterVal)
        : allEmployees
    ).filter(e => isIncludedInPayrollSheet(e.id, syFilterVal, monthVal, cutoffVal) && !isExcludedFromCurrentPayroll(e.id, syFilterVal, monthVal, cutoffVal));

    let totalMonthly = 0;
    let total15th = 0;
    let total30th = 0;

    syEmployees.forEach(emp => {
        const rate = Number(emp.dailyRate) || 363.60;
        const d15 = (emp.daysAttended15th !== undefined) ? Number(emp.daysAttended15th) : 11;
        const d30 = (emp.daysAttended30th !== undefined) ? Number(emp.daysAttended30th) : 11;
        const c15 = (emp.cutoff15th !== undefined) ? Number(emp.cutoff15th) : (d15 * rate);
        const c30 = (emp.cutoff30th !== undefined) ? Number(emp.cutoff30th) : (d30 * rate);
        const salary = (emp.monthlySalary !== undefined) ? Number(emp.monthlySalary) : (c15 + c30);

        totalMonthly += salary;
        total15th += c15;
        total30th += c30;
    });

    const elCount = document.getElementById('statPayrollTotalCount');
    const elMonthly = document.getElementById('statPayrollTotalMonthly');
    const el15th = document.getElementById('statPayrollTotal15th');
    const el30th = document.getElementById('statPayrollTotal30th');
    const elSySub = document.getElementById('statPayrollSySub');

    if (elCount) elCount.textContent = `${syEmployees.length} Staff / Faculty`;
    if (elMonthly) elMonthly.innerHTML = `&#8369;${formatNumber(totalMonthly)}`;
    if (el15th) el15th.innerHTML = `&#8369;${formatNumber(total15th)}`;
    if (el30th) el30th.innerHTML = `&#8369;${formatNumber(total30th)}`;
    if (elSySub) elSySub.textContent = (syFilterVal === 'ALL') ? 'All School Years' : `S.Y. ${syFilterVal} Cohort`;

    filterPayrollTable();
    if (typeof updatePayrollArchivesBadge === 'function') {
        updatePayrollArchivesBadge();
    }
}

function updateEmployeeRemarks(empId, value) {
    if (guardAuditorReadOnly('modifying employee remarks')) return;
    if (typeof isTeacher === 'function' && isTeacher()) {
        showToast('Access Restricted: Teachers cannot modify employee remarks.', 'warning');
        return;
    }
    const all = getPayrollEmployees();
    const emp = all.find(e => e.id === empId || e.employeeNo === empId);
    if (!emp) return;

    emp.remarks = String(value || '').trim();
    savePayrollEmployees(all);
    showToast(`Updated remarks for ${emp.name}.`, 'success');
}

let currentPayrollSubTab = '15th';

function switchPayrollSubTab(tab) {
    currentPayrollSubTab = tab;
    const cutoffSelect = document.getElementById('payrollCutoffFilter');
    if (cutoffSelect) cutoffSelect.value = tab;
    syncPayrollTitleInput();
    refreshPayrollPage();
}

function filterPayrollTable() {
    const allEmployees = getPayrollEmployees();
    const syFilterVal = document.getElementById('payrollFilterSy')?.value || '2026-2027';
    const cutoffSelect = document.getElementById('payrollCutoffFilter');
    const cutoffFilterVal = (cutoffSelect && cutoffSelect.value) ? cutoffSelect.value : (currentPayrollSubTab || '15th');
    currentPayrollSubTab = cutoffFilterVal;

    // Month filter & status labels
    const monthSelect = document.getElementById('payrollFilterMonth');
    const monthVal = monthSelect?.value || 'ALL';
    const monthText = monthSelect ? (monthSelect.options[monthSelect.selectedIndex]?.text || '') : '';
    const elMonthlySub = document.getElementById('statPayrollSySub');
    if (elMonthlySub) {
        const syLabel = (syFilterVal === 'ALL') ? 'All School Years' : `S.Y. ${syFilterVal}`;
        const mLabel = (monthVal === 'ALL') ? 'Whole Year Base' : `${monthText} Roster`;
        elMonthlySub.textContent = `${syLabel} • ${mLabel}`;
    }

    const statusFilterEl = document.getElementById('payrollStatusFilter');
    const statusFilterVal = statusFilterEl ? statusFilterEl.value : 'Active';
    const searchVal = (document.getElementById('payrollSearchInput')?.value || '').toLowerCase().trim();

    const filtered = allEmployees.filter(emp => {
        if (!isIncludedInPayrollSheet(emp.id, syFilterVal, monthVal, cutoffFilterVal)) return false;
        if (isExcludedFromCurrentPayroll(emp.id, syFilterVal, monthVal, cutoffFilterVal)) return false;
        if (syFilterVal && syFilterVal !== 'ALL' && (emp.schoolYear || '2026-2027') !== syFilterVal) return false;
        if (statusFilterEl) {
            if (statusFilterVal !== 'ALL' && emp.employmentStatus !== statusFilterVal) return false;
        } else {
            if (emp.employmentStatus === 'Inactive') return false;
        }
        if (searchVal) {
            const text = `${emp.employeeNo || ''} ${emp.name || ''} ${emp.position || ''} ${emp.department || ''} ${emp.remarks || ''}`.toLowerCase();
            if (!text.includes(searchVal)) return false;
        }
        return true;
    });

    renderPayrollTable(filtered, cutoffFilterVal);
}

function renderPayrollTable(list, cutoffFilter = '15th') {
    const tbody = document.getElementById('payrollTableBody');
    if (!tbody) return;

    const payrollTableEl = document.getElementById('payrollTable');
    if (payrollTableEl) {
        payrollTableEl.classList.remove('cutoff-mode', 'bonus-mode');
        if (cutoffFilter === '15th' || cutoffFilter === '30th') {
            payrollTableEl.classList.add('cutoff-mode');
        } else if (cutoffFilter === 'bonus') {
            payrollTableEl.classList.add('bonus-mode');
        }
    }

    const theadRow = document.getElementById('payrollTableHeadRow');
    if (theadRow) {
        if (cutoffFilter === '15th') {
            theadRow.innerHTML = `
                <th style="width: 3%;">#</th>
                <th style="width: 7%;">Emp No.</th>
                <th style="width: 16%;">Faculty / Employee Name</th>
                <th style="width: 16%;">Position &amp; Subject Assignment</th>
                <th style="width: 9%;" class="text-right">Daily Rate (&#8369;)</th>
                <th style="width: 10%; text-align:center;">Days Attended (1st-15th)</th>
                <th style="width: 9%;" class="text-right">15th Payout (&#8369;)</th>
                <th style="width: 11%;">Remarks / Notes</th>
                <th style="width: 6%; text-align:center;">Status</th>
                <th style="width: 13%; text-align:center;">Actions</th>
            `;
        } else if (cutoffFilter === '30th') {
            theadRow.innerHTML = `
                <th style="width: 3%;">#</th>
                <th style="width: 7%;">Emp No.</th>
                <th style="width: 16%;">Faculty / Employee Name</th>
                <th style="width: 16%;">Position &amp; Subject Assignment</th>
                <th style="width: 9%;" class="text-right">Daily Rate (&#8369;)</th>
                <th style="width: 10%; text-align:center;">Days Attended (16th-30th)</th>
                <th style="width: 9%;" class="text-right">30th Payout (&#8369;)</th>
                <th style="width: 11%;">Remarks / Notes</th>
                <th style="width: 6%; text-align:center;">Status</th>
                <th style="width: 13%; text-align:center;">Actions</th>
            `;
        } else if (cutoffFilter === 'bonus') {
            theadRow.innerHTML = `
                <th style="width: 3.5%; text-align:center;">#</th>
                <th style="width: 7.5%;">Emp No.</th>
                <th style="width: 18%;">Faculty / Employee Name</th>
                <th style="width: 15%;">Position &amp; Subject Assignment</th>
                <th style="width: 14%; text-align:center;">Type</th>
                <th style="width: 12%; text-align:center;">Amount to be Given (&#8369;)</th>
                <th style="width: 14%;">Remarks</th>
                <th style="width: 5%; text-align:center;">Status</th>
                <th style="width: 11%; text-align:center;">Actions</th>
            `;
        } else {
            theadRow.innerHTML = `
                <th style="width: 3%;">#</th>
                <th style="width: 7%;">Emp No.</th>
                <th style="width: 16%;">Faculty / Employee Name</th>
                <th style="width: 16%;">Position &amp; Subject Assignment</th>
                <th style="width: 9%;" class="text-right">Daily Rate (&#8369;)</th>
                <th style="width: 10%; text-align:center;">Days Attended (1st-15th)</th>
                <th style="width: 9%;" class="text-right">15th Payout (&#8369;)</th>
                <th style="width: 11%;">Remarks / Notes</th>
                <th style="width: 6%; text-align:center;">Status</th>
                <th style="width: 13%; text-align:center;">Actions</th>
            `;
        }
    }

    const colSpan = 10;

    if (!list || list.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="${colSpan}" style="text-align: center; padding: 38px 16px; color: #64748b;">
                    <i class="fas fa-user-plus" style="font-size: 2rem; color: #94a3b8; display: block; margin-bottom: 10px;"></i>
                    <strong>No teachers or faculty added to this payroll sheet yet</strong>
                    <p style="font-size: 0.85rem; margin: 4px 0 0 0;">Click the <strong>+ Add Teacher / Faculty</strong> button above to select and add faculty members to this payroll.</p>
                </td>
            </tr>
        `;
        return;
    }

    const isUserTeacher = (typeof isTeacher === 'function' && isTeacher()) || (typeof isAuditor === 'function' && isAuditor());

    tbody.innerHTML = list.map((emp, idx) => {
        const rate = Number(emp.dailyRate) || 363.60;
        const d15 = (emp.daysAttended15th !== undefined) ? Number(emp.daysAttended15th) : 11;
        const d30 = (emp.daysAttended30th !== undefined) ? Number(emp.daysAttended30th) : 11;
        const c15 = (emp.cutoff15th !== undefined) ? Number(emp.cutoff15th) : Math.round(d15 * rate * 100) / 100;
        const c30 = (emp.cutoff30th !== undefined) ? Number(emp.cutoff30th) : Math.round(d30 * rate * 100) / 100;
        const salary = (emp.monthlySalary !== undefined) ? Number(emp.monthlySalary) : Math.round((c15 + c30) * 100) / 100;
        const status = emp.employmentStatus || 'Active';

        const statusBadge = (status === 'Active')
            ? '<span class="status-badge" style="background:#dcfce7; color:#15803d; font-weight:700; font-size:0.72rem; padding:2.5px 6px;"><i class="fas fa-check-circle"></i> Active</span>'
            : `<span class="status-badge" style="background:#f1f5f9; color:#475569; font-size:0.72rem; padding:2.5px 6px;">${escapeHtml(status)}</span>`;

        let actionBtns = `
            <button type="button" class="btn-icon" onclick="openEmployeePayslip('${emp.id}')" title="Generate &amp; Print Official Payslip" style="background:#e0f2fe; color:#0369a1; border:1px solid #bae6fd; width:24px; height:24px; border-radius:4px; font-size:0.70rem; display:inline-flex; align-items:center; justify-content:center; cursor:pointer; margin:0 1px;">
                <i class="fas fa-file-invoice-dollar"></i>
            </button>
        `;

        if (!isUserTeacher) {
            actionBtns += `
                <button type="button" class="btn-icon edit" onclick="openNewEmployeeModal('${emp.id}')" title="Edit Employee Details" style="margin:0 1px; width:24px; height:24px; border-radius:4px; font-size:0.70rem;">
                    <i class="fas fa-edit"></i>
                </button>
                <button type="button" class="btn-icon delete" onclick="deletePayrollEmployee('${emp.id}')" title="Remove from This Payroll Sheet (keeps employee record)" style="margin:0 1px; width:24px; height:24px; border-radius:4px; font-size:0.70rem;">
                    <i class="fas fa-trash-alt"></i>
                </button>
            `;
        }

        const remarksCell = isUserTeacher
            ? `<span style="font-size:0.76rem; color:#475569;">${escapeHtml(emp.remarks || '—')}</span>`
            : `<input type="text" value="${escapeHtml(emp.remarks || '')}" 
                   placeholder="Remarks..." 
                   onchange="updateEmployeeRemarks('${emp.id}', this.value)" 
                   title="Attendance remarks or notes"
                   style="width:100%; max-width:100px; padding:2px 4px; font-size:0.76rem; border:1px solid #cbd5e1; border-radius:3px; outline:none;">`;

        if (cutoffFilter === '15th') {
            const d15Cell = isUserTeacher
                ? `<div style="font-weight:700; font-size:0.78rem; color:#0369a1;">${d15}d</div>`
                : `<input type="number" class="payroll-days-input" min="0" max="16" step="0.5" value="${d15}" 
                       onchange="updateEmployeeDays('${emp.id}', '15th', this.value)" 
                       title="Days attended 1st half (1st-15th)" 
                       style="color:#0369a1;">`;

            return `
                <tr data-emp-id="${emp.id}">
                    <td style="color:#64748b; font-weight:600; font-size:0.78rem;">${idx + 1}</td>
                    <td><strong style="font-family: monospace; font-size: 0.78rem; color: #0b2545;">${escapeHtml(emp.employeeNo)}</strong></td>
                    <td>
                        <div style="font-weight: 700; color: #0f172a; font-size: 0.78rem; line-height: 1.2; white-space: normal;" title="${escapeHtml(emp.name)}">${escapeHtml(emp.name)}</div>
                        <div style="font-size: 0.68rem; color: #64748b; line-height: 1.2;">${escapeHtml(emp.department || 'Faculty')}</div>
                    </td>
                    <td>
                        <span style="display:inline-block; padding: 2px 6px; border-radius: 4px; background: #e0f2fe; color: #0369a1; font-weight: 600; font-size: 0.70rem; line-height: 1.2; white-space: normal;" title="${escapeHtml(emp.position)}">
                            ${escapeHtml(emp.position)}
                        </span>
                    </td>
                    <td class="text-right" style="font-weight: 700; color: #0b2545; font-size: 0.80rem;">₱${formatNumber(rate)}</td>
                    <td style="text-align:center;">${d15Cell}</td>
                    <td class="text-right" style="font-weight: 700; color: #0284c7; font-size: 0.80rem;">₱${formatNumber(c15)}</td>
                    <td>${remarksCell}</td>
                    <td style="text-align:center;">${statusBadge}</td>
                    <td class="text-center actions-cell">${actionBtns}</td>
                </tr>
            `;
        } else if (cutoffFilter === '30th') {
            const d30Cell = isUserTeacher
                ? `<div style="font-weight:700; font-size:0.78rem; color:#16a34a;">${d30}d</div>`
                : `<input type="number" class="payroll-days-input" min="0" max="16" step="0.5" value="${d30}" 
                       onchange="updateEmployeeDays('${emp.id}', '30th', this.value)" 
                       title="Days attended 2nd half (16th-30th)" 
                       style="color:#16a34a;">`;

            return `
                <tr data-emp-id="${emp.id}">
                    <td style="color:#64748b; font-weight:600; font-size:0.78rem;">${idx + 1}</td>
                    <td><strong style="font-family: monospace; font-size: 0.78rem; color: #0b2545;">${escapeHtml(emp.employeeNo)}</strong></td>
                    <td>
                        <div style="font-weight: 700; color: #0f172a; font-size: 0.78rem; line-height: 1.2; white-space: normal;" title="${escapeHtml(emp.name)}">${escapeHtml(emp.name)}</div>
                        <div style="font-size: 0.68rem; color: #64748b; line-height: 1.2;">${escapeHtml(emp.department || 'Faculty')}</div>
                    </td>
                    <td>
                        <span style="display:inline-block; padding: 2px 6px; border-radius: 4px; background: #e0f2fe; color: #0369a1; font-weight: 600; font-size: 0.70rem; line-height: 1.2; white-space: normal;" title="${escapeHtml(emp.position)}">
                            ${escapeHtml(emp.position)}
                        </span>
                    </td>
                    <td class="text-right" style="font-weight: 700; color: #0b2545; font-size: 0.80rem;">₱${formatNumber(rate)}</td>
                    <td style="text-align:center;">${d30Cell}</td>
                    <td class="text-right" style="font-weight: 700; color: #16a34a; font-size: 0.80rem;">₱${formatNumber(c30)}</td>
                    <td>${remarksCell}</td>
                    <td style="text-align:center;">${statusBadge}</td>
                    <td class="text-center actions-cell">${actionBtns}</td>
                </tr>
            `;
        } else if (cutoffFilter === 'bonus') {
            const bType = emp.bonusType || (emp.bonus > 0 ? 'Bonus' : 'Incentive');
            const bAmt = (emp.bonusAmount !== undefined)
                ? Number(emp.bonusAmount)
                : ((Number(emp.bonus) || 0) + (Number(emp.incentive) || 0)) || 1000;
            const bRem = emp.bonusRemarks || emp.remarks || '';

            const typeCell = isUserTeacher
                ? `<span class="badge" style="background:#fef3c7; color:#92400e; font-weight:700; font-size:0.72rem; padding:2.5px 6px; border-radius:4px; border:1px solid #fde68a;">${escapeHtml(bType)}</span>`
                : `<select class="bonus-type-select" onchange="updateEmployeeBonusType('${emp.id}', this.value)" 
                          title="Select Type: Bonus, Incentive, or TSS-PEAC">
                       <option value="Incentive" ${bType === 'Incentive' ? 'selected' : ''}>Incentive</option>
                       <option value="Bonus" ${bType === 'Bonus' ? 'selected' : ''}>Bonus</option>
                       <option value="TSS-PEAC" ${bType === 'TSS-PEAC' ? 'selected' : ''}>TSS-PEAC</option>
                       <option value="Performance Incentive" ${bType === 'Performance Incentive' ? 'selected' : ''}>Performance Incentive</option>
                       <option value="Holiday Bonus" ${bType === 'Holiday Bonus' ? 'selected' : ''}>Holiday Bonus</option>
                       <option value="Mid-Year Bonus" ${bType === 'Mid-Year Bonus' ? 'selected' : ''}>Mid-Year Bonus</option>
                       <option value="13th Month Pay" ${bType === '13th Month Pay' ? 'selected' : ''}>13th Month Pay</option>
                       <option value="Special Honorarium" ${bType === 'Special Honorarium' ? 'selected' : ''}>Special Honorarium</option>
                   </select>`;

            const amountCell = isUserTeacher
                ? `<div style="font-weight:800; font-size:0.80rem; color:#059669; text-align:right; padding-right:6px;">₱${formatNumber(bAmt)}</div>`
                : `<div style="display:inline-flex; align-items:center; justify-content:center; gap:3px;">
                       <span style="font-size:0.75rem; font-weight:800; color:#059669;">₱</span>
                       <input type="number" min="0" step="100" value="${bAmt}" 
                              onchange="updateEmployeeBonusAmount('${emp.id}', this.value)" 
                              title="Amount to be given to this staff member" 
                              class="bonus-amount-input">
                   </div>`;

            const bonusRemarksCell = isUserTeacher
                ? `<span style="font-size:0.76rem; color:#475569;" title="${escapeHtml(bRem || '—')}">${escapeHtml(bRem || '—')}</span>`
                : `<input type="text" value="${escapeHtml(bRem)}" 
                          placeholder="Remarks / Basis..." 
                          onchange="updateEmployeeBonusRemarks('${emp.id}', this.value)" 
                          title="Incentive / Bonus remarks or notes"
                          class="bonus-remarks-input">`;

            let actionBonusBtns = `
                <button type="button" class="btn-icon" onclick="openEmployeePayslip('${emp.id}', 'bonus')" title="Generate &amp; Print Incentives/Bonus Voucher" style="background:#fef3c7; color:#b45309; border:1px solid #fde68a; width:24px; height:24px; border-radius:4px; font-size:0.70rem; display:inline-flex; align-items:center; justify-content:center; cursor:pointer; margin:0 1px;">
                    <i class="fas fa-gift"></i>
                </button>
            `;
            if (!isUserTeacher) {
                actionBonusBtns += `
                    <button type="button" class="btn-icon edit" onclick="openNewEmployeeModal('${emp.id}')" title="Edit Employee Details" style="margin:0 1px; width:24px; height:24px; border-radius:4px; font-size:0.70rem;">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button type="button" class="btn-icon delete" onclick="deletePayrollEmployee('${emp.id}')" title="Remove from This Payroll Sheet (keeps employee record)" style="margin:0 1px; width:24px; height:24px; border-radius:4px; font-size:0.70rem;">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                `;
            }

            return `
                <tr data-emp-id="${emp.id}">
                    <td style="color:#64748b; font-weight:600; font-size:0.78rem; text-align:center;">${idx + 1}</td>
                    <td><strong style="font-family: monospace; font-size: 0.78rem; color: #0b2545;">${escapeHtml(emp.employeeNo)}</strong></td>
                    <td>
                        <div style="font-weight: 700; color: #0f172a; font-size: 0.78rem; line-height: 1.2; white-space: normal;" title="${escapeHtml(emp.name)}">${escapeHtml(emp.name)}</div>
                        <div style="font-size: 0.68rem; color: #64748b; line-height: 1.2;">${escapeHtml(emp.department || 'Faculty')}</div>
                    </td>
                    <td>
                        <span style="display:inline-block; padding: 2px 6px; border-radius: 4px; background: #e0f2fe; color: #0369a1; font-weight: 600; font-size: 0.70rem; line-height: 1.2; white-space: normal;" title="${escapeHtml(emp.position)}">
                            ${escapeHtml(emp.position)}
                        </span>
                    </td>
                    <td style="text-align:center;">${typeCell}</td>
                    <td style="text-align:center;">${amountCell}</td>
                    <td>${bonusRemarksCell}</td>
                    <td style="text-align:center;">${statusBadge}</td>
                    <td class="text-center actions-cell">${actionBonusBtns}</td>
                </tr>
            `;
        } else {
            const d15Cell = isUserTeacher
                ? `<div style="font-weight:700; font-size:0.78rem; color:#0369a1;">${d15}d</div>`
                : `<input type="number" class="payroll-days-input" min="0" max="16" step="0.5" value="${d15}" 
                       onchange="updateEmployeeDays('${emp.id}', '15th', this.value)" 
                       title="Days attended 1st half (1st-15th)" 
                       style="color:#0369a1;">`;

            return `
                <tr data-emp-id="${emp.id}">
                    <td style="color:#64748b; font-weight:600; font-size:0.78rem;">${idx + 1}</td>
                    <td><strong style="font-family: monospace; font-size: 0.78rem; color: #0b2545;">${escapeHtml(emp.employeeNo)}</strong></td>
                    <td>
                        <div style="font-weight: 700; color: #0f172a; font-size: 0.78rem; line-height: 1.2; white-space: normal;" title="${escapeHtml(emp.name)}">${escapeHtml(emp.name)}</div>
                        <div style="font-size: 0.68rem; color: #64748b; line-height: 1.2;">${escapeHtml(emp.department || 'Faculty')}</div>
                    </td>
                    <td>
                        <span style="display:inline-block; padding: 2px 6px; border-radius: 4px; background: #e0f2fe; color: #0369a1; font-weight: 600; font-size: 0.70rem; line-height: 1.2; white-space: normal;" title="${escapeHtml(emp.position)}">
                            ${escapeHtml(emp.position)}
                        </span>
                    </td>
                    <td class="text-right" style="font-weight: 700; color: #0b2545; font-size: 0.80rem;">₱${formatNumber(rate)}</td>
                    <td style="text-align:center;">${d15Cell}</td>
                    <td class="text-right" style="font-weight: 700; color: #0284c7; font-size: 0.80rem;">₱${formatNumber(c15)}</td>
                    <td>${remarksCell}</td>
                    <td style="text-align:center;">${statusBadge}</td>
                    <td class="text-center actions-cell">${actionBtns}</td>
                </tr>
            `;
        }
    }).join('');
}

function recalcEmployeeModalSalary() {
    const rate = Number(document.getElementById('empDailyRate')?.value) || 363.60;
    const d15 = Number(document.getElementById('empDays15th')?.value) || 0;
    const d30 = Number(document.getElementById('empDays30th')?.value) || 0;
    const c15 = Math.round(d15 * rate * 100) / 100;
    const c30 = Math.round(d30 * rate * 100) / 100;
    const total = Math.round((c15 + c30) * 100) / 100;

    const salaryEl = document.getElementById('empSalary');
    if (salaryEl) salaryEl.value = total;
    const schedEl = document.getElementById('empSchedule');
    if (schedEl) schedEl.value = `15th: ₱${formatNumber(c15)} (${d15}d) | 30th: ₱${formatNumber(c30)} (${d30}d)`;
}

const SCHOOL_POSITION_PRESETS = {
    'Teacher / Faculty': [
        'Class Adviser',
        'Subject Teacher',
        'Science Teacher',
        'Math Teacher',
        'English Teacher',
        'Filipino Teacher',
        'AP Teacher',
        'MAPEH Teacher',
        'ESP / Values Education Teacher',
        'TLE Teacher',
        'Pre-School / Kinder Teacher',
        'Elementary Teacher',
        'Junior High School Teacher',
        'Senior High School Teacher',
        'School Principal / Academic Head'
    ],
    'Other Support Staff': [
        'Registrar',
        'Accounting Clerk / Cashier',
        'Guidance Counselor',
        'School Nurse / Clinic Staff',
        'Librarian',
        'IT / Computer Lab Technician',
        'Admin / Office Secretary',
        'Security Guard',
        'Janitor / Maintenance Staff',
        'School Driver',
        'Canteen Staff'
    ]
};

function populateEmployeePositionPresets(category, currentPos = '') {
    const presetSel = document.getElementById('empPositionPreset');
    if (!presetSel) return;
    const list = SCHOOL_POSITION_PRESETS[category] || SCHOOL_POSITION_PRESETS['Teacher / Faculty'];
    presetSel.innerHTML = `<option value="">-- Choose Standard School Position --</option>` +
        list.map(p => `<option value="${escapeHtml(p)}"${p === currentPos ? ' selected' : ''}>${escapeHtml(p)}</option>`).join('') +
        `<option value="__custom__">Other / Custom Position</option>`;
}

function onEmployeeCategoryChange(category) {
    const deptEl = document.getElementById('empDepartment');
    populateEmployeePositionPresets(category, document.getElementById('empPosition')?.value || '');
    if (deptEl) {
        deptEl.value = 'Junior High School';
    }
}
window.onEmployeeCategoryChange = onEmployeeCategoryChange;

function onEmployeePositionPresetChange(val) {
    const inpPos = document.getElementById('empPosition');
    if (!inpPos) return;
    if (val === '__custom__') {
        inpPos.value = '';
        inpPos.focus();
    } else if (val) {
        inpPos.value = val;
    }
}
window.onEmployeePositionPresetChange = onEmployeePositionPresetChange;

function openNewEmployeeModal(editId = null) {
    if (guardAuditorReadOnly('encoding or editing employee payroll records')) return;
    if (typeof isTeacher === 'function' && isTeacher()) {
        showToast('Access Restricted: Teachers cannot encode or modify employee payroll records.', 'warning');
        return;
    }

    const modal = document.getElementById('newEmployeeModal');
    if (!modal) return;

    const inpEditId = document.getElementById('empEditId');
    const inpCategory = document.getElementById('empCategory');
    const inpNo = document.getElementById('empNo');
    const inpName = document.getElementById('empName');
    const inpPos = document.getElementById('empPosition');
    const inpDept = document.getElementById('empDepartment');
    const inpDaily = document.getElementById('empDailyRate');
    const inpD15 = document.getElementById('empDays15th');
    const inpD30 = document.getElementById('empDays30th');
    const inpIncentive = document.getElementById('empIncentive');
    const inpBonus = document.getElementById('empBonus');
    const inpSal = document.getElementById('empSalary');
    const inpSy = document.getElementById('empSchoolYear');
    const inpDate = document.getElementById('empDateHired');
    const inpStatus = document.getElementById('empStatus');
    const title = document.getElementById('newEmployeeModalTitle');
    const btnSave = document.getElementById('btnSaveEmployee');

    if (editId) {
        const allEmployees = getPayrollEmployees();
        const emp = allEmployees.find(e => e.id === editId);
        if (!emp) return;

        if (inpEditId) inpEditId.value = emp.id;
        const inferredCat = emp.staffCategory || ((String(emp.department || '').toLowerCase().includes('administration & staff') || /registrar|cashier|clerk|guard|janitor|driver|librarian|nurse|counselor|secretary/i.test(emp.position || '')) ? 'Other Support Staff' : 'Teacher / Faculty');
        if (inpCategory) inpCategory.value = inferredCat;
        populateEmployeePositionPresets(inferredCat, emp.position || '');
        if (inpNo) inpNo.value = emp.employeeNo || '';
        if (inpName) inpName.value = emp.name || '';
        if (inpPos) inpPos.value = emp.position || '';
        if (inpDept) inpDept.value = 'Junior High School';
        if (inpDaily) inpDaily.value = emp.dailyRate || 363.60;
        if (inpD15) inpD15.value = (emp.daysAttended15th !== undefined) ? emp.daysAttended15th : 11;
        if (inpD30) inpD30.value = (emp.daysAttended30th !== undefined) ? emp.daysAttended30th : 11;
        if (inpIncentive) inpIncentive.value = (emp.incentive !== undefined) ? emp.incentive : 1000;
        if (inpBonus) inpBonus.value = (emp.bonus !== undefined) ? emp.bonus : 2000;
        if (inpSal) inpSal.value = emp.monthlySalary || 7999.20;
        if (inpSy) inpSy.value = emp.schoolYear || '2026-2027';
        if (inpDate) inpDate.value = emp.dateHired || '';
        if (inpStatus) inpStatus.value = emp.employmentStatus || 'Active';

        recalcEmployeeModalSalary();

        if (title) title.textContent = `Edit Employee: ${emp.name}`;
        if (btnSave) btnSave.innerHTML = '<i class="fas fa-save"></i> Update Employee Record';
    } else {
        if (inpEditId) inpEditId.value = '';
        if (inpCategory) inpCategory.value = 'Teacher / Faculty';
        populateEmployeePositionPresets('Teacher / Faculty', '');
        if (inpNo) {
            const allEmployees = getPayrollEmployees();
            const nextNum = allEmployees.length + 1;
            inpNo.value = 'T' + String(nextNum).padStart(3, '0');
        }
        if (inpName) inpName.value = '';
        if (inpPos) inpPos.value = '';
        if (inpDept) inpDept.value = 'Junior High School';
        if (inpDaily) inpDaily.value = '363.60';
        if (inpD15) inpD15.value = '11';
        if (inpD30) inpD30.value = '11';
        if (inpIncentive) inpIncentive.value = '1000';
        if (inpBonus) inpBonus.value = '2000';
        if (inpSal) inpSal.value = '7999.20';
        if (inpSy) inpSy.value = '2026-2027';
        if (inpDate) inpDate.value = new Date().toISOString().split('T')[0];
        if (inpStatus) inpStatus.value = 'Active';

        recalcEmployeeModalSalary();

        if (title) title.textContent = 'Encode New Hired Employee';
        if (btnSave) btnSave.innerHTML = '<i class="fas fa-save"></i> Save Employee Record';
    }

    modal.style.display = 'flex';
    modal.classList.add('show', 'active');
}

function closeNewEmployeeModal() {
    const modal = document.getElementById('newEmployeeModal');
    if (modal) {
        modal.style.display = 'none';
        modal.classList.remove('show', 'active');
    }
}

function updatePayoutPreviews(val) {
    recalcEmployeeModalSalary();
}

function handleSaveEmployee(e) {
    if (e && e.preventDefault) e.preventDefault();
    if (guardAuditorReadOnly('saving employee records')) return;

    if (typeof isTeacher === 'function' && isTeacher()) {
        showToast('Access Restricted: Teachers cannot encode or edit employees.', 'warning');
        return;
    }

    const editId = document.getElementById('empEditId')?.value;
    const staffCategory = document.getElementById('empCategory')?.value || 'Teacher / Faculty';
    const empNo = (document.getElementById('empNo')?.value || '').trim().toUpperCase();
    const name = (document.getElementById('empName')?.value || '').trim();
    const position = (document.getElementById('empPosition')?.value || '').trim();
    const department = document.getElementById('empDepartment')?.value || 'Junior High School';
    const dailyRate = Number(document.getElementById('empDailyRate')?.value) || 363.60;
    const d15 = Number(document.getElementById('empDays15th')?.value) || 11;
    const d30 = Number(document.getElementById('empDays30th')?.value) || 11;
    const c15 = Math.round(d15 * dailyRate * 100) / 100;
    const c30 = Math.round(d30 * dailyRate * 100) / 100;
    const salary = Math.round((c15 + c30) * 100) / 100;
    const schoolYear = document.getElementById('empSchoolYear')?.value || '2026-2027';
    const dateHired = document.getElementById('empDateHired')?.value || new Date().toISOString().split('T')[0];
    const status = document.getElementById('empStatus')?.value || 'Active';
    const incentive = Number(document.getElementById('empIncentive')?.value) || 1000;
    const bonus = Number(document.getElementById('empBonus')?.value) || 2000;

    if (!empNo || !name || !position) {
        showToast('Please fill in Employee No., Full Name, and Position.', 'warning');
        return;
    }

    const allEmployees = getPayrollEmployees();

    if (editId) {
        const idx = allEmployees.findIndex(e => e.id === editId);
        if (idx !== -1) {
            allEmployees[idx] = {
                ...allEmployees[idx],
                staffCategory: staffCategory,
                employeeNo: empNo,
                name: name,
                position: position,
                department: department,
                dailyRate: dailyRate,
                daysAttended15th: d15,
                daysAttended30th: d30,
                monthlySalary: salary,
                cutoff15th: c15,
                cutoff30th: c30,
                incentive: incentive,
                bonus: bonus,
                schoolYear: schoolYear,
                dateHired: dateHired,
                employmentStatus: status,
                profileCustomized: true
            };
            savePayrollEmployees(allEmployees);

            // Instant email notification to ADMIN_EMAIL via nodemailer
            sendNewDataEmailAlert({
                category: 'Faculty & Employee Payroll Registry',
                action: 'Employee Record Updated',
                title: `${name} (${empNo} - ${position})`,
                details: {
                    'Employee No': empNo,
                    'Full Name': name,
                    'Position': position,
                    'Department': department,
                    'Employment Status': status,
                    'Daily Rate': dailyRate,
                    'Estimated Monthly Salary': salary,
                    'School Year': schoolYear,
                    'Date Hired': dateHired
                }
            });

            if (typeof logActivity === 'function') {
                logActivity('Employee Updated', `Updated employee record for ${name} (${empNo} - ${position})`);
            }
            showToast(`Employee record for ${name} updated successfully!`, 'success');
        }
    } else {
        const newEmp = {
            id: 'EMP-' + Date.now(),
            staffCategory: staffCategory,
            employeeNo: empNo,
            name: name,
            position: position,
            department: department,
            dailyRate: dailyRate,
            daysAttended15th: d15,
            daysAttended30th: d30,
            monthlySalary: salary,
            cutoff15th: c15,
            cutoff30th: c30,
            incentive: incentive,
            bonus: bonus,
            payoutSchedule: 'Semi-Monthly (15th & 30th)',
            schoolYear: schoolYear,
            dateHired: dateHired,
            employmentStatus: status
        };
        allEmployees.push(newEmp);
        savePayrollEmployees(allEmployees);

        // Instant email notification to ADMIN_EMAIL via nodemailer
        sendNewDataEmailAlert({
            category: 'Faculty & Employee Payroll Registry',
            action: 'New Employee / Faculty Encoded',
            title: `${name} (${empNo} - ${position})`,
            details: {
                'Employee No': empNo,
                'Full Name': name,
                'Position': position,
                'Department': department,
                'Employment Status': status,
                'Daily Rate': dailyRate,
                'Estimated Monthly Salary': salary,
                '15th Cutoff Base': c15,
                '30th Cutoff Base': c30,
                'Incentive': incentive,
                'Bonus': bonus,
                'Payout Schedule': 'Semi-Monthly (15th & 30th)',
                'School Year': schoolYear,
                'Date Hired': dateHired
            }
        });

        if (typeof logActivity === 'function') {
            logActivity('New Employee Hired', `Encoded new employee ${name} (${empNo} - ${position}) at ₱${formatNumber(dailyRate)}/day`);
        }
        showToast(`New employee ${name} (${empNo}) successfully encoded!`, 'success');
    }

    closeNewEmployeeModal();
    refreshPayrollPage();
}

function deletePayrollEmployee(id) {
    if (guardAuditorReadOnly('removing faculty from this payroll sheet')) return;
    if (typeof isTeacher === 'function' && isTeacher()) {
        showToast('Access Restricted: Teachers cannot modify payroll sheets.', 'warning');
        return;
    }

    const allEmployees = getPayrollEmployees();
    const target = allEmployees.find(e => e.id === id);
    if (!target) return;

    requestAdminAuth(() => {
        proceedDeletePayrollEmployee(target);
    }, 'Remove from This Payroll Sheet', `Removing ${target.name} (${target.employeeNo} - ${target.position}) from this specific payroll sheet only (their Teachers & Faculty employee record will NOT be deleted) requires Administrator verification.`, true);
}

function proceedDeletePayrollEmployee(target) {
    const syVal = document.getElementById('payrollFilterSy')?.value || '2026-2027';
    const monthSelect = document.getElementById('payrollFilterMonth');
    const monthVal = monthSelect?.value || 'ALL';
    const monthLabel = monthSelect ? (monthSelect.options[monthSelect.selectedIndex]?.text || monthVal) : monthVal;
    const cutoffSelect = document.getElementById('payrollCutoffFilter');
    const cutoffVal = (cutoffSelect && cutoffSelect.value) ? cutoffSelect.value : (typeof currentPayrollSubTab !== 'undefined' ? currentPayrollSubTab : '15th');

    if (!confirm(`Remove ${target.name} (${target.employeeNo} - ${target.position}) from this specific payroll sheet (${cutoffVal.toUpperCase()} • ${monthLabel} • S.Y. ${syVal})?\n\nNote: This will NOT delete them from the Teachers & Faculty employee database.`)) {
        return;
    }

    const key = getPayrollSheetKey(syVal, monthVal, cutoffVal);
    const prev = getPayrollSheetEntry(syVal, monthVal, cutoffVal);
    activePayrollSheetEmpIds.set(key, prev.empIds.filter(id => String(id) !== String(target.id)));

    if (typeof logActivity === 'function') {
        logActivity('Removed from Payroll Sheet', `Removed ${target.name} (${target.employeeNo}) from payroll sheet ${key}`);
    }

    refreshPayrollPage();
    showToast(`${target.name} removed from this payroll sheet (employee database record preserved).`, 'info');
}

// Universal Refresh Buttons Trigger with Spin Animation & Feedback
function triggerRefreshWithAnimation(btnOrEvent, callback, successMessage) {
    let btn = null;
    if (btnOrEvent && btnOrEvent.currentTarget) btn = btnOrEvent.currentTarget;
    else if (btnOrEvent && btnOrEvent.target) {
        btn = btnOrEvent.target.closest('button');
    } else if (btnOrEvent && btnOrEvent.tagName === 'BUTTON') {
        btn = btnOrEvent;
    }
    const icon = btn ? btn.querySelector('i.fa-sync-alt, i.fa-sync') : null;
    if (icon) icon.classList.add('fa-spin');
    if (btn) btn.disabled = true;

    const runCallback = () => {
        try {
            if (typeof callback === 'function') callback();
        } catch (err) {
            console.error('Refresh error:', err);
        }
    };

    runCallback();

    const pullPromise = (typeof pullAppStateFromCloud === 'function')
        ? pullAppStateFromCloud({ force: true, silent: true }).then(() => { runCallback(); }).catch(() => {})
        : Promise.resolve();

    Promise.all([
        pullPromise,
        new Promise(resolve => setTimeout(resolve, 450))
    ]).finally(() => {
        if (icon) icon.classList.remove('fa-spin');
        if (btn) btn.disabled = false;
        if (successMessage && typeof showToast === 'function') {
            showToast(successMessage, 'success');
        }
    });
}

function triggerCashFlowRefresh(e) {
    triggerRefreshWithAnimation(e, refreshCashFlowPage, 'Daily Cash In & Out Flow transactions refreshed successfully.');
}
function triggerClearanceRefresh(e) {
    triggerRefreshWithAnimation(e, refreshClearancePage, 'Student examination clearance roster refreshed successfully.');
}
function triggerPayrollRefresh(e) {
    triggerRefreshWithAnimation(e, refreshPayrollPage, 'Faculty & staff payroll roster refreshed successfully.');
}
function triggerActivitiesRefresh(e) {
    triggerRefreshWithAnimation(e, refreshActivitiesPage, 'Current activities logs refreshed successfully.');
}

let currentPayslipEmployee = null;

function openEmployeePayslip(id, cutoff = '15th') {
    const allEmployees = getPayrollEmployees();
    const emp = allEmployees.find(e => e.id === id);
    if (!emp) return;

    currentPayslipEmployee = emp;

    const area = document.getElementById('payslipPrintArea');
    if (!area) return;

    const rate = Number(emp.dailyRate) || 363.60;
    const d15 = (emp.daysAttended15th !== undefined) ? Number(emp.daysAttended15th) : 11;
    const d30 = (emp.daysAttended30th !== undefined) ? Number(emp.daysAttended30th) : 11;
    const c15 = (emp.cutoff15th !== undefined) ? Number(emp.cutoff15th) : Math.round(d15 * rate * 100) / 100;
    const c30 = (emp.cutoff30th !== undefined) ? Number(emp.cutoff30th) : Math.round(d30 * rate * 100) / 100;
    const salary = (emp.monthlySalary !== undefined) ? Number(emp.monthlySalary) : Math.round((c15 + c30) * 100) / 100;
    const inc = (emp.incentive !== undefined) ? Number(emp.incentive) : 1000;
    const bon = (emp.bonus !== undefined) ? Number(emp.bonus) : 2000;
    const totalBonus = Math.round((inc + bon) * 100) / 100;

    const now = new Date();
    const monthSelect = document.getElementById('payrollFilterMonth');
    let monthLabel = '';
    if (monthSelect && monthSelect.value !== 'ALL') {
        const mText = monthSelect.options[monthSelect.selectedIndex]?.text || '';
        const syYear = emp.schoolYear ? emp.schoolYear.split('-')[0] : now.getFullYear();
        monthLabel = `${mText} ${syYear}`;
    } else {
        monthLabel = now.toLocaleDateString('en-PH', { month: 'long', year: 'numeric' });
    }

    if (cutoff === 'bonus') {
        const bType = emp.bonusType || (emp.bonus > 0 ? 'Bonus' : 'Incentive');
        const bAmt = (emp.bonusAmount !== undefined)
            ? Number(emp.bonusAmount)
            : ((Number(emp.bonus) || 0) + (Number(emp.incentive) || 0)) || 1000;
        const bRem = emp.bonusRemarks || emp.remarks || 'Authorized Grant';

        area.innerHTML = `
            <div style="text-align:center; border-bottom:2px solid #0b2545; padding-bottom:12px; margin-bottom:14px;">
                <div style="display:flex; align-items:center; justify-content:center; gap:12px; margin-bottom:4px;">
                    <img src="school-logo.png" alt="Logo" style="height:48px; width:auto;">
                    <div>
                        <h3 style="margin:0; color:#0b2545; font-size:1.05rem; font-weight:800; text-transform:uppercase;">Montessori de San Jose Foundation Inc.</h3>
                        <p style="margin:2px 0 0 0; font-size:0.75rem; color:#64748b;">0696 P. Burgos St., Brgy. Pag-asa, San Jose, Occidental Mindoro &bull; DepEd Recognized</p>
                    </div>
                </div>
                <h4 style="margin:8px 0 0 0; font-size:0.95rem; color:#b45309; letter-spacing:0.5px;"><i class="fas fa-gift" style="margin-right:6px;"></i> OFFICIAL INCENTIVES &amp; BONUS DISBURSEMENT VOUCHER</h4>
                <div style="font-size:0.78rem; font-weight:700; color:#0369a1; margin-top:2px;">Period: ${monthLabel} &bull; S.Y. ${emp.schoolYear || '2026-2027'}</div>
            </div>

            <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:12px 14px; margin-bottom:16px; font-size:0.84rem;">
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
                    <div><strong>Employee Name:</strong> <span style="color:#0b2545; font-weight:700;">${escapeHtml(emp.name)}</span></div>
                    <div><strong>Employee No.:</strong> <code style="font-weight:700; color:#0b2545;">${escapeHtml(emp.employeeNo)}</code></div>
                    <div><strong>Position:</strong> ${escapeHtml(emp.position)}</div>
                    <div><strong>Department:</strong> ${escapeHtml(emp.department || 'Faculty')}</div>
                </div>
            </div>

            <div style="border:1px solid #cbd5e1; border-radius:8px; overflow:hidden; margin-bottom:16px;">
                <table style="width:100%; border-collapse:collapse; font-size:0.84rem;">
                    <tr style="background:#0b2545; color:#fff;">
                        <th style="padding:7px 10px; text-align:left;">Classification</th>
                        <th style="padding:7px 10px; text-align:center;">Type of Grant</th>
                        <th style="padding:7px 10px; text-align:left;">Remarks / Purpose</th>
                        <th style="padding:7px 10px; text-align:right;">Amount to be Given (PHP)</th>
                    </tr>
                    <tr style="border-bottom:1px solid #e2e8f0; background:#f0fdf4;">
                        <td style="padding:9px 10px; font-weight:700; color:#0b2545;"><i class="fas fa-gift" style="color:#d97706; margin-right:6px;"></i> ${escapeHtml(bType)}</td>
                        <td style="padding:9px 10px; text-align:center; font-weight:700; color:#0369a1;">${escapeHtml(bType)}</td>
                        <td style="padding:9px 10px; font-size:0.80rem; color:#475569;">${escapeHtml(bRem)}</td>
                        <td style="padding:9px 10px; text-align:right; font-weight:800; font-size:0.95rem; color:#059669;">₱${formatNumber(bAmt)}</td>
                    </tr>
                    <tr style="background:#fef3c7; font-weight:700; font-size:0.90rem;">
                        <td colspan="3" style="padding:9px 10px; color:#0b2545;">Total Amount to be Given to Staff</td>
                        <td style="padding:9px 10px; text-align:right; color:#b45309; font-weight:800; font-size:1rem;">₱${formatNumber(bAmt)}</td>
                    </tr>
                </table>
            </div>

            <div style="margin-top:24px; display:flex; justify-content:space-between; text-align:center; font-size:0.80rem;">
                <div style="width:45%;">
                    <div style="border-top:1.5px solid #000; padding-top:4px; margin-top:28px;">
                        <strong>CARRELLE B. COLEGADO</strong><br>
                        <span style="font-size:0.74rem; color:#64748b;">Registrar / In-Charge, Accounting</span>
                    </div>
                </div>
                <div style="width:45%;">
                    <div style="border-top:1.5px solid #000; padding-top:4px; margin-top:28px;">
                        <strong>NIÑO ALOYSIUS B. COLEGADO</strong><br>
                        <span style="font-size:0.74rem; color:#64748b;">School President</span>
                    </div>
                </div>
            </div>
        `;
        const modal = document.getElementById('payslipModal');
        if (modal) {
            modal.style.display = 'flex';
            modal.classList.add('show', 'active');
        }
        return;
    }

    area.innerHTML = `
        <div style="text-align:center; border-bottom:2px solid #0b2545; padding-bottom:12px; margin-bottom:14px;">
            <div style="display:flex; align-items:center; justify-content:center; gap:12px; margin-bottom:4px;">
                <img src="school-logo.png" alt="Logo" style="height:48px; width:auto;">
                <div>
                    <h3 style="margin:0; color:#0b2545; font-size:1.05rem; font-weight:800; text-transform:uppercase;">Montessori de San Jose Foundation Inc.</h3>
                    <p style="margin:2px 0 0 0; font-size:0.75rem; color:#64748b;">0696 P. Burgos St., Brgy. Pag-asa, San Jose, Occidental Mindoro &bull; DepEd Recognized</p>
                </div>
            </div>
            <h4 style="margin:8px 0 0 0; font-size:0.95rem; color:#1e293b; letter-spacing:0.5px;">OFFICIAL EMPLOYEE COMPENSATION PAYSLIP</h4>
            <div style="font-size:0.78rem; font-weight:700; color:#0369a1; margin-top:2px;">Month of ${monthLabel} &bull; S.Y. ${emp.schoolYear || '2026-2027'}</div>
        </div>

        <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:12px 14px; margin-bottom:16px; font-size:0.84rem;">
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
                <div><strong>Employee Name:</strong> <span style="color:#0b2545; font-weight:700;">${escapeHtml(emp.name)}</span></div>
                <div><strong>Employee No.:</strong> <code style="font-weight:700; color:#0b2545;">${escapeHtml(emp.employeeNo)}</code></div>
                <div><strong>Position:</strong> ${escapeHtml(emp.position)}</div>
                <div><strong>Department:</strong> ${escapeHtml(emp.department || 'Faculty')}</div>
            </div>
        </div>

        <div style="border:1px solid #cbd5e1; border-radius:8px; overflow:hidden; margin-bottom:16px;">
            <table style="width:100%; border-collapse:collapse; font-size:0.84rem;">
                <tr style="background:#0b2545; color:#fff;">
                    <th style="padding:7px 10px; text-align:left;">Compensation / Earnings Basis</th>
                    <th style="padding:7px 10px; text-align:center;">Days Attended</th>
                    <th style="padding:7px 10px; text-align:right;">Amount (PHP)</th>
                </tr>
                <tr style="border-bottom:1px solid #e2e8f0;">
                    <td style="padding:8px 10px;">Daily Compensation Rate</td>
                    <td style="padding:8px 10px; text-align:center;">—</td>
                    <td style="padding:8px 10px; text-align:right; font-weight:600;">&#8369;${formatNumber(rate)} / day</td>
                </tr>
                <tr style="border-bottom:1px solid #e2e8f0; background:#f0fdf4;">
                    <td style="padding:8px 10px;"><i class="fas fa-check-circle" style="color:#16a34a; margin-right:4px;"></i> 1st Half Payout (15th of the month)</td>
                    <td style="padding:8px 10px; text-align:center; font-weight:700; color:#0284c7;">${d15} days</td>
                    <td style="padding:8px 10px; text-align:right; font-weight:700; color:#15803d;">&#8369;${formatNumber(c15)}</td>
                </tr>
                <tr style="border-bottom:1px solid #e2e8f0; background:#f0fdf4;">
                    <td style="padding:8px 10px;"><i class="fas fa-check-circle" style="color:#16a34a; margin-right:4px;"></i> 2nd Half Payout (30th of the month)</td>
                    <td style="padding:8px 10px; text-align:center; font-weight:700; color:#16a34a;">${d30} days</td>
                    <td style="padding:8px 10px; text-align:right; font-weight:700; color:#15803d;">&#8369;${formatNumber(c30)}</td>
                </tr>
                <tr style="background:#f8fafc; font-weight:700; font-size:0.90rem;">
                    <td style="padding:9px 10px; color:#0b2545;">Total Monthly Net Compensation</td>
                    <td style="padding:9px 10px; text-align:center; color:#0b2545;">${d15 + d30} days</td>
                    <td style="padding:9px 10px; text-align:right; color:#15803d;">&#8369;${formatNumber(salary)}</td>
                </tr>
            </table>
        </div>

        <div style="margin-top:24px; display:flex; justify-content:space-between; text-align:center; font-size:0.80rem;">
            <div style="width:45%;">
                <div style="border-top:1.5px solid #000; padding-top:4px; margin-top:28px;">
                    <strong>CARRELLE B. COLEGADO</strong><br>
                    <span style="font-size:0.74rem; color:#64748b;">Registrar / In-Charge, Accounting</span>
                </div>
            </div>
            <div style="width:45%;">
                <div style="border-top:1.5px solid #000; padding-top:4px; margin-top:28px;">
                    <strong>NIÑO ALOYSIUS B. COLEGADO</strong><br>
                    <span style="font-size:0.74rem; color:#64748b;">School President</span>
                </div>
            </div>
        </div>
    `;

    const modal = document.getElementById('payslipModal');
    if (modal) {
        modal.style.display = 'flex';
        modal.classList.add('show', 'active');
    }
}

function closePayslipModal() {
    const modal = document.getElementById('payslipModal');
    if (modal) {
        modal.style.display = 'none';
        modal.classList.remove('show', 'active');
    }
    currentPayslipEmployee = null;
}

function printCurrentPayslip() {
    if (!currentPayslipEmployee) return;
    const printArea = document.getElementById('payslipPrintArea');
    if (!printArea) return;

    const printWin = window.open('', '_blank', 'width=700,height=600');
    if (!printWin) {
        window.print();
        return;
    }

    printWin.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>MDSJFI - Official Payslip (${escapeHtml(currentPayslipEmployee.name)})</title>
            <style>
                body { font-family: Arial, sans-serif; margin: 30px; color: #1e293b; }
                table { width: 100%; border-collapse: collapse; }
                th, td { padding: 8px 10px; }
                @media print {
                    @page { size: portrait; margin: 15mm; }
                    body { margin: 0; }
                }
            </style>
        </head>
        <body>
            ${printArea.innerHTML}
        </body>
        </html>
    `);
    printWin.document.close();
    printWin.focus();
    setTimeout(() => {
        printWin.print();
    }, 350);
}

function convertNumberToWordsPesos(amount) {
    if (isNaN(amount) || amount === null || amount === undefined) return 'Zero Pesos Only';
    amount = Math.round(Number(amount) * 100) / 100;
    if (amount <= 0) return 'Zero Pesos Only';

    const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
                  'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
                  'Seventeen', 'Eighteen', 'Nineteen'];
    const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

    function convertGroup(num) {
        let str = '';
        if (num >= 100) {
            str += ones[Math.floor(num / 100)] + ' Hundred ';
            num %= 100;
        }
        if (num >= 20) {
            str += tens[Math.floor(num / 10)] + (num % 10 > 0 ? '-' + ones[num % 10] : '') + ' ';
        } else if (num > 0) {
            str += ones[num] + ' ';
        }
        return str.trim();
    }

    const wholePart = Math.floor(amount);
    const centavosPart = Math.round((amount - wholePart) * 100);

    let words = '';
    const billions = Math.floor(wholePart / 1000000000);
    const millions = Math.floor((wholePart % 1000000000) / 1000000);
    const thousands = Math.floor((wholePart % 1000000) / 1000);
    const remainder = wholePart % 1000;

    if (billions > 0) words += convertGroup(billions) + ' Billion ';
    if (millions > 0) words += convertGroup(millions) + ' Million ';
    if (thousands > 0) words += convertGroup(thousands) + ' Thousand ';
    if (remainder > 0 || words === '') words += convertGroup(remainder) + ' ';

    words = words.trim();
    if (!words) words = 'Zero';

    if (centavosPart > 0) {
        return `${words} Pesos and ${centavosPart}/100 Only`;
    } else {
        return `${words} Pesos Only`;
    }
}
window.convertNumberToWordsPesos = convertNumberToWordsPesos;

function printPayrollSummary() {
    const allEmployees = getPayrollEmployees();
    const syFilterVal = document.getElementById('payrollFilterSy')?.value || '2026-2027';
    const cutoffSelect = document.getElementById('payrollCutoffFilter');
    const cutoffFilterVal = (cutoffSelect && cutoffSelect.value) ? cutoffSelect.value : (currentPayrollSubTab || '15th');
    const monthNum = document.getElementById('payrollFilterMonth')?.value || '10';
    const monthNames = ['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const monthName = (monthNum === 'ALL') ? 'All Months / Whole Year' : (monthNames[Number(monthNum)] || 'October');

    const statusFilterEl = document.getElementById('payrollStatusFilter');
    const statusFilterVal = statusFilterEl ? statusFilterEl.value : 'Active';
    const searchVal = (document.getElementById('payrollSearchInput')?.value || '').toLowerCase().trim();

    const list = allEmployees.filter(emp => {
        if (!isIncludedInPayrollSheet(emp.id, syFilterVal, monthNum, cutoffFilterVal)) return false;
        if (isExcludedFromCurrentPayroll(emp.id, syFilterVal, monthNum, cutoffFilterVal)) return false;
        if (syFilterVal && syFilterVal !== 'ALL' && (emp.schoolYear || '2026-2027') !== syFilterVal) return false;
        if (statusFilterEl) {
            if (statusFilterVal !== 'ALL' && emp.employmentStatus !== statusFilterVal) return false;
        } else {
            if (emp.employmentStatus === 'Inactive') return false;
        }
        if (searchVal) {
            const text = `${emp.employeeNo || ''} ${emp.name || ''} ${emp.position || ''} ${emp.department || ''} ${emp.remarks || ''}`.toLowerCase();
            if (!text.includes(searchVal)) return false;
        }
        return true;
    });

    let totalMonthly = 0;
    let total15th = 0;
    let total30th = 0;
    let totalBonusDisb = 0;

    let tableHeadHtml = '';
    let tableFootHtml = '';
    let payoutPeriodLabel = 'Full Month (15th & 30th Day Payout)';

    if (cutoffFilterVal === '15th') {
        payoutPeriodLabel = getCurrentPayrollTitle() || '15th Day Payout Period (1st - 15th)';
        tableHeadHtml = `
            <tr>
                <th style="width:3.5%; text-align:center;">#</th>
                <th style="width:7%; text-align:center;">Emp No.</th>
                <th style="width:17.5%; text-align:left;">Faculty / Employee Name</th>
                <th style="width:16%; text-align:left;">Position &amp; Subject Assignment</th>
                <th style="width:8.5%; text-align:right;">Daily Rate</th>
                <th style="width:7.5%; text-align:center;">Days (1st-15th)</th>
                <th style="width:10%; text-align:right;">15th Payout</th>
                <th style="width:9%; text-align:left;">Remarks / Notes</th>
                <th style="width:11%; text-align:center;">Signature</th>
                <th style="width:10%; text-align:center;">Date Received</th>
            </tr>
        `;
    } else if (cutoffFilterVal === '30th') {
        payoutPeriodLabel = getCurrentPayrollTitle() || '30th Day Payout Period (16th - 30th/31st)';
        tableHeadHtml = `
            <tr>
                <th style="width:3.5%; text-align:center;">#</th>
                <th style="width:7%; text-align:center;">Emp No.</th>
                <th style="width:17.5%; text-align:left;">Faculty / Employee Name</th>
                <th style="width:16%; text-align:left;">Position &amp; Subject Assignment</th>
                <th style="width:8.5%; text-align:right;">Daily Rate</th>
                <th style="width:7.5%; text-align:center;">Days (16th-30th)</th>
                <th style="width:10%; text-align:right;">30th Payout</th>
                <th style="width:9%; text-align:left;">Remarks / Notes</th>
                <th style="width:11%; text-align:center;">Signature</th>
                <th style="width:10%; text-align:center;">Date Received</th>
            </tr>
        `;
    } else if (cutoffFilterVal === 'bonus') {
        payoutPeriodLabel = getCurrentPayrollTitle() || 'Official Incentives &amp; Bonus Grant Summary';
        tableHeadHtml = `
            <tr>
                <th style="width:3.5%; text-align:center;">#</th>
                <th style="width:7.5%; text-align:center;">Emp No.</th>
                <th style="width:19%; text-align:left;">Faculty / Employee Name</th>
                <th style="width:17%; text-align:left;">Position &amp; Subject Assignment</th>
                <th style="width:10%; text-align:center;">Type</th>
                <th style="width:12%; text-align:right;">Amount to be Given</th>
                <th style="width:10%; text-align:left;">Remarks / Basis</th>
                <th style="width:11%; text-align:center;">Signature</th>
                <th style="width:10%; text-align:center;">Date Received</th>
            </tr>
        `;
    } else {
        tableHeadHtml = `
            <tr>
                <th style="width:3%; text-align:center;">#</th>
                <th style="width:6%; text-align:center;">Emp No.</th>
                <th style="width:16%; text-align:left;">Faculty / Employee Name</th>
                <th style="width:12%; text-align:left;">Position &amp; Subject</th>
                <th style="width:7.5%; text-align:right;">Daily Rate</th>
                <th style="width:7%; text-align:center;">Days Attended</th>
                <th style="width:8.5%; text-align:right;">15th Payout</th>
                <th style="width:8.5%; text-align:right;">30th Payout</th>
                <th style="width:9%; text-align:right;">Total Monthly</th>
                <th style="width:7.5%; text-align:left;">Remarks</th>
                <th style="width:8%; text-align:center;">Signature</th>
                <th style="width:7%; text-align:center;">Date Received</th>
            </tr>
        `;
    }

    const blankLineCell = '<span style="border-bottom:1px solid #475569; display:block; width:86%; margin:11px auto 1px auto; height:1px;"></span>';

    const rows = list.map((emp, idx) => {
        const rate = Number(emp.dailyRate) || 363.60;
        const d15 = (emp.daysAttended15th !== undefined) ? Number(emp.daysAttended15th) : 11;
        const d30 = (emp.daysAttended30th !== undefined) ? Number(emp.daysAttended30th) : 11;
        const c15 = (emp.cutoff15th !== undefined) ? Number(emp.cutoff15th) : Math.round(d15 * rate * 100) / 100;
        const c30 = (emp.cutoff30th !== undefined) ? Number(emp.cutoff30th) : Math.round(d30 * rate * 100) / 100;
        const salary = (emp.monthlySalary !== undefined) ? Number(emp.monthlySalary) : Math.round((c15 + c30) * 100) / 100;
        const remarks = emp.remarks || '';

        totalMonthly = Math.round((totalMonthly + salary) * 100) / 100;
        total15th = Math.round((total15th + c15) * 100) / 100;
        total30th = Math.round((total30th + c30) * 100) / 100;

        if (cutoffFilterVal === '15th') {
            return `
                <tr>
                    <td style="text-align:center;">${idx + 1}</td>
                    <td style="font-family:monospace; font-weight:bold; text-align:center;">${escapeHtml(emp.employeeNo)}</td>
                    <td style="text-align:left;"><strong>${escapeHtml(emp.name)}</strong></td>
                    <td style="text-align:left;">${escapeHtml(emp.position)}</td>
                    <td style="text-align:right;">&#8369;${formatNumber(rate)}</td>
                    <td style="text-align:center; font-weight:bold; color:#0369a1;">${d15}d</td>
                    <td style="text-align:right; font-weight:bold; color:#0369a1;">&#8369;${formatNumber(c15)}</td>
                    <td style="color:#475569; text-align:left;">${escapeHtml(remarks)}</td>
                    <td style="text-align:center;">${blankLineCell}</td>
                    <td style="text-align:center;">${blankLineCell}</td>
                </tr>
            `;
        } else if (cutoffFilterVal === '30th') {
            return `
                <tr>
                    <td style="text-align:center;">${idx + 1}</td>
                    <td style="font-family:monospace; font-weight:bold; text-align:center;">${escapeHtml(emp.employeeNo)}</td>
                    <td style="text-align:left;"><strong>${escapeHtml(emp.name)}</strong></td>
                    <td style="text-align:left;">${escapeHtml(emp.position)}</td>
                    <td style="text-align:right;">&#8369;${formatNumber(rate)}</td>
                    <td style="text-align:center; font-weight:bold; color:#16a34a;">${d30}d</td>
                    <td style="text-align:right; font-weight:bold; color:#16a34a;">&#8369;${formatNumber(c30)}</td>
                    <td style="color:#475569; text-align:left;">${escapeHtml(remarks)}</td>
                    <td style="text-align:center;">${blankLineCell}</td>
                    <td style="text-align:center;">${blankLineCell}</td>
                </tr>
            `;
        } else if (cutoffFilterVal === 'bonus') {
            const bType = emp.bonusType || (emp.bonus > 0 ? 'Bonus' : 'Incentive');
            const bAmt = (emp.bonusAmount !== undefined)
                ? Number(emp.bonusAmount)
                : (((Number(emp.bonus) || 0) + (Number(emp.incentives) || Number(emp.incentive) || 0)) || 1000);
            const bRem = emp.bonusRemarks || emp.remarks || 'Authorized Grant';
            totalBonusDisb = Math.round((totalBonusDisb + bAmt) * 100) / 100;

            return `
                <tr>
                    <td style="text-align:center;">${idx + 1}</td>
                    <td style="font-family:monospace; font-weight:bold; text-align:center;">${escapeHtml(emp.employeeNo)}</td>
                    <td style="text-align:left;"><strong>${escapeHtml(emp.name)}</strong></td>
                    <td style="text-align:left;">${escapeHtml(emp.position)}</td>
                    <td style="text-align:center; font-weight:bold; color:#0369a1;">${escapeHtml(bType)}</td>
                    <td style="text-align:right; font-weight:bold; color:#059669;">&#8369;${formatNumber(bAmt)}</td>
                    <td style="color:#475569; text-align:left;">${escapeHtml(bRem)}</td>
                    <td style="text-align:center;">${blankLineCell}</td>
                    <td style="text-align:center;">${blankLineCell}</td>
                </tr>
            `;
        } else {
            return `
                <tr>
                    <td style="text-align:center;">${idx + 1}</td>
                    <td style="font-family:monospace; font-weight:bold; text-align:center;">${escapeHtml(emp.employeeNo)}</td>
                    <td style="text-align:left;"><strong>${escapeHtml(emp.name)}</strong></td>
                    <td style="text-align:left;">${escapeHtml(emp.position)}</td>
                    <td style="text-align:right;">&#8369;${formatNumber(rate)}</td>
                    <td style="text-align:center;">${d15}d / ${d30}d</td>
                    <td style="text-align:right; color:#0284c7;">&#8369;${formatNumber(c15)}</td>
                    <td style="text-align:right; color:#16a34a;">&#8369;${formatNumber(c30)}</td>
                    <td style="text-align:right; font-weight:bold;">&#8369;${formatNumber(salary)}</td>
                    <td style="color:#475569; text-align:left;">${escapeHtml(remarks)}</td>
                    <td style="text-align:center;">${blankLineCell}</td>
                    <td style="text-align:center;">${blankLineCell}</td>
                </tr>
            `;
        }
    }).join('');

    let activeNetPayable = 0;
    if (cutoffFilterVal === '15th') {
        activeNetPayable = total15th;
    } else if (cutoffFilterVal === '30th') {
        activeNetPayable = total30th;
    } else if (cutoffFilterVal === 'bonus') {
        activeNetPayable = totalBonusDisb;
    } else {
        activeNetPayable = totalMonthly;
    }
    activeNetPayable = Math.round(activeNetPayable * 100) / 100;

    if (cutoffFilterVal === '15th') {
        tableFootHtml = `
            <tr style="background:#f1f5f9; font-weight:bold;">
                <td colspan="6" style="text-align:right; border-top:2px solid #0b2545;">TOTAL 15TH DAY PAYOUT:</td>
                <td style="text-align:right; color:#0369a1; border-top:2px solid #0b2545;">&#8369;${formatNumber(total15th)}</td>
                <td colspan="3" style="border-top:2px solid #0b2545;"></td>
            </tr>
        `;
    } else if (cutoffFilterVal === '30th') {
        tableFootHtml = `
            <tr style="background:#f1f5f9; font-weight:bold;">
                <td colspan="6" style="text-align:right; border-top:2px solid #0b2545;">TOTAL 30TH DAY PAYOUT:</td>
                <td style="text-align:right; color:#16a34a; border-top:2px solid #0b2545;">&#8369;${formatNumber(total30th)}</td>
                <td colspan="3" style="border-top:2px solid #0b2545;"></td>
            </tr>
        `;
    } else if (cutoffFilterVal === 'bonus') {
        tableFootHtml = `
            <tr style="background:#fef3c7; font-weight:bold;">
                <td colspan="5" style="text-align:right; border-top:2px solid #0b2545;">TOTAL INCENTIVES &amp; BONUS DISBURSEMENT:</td>
                <td style="text-align:right; font-weight:800; color:#059669; border-top:2px solid #0b2545;">&#8369;${formatNumber(totalBonusDisb)}</td>
                <td colspan="3" style="border-top:2px solid #0b2545; background:#fef3c7;"></td>
            </tr>
        `;
    } else {
        tableFootHtml = `
            <tr style="background:#f1f5f9; font-weight:bold;">
                <td colspan="6" style="text-align:right; border-top:2px solid #0b2545;">TOTALS:</td>
                <td style="text-align:right; color:#0284c7; border-top:2px solid #0b2545;">&#8369;${formatNumber(total15th)}</td>
                <td style="text-align:right; color:#16a34a; border-top:2px solid #0b2545;">&#8369;${formatNumber(total30th)}</td>
                <td style="text-align:right; font-weight:800; border-top:2px solid #0b2545;">&#8369;${formatNumber(totalMonthly)}</td>
                <td colspan="3" style="border-top:2px solid #0b2545;"></td>
            </tr>
        `;
    }

    const printWin = window.open('', '_blank', 'width=1120,height=780');
    if (!printWin) {
        window.print();
        return;
    }

    const nowStr = new Date().toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' });
    const rowCompact = list.length > 12;

    printWin.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>MDSJFI - Official Faculty &amp; Staff Payroll (S.Y. ${syFilterVal} - ${monthName})</title>
            <style>
                * { box-sizing: border-box; }
                body { font-family: Arial, sans-serif; margin: 10px 14px; color: #1e293b; font-size: 10px; line-height: 1.2; }
                .header { display: flex; align-items: center; justify-content: center; gap: 12px; border-bottom: 2px solid #0b2545; padding-bottom: 6px; margin-bottom: 8px; }
                .header h2 { margin: 0; color: #0b2545; font-size: 15px; text-transform: uppercase; letter-spacing: 0.4px; }
                .header p { margin: 1px 0 0 0; font-size: 10px; color: #64748b; }
                .meta-bar { display: flex; justify-content: space-between; font-size: 10px; margin-bottom: 7px; background: #f8fafc; padding: 5px 10px; border-radius: 5px; border: 1px solid #e2e8f0; }
                table { width: 100% !important; border-collapse: collapse !important; margin-top: 4px; table-layout: fixed !important; }
                thead { display: table-header-group; }
                tr { page-break-inside: avoid; break-inside: avoid; }
                th, td { box-sizing: border-box !important; overflow: hidden !important; overflow-wrap: break-word !important; word-wrap: break-word !important; vertical-align: middle !important; line-height: 1.18 !important; }
                th { background: #0b2545 !important; color: #fff !important; padding: ${rowCompact ? '4px 3px' : '5px 4px'} !important; font-size: ${rowCompact ? '8.5px' : '9px'} !important; text-transform: uppercase !important; border: 1px solid #0b2545 !important; }
                td { padding: ${rowCompact ? '3px 3px' : '4px 4px'} !important; border: 1px solid #cbd5e1 !important; font-size: ${rowCompact ? '8.8px' : '9.5px'} !important; }
                tfoot td { font-size: ${rowCompact ? '9px' : '9.8px'} !important; padding: ${rowCompact ? '4px 4px' : '5px 5px'} !important; }
                .words-box { margin-top: 8px; background: #f8fafc; border: 1.5px solid #0b2545; border-radius: 5px; padding: 6px 10px; display: flex; align-items: center; justify-content: space-between; font-size: 10px; page-break-inside: avoid; break-inside: avoid; }
                .signatures { margin-top: 16px; display: flex; justify-content: space-between; page-break-inside: avoid; break-inside: avoid; }
                .sig-box { text-align: center; width: 42%; }
                .sig-label { font-size: 10px; font-weight: bold; color: #334155; margin-bottom: 18px; text-align: left; }
                .sig-line { border-top: 1.5px solid #000; margin-bottom: 3px; }
                .sig-name { font-weight: bold; font-size: 11px; }
                .sig-title { font-size: 9.5px; color: #475569; }
                @media print {
                    @page { size: landscape; margin: 7mm 9mm; }
                    body { margin: 0; padding: 0; zoom: ${list.length > 15 ? '0.9' : '1'}; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
                }
            </style>
        </head>
        <body>
            <div class="header">
                <img src="school-logo.png" alt="MDSJFI Official Logo" style="height:44px; width:44px; object-fit:contain;" onerror="this.src='logo.jpg'; this.onerror=null;">
                <div style="text-align:center;">
                    <h2>MONTESSORI DE SAN JOSE FOUNDATION INC.</h2>
                    <p style="margin: 1px 0 0 0; font-size: 10px; color: #475569;">0696 P. Burgos St., Brgy. Pag-asa, San Jose, Occidental Mindoro &bull; School Year ${syFilterVal}</p>
                    <h3 style="margin: 3px 0 0 0; color: #1e293b; font-size: 12px; letter-spacing: 0.4px; text-transform:uppercase;">OFFICIAL FACULTY &amp; STAFF PAYROLL</h3>
                    <p style="margin: 1px 0 0 0; font-size: 9.5px; color: #0b2545; font-weight: bold;">Month of ${monthName} &bull; ${payoutPeriodLabel} &bull; Printed: ${nowStr}</p>
                </div>
            </div>
            <div class="meta-bar">
                <div><strong>Total Personnel:</strong> ${list.length} Faculty &amp; Staff</div>
                <div><strong>Active Period:</strong> ${payoutPeriodLabel}</div>
                <div><strong>${cutoffFilterVal === 'bonus' ? 'Total Incentives &amp; Bonus:' : 'Total Net Payout:'}</strong> &#8369;${formatNumber(activeNetPayable)}</div>
            </div>
            <table>
                <thead>
                    ${tableHeadHtml}
                </thead>
                <tbody>
                    ${rows}
                </tbody>
                <tfoot>
                    ${tableFootHtml}
                </tfoot>
            </table>
            <!-- Generated Amount in Words in the Lower Part After the Table -->
            <div class="words-box">
                <div>
                    <span style="font-weight: 700; color: #0b2545; text-transform: uppercase; font-size: 9.5px; display: block; letter-spacing: 0.4px;">${cutoffFilterVal === 'bonus' ? 'Official Incentives &amp; Bonus Disbursement in Words:' : 'Official Net Payout in Words:'}</span>
                    <strong style="font-size: 10.5px; color: #0f172a; font-style: italic;">${convertNumberToWordsPesos(activeNetPayable)}</strong>
                </div>
                <div style="text-align: right;">
                    <span style="font-size: 9.5px; color: #64748b; font-weight: 600;">${cutoffFilterVal === 'bonus' ? 'Total Disbursement:' : 'Net Payable Total:'}</span>
                    <div style="font-size: 13px; font-weight: 800; color: ${cutoffFilterVal === 'bonus' ? '#059669' : '#0b2545'};">&#8369;${formatNumber(activeNetPayable)}</div>
                </div>
            </div>
            <div class="signatures">
                <div class="sig-box">
                    <div class="sig-label">Prepared by:</div>
                    <div class="sig-line"></div>
                    <div class="sig-name">CARRELLE B. COLEGADO</div>
                    <div class="sig-title">Registrar / In-Charge, Accounting</div>
                </div>
                <div class="sig-box">
                    <div class="sig-label">Approved by:</div>
                    <div class="sig-line"></div>
                    <div class="sig-name">NI&Ntilde;O ALOYSIUS B. COLEGADO</div>
                    <div class="sig-title">School President</div>
                </div>
            </div>
        </body>
        </html>
    `);
    printWin.document.close();
    printWin.focus();
    setTimeout(() => {
        printWin.print();
    }, 400);
}

function exportPayrollCSV() {
    const allEmployees = getPayrollEmployees().filter(emp => isIncludedInPayrollSheet(emp.id) && !isExcludedFromCurrentPayroll(emp.id));
    if (!allEmployees || allEmployees.length === 0) {
        showToast('No payroll records available to export.', 'warning');
        return;
    }

    const syVal = document.getElementById('payrollFilterSy')?.value || '2026-2027';
    const monthNum = document.getElementById('payrollFilterMonth')?.value || '10';
    const monthNames = ['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const monthName = (monthNum === 'ALL') ? 'All Months / Whole Year' : (monthNames[Number(monthNum)] || 'October');

    const cutoffSelect = document.getElementById('payrollCutoffFilter');
    const cutoffFilterVal = cutoffSelect ? cutoffSelect.value : (currentPayrollSubTab || '15th');

    if (cutoffFilterVal === 'bonus') {
        const headers = ['#', 'Employee No.', 'Faculty Name', 'Position & Subjects', 'Department', 'School Year', 'Month', 'Type', 'Amount to be Given (PHP)', 'Remarks', 'Employment Status'];

        const rows = allEmployees.map((emp, i) => {
            const bType = emp.bonusType || (emp.bonus > 0 ? 'Bonus' : 'Incentive');
            const bAmt = (emp.bonusAmount !== undefined)
                ? Number(emp.bonusAmount)
                : (((Number(emp.bonus) || 0) + (Number(emp.incentives) || Number(emp.incentive) || 0)) || 1000);
            const bRem = emp.bonusRemarks !== undefined ? emp.bonusRemarks : (emp.remarks || '');

            return [
                i + 1,
                `"${emp.employeeNo || ''}"`,
                `"${(emp.name || '').replace(/"/g, '""')}"`,
                `"${(emp.position || '').replace(/"/g, '""')}"`,
                `"${(emp.department || '').replace(/"/g, '""')}"`,
                `"${emp.schoolYear || syVal}"`,
                `"${monthName}"`,
                `"${bType.replace(/"/g, '""')}"`,
                bAmt.toFixed(2),
                `"${(bRem || '').replace(/"/g, '""')}"`,
                `"${emp.employmentStatus || 'Active'}"`
            ];
        });

        const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\r\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `MDSJFI_Official_Faculty_Incentives_Bonus_${monthName}_${syVal}_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        showToast(`Official Faculty & Staff Incentives/Bonus for ${monthName} exported as CSV.`, 'success');
        return;
    }

    const headers = ['#', 'Employee No.', 'Faculty Name', 'Position & Subjects', 'Department', 'School Year', 'Month', 'Daily Rate (PHP)', 'Days 15th', '15th Payout (PHP)', 'Days 30th', '30th Payout (PHP)', 'Monthly Total (PHP)', 'Remarks', 'Employment Status', 'Date Hired'];

    const rows = allEmployees.map((emp, i) => {
        const rate = Number(emp.dailyRate) || 363.60;
        const d15 = (emp.daysAttended15th !== undefined) ? Number(emp.daysAttended15th) : 11;
        const d30 = (emp.daysAttended30th !== undefined) ? Number(emp.daysAttended30th) : 11;
        const c15 = (emp.cutoff15th !== undefined) ? Number(emp.cutoff15th) : Math.round(d15 * rate * 100) / 100;
        const c30 = (emp.cutoff30th !== undefined) ? Number(emp.cutoff30th) : Math.round(d30 * rate * 100) / 100;
        const salary = (emp.monthlySalary !== undefined) ? Number(emp.monthlySalary) : Math.round((c15 + c30) * 100) / 100;

        return [
            i + 1,
            `"${emp.employeeNo || ''}"`,
            `"${(emp.name || '').replace(/"/g, '""')}"`,
            `"${(emp.position || '').replace(/"/g, '""')}"`,
            `"${(emp.department || '').replace(/"/g, '""')}"`,
            `"${emp.schoolYear || '2026-2027'}"`,
            `"${monthName}"`,
            rate.toFixed(2),
            d15,
            c15.toFixed(2),
            d30,
            c30.toFixed(2),
            salary.toFixed(2),
            `"${(emp.remarks || '').replace(/"/g, '""')}"`,
            `"${emp.employmentStatus || 'Active'}"`,
            `"${emp.dateHired || ''}"`
        ];
    });

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `MDSJFI_Official_Faculty_Payroll_${monthName}_${syVal}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast(`Official Faculty & Staff payroll for ${monthName} exported as CSV.`, 'success');
}

// ======================== TEACHERS & FACULTY DIRECTORY MODULE ========================

let currentTeacherViewMode = 'cards';
let activeTeacherProfileEmp = null;
let activePhotoUploadEmp = null;

function refreshTeachersPage() {
    filterTeachersPage();
}

function filterTeachersPage() {
    const all = getPayrollEmployees();
    const q = (document.getElementById('teachersSearchInput')?.value || '').toLowerCase().trim();
    const dept = document.getElementById('teachersFilterDept')?.value || 'ALL';
    const sy = document.getElementById('teachersFilterSy')?.value || '2026-2027';

    let filtered = all.filter(emp => {
        const empSy = emp.schoolYear || '2026-2027';
        if (sy !== 'ALL' && empSy !== sy && sy !== '2026-2027') return false;
        if (dept !== 'ALL') {
            if (dept === 'Faculty' && !String(emp.department || '').toLowerCase().includes('faculty')) return false;
            if (dept === 'Administration' && !String(emp.department || '').toLowerCase().includes('administration')) return false;
        }
        if (q) {
            const text = `${emp.employeeNo || ''} ${emp.name || ''} ${emp.position || ''} ${emp.department || ''}`.toLowerCase();
            if (!text.includes(q)) return false;
        }
        return true;
    });

    if (filtered.length === 0 && !q && dept === 'ALL' && all.length > 0) {
        filtered = all;
    }

    renderTeachersPage(filtered);
}

function switchTeacherView(mode) {
    currentTeacherViewMode = mode;
    const cardsGrid = document.getElementById('teachersCardsGrid');
    const tableCont = document.getElementById('teachersTableContainer');
    const btnCards = document.getElementById('btnTeachersViewCards');
    const btnTable = document.getElementById('btnTeachersViewTable');

    if (mode === 'cards') {
        if (cardsGrid) cardsGrid.style.display = 'grid';
        if (tableCont) tableCont.style.display = 'none';
        if (btnCards) { btnCards.className = 'btn-sm btn-primary'; }
        if (btnTable) { btnTable.className = 'btn-sm btn-secondary'; }
    } else {
        if (cardsGrid) cardsGrid.style.display = 'none';
        if (tableCont) tableCont.style.display = 'block';
        if (btnCards) { btnCards.className = 'btn-sm btn-secondary'; }
        if (btnTable) { btnTable.className = 'btn-sm btn-primary'; }
    }
}

function renderTeachersPage(list) {
    const all = getPayrollEmployees();
    const totalCount = all.length;
    const activeFaculty = all.filter(e => String(e.department || '').toLowerCase().includes('faculty')).length;
    const adminCount = all.filter(e => String(e.department || '').toLowerCase().includes('administration')).length;
    const withPhotos = all.filter(e => !!e.photo).length;

    const elTotal = document.getElementById('statTeachersTotalCount');
    const elFaculty = document.getElementById('statTeachersActiveTeachers');
    const elAdmin = document.getElementById('statTeachersAdminCount');
    const elPhotos = document.getElementById('statTeachersWithPhotos');

    if (elTotal) elTotal.textContent = `${totalCount} Personnel`;
    if (elFaculty) elFaculty.textContent = `${activeFaculty} Teachers`;
    if (elAdmin) elAdmin.textContent = `${adminCount} Principal`;
    if (elPhotos) elPhotos.textContent = `${withPhotos || totalCount} Profiles`;

    // Render Cards Grid
    const cardsGrid = document.getElementById('teachersCardsGrid');
    if (cardsGrid) {
        if (!list || list.length === 0) {
            cardsGrid.innerHTML = `
                <div style="grid-column: 1 / -1; text-align: center; padding: 48px 16px; color: #64748b; background: #fff; border-radius: 12px; border: 1px dashed #cbd5e1;">
                    <i class="fas fa-user-tie" style="font-size: 2.5rem; color: #94a3b8; display: block; margin-bottom: 10px;"></i>
                    <strong style="font-size: 1.05rem; color: #0b2545;">No teachers or faculty members found</strong>
                    <p style="font-size: 0.85rem; margin-top: 4px;">Try adjusting search keywords or clearing filters.</p>
                </div>
            `;
        } else {
            const isUserTeacher = typeof isTeacher === 'function' && isTeacher();
            const isUserAuditor = typeof isAuditor === 'function' && isAuditor();
            cardsGrid.innerHTML = list.map(emp => {
                const initials = (emp.name || 'T').split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
                const photoSrc = emp.photo || '';
                const isOwnProfile = !isUserTeacher || isOwnTeacherProfile(emp);
                const avatarHtml = photoSrc
                    ? `<img src="${photoSrc}" alt="${escapeHtml(emp.name)}" style="width:100%; height:100%; object-fit:cover; border-radius:50%;">`
                    : `<span style="font-weight:700; font-size:1.4rem; color:var(--primary);">${initials}</span>`;

                const editBtnHtml = (isUserAuditor || !isOwnProfile) ? '' : `<button type="button" class="btn-sm btn-secondary" onclick="openEditTeacherDetailsModal('${emp.id}')" title="${isUserTeacher ? 'Edit My Profile' : 'Edit Teacher\'s Profile & Credentials'}" style="padding:5px 9px; font-size:0.78rem; background:#eff6ff; color:#2563eb; border-color:#93c5fd;">
                        <i class="fas fa-user-edit"></i> Edit
                       </button>`;

                const photoBtnHtml = (isUserAuditor || !isOwnProfile) ? '' : `<button type="button" class="btn-sm btn-secondary" onclick="openTeacherPhotoModal('${emp.id}')" title="Upload / change photo" style="padding:5px 9px; font-size:0.78rem;">
                        <i class="fas fa-camera"></i> Photo
                       </button>`;

                const statusBadgeHtml = `<span class="status-badge" style="background:#dcfce7; color:#15803d; font-size:0.72rem; font-weight:700; padding:2px 8px; border-radius:12px;"><i class="fas fa-check-circle"></i> Active</span>`;

                return `
                    <div class="teacher-profile-card" style="background:#fff; border-radius:12px; border:1px solid #e2e8f0; padding:18px; box-shadow:0 3px 10px rgba(0,0,0,0.04); display:flex; flex-direction:column; transition:transform 0.15s, box-shadow 0.15s; position:relative;">
                        <div style="display:flex; gap:14px; align-items:flex-start; margin-bottom:12px;">
                            <div class="teacher-card-avatar" onclick="openTeacherProfileModal('${emp.id}')" title="Click to view full profile" style="width:68px; height:68px; border-radius:50%; background:#f1f5f9; display:flex; align-items:center; justify-content:center; flex-shrink:0; border:2.5px solid #2563eb; position:relative; cursor:pointer; overflow:hidden;">
                                ${avatarHtml}
                                <span style="position:absolute; bottom:0; right:0; background:#2563eb; color:#fff; width:20px; height:20px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:0.60rem; border:1.5px solid #fff;"><i class="fas fa-eye"></i></span>
                            </div>
                            <div style="flex:1; min-width:0;">
                                <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
                                    <span style="font-family:monospace; font-size:0.80rem; font-weight:700; color:#0b2545; background:#e0f2fe; padding:2px 7px; border-radius:4px;">${escapeHtml(emp.employeeNo)}</span>
                                    ${statusBadgeHtml}
                                </div>
                                <h4 style="margin:6px 0 2px 0; font-size:0.98rem; font-weight:700; color:#0f172a; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; cursor:pointer;" onclick="openTeacherProfileModal('${emp.id}')" title="View Profile: ${escapeHtml(emp.name)}">${escapeHtml(emp.name)}</h4>
                                <div style="font-size:0.78rem; font-weight:600; color:#0284c7; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHtml(emp.position || '')}</div>
                            </div>
                        </div>

                        <div style="background:#f8fafc; border-radius:8px; padding:10px 12px; margin-bottom:12px; font-size:0.80rem; color:#475569; display:flex; flex-direction:column; gap:4px;">
                            <div style="display:flex; justify-content:space-between;">
                                <span><i class="fas fa-building" style="color:#94a3b8; margin-right:4px;"></i> Department:</span>
                                <strong style="color:#1e293b;">${escapeHtml(emp.department || '')}</strong>
                            </div>
                            <div style="display:flex; justify-content:space-between;">
                                <span><i class="fas fa-coins" style="color:#d97706; margin-right:4px;"></i> Compensation:</span>
                                <strong style="color:#0f172a;">&#8369;363.60 / day</strong>
                            </div>
                            <div style="display:flex; justify-content:space-between;">
                                <span><i class="fas fa-calendar-alt" style="color:#2563eb; margin-right:4px;"></i> School Year:</span>
                                <span class="sy-pill" style="font-size:0.72rem;">${escapeHtml(emp.schoolYear || '2026-2027')}</span>
                            </div>
                        </div>

                        <div style="margin-top:auto; display:flex; gap:6px; flex-wrap:wrap;">
                            <button type="button" class="btn-sm btn-outline-primary" onclick="openTeacherProfileModal('${emp.id}')" style="flex:1; padding:5px 8px; font-size:0.78rem; text-align:center;">
                                <i class="fas fa-id-card"></i> Profile
                            </button>
                            ${editBtnHtml}
                            ${photoBtnHtml}
                            <button type="button" class="btn-sm btn-secondary" onclick="printTeacherProfile('${emp.id}')" title="Print Profile Sheet" style="padding:5px 9px; font-size:0.78rem;">
                                <i class="fas fa-print"></i>
                            </button>
                        </div>
                    </div>
                `;
            }).join('');
        }
    }

    // Render Table View
    const tbody = document.getElementById('teachersTableBody');
    if (tbody) {
        if (!list || list.length === 0) {
            tbody.innerHTML = `<tr><td colspan="9" style="text-align:center; padding:32px; color:#64748b;">No teacher records found.</td></tr>`;
        } else {
            const isUserTeacher = typeof isTeacher === 'function' && isTeacher();
            const isUserAuditor = typeof isAuditor === 'function' && isAuditor();
            tbody.innerHTML = list.map((emp, idx) => {
                const initials = (emp.name || 'T').split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
                const photoSrc = emp.photo || '';
                const isOwnProfile = !isUserTeacher || isOwnTeacherProfile(emp);
                const thumbHtml = photoSrc
                    ? `<img src="${photoSrc}" alt="${escapeHtml(emp.name)}" style="width:24px; height:24px; border-radius:50%; object-fit:cover; border:1px solid #2563eb; cursor:pointer;" onclick="openTeacherProfileModal('${emp.id}')">`
                    : `<div style="width:24px; height:24px; border-radius:50%; background:#e0f2fe; color:#0369a1; font-weight:700; font-size:0.65rem; display:flex; align-items:center; justify-content:center; margin:auto; cursor:pointer;" onclick="openTeacherProfileModal('${emp.id}')">${initials}</div>`;

                const tblEditBtn = (isUserAuditor || !isOwnProfile) ? '' : `<button type="button" class="btn-icon edit" onclick="openEditTeacherDetailsModal('${emp.id}')" title="${isUserTeacher ? 'Edit My Profile' : 'Edit Teacher\'s Profile & Credentials'}" style="background:#eff6ff; color:#2563eb; width:21px; height:21px; border-radius:3px; font-size:0.64rem; margin:0 1px;">
                        <i class="fas fa-user-edit"></i>
                       </button>`;

                const tblPhotoBtn = (isUserAuditor || !isOwnProfile) ? '' : `<button type="button" class="btn-icon" onclick="openTeacherPhotoModal('${emp.id}')" title="Change Photo" style="background:#f1f5f9; color:#475569; width:21px; height:21px; border-radius:3px; font-size:0.64rem; margin:0 1px;">
                        <i class="fas fa-camera"></i>
                       </button>`;

                const tblStatusBadge = `<span class="status-badge" style="background:#dcfce7; color:#15803d; font-size:0.63rem; font-weight:700; padding:1.5px 4px;"><i class="fas fa-check-circle" style="font-size:0.60rem;"></i> Active</span>`;

                return `
                    <tr data-emp-id="${emp.id}">
                        <td style="color:#64748b; font-weight:600; font-size:0.68rem;">${idx + 1}</td>
                        <td style="text-align:center;">${thumbHtml}</td>
                        <td><strong style="font-family: monospace; font-size: 0.68rem; color: #0b2545;">${escapeHtml(emp.employeeNo)}</strong></td>
                        <td>
                            <div style="font-weight: 700; color: #0f172a; font-size: 0.68rem; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; cursor:pointer;" onclick="openTeacherProfileModal('${emp.id}')" title="View Profile: ${escapeHtml(emp.name)}">${escapeHtml(emp.name)}</div>
                        </td>
                        <td>
                            <span style="display:inline-block; padding: 1.5px 5px; border-radius: 3px; background: #e0f2fe; color: #0369a1; font-weight: 600; font-size: 0.65rem; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;" title="${escapeHtml(emp.position || '')}">
                                ${escapeHtml(emp.position || '')}
                            </span>
                        </td>
                        <td style="font-size:0.68rem; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(emp.department || '')}</td>
                        <td><span class="sy-pill" style="font-size:0.63rem; padding:1.5px 4px;">${escapeHtml(emp.schoolYear || '2026-2027')}</span></td>
                        <td style="text-align:center;">${tblStatusBadge}</td>
                        <td class="text-center actions-cell">
                            <button type="button" class="btn-icon" onclick="openTeacherProfileModal('${emp.id}')" title="View Teacher Profile" style="background:#e0f2fe; color:#0369a1; width:21px; height:21px; border-radius:3px; font-size:0.64rem; margin:0 1px;">
                                <i class="fas fa-eye"></i>
                            </button>
                            ${tblEditBtn}
                            ${tblPhotoBtn}
                            <button type="button" class="btn-icon" onclick="printTeacherProfile('${emp.id}')" title="Print Profile Sheet" style="background:#f8fafc; color:#334155; width:21px; height:21px; border-radius:3px; font-size:0.64rem; margin:0 1px;">
                                <i class="fas fa-print"></i>
                            </button>
                        </td>
                    </tr>
                `;
            }).join('');
        }
    }
}

function openTeacherProfileModal(empId) {
    const all = getPayrollEmployees();
    let emp = all.find(e => e.id === empId || e.employeeNo === empId);
    if (!emp && typeof empId === 'string') {
        const clean = empId.trim().toLowerCase();
        emp = all.find(e => (e.id && e.id.toLowerCase() === clean) || (e.employeeNo && e.employeeNo.toLowerCase() === clean) || (e.name && e.name.toLowerCase().includes(clean)));
    }
    if (!emp) {
        const curU = (typeof getCurrentUser === 'function') ? getCurrentUser() : null;
        if (curU && (curU.empId || curU.employeeNo)) {
            const uEmpId = (curU.empId || ('EMP-' + curU.employeeNo)).toLowerCase();
            const uEmpNo = (curU.employeeNo || (curU.empId || '').replace(/^EMP-/, '')).toLowerCase();
            emp = all.find(e => (e.id && e.id.toLowerCase() === uEmpId) || (e.employeeNo && e.employeeNo.toLowerCase() === uEmpNo));
        }
    }
    if (!emp && all.length > 0) {
        emp = all[0];
    }
    if (!emp) return;

    activeTeacherProfileEmp = emp;
    const modal = document.getElementById('teacherProfileModal');
    const body = document.getElementById('teacherProfileBody');
    if (!modal || !body) return;

    const isUserTeacher = typeof isTeacher === 'function' && isTeacher();
    const isUserAuditor = typeof isAuditor === 'function' && isAuditor();
    const canEditThisProfile = !isUserAuditor && (!isUserTeacher || isOwnTeacherProfile(emp));

    // Update Modal Title
    const titleEl = document.getElementById('teacherProfileModalTitle');
    if (titleEl) {
        titleEl.textContent = `Teacher Profile Sheet - ${emp.name}`;
    }

    // Configure Footer Action Buttons based on permissions
    const btnEditFromProf = document.getElementById('btnEditDetailsFromProfile');
    const btnPhotoFromProf = document.getElementById('btnUploadPhotoFromProfile');

    if (btnEditFromProf) {
        if (!canEditThisProfile) {
            btnEditFromProf.style.display = 'none';
        } else {
            btnEditFromProf.style.display = '';
            btnEditFromProf.disabled = false;
            btnEditFromProf.onclick = openEditTeacherDetailsModalFromProfile;
            btnEditFromProf.innerHTML = isUserTeacher ? '<i class="fas fa-user-edit"></i> Edit My Profile' : '<i class="fas fa-user-edit"></i> Edit Teacher Details';
            btnEditFromProf.style.background = '#fef3c7';
            btnEditFromProf.style.color = '#92400e';
            btnEditFromProf.style.borderColor = '#fde68a';
            btnEditFromProf.style.cursor = 'pointer';
            btnEditFromProf.title = isUserTeacher ? 'Edit your own teacher profile' : 'Edit Teacher Profile & Credentials';
        }
    }

    if (btnPhotoFromProf) {
        if (!canEditThisProfile) {
            btnPhotoFromProf.style.display = 'none';
        } else {
            btnPhotoFromProf.style.display = '';
            btnPhotoFromProf.onclick = triggerPhotoUploadFromProfile;
            btnPhotoFromProf.innerHTML = '<i class="fas fa-camera"></i> Change Photo';
            btnPhotoFromProf.style.opacity = '1';
            btnPhotoFromProf.style.cursor = 'pointer';
        }
    }

    const initials = (emp.name || 'T').split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
    const photoSrc = emp.photo || '';
    const avatarHtml = photoSrc
        ? `<img src="${photoSrc}" alt="${escapeHtml(emp.name)}" style="width:105px; height:105px; border-radius:50%; object-fit:cover; border:3px solid #2563eb; box-shadow:0 4px 12px rgba(0,0,0,0.12);">`
        : `<div style="width:105px; height:105px; border-radius:50%; background:#e0f2fe; color:#0369a1; font-weight:700; font-size:2.2rem; display:flex; align-items:center; justify-content:center; border:3px solid #2563eb; box-shadow:0 4px 12px rgba(0,0,0,0.12);">${initials}</div>`;

    const statusPill = '';

    body.innerHTML = `
        <div style="display:flex; flex-direction:column; gap:16px;">
            <!-- Header with Photo and Core Info -->
            <div style="display:flex; gap:18px; align-items:center; border-bottom:1px solid #e2e8f0; padding-bottom:14px; flex-wrap:wrap;">
                <div style="flex-shrink:0; position:relative; ${canEditThisProfile ? 'cursor:pointer;' : ''}" ${canEditThisProfile ? 'onclick="triggerPhotoUploadFromProfile()" title="Click to upload or replace photo"' : ''}>
                    ${avatarHtml}
                    ${canEditThisProfile ? `<span style="position:absolute; bottom:2px; right:2px; background:#2563eb; color:#fff; width:26px; height:26px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:0.75rem; border:2px solid #fff;"><i class="fas fa-camera"></i></span>` : ''}
                </div>
                <div style="flex:1; min-width:240px;">
                    <div style="display:flex; align-items:center; gap:8px; margin-bottom:6px; flex-wrap:wrap;">
                        <span style="font-family:monospace; font-size:0.86rem; font-weight:700; color:#0b2545; background:#e0f2fe; padding:2px 8px; border-radius:4px;">Employee ID: ${escapeHtml(emp.employeeNo)}</span>
                        <span class="status-badge" style="background:#dcfce7; color:#15803d; font-size:0.75rem; font-weight:700; padding:2px 8px; border-radius:12px;"><i class="fas fa-check-circle"></i> ${escapeHtml(emp.employmentStatus || 'Active')}</span>
                        <span class="sy-pill" style="font-size:0.74rem;">S.Y. ${escapeHtml(emp.schoolYear || '2026-2027')}</span>
                        ${statusPill}
                    </div>
                    <h3 style="margin:0 0 3px 0; color:#0f172a; font-size:1.35rem; font-weight:800; line-height:1.2;">${escapeHtml(emp.name)}</h3>
                    <p style="margin:0 0 4px 0; color:#0284c7; font-weight:700; font-size:0.95rem;">${escapeHtml(emp.position || '')}</p>
                    <span style="font-size:0.80rem; color:#64748b;"><i class="fas fa-building" style="margin-right:4px;"></i> ${escapeHtml(emp.department || '')}${emp.advisoryClass ? ` &bull; Advisory: <strong>${escapeHtml(emp.advisoryClass)}</strong>` : ''}</span>
                </div>
            </div>

            <!-- 1. Personal Information -->
            <div style="background:#f8fafc; border-radius:8px; padding:12px 14px; border:1px solid #e2e8f0;">
                <h5 style="margin:0 0 10px 0; color:#0b2545; font-size:0.85rem; font-weight:700; border-bottom:1.5px solid #cbd5e1; padding-bottom:4px; display:flex; align-items:center; gap:6px;">
                    <i class="fas fa-user" style="color:#0284c7;"></i> 1. Personal Information
                </h5>
                <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(180px, 1fr)); gap:10px; font-size:0.82rem;">
                    <div><span style="color:#64748b; font-size:0.73rem; display:block;">Gender:</span><strong>${escapeHtml(emp.gender || '')}</strong></div>
                    <div><span style="color:#64748b; font-size:0.73rem; display:block;">Date of Birth:</span><strong>${escapeHtml(emp.dob || '')}</strong></div>
                    <div><span style="color:#64748b; font-size:0.73rem; display:block;">Civil Status:</span><strong>${escapeHtml(emp.civilStatus || '')}</strong></div>
                    <div><span style="color:#64748b; font-size:0.73rem; display:block;">Contact Number:</span><strong>${escapeHtml(emp.phone || '')}</strong></div>
                    <div style="grid-column: 1 / -1;"><span style="color:#64748b; font-size:0.73rem; display:block;">Email Address:</span><strong>${escapeHtml(emp.email || '')}</strong></div>
                    <div style="grid-column: 1 / -1;"><span style="color:#64748b; font-size:0.73rem; display:block;">Residential Address:</span><strong>${escapeHtml(emp.address || '')}</strong></div>
                </div>
            </div>

            <!-- 2. Professional Credentials & Education -->
            <div style="background:#f8fafc; border-radius:8px; padding:12px 14px; border:1px solid #e2e8f0;">
                <h5 style="margin:0 0 10px 0; color:#0b2545; font-size:0.85rem; font-weight:700; border-bottom:1.5px solid #cbd5e1; padding-bottom:4px; display:flex; align-items:center; gap:6px;">
                    <i class="fas fa-certificate" style="color:#d97706;"></i> 2. Professional Credentials &amp; Education
                </h5>
                <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(180px, 1fr)); gap:10px; font-size:0.82rem;">
                    <div><span style="color:#64748b; font-size:0.73rem; display:block;">PRC License No.:</span><strong style="font-family:monospace; color:#0b2545;">${escapeHtml(emp.prcNo || '')}</strong></div>
                    <div><span style="color:#64748b; font-size:0.73rem; display:block;">PRC License Expiry:</span><strong>${escapeHtml(emp.prcExpiry || '')}</strong></div>
                    <div><span style="color:#64748b; font-size:0.73rem; display:block;">Highest Degree:</span><strong>${escapeHtml(emp.degree || '')}</strong></div>
                    <div><span style="color:#64748b; font-size:0.73rem; display:block;">Major / Specialization:</span><strong>${escapeHtml(emp.major || '')}</strong></div>
                    <div style="grid-column: 1 / -1;"><span style="color:#64748b; font-size:0.73rem; display:block;">College / Alma Mater:</span><strong>${escapeHtml(emp.schoolGraduated || '')}</strong></div>
                </div>
            </div>

            <!-- 3. Statutory Government Identification -->
            <div style="background:#f8fafc; border-radius:8px; padding:12px 14px; border:1px solid #e2e8f0;">
                <h5 style="margin:0 0 10px 0; color:#0b2545; font-size:0.85rem; font-weight:700; border-bottom:1.5px solid #cbd5e1; padding-bottom:4px; display:flex; align-items:center; gap:6px;">
                    <i class="fas fa-id-card" style="color:#059669;"></i> 3. Statutory Government Identification
                </h5>
                <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(140px, 1fr)); gap:10px; font-size:0.82rem;">
                    <div><span style="color:#64748b; font-size:0.73rem; display:block;">SSS No.:</span><strong style="font-family:monospace;">${escapeHtml(emp.sss || '')}</strong></div>
                    <div><span style="color:#64748b; font-size:0.73rem; display:block;">PhilHealth:</span><strong style="font-family:monospace;">${escapeHtml(emp.philhealth || '')}</strong></div>
                    <div><span style="color:#64748b; font-size:0.73rem; display:block;">Pag-IBIG:</span><strong style="font-family:monospace;">${escapeHtml(emp.pagibig || '')}</strong></div>
                    <div><span style="color:#64748b; font-size:0.73rem; display:block;">TIN:</span><strong style="font-family:monospace;">${escapeHtml(emp.tin || '')}</strong></div>
                </div>
            </div>

            <!-- 4. Institutional Assignment & Load -->
            <div style="background:#f8fafc; border-radius:8px; padding:12px 14px; border:1px solid #e2e8f0;">
                <h5 style="margin:0 0 10px 0; color:#0b2545; font-size:0.85rem; font-weight:700; border-bottom:1.5px solid #cbd5e1; padding-bottom:4px; display:flex; align-items:center; gap:6px;">
                    <i class="fas fa-chalkboard-teacher" style="color:#6366f1;"></i> 4. Institutional Assignment &amp; Load
                </h5>
                <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(180px, 1fr)); gap:10px; font-size:0.82rem;">
                    <div><span style="color:#64748b; font-size:0.73rem; display:block;">Official Designation:</span><strong>${escapeHtml(emp.position || '')}</strong></div>
                    <div><span style="color:#64748b; font-size:0.73rem; display:block;">Department / Division:</span><strong>${escapeHtml(emp.department || '')}</strong></div>
                    <div><span style="color:#64748b; font-size:0.73rem; display:block;">Advisory Section:</span><strong>${escapeHtml(emp.advisoryClass || '')}</strong></div>
                    <div><span style="color:#64748b; font-size:0.73rem; display:block;">Assigned S.Y.:</span><strong>${emp.schoolYear ? `S.Y. ${escapeHtml(emp.schoolYear)}` : ''}</strong></div>
                    <div style="grid-column: 1 / -1;"><span style="color:#64748b; font-size:0.73rem; display:block;">Subjects Handled:</span><strong>${escapeHtml(emp.subjects || '')}</strong></div>
                    <div><span style="color:#64748b; font-size:0.73rem; display:block;">Compensation Rate:</span><strong style="color:#16a34a;">&#8369;${(emp.dailyRate !== undefined && emp.dailyRate !== null ? Number(emp.dailyRate) : 363.60).toFixed(2)} / attended day</strong></div>
                    <div><span style="color:#64748b; font-size:0.73rem; display:block;">Payout Schedule:</span><strong>Semi-Monthly (15th &amp; 30th)</strong></div>
                    <div><span style="color:#64748b; font-size:0.73rem; display:block;">Date of Appointment:</span><strong>${escapeHtml(emp.dateHired || '')}</strong></div>
                </div>
            </div>

            <!-- 5. Emergency Contact -->
            <div style="background:#f8fafc; border-radius:8px; padding:12px 14px; border:1px solid #e2e8f0;">
                <h5 style="margin:0 0 10px 0; color:#0b2545; font-size:0.85rem; font-weight:700; border-bottom:1.5px solid #cbd5e1; padding-bottom:4px; display:flex; align-items:center; gap:6px;">
                    <i class="fas fa-phone-alt" style="color:#ef4444;"></i> 5. Emergency Contact
                </h5>
                <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(180px, 1fr)); gap:10px; font-size:0.82rem;">
                    <div><span style="color:#64748b; font-size:0.73rem; display:block;">Contact Person:</span><strong>${escapeHtml(emp.emergencyName || '')}</strong></div>
                    <div><span style="color:#64748b; font-size:0.73rem; display:block;">Relationship:</span><strong>${escapeHtml(emp.emergencyRelation || '')}</strong></div>
                    <div><span style="color:#64748b; font-size:0.73rem; display:block;">Emergency Contact No.:</span><strong>${escapeHtml(emp.emergencyPhone || '')}</strong></div>
                </div>
            </div>
        </div>
    `;

    modal.style.display = 'flex';
    modal.classList.add('show', 'active');
    document.body.style.overflow = 'hidden';
}

function closeTeacherProfileModal() {
    const modal = document.getElementById('teacherProfileModal');
    if (modal) {
        modal.style.display = 'none';
        modal.classList.remove('show', 'active');
    }
    if (!document.querySelector('.modal-overlay.show, .modal-overlay.active')) {
        document.body.style.overflow = '';
    }
    activeTeacherProfileEmp = null;
}

function triggerPhotoUploadFromProfile() {
    if (activeTeacherProfileEmp) {
        const targetId = activeTeacherProfileEmp.id;
        closeTeacherProfileModal();
        openTeacherPhotoModal(targetId);
    }
}

function printActiveTeacherProfile() {
    if (activeTeacherProfileEmp) {
        printTeacherProfile(activeTeacherProfileEmp.id);
    }
}

function openEditTeacherDetailsModalFromProfile() {
    if (activeTeacherProfileEmp) {
        openEditTeacherDetailsModal(activeTeacherProfileEmp.id);
    }
}

function handleLockedTeacherEdit(empId) {
    showToast('Profile Locked: You have already edited and saved your profile. For any further changes, please coordinate with the Administration Office.', 'warning');
}
window.handleLockedTeacherEdit = handleLockedTeacherEdit;

function handleLockedTeacherPhoto(empId) {
    showToast('Photo Locked: Your profile picture is finalized. For any photo changes, please coordinate with the Administration Office.', 'warning');
}
window.handleLockedTeacherPhoto = handleLockedTeacherPhoto;

function adminUnlockTeacherProfile(empId) {
    if (guardAuditorReadOnly('unlocking teacher profiles')) return;
    if (!empId) return;
    const all = getPayrollEmployees();
    const idx = all.findIndex(x => x.id === empId || x.employeeNo === empId);
    if (idx === -1) {
        showToast('Teacher record not found.', 'error');
        return;
    }
    all[idx].profileLocked = false;
    all[idx].teacherEditedOnce = false;
    delete all[idx].teacherEditedAt;
    savePayrollEmployees(all);

    try {
        localStorage.removeItem('mdsj_teacher_profile_saved_' + all[idx].id);
        const savedByAcc = localStorage.getItem('mdsj_teacher_account_saved_emp_id');
        if (savedByAcc === all[idx].id) {
            localStorage.removeItem('mdsj_teacher_account_saved_emp_id');
        }
    } catch(e) {}

    filterTeachersPage();
    filterPayrollTable();
    closeEditTeacherDetailsModal();

    if (activeTeacherProfileEmp && (activeTeacherProfileEmp.id === all[idx].id || activeTeacherProfileEmp.employeeNo === all[idx].employeeNo)) {
        openTeacherProfileModal(all[idx].id);
    }
    showToast(`Profile unlocked! Faculty can now re-edit their details once.`, 'success');
}
window.adminUnlockTeacherProfile = adminUnlockTeacherProfile;

function openEditTeacherDetailsModal(empId) {
    if (guardAuditorReadOnly('editing teacher records')) return;
    const all = getPayrollEmployees();
    const emp = all.find(e => e.id === empId || e.employeeNo === empId);
    if (!emp) return;

    const isUserTeacher = typeof isTeacher === 'function' && isTeacher();
    if (isUserTeacher && !isOwnTeacherProfile(emp)) {
        const curU = (typeof getCurrentUser === 'function') ? getCurrentUser() : null;
        showToast('Access Restricted: You are logged in as ' + ((curU && curU.displayName) || 'Faculty') + '. You can only edit your own teacher profile.', 'warning');
        return;
    }

    document.getElementById('editTeacherEmpId').value = emp.id;
    document.getElementById('editTeacherDetailsTitle').textContent = `Edit Profile: ${emp.name} (${emp.employeeNo})`;

    // Banner visibility (no one-time lock banner needed)
    const teacherNotice = document.getElementById('teacherOneTimeNotice');
    if (teacherNotice) {
        teacherNotice.style.display = 'none';
    }
    const adminNotice = document.getElementById('adminUnlockNotice');
    if (adminNotice) {
        adminNotice.style.display = (!isUserTeacher && isLocked) ? 'flex' : 'none';
    }

    // Role-based controls: lock compensation & administrative status from teachers
    const dailyRateInp = document.getElementById('tEditDailyRate');
    const statusSel = document.getElementById('tEditStatus');
    if (dailyRateInp) {
        dailyRateInp.readOnly = isUserTeacher;
        dailyRateInp.title = isUserTeacher ? 'Managed by School Administration' : '';
    }
    if (statusSel) {
        statusSel.disabled = isUserTeacher;
        statusSel.title = isUserTeacher ? 'Managed by School Administration' : '';
    }

    // Section 1: Personal
    document.getElementById('tEditName').value = emp.name || '';
    document.getElementById('tEditNo').value = emp.employeeNo || '';
    document.getElementById('tEditGender').value = emp.gender !== undefined ? (emp.gender || '') : 'Female';
    document.getElementById('tEditDob').value = emp.dob || '';
    document.getElementById('tEditCivilStatus').value = emp.civilStatus !== undefined ? (emp.civilStatus || '') : 'Single';
    document.getElementById('tEditPhone').value = emp.phone || '';
    document.getElementById('tEditEmail').value = emp.email || '';
    document.getElementById('tEditAddress').value = emp.address || '';

    // Section 2: Professional
    document.getElementById('tEditPrcNo').value = emp.prcNo || '';
    document.getElementById('tEditPrcExpiry').value = emp.prcExpiry || '';
    document.getElementById('tEditDegree').value = emp.degree || '';
    document.getElementById('tEditMajor').value = emp.major || '';
    document.getElementById('tEditSchool').value = emp.schoolGraduated || '';

    // Section 3: Statutory IDs
    document.getElementById('tEditSss').value = emp.sss || '';
    document.getElementById('tEditPhilhealth').value = emp.philhealth || '';
    document.getElementById('tEditPagibig').value = emp.pagibig || '';
    document.getElementById('tEditTin').value = emp.tin || '';

    // Section 4: Institutional
    document.getElementById('tEditPosition').value = emp.position || '';
    document.getElementById('tEditDept').value = emp.department !== undefined ? (emp.department || '') : 'Junior High School Faculty';
    document.getElementById('tEditAdvisory').value = emp.advisoryClass || '';
    document.getElementById('tEditSubjects').value = emp.subjects || '';
    document.getElementById('tEditStatus').value = emp.employmentStatus || 'Active';
    document.getElementById('tEditDateHired').value = emp.dateHired || '';
    document.getElementById('tEditDailyRate').value = (emp.dailyRate !== undefined && emp.dailyRate !== null) ? emp.dailyRate : 363.60;
    document.getElementById('tEditSchoolYear').value = emp.schoolYear !== undefined ? (emp.schoolYear || '') : '2026-2027';

    // Section 5: Emergency
    document.getElementById('tEditEmergencyName').value = emp.emergencyName || '';
    document.getElementById('tEditEmergencyRelation').value = emp.emergencyRelation || '';
    document.getElementById('tEditEmergencyPhone').value = emp.emergencyPhone || '';

    const modal = document.getElementById('editTeacherDetailsModal');
    if (modal) modal.style.display = 'flex';
}

function closeEditTeacherDetailsModal() {
    const modal = document.getElementById('editTeacherDetailsModal');
    if (modal) modal.style.display = 'none';
}

function handleSaveTeacherDetails(e) {
    if (e && e.preventDefault) e.preventDefault();
    if (guardAuditorReadOnly('saving teacher details')) return;

    const empId = document.getElementById('editTeacherEmpId').value;
    const all = getPayrollEmployees();
    const idx = all.findIndex(x => x.id === empId);
    if (idx === -1) {
        showToast('Teacher record not found.', 'error');
        return;
    }

    const isUserTeacher = typeof isTeacher === 'function' && isTeacher();
    if (isUserTeacher && !isOwnTeacherProfile(all[idx])) {
        showToast('Access Restricted: You can only edit your own teacher profile.', 'warning');
        return;
    }

    const name = document.getElementById('tEditName').value.trim();
    const employeeNo = document.getElementById('tEditNo').value.trim();
    if (!name || !employeeNo) {
        showToast('Full name and Employee ID are required.', 'warning');
        return;
    }

    const prevEmpNo = all[idx].employeeNo || '';
    const parsedRate = parseFloat(document.getElementById('tEditDailyRate').value);
    const updatedEmp = {
        ...all[idx],
        profileCustomized: true,
        name: name,
        employeeNo: employeeNo,
        gender: document.getElementById('tEditGender').value,
        dob: document.getElementById('tEditDob').value,
        civilStatus: document.getElementById('tEditCivilStatus').value,
        phone: document.getElementById('tEditPhone').value.trim(),
        email: document.getElementById('tEditEmail').value.trim(),
        address: document.getElementById('tEditAddress').value.trim(),

        prcNo: document.getElementById('tEditPrcNo').value.trim(),
        prcExpiry: document.getElementById('tEditPrcExpiry').value,
        degree: document.getElementById('tEditDegree').value.trim(),
        major: document.getElementById('tEditMajor').value.trim(),
        schoolGraduated: document.getElementById('tEditSchool').value.trim(),

        sss: document.getElementById('tEditSss').value.trim(),
        philhealth: document.getElementById('tEditPhilhealth').value.trim(),
        pagibig: document.getElementById('tEditPagibig').value.trim(),
        tin: document.getElementById('tEditTin').value.trim(),

        position: document.getElementById('tEditPosition').value.trim(),
        department: document.getElementById('tEditDept').value,
        advisoryClass: document.getElementById('tEditAdvisory').value.trim(),
        subjects: document.getElementById('tEditSubjects').value.trim(),
        employmentStatus: isUserTeacher ? (all[idx].employmentStatus || 'Active') : document.getElementById('tEditStatus').value,
        dateHired: document.getElementById('tEditDateHired').value,
        dailyRate: isUserTeacher ? (all[idx].dailyRate !== undefined ? all[idx].dailyRate : 363.60) : (isNaN(parsedRate) ? 363.60 : parsedRate),
        schoolYear: document.getElementById('tEditSchoolYear').value.trim() || '2026-2027',

        emergencyName: document.getElementById('tEditEmergencyName').value.trim(),
        emergencyRelation: document.getElementById('tEditEmergencyRelation').value.trim(),
        emergencyPhone: document.getElementById('tEditEmergencyPhone').value.trim()
    };

    // Teachers can edit their own profile without limit; clear any legacy lock flags
    if (isUserTeacher) {
        updatedEmp.profileLocked = false;
        updatedEmp.teacherEditedOnce = false;
        updatedEmp.teacherEditedAt = new Date().toISOString();
    }

    all[idx] = updatedEmp;
    savePayrollEmployees(all, { immediate: true });
    activeTeacherProfileEmp = updatedEmp;

    // Sync active session & top/sidebar header if logged in as this employee
    try {
        const u = getCurrentUser();
        if (u) {
            const uId = String(u.empId || u.id || '').toLowerCase();
            const uNo = String(u.employeeNo || '').toLowerCase();
            const matchesThis = (uId && uId === String(updatedEmp.id).toLowerCase()) ||
                                (uNo && (uNo === String(prevEmpNo).toLowerCase() || uNo === String(updatedEmp.employeeNo).toLowerCase()));
            if (matchesThis) {
                u.displayName = updatedEmp.name;
                u.employeeNo = updatedEmp.employeeNo;
                u.position = updatedEmp.position;
                u.role = updatedEmp.position || u.role;
                u.department = updatedEmp.department;
                u.email = updatedEmp.email;
                currentUser = u;
                window.currentUser = u;
                const uStr = JSON.stringify(u);
                sessionStorage.setItem(SESSION_KEY, uStr);
                sessionStorage.setItem('mdsj_user', uStr);
                const userEl = document.getElementById('loggedInUser');
                if (userEl) userEl.textContent = u.displayName;
                const roleEl = document.getElementById('loggedInRole');
                if (roleEl) roleEl.textContent = u.role;
                if (typeof window.updateTopUserProfileUI === 'function') {
                    window.updateTopUserProfileUI(u);
                }
            }
        }
    } catch(e) {}

    refreshTeachersPage();
    refreshPayrollPage();

    closeEditTeacherDetailsModal();

    // If profile modal was open, refresh it with updated details
    const profModal = document.getElementById('teacherProfileModal');
    if (profModal && profModal.style.display !== 'none') {
        openTeacherProfileModal(updatedEmp.id);
    }

    showToast(`Profile details for ${updatedEmp.name} updated successfully!`, 'success');
}

function printTeacherProfile(empId) {
    const all = getPayrollEmployees();
    const emp = all.find(e => e.id === empId || e.employeeNo === empId);
    if (!emp) return;

    const printWin = window.open('', '_blank', 'width=850,height=800');
    if (!printWin) {
        window.print();
        return;
    }

    const nowStr = new Date().toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' });
    const photoImg = emp.photo ? `<img src="${emp.photo}" style="width:125px; height:125px; object-fit:cover; border-radius:6px; border:2px solid #0b2545;">` : `<div style="width:125px; height:125px; border:2px dashed #94a3b8; display:flex; align-items:center; justify-content:center; font-weight:bold; color:#64748b;">PHOTO</div>`;

    printWin.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>MDSJFI - Official Faculty Profile Sheet (${escapeHtml(emp.name)})</title>
            <style>
                body { font-family: Arial, sans-serif; margin: 25px; color: #1e293b; line-height: 1.45; font-size: 12px; }
                .header { display: flex; align-items: center; justify-content: center; gap: 15px; border-bottom: 2px solid #0b2545; padding-bottom: 10px; margin-bottom: 16px; }
                .header img { height: 68px; width: 68px; object-fit: contain; }
                .header-text { text-align: center; }
                .header-text h2 { margin: 0; color: #0b2545; font-size: 17px; font-weight: bold; }
                .header-text .addr { margin: 2px 0 0 0; font-size: 11px; color: #334155; }
                .header-text .sy { margin: 2px 0 0 0; font-size: 11.5px; font-weight: bold; color: #0b2545; }
                .header-text h3 { margin: 4px 0 0 0; color: #0284c7; font-size: 13px; text-transform: uppercase; }
                .section-title { margin: 12px 0 6px 0; font-size: 12px; font-weight: bold; color: #0b2545; border-bottom: 1.5px solid #cbd5e1; padding-bottom: 3px; }
                table { width: 100%; border-collapse: collapse; margin-bottom: 8px; }
                th, td { padding: 6px 10px; border: 1px solid #cbd5e1; font-size: 11.5px; text-align: left; }
                th { background: #f8fafc; width: 28%; color: #0b2545; }
                .signatures { margin-top: 35px; display: flex; justify-content: space-between; }
                .sig-box { text-align: center; width: 44%; }
                .sig-line { border-top: 1.5px solid #000; margin-top: 40px; margin-bottom: 4px; }
                @media print {
                    @page { size: portrait; margin: 12mm; }
                    body { margin: 0; }
                }
            </style>
        </head>
        <body>
            <div class="header">
                <img src="school-logo.png" alt="MDSJFI Logo" onerror="this.style.display='none'">
                <div class="header-text">
                    <h2>MONTESSORI DE SAN JOSE FOUNDATION INC.</h2>
                    <div class="addr">0696 P. Burgost St., Brgy. Pag-asa, San Jose, Occidental Mindoro</div>
                    <div class="sy">School Year ${escapeHtml(emp.schoolYear || '2026-2027')}</div>
                    <h3>OFFICIAL FACULTY &amp; STAFF PROFILE SHEET</h3>
                    <div style="font-size: 10px; color: #64748b; margin-top: 2px;">Generated on: ${nowStr}</div>
                </div>
            </div>

            <div style="display:flex; gap:18px; align-items:center; margin-bottom:14px; background:#f8fafc; border:1px solid #cbd5e1; padding:12px; border-radius:6px;">
                ${photoImg}
                <div>
                    <h3 style="margin:0; font-size:17px; color:#0b2545;">${escapeHtml(emp.name)}</h3>
                    <p style="margin:3px 0; font-size:13px; font-weight:bold; color:#0284c7;">${escapeHtml(emp.position || '')}</p>
                    <p style="margin:0; font-size:11px; color:#64748b;">
                        Employee ID: <strong style="color:#0b2545;">${escapeHtml(emp.employeeNo)}</strong>${emp.department ? ` &bull; Department: <strong>${escapeHtml(emp.department)}</strong>` : ''} &bull; Status: <strong>${escapeHtml(emp.employmentStatus || 'Active')}</strong>
                    </p>
                </div>
            </div>

            <div class="section-title">1. PERSONAL INFORMATION</div>
            <table>
                <tr><th>Full Legal Name</th><td><strong>${escapeHtml(emp.name)}</strong></td><th>Employee ID</th><td><strong>${escapeHtml(emp.employeeNo)}</strong></td></tr>
                <tr><th>Gender</th><td>${escapeHtml(emp.gender || '')}</td><th>Date of Birth</th><td>${escapeHtml(emp.dob || '')}</td></tr>
                <tr><th>Civil Status</th><td>${escapeHtml(emp.civilStatus || '')}</td><th>Contact Number</th><td>${escapeHtml(emp.phone || '')}</td></tr>
                <tr><th>Email Address</th><td colspan="3">${escapeHtml(emp.email || '')}</td></tr>
                <tr><th>Residential Address</th><td colspan="3">${escapeHtml(emp.address || '')}</td></tr>
            </table>

            <div class="section-title">2. PROFESSIONAL CREDENTIALS &amp; EDUCATION</div>
            <table>
                <tr><th>PRC License No.</th><td><strong style="font-family:monospace;">${escapeHtml(emp.prcNo || '')}</strong></td><th>PRC License Expiry</th><td>${escapeHtml(emp.prcExpiry || '')}</td></tr>
                <tr><th>Highest Degree Earned</th><td>${escapeHtml(emp.degree || '')}</td><th>Major / Specialization</th><td>${escapeHtml(emp.major || '')}</td></tr>
                <tr><th>College / Alma Mater</th><td colspan="3">${escapeHtml(emp.schoolGraduated || '')}</td></tr>
            </table>

            <div class="section-title">3. STATUTORY GOVERNMENT IDENTIFICATION</div>
            <table>
                <tr><th>SSS Number</th><td><strong style="font-family:monospace;">${escapeHtml(emp.sss || '')}</strong></td><th>PhilHealth Number</th><td><strong style="font-family:monospace;">${escapeHtml(emp.philhealth || '')}</strong></td></tr>
                <tr><th>Pag-IBIG / HDMF</th><td><strong style="font-family:monospace;">${escapeHtml(emp.pagibig || '')}</strong></td><th>Tax Identification No. (TIN)</th><td><strong style="font-family:monospace;">${escapeHtml(emp.tin || '')}</strong></td></tr>
            </table>

            <div class="section-title">4. INSTITUTIONAL ASSIGNMENT &amp; LOAD</div>
            <table>
                <tr><th>Designation / Position</th><td><strong>${escapeHtml(emp.position || '')}</strong></td><th>Department / Division</th><td>${escapeHtml(emp.department || '')}</td></tr>
                <tr><th>Advisory Class / Section</th><td><strong>${escapeHtml(emp.advisoryClass || '')}</strong></td><th>Date of Appointment</th><td>${escapeHtml(emp.dateHired || '')}</td></tr>
                <tr><th>Teaching Subjects Handled</th><td colspan="3">${escapeHtml(emp.subjects || '')}</td></tr>
                <tr><th>Compensation / Daily Rate</th><td>&#8369;${(emp.dailyRate !== undefined && emp.dailyRate !== null ? Number(emp.dailyRate) : 363.60).toFixed(2)} / attended day</td><th>Payout Schedule</th><td>Semi-Monthly (15th &amp; 30th)</td></tr>
                <tr><th>School Year</th><td>${emp.schoolYear ? `S.Y. ${escapeHtml(emp.schoolYear)}` : ''}</td><th>Employment Status</th><td>${escapeHtml(emp.employmentStatus || 'Active')}</td></tr>
            </table>

            <div class="section-title">5. EMERGENCY CONTACT INFORMATION</div>
            <table>
                <tr><th>Emergency Contact Person</th><td>${escapeHtml(emp.emergencyName || '')}</td><th>Relationship</th><td>${escapeHtml(emp.emergencyRelation || '')}</td></tr>
                <tr><th>Emergency Contact Number</th><td colspan="3">${escapeHtml(emp.emergencyPhone || '')}</td></tr>
            </table>

            <div class="signatures">
                <div class="sig-box">
                    <div class="sig-line"></div>
                    <div style="font-weight:bold; font-size:12px;">CARRELLE B. COLEGADO</div>
                    <div style="font-size:10px; color:#475569;">Registrar / In-Charge, Accounting</div>
                </div>
                <div class="sig-box">
                    <div class="sig-line"></div>
                    <div style="font-weight:bold; font-size:12px;">NIÑO ALOYSIUS B. COLEGADO</div>
                    <div style="font-size:10px; color:#475569;">School President</div>
                </div>
            </div>
        </body>
        </html>
    `);
    printWin.document.close();
    printWin.focus();
    setTimeout(() => {
        printWin.print();
    }, 350);
}

// Teacher Photo Upload & Management (Identical flow to learner profile picture)
let teacherPhotoPendingDataUrl = '';

function openTeacherPhotoModal(empId) {
    if (guardAuditorReadOnly('changing teacher photos')) return;
    const all = getPayrollEmployees();
    const emp = all.find(e => e.id === empId || e.employeeNo === empId);
    if (!emp) return;

    if (typeof isTeacher === 'function' && isTeacher() && !isOwnTeacherProfile(emp)) {
        const curU = (typeof getCurrentUser === 'function') ? getCurrentUser() : null;
        showToast('Access Restricted: You are logged in as ' + ((curU && curU.displayName) || 'Faculty') + '. You can only modify your own profile picture.', 'warning');
        return;
    }

    activePhotoUploadEmp = emp;
    teacherPhotoPendingDataUrl = emp.photo || '';

    const modal = document.getElementById('teacherPhotoUploadModal');
    if (!modal) return;

    document.getElementById('teacherPhotoModalEmpId').value = emp.id;
    document.getElementById('teacherPhotoModalName').textContent = emp.name;
    document.getElementById('teacherPhotoModalEmpNo').textContent = `Employee No. ${emp.employeeNo} • ${emp.position}`;

    const img = document.getElementById('teacherPhotoModalPreviewImg');
    const placeholder = document.getElementById('teacherPhotoModalPlaceholder');
    const badge = document.getElementById('teacherPhotoUploadedBadge');
    const btnPreview = document.getElementById('btnPreviewTeacherPhotoModal');
    const btnRemove = document.getElementById('btnRemoveTeacherPhotoModal');
    const indicator = document.getElementById('teacherPhotoLoadingIndicator');
    const fileInput = document.getElementById('teacherPhotoModalFileInput');

    if (fileInput) fileInput.value = '';
    if (indicator) indicator.style.display = 'none';

    initTeacherPhotoDropArea();

    if (teacherPhotoPendingDataUrl) {
        if (img) { img.src = teacherPhotoPendingDataUrl; img.style.display = 'block'; }
        if (placeholder) placeholder.style.display = 'none';
        if (badge) badge.style.display = 'inline-block';
        if (btnPreview) btnPreview.style.display = 'inline-block';
        if (btnRemove) btnRemove.style.display = 'inline-block';
    } else {
        if (img) { img.src = ''; img.style.display = 'none'; }
        if (placeholder) placeholder.style.display = 'flex';
        if (badge) badge.style.display = 'none';
        if (btnPreview) btnPreview.style.display = 'none';
        if (btnRemove) btnRemove.style.display = 'none';
    }

    modal.style.display = 'flex';
}

function initTeacherPhotoDropArea() {
    const dropArea = document.getElementById('teacherPhotoDropArea');
    if (!dropArea || dropArea.dataset.dropInit === 'true') return;
    dropArea.dataset.dropInit = 'true';

    dropArea.addEventListener('dragover', function(e) {
        e.preventDefault();
        e.stopPropagation();
        dropArea.style.borderColor = '#2563eb';
        dropArea.style.background = '#eff6ff';
    });
    dropArea.addEventListener('dragleave', function(e) {
        e.preventDefault();
        e.stopPropagation();
        dropArea.style.borderColor = '#cbd5e1';
        dropArea.style.background = '#f8fafc';
    });
    dropArea.addEventListener('drop', function(e) {
        e.preventDefault();
        e.stopPropagation();
        dropArea.style.borderColor = '#cbd5e1';
        dropArea.style.background = '#f8fafc';
        if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
            processTeacherPhotoFile(e.dataTransfer.files[0]);
        }
    });
}

function closeTeacherPhotoModal() {
    const modal = document.getElementById('teacherPhotoUploadModal');
    if (modal) modal.style.display = 'none';
    activePhotoUploadEmp = null;
    teacherPhotoPendingDataUrl = '';
}

function handleTeacherPhotoModalFileChange(input) {
    const file = input?.files?.[0];
    if (!file) return;
    processTeacherPhotoFile(file);
}

function optimizeTeacherAvatar(file, callback) {
    try {
        const reader = new FileReader();
        reader.onerror = function(err) {
            console.error('FileReader error:', err);
            callback(null);
        };
        reader.onload = function(e) {
            const img = new Image();
            img.onerror = function(err) {
                console.error('Image load error:', err);
                callback(null);
            };
            img.onload = function() {
                try {
                    let maxW = 240, maxH = 240;
                    let width = img.width, height = img.height;
                    if (width > maxW || height > maxH) {
                        if (width / height > maxW / maxH) {
                            height = Math.round((height * maxW) / width);
                            width = maxW;
                        } else {
                            width = Math.round((width * maxH) / height);
                            height = maxH;
                        }
                    }
                    const canvas = document.createElement('canvas');
                    canvas.width = Math.max(1, width);
                    canvas.height = Math.max(1, height);
                    const ctx = canvas.getContext('2d');
                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(0, 0, canvas.width, canvas.height);
                    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                    // Compresses cleanly to JPEG at 0.82 quality (~12KB - 16KB per avatar), completely preventing QuotaExceededError
                    const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
                    callback(dataUrl);
                } catch(e) {
                    console.error('Canvas processing error:', e);
                    callback(null);
                }
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    } catch(err) {
        console.error('optimizeTeacherAvatar exception:', err);
        callback(null);
    }
}

function processTeacherPhotoFile(file) {
    if (!file) return;

    const isImage = (file.type && file.type.startsWith('image/')) || /\.(jpe?g|png|webp|gif|bmp|jfif)$/i.test(file.name || '');
    if (!isImage) {
        showToast('Please upload a valid image file (JPG, PNG, WebP).', 'warning');
        return;
    }

    const indicator = document.getElementById('teacherPhotoLoadingIndicator');
    const progressFill = document.getElementById('teacherPhotoProgressFill');
    const badge = document.getElementById('teacherPhotoUploadedBadge');
    const btnPreview = document.getElementById('btnPreviewTeacherPhotoModal');
    const btnRemove = document.getElementById('btnRemoveTeacherPhotoModal');
    const img = document.getElementById('teacherPhotoModalPreviewImg');
    const placeholder = document.getElementById('teacherPhotoModalPlaceholder');

    if (indicator) indicator.style.display = 'block';
    if (badge) badge.style.display = 'none';
    if (progressFill) progressFill.style.width = '35%';

    optimizeTeacherAvatar(file, function(dataUrl) {
        if (!dataUrl) {
            if (indicator) indicator.style.display = 'none';
            showToast('Unable to process photo file. Please try another image.', 'error');
            return;
        }
        if (progressFill) progressFill.style.width = '100%';
        setTimeout(() => {
            teacherPhotoPendingDataUrl = dataUrl;
            if (indicator) indicator.style.display = 'none';
            if (img) {
                img.src = teacherPhotoPendingDataUrl;
                img.style.display = 'block';
            }
            if (placeholder) placeholder.style.display = 'none';
            if (badge) badge.style.display = 'inline-block';
            if (btnPreview) btnPreview.style.display = 'inline-block';
            if (btnRemove) btnRemove.style.display = 'inline-block';
            showToast('Teacher identification picture uploaded successfully! Click "Save Profile Picture" to confirm.', 'success');
        }, 150);
    });
}

function previewTeacherPhotoModalImg() {
    if (!teacherPhotoPendingDataUrl) {
        showToast('No picture uploaded to view.', 'warning');
        return;
    }
    const name = activePhotoUploadEmp ? activePhotoUploadEmp.name : 'Teacher';
    viewDocumentInModal('Teacher Profile Photo', `Official Photo - ${name}`, {
        data: teacherPhotoPendingDataUrl,
        name: 'teacher_photo.jpg',
        type: 'image/jpeg'
    });
}

function removeTeacherPhotoModalImg() {
    teacherPhotoPendingDataUrl = '';
    const img = document.getElementById('teacherPhotoModalPreviewImg');
    const placeholder = document.getElementById('teacherPhotoModalPlaceholder');
    const badge = document.getElementById('teacherPhotoUploadedBadge');
    const btnPreview = document.getElementById('btnPreviewTeacherPhotoModal');
    const btnRemove = document.getElementById('btnRemoveTeacherPhotoModal');
    const fileInput = document.getElementById('teacherPhotoModalFileInput');

    if (fileInput) fileInput.value = '';
    if (img) { img.src = ''; img.style.display = 'none'; }
    if (placeholder) placeholder.style.display = 'flex';
    if (badge) badge.style.display = 'none';
    if (btnPreview) btnPreview.style.display = 'none';
    if (btnRemove) btnRemove.style.display = 'none';

    showToast('Photo removed. You may browse a replacement or save to clear.', 'info');
}

function saveTeacherPhotoModal() {
    if (guardAuditorReadOnly('saving teacher photos')) return;
    const hiddenId = document.getElementById('teacherPhotoModalEmpId')?.value;
    const all = getPayrollEmployees();
    const emp = all.find(e => (hiddenId && (e.id === hiddenId || e.employeeNo === hiddenId)) || (activePhotoUploadEmp && (e.id === activePhotoUploadEmp.id || e.employeeNo === activePhotoUploadEmp.employeeNo)));
    if (!emp) {
        showToast('Unable to find teacher record to save photo.', 'error');
        return;
    }

    if (typeof isTeacher === 'function' && isTeacher() && !isOwnTeacherProfile(emp)) {
        showToast('Access Restricted: You can only modify your own profile picture.', 'warning');
        return;
    }

    emp.photo = teacherPhotoPendingDataUrl || '';
    emp._photoRemoved = !emp.photo;
    emp.profileCustomized = true;
    
    try {
        savePayrollEmployees(all, { immediate: true });
    } catch(err) {
        console.error('Storage quota exceeded:', err);
        showToast('Storage quota exceeded. Please upload a smaller photo or clear cache.', 'error');
        return;
    }

    if (activePhotoUploadEmp) {
        activePhotoUploadEmp.photo = emp.photo;
        activePhotoUploadEmp._photoRemoved = emp._photoRemoved;
    }
    const targetEmpId = emp.id;

    try {
        const u = getCurrentUser();
        if (u) {
            const uId = String(u.empId || u.id || '').toLowerCase();
            const uNo = String(u.employeeNo || '').toLowerCase();
            if ((uId && uId === String(emp.id).toLowerCase()) || (uNo && uNo === String(emp.employeeNo || '').toLowerCase())) {
                u.avatar = emp.photo;
                currentUser = u;
                window.currentUser = u;
                const uStr = JSON.stringify(u);
                sessionStorage.setItem(SESSION_KEY, uStr);
                sessionStorage.setItem('mdsj_user', uStr);
                if (typeof window.updateTopUserProfileUI === 'function') {
                    window.updateTopUserProfileUI(u);
                }
            }
        }
    } catch(e) {}

    closeTeacherPhotoModal();
    refreshTeachersPage();
    filterPayrollTable();

    const profModal = document.getElementById('teacherProfileModal');
    if (profModal && profModal.style.display !== 'none') {
        openTeacherProfileModal(targetEmpId);
    }

    showToast(`Profile picture for ${emp.name} saved successfully.`, 'success');
}

function triggerTeachersRefresh(event) {
    if (event && event.currentTarget) {
        const icon = event.currentTarget.querySelector('i');
        if (icon) {
            icon.classList.add('fa-spin');
            setTimeout(() => icon.classList.remove('fa-spin'), 600);
        }
    }
    filterTeachersPage();
    if (typeof pullAppStateFromCloud === 'function') {
        pullAppStateFromCloud({ force: true, silent: true }).then(() => {
            filterTeachersPage();
            showToast('Teachers & Faculty Directory refreshed.', 'info');
        }).catch(() => {
            showToast('Teachers & Faculty Directory refreshed.', 'info');
        });
    } else {
        showToast('Teachers & Faculty Directory refreshed.', 'info');
    }
}

function printTeachersDirectory() {
    const all = getPayrollEmployees();
    const sy = document.getElementById('teachersFilterSy')?.value || '2026-2027';
    const list = (sy !== 'ALL') ? all.filter(e => (e.schoolYear || '2026-2027') === sy) : all;

    const printWin = window.open('', '_blank', 'width=900,height=750');
    if (!printWin) {
        window.print();
        return;
    }

    const nowStr = new Date().toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' });
    const rows = list.map((emp, idx) => `
        <tr>
            <td style="padding:7px; border:1px solid #cbd5e1; text-align:center;">${idx + 1}</td>
            <td style="padding:7px; border:1px solid #cbd5e1; font-family:monospace; font-weight:bold;">${escapeHtml(emp.employeeNo)}</td>
            <td style="padding:7px; border:1px solid #cbd5e1;"><strong>${escapeHtml(emp.name)}</strong></td>
            <td style="padding:7px; border:1px solid #cbd5e1;">${escapeHtml(emp.position)}</td>
            <td style="padding:7px; border:1px solid #cbd5e1;">${escapeHtml(emp.department || 'Faculty')}</td>
            <td style="padding:7px; border:1px solid #cbd5e1; text-align:right;">&#8369;363.60 / day</td>
            <td style="padding:7px; border:1px solid #cbd5e1; text-align:center;">Active</td>
        </tr>
    `).join('');

    printWin.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>MDSJFI - Faculty Directory (${sy})</title>
            <style>
                body { font-family: Arial, sans-serif; margin: 25px; color: #1e293b; }
                .header { display: flex; align-items: center; justify-content: center; gap: 14px; border-bottom: 2px solid #0b2545; padding-bottom: 12px; margin-bottom: 18px; }
                .header h2 { margin: 0; color: #0b2545; font-size: 19px; }
                table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 12px; }
                th { background: #0b2545; color: #fff; padding: 7px 8px; text-align: left; }
                .signatures { margin-top: 40px; display: flex; justify-content: space-between; }
                .sig-box { text-align: center; width: 44%; }
                .sig-line { border-top: 1.5px solid #000; margin-top: 40px; margin-bottom: 4px; }
                @media print {
                    @page { size: portrait; margin: 12mm; }
                    body { margin: 0; }
                }
            </style>
        </head>
        <body>
            <div class="header">
                <img src="school-logo.png" alt="MDSJFI Logo" style="height:65px; width:65px; object-fit:contain;" onerror="this.style.display='none'">
                <div style="text-align:center;">
                    <h2>MONTESSORI DE SAN JOSE FOUNDATION INC.</h2>
                    <p style="margin:2px 0 0 0; font-size:12px; color:#64748b;">0696 P. Burgos St., Brgy. Pag-asa, San Jose, Occidental Mindoro &bull; Government Recognized by DepEd</p>
                    <h3 style="margin:6px 0 0 0; font-size:14px; color:#0b2545;">OFFICIAL FACULTY &amp; TEACHERS DIRECTORY</h3>
                    <p style="margin:2px 0 0 0; font-size:11px; color:#64748b;">School Year ${sy} &bull; Generated: ${nowStr}</p>
                </div>
            </div>
            <table>
                <thead>
                    <tr>
                        <th style="width:30px; text-align:center;">#</th>
                        <th style="width:75px;">Emp No.</th>
                        <th>Faculty / Teacher Name</th>
                        <th>Teaching Loads / Position</th>
                        <th>Department</th>
                        <th style="text-align:right;">Daily Base</th>
                        <th style="text-align:center;">Status</th>
                    </tr>
                </thead>
                <tbody>
                    ${rows}
                </tbody>
            </table>
            <div class="signatures">
                <div class="sig-box">
                    <div class="sig-line"></div>
                    <div style="font-weight:bold; font-size:13px;">CARRELLE B. COLEGADO</div>
                    <div style="font-size:11px; color:#475569;">Registrar / In-Charge, Accounting</div>
                </div>
                <div class="sig-box">
                    <div class="sig-line"></div>
                    <div style="font-weight:bold; font-size:13px;">NIÑO ALOYSIUS B. COLEGADO</div>
                    <div style="font-size:11px; color:#475569;">School President</div>
                </div>
            </div>
        </body>
        </html>
    `);
    printWin.document.close();
    printWin.focus();
    setTimeout(() => {
        printWin.print();
    }, 350);
}

function exportTeachersCSV() {
    const all = getPayrollEmployees();
    const sy = document.getElementById('teachersFilterSy')?.value || '2026-2027';
    const list = (sy !== 'ALL') ? all.filter(e => (e.schoolYear || '2026-2027') === sy) : all;

    const headers = ['#', 'Employee No.', 'Full Name', 'Position & Subjects', 'Department', 'Daily Rate', 'School Year', 'Status', 'Date Hired', 'Has Photo'];
    const rows = list.map((e, idx) => [
        idx + 1,
        `"${e.employeeNo || ''}"`,
        `"${(e.name || '').replace(/"/g, '""')}"`,
        `"${(e.position || '').replace(/"/g, '""')}"`,
        `"${(e.department || '').replace(/"/g, '""')}"`,
        '363.60',
        `"${e.schoolYear || '2026-2027'}"`,
        `"${e.employmentStatus || 'Active'}"`,
        `"${e.dateHired || ''}"`,
        e.photo ? 'Yes' : 'No'
    ]);

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `MDSJFI_Teachers_Directory_${sy}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast('Teachers & Faculty Directory exported as CSV.', 'success');
}

window.getPayrollEmployees = getPayrollEmployees;
window.savePayrollEmployees = savePayrollEmployees;
window.refreshPayrollPage = refreshPayrollPage;
window.filterPayrollTable = filterPayrollTable;
window.renderPayrollTable = renderPayrollTable;
window.openNewEmployeeModal = openNewEmployeeModal;
window.closeNewEmployeeModal = closeNewEmployeeModal;
window.updatePayoutPreviews = updatePayoutPreviews;
window.handleSaveEmployee = handleSaveEmployee;
window.deletePayrollEmployee = deletePayrollEmployee;
window.openEmployeePayslip = openEmployeePayslip;
window.closePayslipModal = closePayslipModal;
window.printCurrentPayslip = printCurrentPayslip;
window.printPayrollSummary = printPayrollSummary;
window.exportPayrollCSV = exportPayrollCSV;
window.switchPayrollSubTab = switchPayrollSubTab;

window.updateEmployeeDays = updateEmployeeDays;
window.updateEmployeeIncentive = updateEmployeeIncentive;
window.updateEmployeeBonus = updateEmployeeBonus;
window.updateEmployeeBonusAmount = updateEmployeeBonusAmount;
window.updateEmployeeBonusType = updateEmployeeBonusType;
window.updateEmployeeBonusRemarks = updateEmployeeBonusRemarks;
window.updateEmployeeRemarks = updateEmployeeRemarks;
window.recalcEmployeeModalSalary = recalcEmployeeModalSalary;
window.switchClearanceSubTab = switchClearanceSubTab;
window.renderPromissoryClearanceTable = renderPromissoryClearanceTable;
window.getCountdownBadge = getCountdownBadge;

window.initDashboardQuickSearch = initDashboardQuickSearch;
window.filterDashboardQuickLinks = filterDashboardQuickLinks;
window.clearDashboardQuickSearch = clearDashboardQuickSearch;
window.executeDashboardQuickAction = executeDashboardQuickAction;

window.refreshTeachersPage = refreshTeachersPage;
window.filterTeachersPage = filterTeachersPage;
window.renderTeachersPage = renderTeachersPage;
window.switchTeacherView = switchTeacherView;
window.openTeacherProfileModal = openTeacherProfileModal;
window.closeTeacherProfileModal = closeTeacherProfileModal;
window.triggerPhotoUploadFromProfile = triggerPhotoUploadFromProfile;
window.printActiveTeacherProfile = printActiveTeacherProfile;
window.printTeacherProfile = printTeacherProfile;
window.openTeacherPhotoModal = openTeacherPhotoModal;
window.closeTeacherPhotoModal = closeTeacherPhotoModal;
window.optimizeTeacherAvatar = optimizeTeacherAvatar;
window.handleTeacherPhotoModalFileChange = handleTeacherPhotoModalFileChange;
window.previewTeacherPhotoModalImg = previewTeacherPhotoModalImg;
window.removeTeacherPhotoModalImg = removeTeacherPhotoModalImg;
window.saveTeacherPhotoModal = saveTeacherPhotoModal;
window.triggerTeachersRefresh = triggerTeachersRefresh;
window.printTeachersDirectory = printTeachersDirectory;
window.exportTeachersCSV = exportTeachersCSV;

window.triggerRefreshWithAnimation = triggerRefreshWithAnimation;
window.triggerCashFlowRefresh = triggerCashFlowRefresh;
window.triggerClearanceRefresh = triggerClearanceRefresh;
window.triggerPayrollRefresh = triggerPayrollRefresh;
window.triggerTeachersRefresh = triggerTeachersRefresh;
window.triggerActivitiesRefresh = triggerActivitiesRefresh;

// ======================== PAYROLL HISTORICAL ARCHIVES (ADMIN & REGISTRAR ONLY) ========================
const PAYROLL_ARCHIVES_STORAGE_KEY = 'mdsj_payroll_archives';

function getDefaultPayrollArchives() {
    const defaultStaff = (typeof getPayrollEmployees === 'function') ? getPayrollEmployees() : [];
    const staffRecords15th = defaultStaff.map(emp => ({
        id: emp.id,
        employeeNo: emp.employeeNo,
        name: emp.name,
        position: emp.position,
        dailyRate: emp.dailyRate || 363.60,
        activeDays: 11,
        gross: (emp.dailyRate || 363.60) * 11,
        deductions: 0,
        netPay: (emp.dailyRate || 363.60) * 11,
        remarks: '1st Cutoff Attendance Verified'
    }));

    return [
        {
            id: 'ARCH-20261015-01',
            archiveNo: 'MDSJ-PAY-2026-10A',
            title: 'Semi-Monthly Faculty & Staff Payroll (October 1 - 15, 2026)',
            notes: 'Official 1st semi-monthly payout for S.Y. 2026-2027 faculty. Fully verified against attendance logs and signed by School President.',
            schoolYear: '2026-2027',
            month: 'October',
            cutoffVal: '15th',
            cutoffText: '15th Day Payout (1st - 15th)',
            savedAt: '2026-10-15T16:00:00.000Z',
            savedBy: 'CARRELLE B. COLEGADO (Registrar / Accounting)',
            totalGross: 27997.20,
            totalDeductions: 0,
            totalNet: 27997.20,
            totalNetWords: 'Twenty-Seven Thousand Nine Hundred Ninety-Seven Pesos and 20/100 Only',
            staffCount: staffRecords15th.length || 7,
            records: staffRecords15th
        },
        {
            id: 'ARCH-20260930-02',
            archiveNo: 'MDSJ-PAY-2026-09B',
            title: 'Semi-Monthly Faculty & Staff Payroll (September 16 - 30, 2026)',
            notes: 'Official 2nd semi-monthly payout for September 2026 approved for disbursement.',
            schoolYear: '2026-2027',
            month: 'September',
            cutoffVal: '30th',
            cutoffText: '30th Day Payout (16th - 30th)',
            savedAt: '2026-09-30T16:30:00.000Z',
            savedBy: 'NIÑO ALOYSIUS B. COLEGADO (School President)',
            totalGross: 27997.20,
            totalDeductions: 0,
            totalNet: 27997.20,
            totalNetWords: 'Twenty-Seven Thousand Nine Hundred Ninety-Seven Pesos and 20/100 Only',
            staffCount: staffRecords15th.length || 7,
            records: staffRecords15th
        },
        {
            id: 'ARCH-20260915-03',
            archiveNo: 'MDSJ-PAY-2026-09A',
            title: 'Semi-Monthly Faculty & Staff Payroll (September 1 - 15, 2026)',
            notes: 'Official 1st semi-monthly payout for September 2026.',
            schoolYear: '2026-2027',
            month: 'September',
            cutoffVal: '15th',
            cutoffText: '15th Day Payout (1st - 15th)',
            savedAt: '2026-09-15T15:45:00.000Z',
            savedBy: 'CARRELLE B. COLEGADO (Registrar / Accounting)',
            totalGross: 27997.20,
            totalDeductions: 0,
            totalNet: 27997.20,
            totalNetWords: 'Twenty-Seven Thousand Nine Hundred Ninety-Seven Pesos and 20/100 Only',
            staffCount: staffRecords15th.length || 7,
            records: staffRecords15th
        }
    ];
}

function getPayrollArchives() {
    try {
        const isInit = localStorage.getItem('mdsj_payroll_archives_initialized');
        const raw = localStorage.getItem(PAYROLL_ARCHIVES_STORAGE_KEY);
        if (isInit && raw !== null) {
            const list = JSON.parse(raw);
            if (Array.isArray(list)) return list;
        }
    } catch (e) {
        console.error('Error loading payroll archives:', e);
    }
    const defaults = getDefaultPayrollArchives();
    try {
        localStorage.setItem(PAYROLL_ARCHIVES_STORAGE_KEY, JSON.stringify(defaults));
        localStorage.setItem('mdsj_payroll_archives_initialized', 'true');
    } catch (e) {}
    return defaults;
}

function savePayrollArchives(list, options = {}) {
    let tracked = null;
    const isUserEdit = !window._isHydratingCloudState && !window._isInitializingLocalSeed && (!options || options.syncToCloud !== false);
    const normalized = (isUserEdit && typeof prepareTrackedArraySave === 'function')
        ? ((tracked = prepareTrackedArraySave(PAYROLL_ARCHIVES_STORAGE_KEY, 'payroll_archives', list || [])).list)
        : (list || []);
    try {
        localStorage.setItem(PAYROLL_ARCHIVES_STORAGE_KEY, JSON.stringify(normalized));
        localStorage.setItem('mdsj_payroll_archives_initialized', 'true');
        updatePayrollArchivesBadge();
        if (isUserEdit && typeof pushAppStateToCloud === 'function') {
            pushAppStateToCloud('payroll_archives', normalized, Boolean(options && options.immediate), tracked && tracked.deletedIds);
        }
    } catch (e) {
        console.error('Error saving payroll archives:', e);
        showToast('Storage quota exceeded or error saving archive.', 'error');
    }
}

function updatePayrollArchivesBadge() {
    const list = getPayrollArchives();
    const count = list.length;
    const badgeModal = document.getElementById('badgePayrollArchivesCount');
    if (badgeModal) badgeModal.textContent = count;
}

let activeArchiveSnapshot = null;

function openSavePayrollModal() {
    if (guardAuditorReadOnly('saving or locking payroll snapshots')) return;
    if (typeof isTeacher === 'function' && isTeacher()) {
        showToast('Access Restricted: Only Administrator and Registrar can save or lock payroll records.', 'warning');
        return;
    }

    const sySelect = document.getElementById('payrollFilterSy');
    const syVal = sySelect ? sySelect.value : '2026-2027';

    const monthSelect = document.getElementById('payrollFilterMonth');
    const monthVal = monthSelect ? (monthSelect.options[monthSelect.selectedIndex]?.text || monthSelect.value) : 'October';

    const cutoffSelect = document.getElementById('payrollCutoffFilter') || document.getElementById('payrollFilterCutoff');
    const isBonusTab = (currentPayrollSubTab === 'bonus') || (cutoffSelect && cutoffSelect.value === 'bonus');
    const cutoffVal = isBonusTab ? 'bonus' : (cutoffSelect ? cutoffSelect.value : (currentPayrollSubTab || '15th'));
    const cutoffText = getCurrentPayrollTitle() || (isBonusTab
        ? 'Incentives/Bonus'
        : (cutoffSelect ? (cutoffSelect.options[cutoffSelect.selectedIndex]?.text || '15th Day Payout') : '15th Day Payout'));

    const allEmps = getPayrollEmployees();
    const monthCode = monthSelect ? monthSelect.value : 'ALL';
    const filteredEmps = ((syVal && syVal !== 'ALL')
        ? allEmps.filter(emp => !emp.schoolYear || emp.schoolYear === syVal)
        : allEmps
    ).filter(emp => isIncludedInPayrollSheet(emp.id, syVal, monthCode, cutoffVal) && !isExcludedFromCurrentPayroll(emp.id, syVal, monthCode, cutoffVal));

    let totalGross = 0;
    let totalDeductions = 0;
    let totalNet = 0;

    const records = filteredEmps.map(emp => {
        const days15 = (emp.daysAttended15th !== undefined) ? Number(emp.daysAttended15th) : 11;
        const days30 = (emp.daysAttended30th !== undefined) ? Number(emp.daysAttended30th) : 11;
        const dailyRate = Number(emp.dailyRate) || 363.60;

        let bAmt = (emp.bonusAmount !== undefined) 
            ? Number(emp.bonusAmount) 
            : (((Number(emp.bonus) || 0) + (Number(emp.incentive) || 0)) || 1000);
        let bType = emp.bonusType || (emp.bonus > 0 ? 'Bonus' : 'Incentive');
        let bRemarks = emp.bonusRemarks || emp.remarks || 'Authorized Grant';

        // Read live DOM input elements if currently rendered in table
        if (isBonusTab) {
            const rowEl = document.querySelector(`tr[data-emp-id="${emp.id}"]`);
            if (rowEl) {
                const amtInp = rowEl.querySelector('.bonus-amount-input');
                if (amtInp && amtInp.value !== '') bAmt = Math.max(0, parseFloat(amtInp.value) || 0);
                const typeInp = rowEl.querySelector('.bonus-type-select');
                if (typeInp && typeInp.value) bType = typeInp.value;
                const remInp = rowEl.querySelector('.bonus-remarks-input');
                if (remInp && remInp.value !== undefined) bRemarks = remInp.value.trim() || 'Authorized Grant';
            }
        }
        
        let activeDays = 0;
        let activeGross = 0;
        let deductions = 0;
        let netPay = 0;

        if (cutoffVal === '15th') {
            activeDays = days15;
            activeGross = Math.round(activeDays * dailyRate * 100) / 100;
            deductions = 0;
            netPay = activeGross;
        } else if (cutoffVal === '30th') {
            activeDays = days30;
            activeGross = Math.round(activeDays * dailyRate * 100) / 100;
            deductions = 0;
            netPay = activeGross;
        } else if (cutoffVal === 'bonus') {
            activeDays = 1;
            activeGross = Math.round(bAmt * 100) / 100;
            deductions = 0;
            netPay = activeGross;
        } else {
            activeDays = days15;
            activeGross = Math.round(activeDays * dailyRate * 100) / 100;
            deductions = 0;
            netPay = activeGross;
        }

        totalGross += activeGross;
        totalDeductions += deductions;
        totalNet += netPay;

        return {
            id: emp.id,
            employeeNo: emp.employeeNo,
            name: emp.name,
            position: emp.position,
            department: emp.department || 'Faculty',
            dailyRate: dailyRate,
            days15: days15,
            days30: days30,
            activeDays: activeDays,
            gross: activeGross,
            deductions: deductions,
            netPay: netPay,
            bonusType: (cutoffVal === 'bonus' ? bType : ''),
            bonusAmount: (cutoffVal === 'bonus' ? bAmt : 0),
            bonusRemarks: (cutoffVal === 'bonus' ? bRemarks : ''),
            remarks: (cutoffVal === 'bonus' ? bRemarks : (emp.remarks || 'Standard Attended'))
        };
    });

    totalNet = Math.round(totalNet * 100) / 100;

    const elSyText = document.getElementById('savePayrollSyText');
    const elMonthText = document.getElementById('savePayrollMonthText');
    const elCutoffText = document.getElementById('savePayrollCutoffText');
    const elCountText = document.getElementById('savePayrollStaffCountText');
    const elTotalText = document.getElementById('savePayrollTotalText');
    const elWordsText = document.getElementById('savePayrollWordsText');

    if (elSyText) elSyText.textContent = `S.Y. ${syVal === 'ALL' ? '2026-2027' : syVal}`;
    if (elMonthText) elMonthText.textContent = monthVal;
    if (elCutoffText) elCutoffText.textContent = cutoffText;
    if (elCountText) elCountText.textContent = `${records.length} Personnel`;
    if (elTotalText) elTotalText.innerHTML = `&#8369;${totalNet.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    if (elWordsText) elWordsText.textContent = convertNumberToWordsPesos(totalNet);

    const defaultTitle = (cutoffVal === 'bonus')
        ? `${monthVal} Incentives & Bonus Grant (S.Y. ${syVal === 'ALL' ? '2026-2027' : syVal})`
        : `${monthVal} ${cutoffText} Payroll (S.Y. ${syVal === 'ALL' ? '2026-2027' : syVal})`;
    const elTitle = document.getElementById('savePayrollTitleInput');
    const elNotes = document.getElementById('savePayrollNotesInput');
    if (elTitle) elTitle.value = defaultTitle;
    if (elNotes) elNotes.value = `Official signed payroll certified by Registrar Carrelle B. Colegado and President Niño Aloysius B. Colegado.`;

    // Cache current snapshot in memory for confirmation
    window._pendingPayrollSnapshot = {
        syVal: (syVal === 'ALL' ? '2026-2027' : syVal),
        monthVal,
        cutoffVal,
        cutoffText,
        totalGross,
        totalDeductions,
        totalNet,
        records
    };

    const modal = document.getElementById('savePayrollModal');
    if (modal) modal.style.display = 'flex';
}

function closeSavePayrollModal() {
    const modal = document.getElementById('savePayrollModal');
    if (modal) modal.style.display = 'none';
    window._pendingPayrollSnapshot = null;
}

function confirmSavePayrollSnapshot() {
    if (typeof isTeacher === 'function' && isTeacher()) {
        showToast('Access Restricted: Teachers cannot lock payroll records.', 'warning');
        return;
    }

    const snap = window._pendingPayrollSnapshot;
    if (!snap) {
        showToast('No active payroll period data found to save.', 'error');
        return;
    }

    const titleInput = document.getElementById('savePayrollTitleInput');
    const titleVal = titleInput ? titleInput.value.trim() : '';
    if (!titleVal) {
        showToast('Please enter an Archive Reference Title.', 'warning');
        if (titleInput) titleInput.focus();
        return;
    }

    const notesVal = document.getElementById('savePayrollNotesInput')?.value.trim() || '';
    const user = getCurrentUser();
    const savedBy = (user && user.fullName) ? user.fullName : (user && user.username) ? user.username : 'Registrar / Accounting';

    const archives = getPayrollArchives();
    const archiveId = 'ARCH-' + Date.now();
    const archiveNo = 'MDSJ-PAY-' + String(archives.length + 1).padStart(4, '0');

    const newArchive = {
        id: archiveId,
        archiveNo: archiveNo,
        title: titleVal,
        notes: notesVal,
        schoolYear: snap.syVal,
        month: snap.monthVal,
        cutoffVal: snap.cutoffVal,
        cutoffText: snap.cutoffText,
        savedAt: new Date().toISOString(),
        savedBy: savedBy,
        totalGross: snap.totalGross,
        totalDeductions: snap.totalDeductions,
        totalNet: snap.totalNet,
        totalNetWords: convertNumberToWordsPesos(snap.totalNet),
        staffCount: snap.records.length,
        records: snap.records
    };

    archives.unshift(newArchive);
    savePayrollArchives(archives);

    // Automatic Outflow Reflection in Daily Cash Flow
    try {
        const cfEntries = getCashFlowEntries();
        const now = new Date();
        const dateStr = now.toISOString().split('T')[0];
        const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const cfOutflow = {
            id: 'CF-PAY-' + archiveId,
            type: 'OUT',
            date: dateStr,
            time: timeStr,
            schoolYear: snap.syVal || '2026-2027',
            category: 'Faculty & Staff Payroll',
            refNo: archiveNo,
            entity: `Payroll Disbursement: ${titleVal}`,
            amount: Number(snap.totalNet) || 0,
            method: 'Bank / Cash Disbursement',
            receivedBy: `${snap.records.length} Staff Personnel`,
            encodedBy: savedBy,
            encoder: savedBy.includes('President') ? 'Niño Aloysius B. Colegado' : 'Carrelle B. Colegado',
            remarks: `Official locked payroll archive [${archiveNo}] for ${snap.cutoffText} (${snap.records.length} personnel). ${notesVal ? 'Notes: ' + notesVal : ''}`.trim(),
            payrollArchiveId: archiveId,
            payrollArchiveNo: archiveNo,
            studentId: '',
            createdAt: now.toISOString()
        };
        cfEntries.unshift(cfOutflow);
        saveCashFlowEntries(cfEntries);
        if (typeof refreshCashFlowPage === 'function') refreshCashFlowPage();
        if (typeof logActivity === 'function') {
            logActivity('Payroll Outflow Recorded', `Auto-recorded Cash Flow Outflow of ₱${formatNumber(snap.totalNet)} for ${archiveNo} (${titleVal})`, { title: titleVal, archiveNo: archiveNo, amount: snap.totalNet });
        }
    } catch (cfErr) {
        console.error('Error auto-syncing payroll archive to Cash Flow outflow:', cfErr);
    }

    closeSavePayrollModal();
    showToast(`Payroll locked and archived as [${archiveNo}], and automatically recorded into Cash Outflow!`, 'success');
}

function openPayrollArchivesModal() {
    if (typeof isTeacher === 'function' && isTeacher()) {
        showToast('Access Restricted: Teachers cannot access historical payroll archives.', 'warning');
        return;
    }
    const modal = document.getElementById('payrollArchivesModal');
    if (modal) {
        modal.style.display = 'flex';
        renderPayrollArchivesList();
    }
}

function closePayrollArchivesModal() {
    const modal = document.getElementById('payrollArchivesModal');
    if (modal) modal.style.display = 'none';
}

function filterPayrollArchivesList() {
    renderPayrollArchivesList();
}

function renderPayrollArchivesList() {
    const container = document.getElementById('payrollArchivesTableContainer');
    if (!container) return;

    const archives = getPayrollArchives();
    const q = (document.getElementById('archiveSearchInput')?.value || '').toLowerCase().trim();
    const syFilter = document.getElementById('archiveFilterSy')?.value || 'ALL';

    const filtered = archives.filter(item => {
        if (syFilter !== 'ALL' && item.schoolYear !== syFilter) return false;
        if (q) {
            const matchTitle = (item.title || '').toLowerCase().includes(q);
            const matchNo = (item.archiveNo || '').toLowerCase().includes(q);
            const matchBy = (item.savedBy || '').toLowerCase().includes(q);
            const matchMonth = (item.month || '').toLowerCase().includes(q);
            if (!matchTitle && !matchNo && !matchBy && !matchMonth) return false;
        }
        return true;
    });

    if (filtered.length === 0) {
        container.innerHTML = `
            <div style="padding: 40px 20px; text-align: center; color: #94a3b8;">
                <i class="fas fa-archive" style="font-size: 2.5rem; color: #cbd5e1; margin-bottom: 12px; display:block;"></i>
                <h4 style="margin: 0 0 6px 0; color: #64748b; font-size: 1rem;">No Saved Payroll Archives Found</h4>
                <p style="margin: 0; font-size: 0.82rem;">Click <strong>"Save &amp; Lock Payroll"</strong> from the Payroll tab to create your first locked historical record.</p>
            </div>
        `;
        return;
    }

    const rowsHtml = filtered.map((item, idx) => {
        const rowBg = idx % 2 === 0 ? '#ffffff' : '#f8fafc';
        const dateFormatted = new Date(item.savedAt).toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
        return `
            <tr style="background:${rowBg}; border-bottom:1px solid #e2e8f0;">
                <td style="padding:6px 8px; font-family:monospace; font-weight:700; color:#0284c7; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; border-right:1px solid #f1f5f9;" title="${escapeHtml(item.archiveNo)}">${escapeHtml(item.archiveNo)}</td>
                <td style="padding:6px 8px; overflow:hidden; border-right:1px solid #f1f5f9;">
                    <strong style="color:#0f172a; display:block; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-size:0.77rem;" title="${escapeHtml(item.title)}">${escapeHtml(item.title)}</strong>
                    <span style="font-size:0.68rem; color:#64748b; display:block; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(item.month)} &bull; ${escapeHtml(item.cutoffText)}</span>
                </td>
                <td style="padding:6px 8px; text-align:center; border-right:1px solid #f1f5f9;"><span class="sy-pill" style="font-size:0.69rem; padding:2px 6px;">${escapeHtml(item.schoolYear)}</span></td>
                <td style="padding:6px 8px; text-align:center; font-weight:600; font-size:0.74rem; border-right:1px solid #f1f5f9;">${item.staffCount || item.records?.length || 0} Staff</td>
                <td style="padding:6px 14px 6px 6px; text-align:right; font-weight:800; color:#059669; font-size:0.77rem; border-right:1px solid #f1f5f9;">&#8369;${(item.totalNet || 0).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                <td style="padding:6px 8px 6px 14px; overflow:hidden; border-right:1px solid #f1f5f9;">
                    <div style="font-size:0.70rem; color:#0f172a; font-weight:600; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;" title="${escapeHtml(item.savedBy)}"><i class="fas fa-user-shield" style="color:#0284c7; margin-right:4px;"></i>${escapeHtml(item.savedBy)}</div>
                    <div style="font-size:0.63rem; color:#64748b; margin-top:1px;">${dateFormatted}</div>
                </td>
                <td class="actions-cell" style="padding:4px 6px; text-align:center; white-space:nowrap !important; overflow:visible !important; text-overflow:clip !important;">
                    <div style="display:inline-flex; align-items:center; justify-content:center; gap:6px; flex-wrap:nowrap;">
                        <button type="button" class="btn-archive-action btn-archive-view" onclick="viewPayrollArchiveSnapshot('${item.id}')" title="View Locked Payroll Snapshot">
                            <i class="fas fa-eye"></i> View Payroll
                        </button>
                        <button type="button" class="btn-archive-action btn-archive-delete" onclick="deletePayrollArchive('${item.id}')" title="Delete Payroll Record (Admin Account Required)">
                            <i class="fas fa-trash-alt"></i> Delete Payroll
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');

    container.innerHTML = `
        <table class="data-table payroll-archives-table" id="payrollArchivesTable" style="width:100% !important; table-layout:fixed !important; border-collapse:separate !important; border-spacing:0 !important; font-size:0.75rem !important; text-align:left;">
            <thead>
                <tr style="background:#0b2545; color:#fff;">
                    <th style="width:10.5%; padding:8px 8px; border-right:1px solid rgba(255,255,255,0.25);">Archive No.</th>
                    <th style="width:22.5%; padding:8px 10px; border-right:1px solid rgba(255,255,255,0.25);">Reference Title &amp; Period</th>
                    <th style="width:7.5%; padding:8px 6px; text-align:center; border-right:1px solid rgba(255,255,255,0.25);">School Year</th>
                    <th style="width:6.5%; padding:8px 6px; text-align:center; border-right:1px solid rgba(255,255,255,0.25);">Staff Count</th>
                    <th style="width:11%; padding:8px 14px 8px 6px; text-align:right; border-right:1px solid rgba(255,255,255,0.25);">Net Payout</th>
                    <th style="width:14%; padding:8px 8px 8px 14px; text-align:left; border-right:1px solid rgba(255,255,255,0.25);">Saved By / Date</th>
                    <th style="width:28%; padding:8px 8px; text-align:center;">Actions</th>
                </tr>
            </thead>
            <tbody>
                ${rowsHtml}
            </tbody>
        </table>
    `;
}

function viewPayrollArchiveSnapshot(archiveId) {
    const archives = getPayrollArchives();
    const item = archives.find(a => a.id === archiveId);
    if (!item) return;

    activeArchiveSnapshot = item;

    const elTitle = document.getElementById('archiveViewModalTitle');
    const elSub = document.getElementById('archiveViewModalSubtitle');
    if (elTitle) elTitle.textContent = `Archived Record: ${item.archiveNo} — ${item.title}`;
    if (elSub) elSub.textContent = `Locked by ${item.savedBy} on ${new Date(item.savedAt).toLocaleString('en-PH')} • S.Y. ${item.schoolYear}`;

    const body = document.getElementById('payrollArchiveViewModalBody');
    if (!body) return;

    const isBonus = (item.cutoffVal === 'bonus') ||
                    (item.cutoffText && (item.cutoffText.toLowerCase().includes('bonus') || item.cutoffText.toLowerCase().includes('incentive'))) ||
                    (item.title && (item.title.toLowerCase().includes('bonus') || item.title.toLowerCase().includes('incentive')));

    const rowsHtml = (item.records || []).map((rec, i) => {
        if (isBonus) {
            const bType = rec.bonusType || (rec.bonus > 0 ? 'Bonus' : 'Incentive') || 'Incentive';
            const bAmt = Number(rec.netPay !== undefined ? rec.netPay : (rec.bonusAmount !== undefined ? rec.bonusAmount : rec.gross)) || 0;
            const bRem = rec.bonusRemarks || rec.remarks || 'Authorized Grant';
            return `
                <tr style="border-bottom:1px solid #e2e8f0; background:${i % 2 === 0 ? '#fff' : '#f8fafc'};">
                    <td style="padding:6px 8px; text-align:center; font-weight:600;">${i + 1}</td>
                    <td style="padding:6px 8px; font-family:monospace; font-weight:700; color:#0b2545; text-align:center;">${escapeHtml(rec.employeeNo)}</td>
                    <td style="padding:6px 8px; font-weight:700; color:#0f172a;">${escapeHtml(rec.name)}</td>
                    <td style="padding:6px 8px; font-size:0.78rem; color:#475569;">${escapeHtml(rec.position)}</td>
                    <td style="padding:6px 8px; text-align:center; font-weight:700; color:#0369a1;">${escapeHtml(bType)}</td>
                    <td style="padding:6px 8px; text-align:right; font-weight:800; color:#059669;">&#8369;${bAmt.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                    <td style="padding:6px 8px; font-size:0.75rem; color:#64748b;">${escapeHtml(bRem)}</td>
                </tr>
            `;
        }
        return `
            <tr style="border-bottom:1px solid #e2e8f0; background:${i % 2 === 0 ? '#fff' : '#f8fafc'};">
                <td style="padding:6px 8px; text-align:center; font-weight:600;">${i + 1}</td>
                <td style="padding:6px 8px; font-family:monospace; font-weight:700; color:#0b2545;">${escapeHtml(rec.employeeNo)}</td>
                <td style="padding:6px 8px; font-weight:700; color:#0f172a;">${escapeHtml(rec.name)}</td>
                <td style="padding:6px 8px; font-size:0.78rem; color:#475569;">${escapeHtml(rec.position)}</td>
                <td style="padding:6px 8px; text-align:right;">&#8369;${(rec.dailyRate || 363.60).toFixed(2)}</td>
                <td style="padding:6px 8px; text-align:center; font-weight:700; color:#0284c7;">${rec.activeDays}</td>
                <td style="padding:6px 8px; text-align:right;">&#8369;${(rec.gross || 0).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                <td style="padding:6px 8px; text-align:right; color:#ef4444;">&#8369;${(rec.deductions || 0).toFixed(2)}</td>
                <td style="padding:6px 8px; text-align:right; font-weight:800; color:#15803d;">&#8369;${(rec.netPay || 0).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                <td style="padding:6px 8px; font-size:0.75rem; color:#64748b;">${escapeHtml(rec.remarks || '')}</td>
            </tr>
        `;
    }).join('');

    body.innerHTML = `
        <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:12px 16px; margin-bottom:16px; display:flex; justify-content:space-between; flex-wrap:wrap; gap:12px;">
            <div>
                <span style="font-size:0.75rem; color:#64748b; font-weight:600; display:block;">Archive Number:</span>
                <strong style="font-size:0.95rem; font-family:monospace; color:#0284c7;">${escapeHtml(item.archiveNo)}</strong>
            </div>
            <div>
                <span style="font-size:0.75rem; color:#64748b; font-weight:600; display:block;">School Year &amp; Period:</span>
                <strong style="font-size:0.95rem; color:#0b2545;">S.Y. ${escapeHtml(item.schoolYear)} &bull; ${escapeHtml(item.month)} (${escapeHtml(item.cutoffText)})</strong>
            </div>
            <div>
                <span style="font-size:0.75rem; color:#64748b; font-weight:600; display:block;">Archived By:</span>
                <strong style="font-size:0.95rem; color:#0f172a;">${escapeHtml(item.savedBy)}</strong>
            </div>
            <div>
                <span style="font-size:0.75rem; color:#64748b; font-weight:600; display:block;">${isBonus ? 'Total Disbursement:' : 'Total Locked Payout:'}</span>
                <strong style="font-size:1.15rem; color:#15803d;">&#8369;${(item.totalNet || 0).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>
            </div>
        </div>

        <div style="overflow-x:auto; border:1px solid #cbd5e1; border-radius:6px; margin-bottom:14px;">
            <table style="width:100%; border-collapse:collapse; font-size:0.80rem; text-align:left;">
                <thead>
                    ${isBonus ? `
                        <tr style="background:#0b2545; color:#fff;">
                            <th style="padding:8px; text-align:center; width:35px;">#</th>
                            <th style="padding:8px; text-align:center; width:85px;">Emp No.</th>
                            <th style="padding:8px;">Employee Name</th>
                            <th style="padding:8px;">Position</th>
                            <th style="padding:8px; text-align:center; width:110px;">Type</th>
                            <th style="padding:8px; text-align:right; width:130px;">Amount to be Given</th>
                            <th style="padding:8px;">Remarks / Basis</th>
                        </tr>
                    ` : `
                        <tr style="background:#0b2545; color:#fff;">
                            <th style="padding:8px; text-align:center;">#</th>
                            <th style="padding:8px;">ID</th>
                            <th style="padding:8px;">Employee Name</th>
                            <th style="padding:8px;">Position</th>
                            <th style="padding:8px; text-align:right;">Daily Rate</th>
                            <th style="padding:8px; text-align:center;">Days</th>
                            <th style="padding:8px; text-align:right;">Gross</th>
                            <th style="padding:8px; text-align:right;">Deductions</th>
                            <th style="padding:8px; text-align:right;">Net Pay</th>
                            <th style="padding:8px;">Remarks</th>
                        </tr>
                    `}
                </thead>
                <tbody>
                    ${rowsHtml}
                </tbody>
                <tfoot>
                    <tr style="background:${isBonus ? '#fef3c7' : '#f1f5f9'}; font-weight:800; border-top:2px solid #0b2545;">
                        ${isBonus ? `
                            <td colspan="5" style="padding:8px; text-align:right;">TOTAL INCENTIVES &amp; BONUS DISBURSEMENT:</td>
                            <td style="padding:8px; text-align:right; color:#059669; font-size:0.90rem;">&#8369;${(item.totalNet || 0).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                            <td></td>
                        ` : `
                            <td colspan="6" style="padding:8px; text-align:right;">TOTAL AMOUNT DISBURSED:</td>
                            <td style="padding:8px; text-align:right;">&#8369;${(item.totalGross || item.totalNet || 0).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                            <td style="padding:8px; text-align:right; color:#ef4444;">&#8369;${(item.totalDeductions || 0).toFixed(2)}</td>
                            <td style="padding:8px; text-align:right; color:#15803d; font-size:0.90rem;">&#8369;${(item.totalNet || 0).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                            <td></td>
                        `}
                    </tr>
                </tfoot>
            </table>
        </div>

        <div style="background:#f0fdf4; border:1px solid #bbf7d0; border-radius:6px; padding:10px 14px; margin-bottom:16px;">
            <span style="font-size:0.75rem; color:#166534; font-weight:700; text-transform:uppercase;">Official Amount in Words:</span>
            <div style="font-size:0.86rem; font-weight:800; color:#14532d; font-style:italic; margin-top:2px;">${escapeHtml(item.totalNetWords || convertNumberToWordsPesos(item.totalNet))}</div>
        </div>

        ${item.notes ? `
            <div style="background:#fffbeb; border:1px solid #fef3c7; border-radius:6px; padding:8px 12px; font-size:0.80rem; color:#92400e; margin-bottom:14px;">
                <strong>Archival Notes:</strong> ${escapeHtml(item.notes)}
            </div>
        ` : ''}

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:20px; border-top:1px dashed #cbd5e1; padding-top:16px;">
            <div style="text-align:center;">
                <div style="font-size:0.75rem; color:#64748b; font-weight:700;">Prepared By:</div>
                <div style="margin-top:25px; font-weight:700; font-size:0.88rem; color:#0b2545;">CARRELLE B. COLEGADO</div>
                <div style="font-size:0.75rem; color:#64748b;">Registrar / In-Charge, Accounting</div>
            </div>
            <div style="text-align:center;">
                <div style="font-size:0.75rem; color:#64748b; font-weight:700;">Approved by:</div>
                <div style="margin-top:25px; font-weight:700; font-size:0.88rem; color:#0b2545;">NIÑO ALOYSIUS B. COLEGADO</div>
                <div style="font-size:0.75rem; color:#64748b;">School President</div>
            </div>
        </div>
    `;

    const modal = document.getElementById('payrollArchiveViewModal');
    if (modal) modal.style.display = 'flex';
}

function closePayrollArchiveViewModal() {
    const modal = document.getElementById('payrollArchiveViewModal');
    if (modal) modal.style.display = 'none';
    activeArchiveSnapshot = null;
}

function printActiveArchiveSnapshot() {
    if (activeArchiveSnapshot) {
        printPayrollArchive(activeArchiveSnapshot.id);
    }
}

function printPayrollArchive(archiveId) {
    const archives = getPayrollArchives();
    const item = archives.find(a => a.id === archiveId);
    if (!item) return;

    const printWin = window.open('', '_blank', 'width=1100,height=800');
    if (!printWin) {
        window.print();
        return;
    }

    const isBonus = (item.cutoffVal === 'bonus') || 
                    (item.cutoffText && (item.cutoffText.toLowerCase().includes('bonus') || item.cutoffText.toLowerCase().includes('incentive'))) ||
                    (item.title && (item.title.toLowerCase().includes('bonus') || item.title.toLowerCase().includes('incentive')));

    const blankLineCell = '<span style="border-bottom:1px solid #475569; display:block; width:86%; margin:11px auto 1px auto; height:1px;"></span>';
    const recList = item.records || [];
    const archiveRowCompact = recList.length > 12;

    const rowsHtml = recList.map((rec, i) => {
        if (isBonus) {
            const bType = rec.bonusType || (rec.bonus > 0 ? 'Bonus' : 'Incentive') || 'Incentive';
            const bAmt = Number(rec.netPay !== undefined ? rec.netPay : (rec.bonusAmount !== undefined ? rec.bonusAmount : rec.gross)) || 0;
            const bRem = rec.bonusRemarks || rec.remarks || 'Authorized Grant';
            return `
                <tr>
                    <td style="text-align:center;">${i + 1}</td>
                    <td style="font-family:monospace; font-weight:bold; text-align:center;">${escapeHtml(rec.employeeNo)}</td>
                    <td style="font-weight:bold; text-align:left;">${escapeHtml(rec.name)}</td>
                    <td style="text-align:left;">${escapeHtml(rec.position)}</td>
                    <td style="text-align:center; font-weight:bold; color:#0369a1;">${escapeHtml(bType)}</td>
                    <td style="text-align:right; font-weight:bold; color:#059669;">&#8369;${bAmt.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                    <td style="text-align:left; color:#475569;">${escapeHtml(bRem)}</td>
                    <td style="text-align:center;">${blankLineCell}</td>
                    <td style="text-align:center;">${blankLineCell}</td>
                </tr>
            `;
        }
        return `
            <tr>
                <td style="text-align:center;">${i + 1}</td>
                <td style="font-family:monospace; font-weight:bold; text-align:center;">${escapeHtml(rec.employeeNo)}</td>
                <td style="font-weight:bold; text-align:left;">${escapeHtml(rec.name)}</td>
                <td style="text-align:left;">${escapeHtml(rec.position)}</td>
                <td style="text-align:right;">&#8369;${(rec.dailyRate || 363.60).toFixed(2)}</td>
                <td style="text-align:center; font-weight:bold;">${rec.activeDays}</td>
                <td style="text-align:right;">&#8369;${(rec.gross || 0).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                <td style="text-align:right; color:#dc2626;">&#8369;${(rec.deductions || 0).toFixed(2)}</td>
                <td style="text-align:right; font-weight:bold;">&#8369;${(rec.netPay || 0).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                <td style="text-align:left;">${escapeHtml(rec.remarks || '')}</td>
                <td style="text-align:center;">${blankLineCell}</td>
                <td style="text-align:center;">${blankLineCell}</td>
            </tr>
        `;
    }).join('');

    printWin.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>MDSJFI - Official Archived Payroll (${escapeHtml(item.archiveNo)})</title>
            <style>
                * { box-sizing: border-box; }
                body { font-family: Arial, sans-serif; margin: 10px 14px; color: #1e293b; font-size: 10px; line-height: 1.2; }
                .header-container { display: flex; align-items: center; justify-content: center; gap: 12px; margin-bottom: 8px; border-bottom: 2px solid #0b2545; padding-bottom: 6px; }
                .header-logo { width: 46px; height: 46px; object-fit: contain; }
                .header-text { text-align: center; }
                .header-text h1 { margin: 0; font-size: 15px; color: #0b2545; text-transform: uppercase; font-weight: bold; }
                .header-text .address { margin: 1px 0 0 0; font-size: 10px; color: #334155; }
                .header-text .sy { margin: 1px 0 0 0; font-size: 10.5px; font-weight: bold; color: #0b2545; }
                .header-text h2 { margin: 3px 0 0 0; font-size: 12px; color: #0284c7; text-transform: uppercase; letter-spacing: 0.4px; }
                table { width: 100% !important; border-collapse: collapse !important; margin-top: 6px; table-layout: fixed !important; }
                thead { display: table-header-group; }
                tr { page-break-inside: avoid; break-inside: avoid; }
                th, td { border: 1px solid #cbd5e1; padding: ${archiveRowCompact ? '3px 3px' : '4px 4px'}; font-size: ${archiveRowCompact ? '8.8px' : '9.5px'}; box-sizing: border-box !important; overflow: hidden !important; overflow-wrap: break-word !important; word-wrap: break-word !important; vertical-align: middle !important; line-height: 1.18 !important; }
                th { background-color: #0b2545; color: #ffffff; font-weight: bold; font-size: ${archiveRowCompact ? '8.5px' : '9px'}; text-transform: uppercase; border-color: #0b2545; }
                .amount-in-words-box { margin-top: 8px; border: 1.5px solid #0b2545; background-color: #f8fafc; padding: 6px 10px; border-radius: 4px; page-break-inside: avoid; break-inside: avoid; }
                .amount-in-words-label { font-size: 9.5px; font-weight: bold; color: #0b2545; text-transform: uppercase; letter-spacing: 0.4px; margin-bottom: 1px; }
                .amount-in-words-text { font-size: 10.5px; font-weight: bold; color: #0f172a; font-style: italic; }
                .signatures { margin-top: 16px; display: flex; justify-content: space-between; page-break-inside: avoid; break-inside: avoid; }
                .sig-box { text-align: center; width: 42%; }
                .sig-label { font-size: 10px; font-weight: bold; color: #334155; margin-bottom: 18px; text-align: left; }
                .sig-line { border-top: 1.5px solid #000; margin-bottom: 3px; }
                .sig-name { font-weight: bold; font-size: 11px; }
                .sig-title { font-size: 9.5px; color: #475569; }
                @media print {
                    @page { size: landscape; margin: 7mm 9mm; }
                    body { margin: 0; padding: 0; zoom: ${recList.length > 15 ? '0.9' : '1'}; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
                }
            </style>
        </head>
        <body>
            <div class="header-container">
                <img src="school-logo.png" alt="MDSJFI Official Logo" class="header-logo" onerror="this.style.display='none'">
                <div class="header-text">
                    <h1>Montessori De San Jose Foundation Inc.</h1>
                    <div class="address">0696 P. Burgos St., Brgy. Pag-asa, San Jose, Occidental Mindoro &bull; School Year ${escapeHtml(item.schoolYear || '2026-2027')}</div>
                    <h2>${isBonus ? 'LOCKED OFFICIAL INCENTIVES &amp; BONUS ARCHIVE' : 'LOCKED OFFICIAL FACULTY &amp; STAFF PAYROLL ARCHIVE'} (${escapeHtml(item.archiveNo)})</h2>
                    <div style="font-size: 9.5px; color: #64748b; margin-top: 1px;">
                        Period: <strong>${escapeHtml(item.month)} (${escapeHtml(item.cutoffText)})</strong> &bull; Title: <strong>${escapeHtml(item.title)}</strong> &bull; Locked: <strong>${new Date(item.savedAt).toLocaleDateString('en-PH')}</strong>
                    </div>
                </div>
            </div>

            <table>
                <thead>
                    ${isBonus ? `
                        <tr>
                            <th style="width:3.5%; text-align:center;">#</th>
                            <th style="width:7.5%; text-align:center;">Emp No.</th>
                            <th style="width:19%; text-align:left;">Faculty / Employee Name</th>
                            <th style="width:17%; text-align:left;">Position &amp; Subject Assignment</th>
                            <th style="width:10%; text-align:center;">Type</th>
                            <th style="width:12%; text-align:right;">Amount to be Given</th>
                            <th style="width:10%; text-align:left;">Remarks / Basis</th>
                            <th style="width:11%; text-align:center;">Signature</th>
                            <th style="width:10%; text-align:center;">Date Received</th>
                        </tr>
                    ` : `
                        <tr>
                            <th style="width:3%; text-align:center;">#</th>
                            <th style="width:6%; text-align:center;">Emp No.</th>
                            <th style="width:16.5%; text-align:left;">Employee Name</th>
                            <th style="width:13.5%; text-align:left;">Position</th>
                            <th style="width:7.5%; text-align:right;">Daily Rate</th>
                            <th style="width:7%; text-align:center;">Attended Days</th>
                            <th style="width:8.5%; text-align:right;">Gross Pay</th>
                            <th style="width:7%; text-align:right;">Deductions</th>
                            <th style="width:9%; text-align:right;">Net Payout</th>
                            <th style="width:7%; text-align:left;">Remarks</th>
                            <th style="width:8%; text-align:center;">Signature</th>
                            <th style="width:7%; text-align:center;">Date Received</th>
                        </tr>
                    `}
                </thead>
                <tbody>
                    ${rowsHtml}
                </tbody>
                <tfoot>
                    <tr style="background-color: ${isBonus ? '#fef3c7' : '#f1f5f9'}; font-weight: bold; border-top: 2px solid #0b2545;">
                        ${isBonus ? `
                            <td colspan="5" style="text-align: right; padding: 5px 8px;">TOTAL INCENTIVES &amp; BONUS DISBURSEMENT:</td>
                            <td style="text-align: right; font-weight: 800; color: #059669;">&#8369;${(item.totalNet || 0).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                            <td colspan="3"></td>
                        ` : `
                            <td colspan="6" style="text-align: right; padding: 5px 6px;">TOTAL NET DISBURSEMENT:</td>
                            <td style="text-align: right;">&#8369;${(item.totalGross || item.totalNet || 0).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                            <td style="text-align: right; color:#dc2626;">&#8369;${(item.totalDeductions || 0).toFixed(2)}</td>
                            <td style="text-align: right; color:#15803d;">&#8369;${(item.totalNet || 0).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                            <td colspan="3"></td>
                        `}
                    </tr>
                </tfoot>
            </table>

            <div class="amount-in-words-box">
                <div class="amount-in-words-label">Certified Amount in Words (Philippine Pesos):</div>
                <div class="amount-in-words-text">${escapeHtml(item.totalNetWords || convertNumberToWordsPesos(item.totalNet))}</div>
            </div>

            <div class="signatures">
                <div class="sig-box">
                    <div class="sig-label">Prepared By:</div>
                    <div class="sig-line"></div>
                    <div class="sig-name">CARRELLE B. COLEGADO</div>
                    <div class="sig-title">Registrar / In-Charge, Accounting</div>
                </div>
                <div class="sig-box">
                    <div class="sig-label">Approved by:</div>
                    <div class="sig-line"></div>
                    <div class="sig-name">NIÑO ALOYSIUS B. COLEGADO</div>
                    <div class="sig-title">School President</div>
                </div>
            </div>
        </body>
        </html>
    `);
    printWin.document.close();
    printWin.focus();
    setTimeout(() => { printWin.print(); }, 400);
}

function deletePayrollArchive(archiveId) {
    if (guardAuditorReadOnly('deleting payroll archives')) return;
    if (typeof isTeacher === 'function' && isTeacher()) {
        showToast('Access Restricted: Teachers cannot delete historical archives.', 'warning');
        return;
    }

    if (typeof requestAdminAuth === 'function') {
        requestAdminAuth(() => {
            performDeletePayrollArchive(archiveId);
        }, 'Delete Historical Payroll Archive', 'Enter Admin (School President) credentials (admin / admin123) to permanently delete this locked payroll archive.', true);
        return;
    }

    performDeletePayrollArchive(archiveId);
}

function performDeletePayrollArchive(archiveId) {
    if (!confirm('Are you sure you want to delete this historical payroll archive? This cannot be undone.')) {
        return;
    }

    const targetId = String(archiveId || '').trim();
    const archives = getPayrollArchives();
    const targetArchive = archives.find(a => (a.id && String(a.id).trim() === targetId) || (a.archiveNo && String(a.archiveNo).trim() === targetId));
    const targetNo = targetArchive ? targetArchive.archiveNo : targetId;
    const targetDbId = targetArchive ? targetArchive.id : targetId;

    const updated = archives.filter(a => {
        const idMatch = a.id && String(a.id).trim() === targetId;
        const noMatch = a.archiveNo && String(a.archiveNo).trim() === targetId;
        return !idMatch && !noMatch;
    });
    savePayrollArchives(updated);

    // Automatically delete associated Cash Flow outflow entry
    try {
        const cfEntries = getCashFlowEntries();
        const updatedCf = cfEntries.filter(e => {
            const matchesId = e.payrollArchiveId && (String(e.payrollArchiveId).trim() === targetDbId || String(e.payrollArchiveId).trim() === targetId);
            const matchesNo = e.payrollArchiveNo && (String(e.payrollArchiveNo).trim() === targetNo || String(e.payrollArchiveNo).trim() === targetId);
            const matchesRef = e.refNo && (String(e.refNo).trim() === targetNo || String(e.refNo).trim() === targetId);
            const matchesCfId = e.id && (e.id === 'CF-PAY-' + targetDbId || e.id === 'CF-PAY-' + targetId);
            return !matchesId && !matchesNo && !matchesRef && !matchesCfId;
        });
        if (updatedCf.length !== cfEntries.length) {
            saveCashFlowEntries(updatedCf);
            if (typeof refreshCashFlowPage === 'function') refreshCashFlowPage();
            if (typeof logActivity === 'function') {
                logActivity('Payroll Outflow Deleted', `Auto-deleted Cash Flow Outflow for removed payroll archive ${targetNo}`);
            }
        }
    } catch (cfErr) {
        console.error('Error auto-deleting payroll outflow from Cash Flow:', cfErr);
    }

    renderPayrollArchivesList();
    showToast(`Historical payroll archive [${targetNo}] and its Cash Flow Outflow entry were deleted successfully.`, 'info');
}

function deleteAllPayrollArchives() {
    if (guardAuditorReadOnly('deleting payroll archives')) return;
    if (typeof isTeacher === 'function' && isTeacher()) {
        showToast('Access Restricted: Teachers cannot delete historical archives.', 'warning');
        return;
    }

    if (typeof requestAdminAuth === 'function') {
        requestAdminAuth(() => {
            performDeleteAllPayrollArchives();
        }, 'Delete All Historical Payroll Archives', 'Enter Admin (School President) credentials (admin / admin123) to permanently delete all locked payroll archives.', true);
        return;
    }

    performDeleteAllPayrollArchives();
}

function performDeleteAllPayrollArchives() {
    const archives = getPayrollArchives();
    if (!archives || archives.length === 0) {
        showToast('No saved payroll archives found to delete.', 'info');
        return;
    }

    if (!confirm(`Are you sure you want to permanently delete ALL ${archives.length} historical payroll archive(s)?\n\nAll saved archives will be erased completely. This cannot be undone.`)) {
        return;
    }

    savePayrollArchives([]);

    // Automatically delete all associated Cash Flow outflow entries
    try {
        const cfEntries = getCashFlowEntries();
        const updatedCf = cfEntries.filter(e => !e.payrollArchiveId && !e.payrollArchiveNo && !(e.id && String(e.id).startsWith('CF-PAY-')));
        if (updatedCf.length !== cfEntries.length) {
            saveCashFlowEntries(updatedCf);
            if (typeof refreshCashFlowPage === 'function') refreshCashFlowPage();
        }
    } catch (cfErr) {
        console.error('Error auto-deleting all payroll outflows from Cash Flow:', cfErr);
    }

    renderPayrollArchivesList();
    showToast('All historical payroll archives and their Cash Flow Outflows have been permanently deleted.', 'info');
}

function deleteActiveArchiveSnapshot() {
    if (!activeArchiveSnapshot) return;
    const targetId = activeArchiveSnapshot.id;
    closePayrollArchiveViewModal();
    deletePayrollArchive(targetId);
}

// Window exports for Teacher Details & Payroll Archives
window.openTeacherProfileModal = openTeacherProfileModal;
window.closeTeacherProfileModal = closeTeacherProfileModal;
window.triggerPhotoUploadFromProfile = triggerPhotoUploadFromProfile;
window.printActiveTeacherProfile = printActiveTeacherProfile;
window.handleLockedTeacherEdit = handleLockedTeacherEdit;
window.handleLockedTeacherPhoto = handleLockedTeacherPhoto;
window.adminUnlockTeacherProfile = adminUnlockTeacherProfile;
window.openEditTeacherDetailsModalFromProfile = openEditTeacherDetailsModalFromProfile;
window.openEditTeacherDetailsModal = openEditTeacherDetailsModal;
window.closeEditTeacherDetailsModal = closeEditTeacherDetailsModal;
window.handleSaveTeacherDetails = handleSaveTeacherDetails;

window.getPayrollArchives = getPayrollArchives;
window.savePayrollArchives = savePayrollArchives;
window.updatePayrollArchivesBadge = updatePayrollArchivesBadge;
window.openSavePayrollModal = openSavePayrollModal;
window.closeSavePayrollModal = closeSavePayrollModal;
window.confirmSavePayrollSnapshot = confirmSavePayrollSnapshot;
window.openPayrollArchivesModal = openPayrollArchivesModal;
window.closePayrollArchivesModal = closePayrollArchivesModal;
window.filterPayrollArchivesList = filterPayrollArchivesList;
window.renderPayrollArchivesList = renderPayrollArchivesList;
window.viewPayrollArchiveSnapshot = viewPayrollArchiveSnapshot;
window.closePayrollArchiveViewModal = closePayrollArchiveViewModal;
window.printActiveArchiveSnapshot = printActiveArchiveSnapshot;
window.printPayrollArchive = printPayrollArchive;
window.deletePayrollArchive = deletePayrollArchive;
window.deleteAllPayrollArchives = deleteAllPayrollArchives;
window.performDeleteAllPayrollArchives = performDeleteAllPayrollArchives;
window.deleteActiveArchiveSnapshot = deleteActiveArchiveSnapshot;

// ======================== WEBCAM FACIAL RECOGNITION & ATTENDANCE TERMINAL CONTROLLER ========================

let faceScannerInterval = null;
let currentScannerMode = 'AUTO'; // 'AUTO', 'LOG_IN', 'LOG_OUT'
let currentScannerTarget = 'ATTENDANCE'; // 'ATTENDANCE' or 'LOGIN'
let isScannerCoolingDown = false;
let pendingEnrollmentEmbedding = null;
let pendingEnrollmentPerson = null;

function refreshFaceRecognitionPage() {
    const Engine = window.MDSJ_FaceEngine;
    if (!Engine) return;

    // 1. KPI Counts
    const enrollments = Engine.getEnrollments();
    const studentsEnrolled = enrollments.filter(e => e.role === 'Student').length;
    const teachersEnrolled = enrollments.filter(e => e.role === 'Teacher').length;
    const facultyEnrolled = enrollments.filter(e => e.role === 'Faculty').length;

    const logs = Engine.getAttendanceLogs();
    const todayStr = new Date().toISOString().split('T')[0];
    const todayLogs = logs.filter(l => l.dateStr === todayStr);

    // Count currently logged in (active on campus)
    const personStatusMap = {};
    todayLogs.slice().reverse().forEach(log => {
        personStatusMap[log.personId] = log.action;
    });
    const activeInCount = Object.values(personStatusMap).filter(act => act === 'LOG_IN').length;

    const elStu = document.getElementById('statEnrolledStudents');
    const elTea = document.getElementById('statEnrolledTeachers');
    const elFac = document.getElementById('statEnrolledFaculty');
    const elAct = document.getElementById('statActiveOnCampus');

    if (elStu) elStu.textContent = studentsEnrolled;
    if (elTea) elTea.textContent = teachersEnrolled;
    if (elFac) elFac.textContent = facultyEnrolled;
    if (elAct) elAct.textContent = activeInCount;

    // 2. Confidence Threshold Setting UI
    const thresh = Engine.getConfidenceThreshold();
    const threshPct = Math.round(thresh * 100);
    const slider = document.getElementById('faceConfidenceSlider');
    const label = document.getElementById('faceConfidenceThresholdVal');
    if (slider) slider.value = threshPct;
    if (label) label.textContent = `${threshPct}%`;

    // 3. Render Logs Table & Profiles Table
    filterFaceLogsTable();
    filterFaceProfilesTable();
}

function onConfidenceThresholdSliderChange(val) {
    const Engine = window.MDSJ_FaceEngine;
    if (!Engine) return;
    const num = parseInt(val) / 100;
    Engine.setConfidenceThreshold(num);
    const label = document.getElementById('faceConfidenceThresholdVal');
    if (label) label.textContent = `${val}%`;
}

function switchFaceSubTab(tab) {
    const btnLogs = document.getElementById('btnFaceSubTabLogs');
    const btnProf = document.getElementById('btnFaceSubTabProfiles');
    const viewLogs = document.getElementById('faceLogsView');
    const viewProf = document.getElementById('faceProfilesView');

    if (tab === 'logs') {
        if (btnLogs) { btnLogs.className = 'btn-sm btn-primary'; }
        if (btnProf) { btnProf.className = 'btn-sm btn-secondary'; }
        if (viewLogs) viewLogs.style.display = 'block';
        if (viewProf) viewProf.style.display = 'none';
        filterFaceLogsTable();
    } else {
        if (btnLogs) { btnLogs.className = 'btn-sm btn-secondary'; }
        if (btnProf) { btnProf.className = 'btn-sm btn-primary'; }
        if (viewLogs) viewLogs.style.display = 'none';
        if (viewProf) viewProf.style.display = 'block';
        filterFaceProfilesTable();
    }
}

function filterFaceLogsTable() {
    const Engine = window.MDSJ_FaceEngine;
    if (!Engine) return;

    const tbody = document.getElementById('faceLogsTableBody');
    const emptyState = document.getElementById('faceLogsEmptyState');
    if (!tbody) return;

    const query = (document.getElementById('faceLogSearchInput')?.value || '').toLowerCase().trim();
    const roleFilter = document.getElementById('faceLogFilterRole')?.value || 'ALL';
    const actionFilter = document.getElementById('faceLogFilterAction')?.value || 'ALL';
    const dateFilter = document.getElementById('faceLogFilterDate')?.value || 'today';

    let list = Engine.getAttendanceLogs();
    const now = Date.now();
    const oneDay = 86400000;
    const todayStr = new Date().toISOString().split('T')[0];

    // Filter by date
    if (dateFilter === 'today') {
        list = list.filter(l => l.dateStr === todayStr);
    } else if (dateFilter === 'week') {
        list = list.filter(l => (now - new Date(l.timestamp).getTime()) <= (7 * oneDay));
    } else if (dateFilter === 'month') {
        list = list.filter(l => (now - new Date(l.timestamp).getTime()) <= (30 * oneDay));
    }

    // Filter by role
    if (roleFilter !== 'ALL') {
        list = list.filter(l => l.role === roleFilter);
    }

    // Filter by action
    if (actionFilter !== 'ALL') {
        list = list.filter(l => l.action === actionFilter);
    }

    // Filter by search query
    if (query) {
        list = list.filter(l =>
            (l.name && l.name.toLowerCase().includes(query)) ||
            (l.identifier && l.identifier.toLowerCase().includes(query)) ||
            (l.details && l.details.toLowerCase().includes(query))
        );
    }

    if (list.length === 0) {
        tbody.innerHTML = '';
        if (emptyState) emptyState.style.display = 'block';
        return;
    }
    if (emptyState) emptyState.style.display = 'none';

    tbody.innerHTML = list.map(l => {
        const roleClass = (l.role || 'Student').toLowerCase();
        const actionClass = (l.action === 'LOG_IN') ? 'login' : 'logout';
        const actionIcon = (l.action === 'LOG_IN') ? '<i class="fas fa-sign-in-alt"></i>' : '<i class="fas fa-sign-out-alt"></i>';
        const actionLabel = (l.action === 'LOG_IN') ? 'LOG IN' : 'LOG OUT';

        return `
            <tr>
                <td>
                    <strong style="font-size:0.84rem; color:#0f172a;">${escHtml(l.timeStr)}</strong><br>
                    <small style="color:#64748b; font-size:0.73rem;">${escHtml(l.dateStr)}</small>
                </td>
                <td>
                    <strong style="font-size:0.88rem; color:#0b2545;">${escHtml(l.name)}</strong><br>
                    <small style="color:#64748b; font-family:monospace; font-weight:600; font-size:0.75rem;">ID / LRN: ${escHtml(l.identifier)}</small>
                </td>
                <td style="text-align:center;">
                    <span class="role-badge ${roleClass}">${escHtml(l.role)}</span>
                </td>
                <td style="text-align:center;">
                    <span class="action-badge ${actionClass}">${actionIcon} ${actionLabel}</span>
                </td>
                <td style="text-align:center;">
                    <span style="font-weight:700; color:#0284c7; font-size:0.85rem;"><i class="fas fa-check-circle" style="color:#16a34a; margin-right:4px;"></i>${l.confidence}%</span>
                </td>
                <td>
                    <span style="font-size:0.82rem; color:#334155;">${escHtml(l.details || '—')}</span>
                </td>
            </tr>
        `;
    }).join('');
}

function filterFaceProfilesTable() {
    const Engine = window.MDSJ_FaceEngine;
    if (!Engine) return;

    const tbody = document.getElementById('faceProfilesTableBody');
    const emptyState = document.getElementById('faceProfilesEmptyState');
    if (!tbody) return;

    const query = (document.getElementById('faceProfileSearchInput')?.value || '').toLowerCase().trim();
    let list = Engine.getEnrollments();

    if (query) {
        list = list.filter(e =>
            (e.name && e.name.toLowerCase().includes(query)) ||
            (e.identifier && e.identifier.toLowerCase().includes(query)) ||
            (e.details && e.details.toLowerCase().includes(query)) ||
            (e.role && e.role.toLowerCase().includes(query))
        );
    }

    if (list.length === 0) {
        tbody.innerHTML = '';
        if (emptyState) emptyState.style.display = 'block';
        return;
    }
    if (emptyState) emptyState.style.display = 'none';

    tbody.innerHTML = list.map(e => {
        const roleClass = (e.role || 'Student').toLowerCase();
        const dateFormatted = e.enrolledAt ? new Date(e.enrolledAt).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' }) : '—';

        return `
            <tr>
                <td>
                    <strong style="font-size:0.88rem; color:#0b2545;">${escHtml(e.name)}</strong>
                </td>
                <td>
                    <code style="font-weight:700; color:#0f172a; font-size:0.82rem;">${escHtml(e.identifier)}</code>
                </td>
                <td style="text-align:center;">
                    <span class="role-badge ${roleClass}">${escHtml(e.role)}</span>
                </td>
                <td>
                    <span style="font-size:0.82rem; color:#334155;">${escHtml(e.details || '—')}</span>
                </td>
                <td>
                    <small style="color:#64748b; font-weight:600;">${dateFormatted}</small>
                </td>
                <td style="text-align:center; white-space:nowrap;">
                    <button type="button" class="btn-sm btn-secondary" onclick="openFaceEnrollmentModal('${e.personId}')" title="Re-enroll Face Biometrics" style="padding:4px 8px; font-size:0.75rem; margin-right:4px;">
                        <i class="fas fa-sync-alt"></i> Re-enroll
                    </button>
                    <button type="button" class="btn-sm btn-danger" onclick="deleteEnrolledFaceProfile('${e.personId}')" title="Remove Face Data" style="padding:4px 8px; font-size:0.75rem; background:#fee2e2; color:#b91c1c; border-color:#fecaca;">
                        <i class="fas fa-trash-alt"></i> Remove
                    </button>
                </td>
            </tr>
        `;
    }).join('');
}

function deleteEnrolledFaceProfile(personId) {
    if (guardAuditorReadOnly('deleting enrolled face biometrics')) return;
    const Engine = window.MDSJ_FaceEngine;
    if (!Engine) return;
    const enrolled = Engine.findEnrollmentByPersonId(personId);
    if (!enrolled) return;

    if (!confirm(`Are you sure you want to remove the enrolled facial biometrics for ${enrolled.name} (${enrolled.role})?\n\nThis will permanently delete their biometric descriptor vector from the system.`)) {
        return;
    }

    Engine.removeEnrollment(personId);
    refreshFaceRecognitionPage();
    showToast(`Biometric face data for ${enrolled.name} removed successfully.`, 'info');
}

function openFaceScannerModal(mode = 'AUTO', target = 'ATTENDANCE') {
    if (target !== 'LOGIN' && guardAuditorReadOnly('recording facial attendance logs')) return;
    const Engine = window.MDSJ_FaceEngine;
    if (!Engine) return;

    currentScannerMode = mode;
    currentScannerTarget = target;
    setFaceScannerMode(mode);

    const modal = document.getElementById('faceScannerModal');
    const titleEl = document.getElementById('faceScannerModalTitle');
    const subEl = document.getElementById('faceScannerModalSub');
    const errBox = document.getElementById('faceScannerErrorBox');
    const resCard = document.getElementById('faceScannerResultCard');
    const statusPill = document.getElementById('faceScannerStatusBadge');
    const guideOval = document.getElementById('faceScannerGuideOval');

    if (errBox) errBox.style.display = 'none';
    if (resCard) resCard.style.display = 'none';
    if (guideOval) guideOval.className = 'face-guide-oval';

    if (target === 'LOGIN') {
        if (titleEl) titleEl.textContent = 'Biometric Sign-In Terminal';
        if (subEl) subEl.textContent = 'Scan your face to authenticate and open your personnel dashboard';
        const modeSel = document.getElementById('faceScannerModeSelector');
        if (modeSel) modeSel.style.display = 'none';
    } else {
        if (titleEl) titleEl.textContent = 'Facial Attendance Terminal';
        if (subEl) subEl.textContent = 'Webcam Biometric Log In / Log Out & Attendance Tracking';
        const modeSel = document.getElementById('faceScannerModeSelector');
        if (modeSel) modeSel.style.display = 'inline-flex';
    }

    if (modal) {
        modal.style.display = 'flex';
        modal.classList.add('active', 'show');
    }

    const video = document.getElementById('faceScannerVideo');
    if (statusPill) statusPill.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Initializing camera...';

    Engine.startWebcam(video)
        .then(() => {
            if (statusPill) {
                statusPill.className = 'face-scanner-status-pill';
                statusPill.innerHTML = '<i class="fas fa-crosshairs"></i> Align face inside the guide frame';
            }
            startScannerTerminalLoop();
        })
        .catch(err => {
            showScannerError(err.message || 'Camera access error occurred.');
            if (statusPill) {
                statusPill.className = 'face-scanner-status-pill error';
                statusPill.innerHTML = '<i class="fas fa-times-circle"></i> Camera unavailable';
            }
        });
}

function openLoginFaceScannerModal() {
    openFaceScannerModal('LOG_IN', 'LOGIN');
}

function closeFaceScannerModal() {
    const Engine = window.MDSJ_FaceEngine;
    if (faceScannerInterval) {
        clearInterval(faceScannerInterval);
        faceScannerInterval = null;
    }
    const video = document.getElementById('faceScannerVideo');
    if (Engine) Engine.stopWebcam(video);

    const modal = document.getElementById('faceScannerModal');
    if (modal) {
        modal.style.display = 'none';
        modal.classList.remove('active', 'show');
    }
    isScannerCoolingDown = false;
    refreshFaceRecognitionPage();
}

function setFaceScannerMode(mode) {
    currentScannerMode = mode;
    ['Auto', 'Login', 'Logout'].forEach(m => {
        const btn = document.getElementById('btnMode' + m);
        const target = (m === 'Auto') ? 'AUTO' : ((m === 'Login') ? 'LOG_IN' : 'LOG_OUT');
        if (btn) btn.classList.toggle('active', currentScannerMode === target);
    });
}

let _scannerFacing = 'user';
function switchScannerCamera() {
    const Engine = window.MDSJ_FaceEngine;
    if (!Engine) return;
    const video = document.getElementById('faceScannerVideo');
    _scannerFacing = (_scannerFacing === 'environment') ? 'user' : 'environment';
    Engine.startWebcam(video, _scannerFacing)
        .catch(err => showScannerError(err.message));
}

function showScannerError(msg) {
    const errBox = document.getElementById('faceScannerErrorBox');
    const errText = document.getElementById('faceScannerErrorText');
    if (errBox && errText) {
        errText.textContent = msg;
        errBox.style.display = 'block';
    }
}

function hideScannerError() {
    const errBox = document.getElementById('faceScannerErrorBox');
    if (errBox) errBox.style.display = 'none';
}

function startScannerTerminalLoop() {
    if (faceScannerInterval) clearInterval(faceScannerInterval);

    const Engine = window.MDSJ_FaceEngine;
    const video = document.getElementById('faceScannerVideo');
    const canvas = document.getElementById('faceScannerCanvas');
    const statusPill = document.getElementById('faceScannerStatusBadge');
    const guideOval = document.getElementById('faceScannerGuideOval');

    faceScannerInterval = setInterval(() => {
        if (!video || video.readyState < 2 || isScannerCoolingDown) return;

        Engine.captureVideoFrameToCanvas(video, canvas);

        try {
            const extraction = Engine.extractEmbeddingFromCanvas(canvas);
            const match = Engine.matchFace(extraction.embedding);

            if (match.matched) {
                hideScannerError();
                if (guideOval) guideOval.className = 'face-guide-oval detected';
                handleScannerMatchSuccess(match.person, match.confidence);
            } else {
                if (guideOval) guideOval.className = 'face-guide-oval warning';
                if (statusPill) {
                    statusPill.className = 'face-scanner-status-pill warning';
                    statusPill.innerHTML = `<i class="fas fa-question-circle"></i> Unrecognized face (${match.confidence}% &lt; ${match.threshold}%)`;
                }
            }
        } catch (err) {
            if (err.code === 'NO_FACE') {
                if (guideOval) guideOval.className = 'face-guide-oval';
                if (statusPill) {
                    statusPill.className = 'face-scanner-status-pill';
                    statusPill.innerHTML = '<i class="fas fa-crosshairs"></i> Center face inside the guide frame';
                }
            } else if (err.code === 'MULTIPLE_FACES') {
                if (guideOval) guideOval.className = 'face-guide-oval error';
                if (statusPill) {
                    statusPill.className = 'face-scanner-status-pill error';
                    statusPill.innerHTML = `<i class="fas fa-users"></i> Multiple faces in frame (${err.count} faces). Please scan individually.`;
                }
            } else {
                showScannerError(err.message);
            }
        }
    }, 400);
}

function handleScannerMatchSuccess(enrolledPerson, confidence) {
    const Engine = window.MDSJ_FaceEngine;
    if (!Engine) return;

    isScannerCoolingDown = true;
    const statusPill = document.getElementById('faceScannerStatusBadge');
    const resCard = document.getElementById('faceScannerResultCard');

    const action = (currentScannerMode === 'AUTO') ? Engine.determineNextAction(enrolledPerson.personId) : currentScannerMode;

    try {
        const log = Engine.recordFacialAttendance(
            {
                id: enrolledPerson.personId,
                role: enrolledPerson.role,
                name: enrolledPerson.name,
                identifier: enrolledPerson.identifier,
                details: enrolledPerson.details
            },
            action,
            confidence / 100
        );

        if (typeof playScanBeep === 'function') playScanBeep();

        if (statusPill) {
            statusPill.className = 'face-scanner-status-pill success';
            statusPill.innerHTML = `<i class="fas fa-check-circle"></i> Success: ${enrolledPerson.name} (${action === 'LOG_IN' ? 'LOGGED IN' : 'LOGGED OUT'})`;
        }

        const nameEl = document.getElementById('faceScanResultName');
        const roleEl = document.getElementById('faceScanResultRole');
        const detEl = document.getElementById('faceScanResultDetails');
        const actEl = document.getElementById('faceScanResultAction');
        const confEl = document.getElementById('faceScanResultConfidence');

        if (nameEl) nameEl.textContent = enrolledPerson.name;
        if (roleEl) {
            roleEl.textContent = enrolledPerson.role;
            roleEl.className = 'role-badge ' + (enrolledPerson.role || 'Student').toLowerCase();
        }
        if (detEl) detEl.textContent = `${enrolledPerson.details} • ID: ${enrolledPerson.identifier}`;
        if (actEl) {
            actEl.textContent = (action === 'LOG_IN') ? 'LOG IN' : 'LOG OUT';
            actEl.className = 'action-badge ' + (action === 'LOG_IN' ? 'login' : 'logout');
        }
        if (confEl) confEl.textContent = `${confidence}% Match`;
        if (resCard) resCard.style.display = 'block';

        showToast(`Facial recognition verified! Recorded ${action === 'LOG_IN' ? 'LOG IN' : 'LOG OUT'} for ${enrolledPerson.name}`, 'success');

        // If target was sign-in from login screen
        if (currentScannerTarget === 'LOGIN') {
            setTimeout(() => {
                const allAuths = (window.USERS || []).concat(typeof getPayrollEmployees === 'function' ? getPayrollEmployees().map(p => ({
                    id: p.id,
                    employeeNo: p.employeeNo,
                    username: (p.employeeNo || '').toLowerCase(),
                    displayName: p.name,
                    role: p.position && p.position.toLowerCase().includes('principal') ? 'School Principal / Academic Head' : 'Faculty / Class Adviser',
                    department: p.department || 'Junior High School Faculty',
                    position: p.position,
                    avatar: p.photo || ''
                })) : []);

                const searchNorm = String(enrolledPerson.personId).toLowerCase();
                const searchIden = String(enrolledPerson.identifier).toLowerCase();

                const matchedAuth = allAuths.find(u =>
                    (u.id && String(u.id).toLowerCase() === searchNorm) ||
                    (u.employeeNo && String(u.employeeNo).toLowerCase() === searchNorm) ||
                    (u.employeeNo && String(u.employeeNo).toLowerCase() === searchIden) ||
                    (u.username && String(u.username).toLowerCase() === searchIden) ||
                    (u.username && String(u.username).toLowerCase() === searchNorm)
                );

                if (matchedAuth) {
                    closeFaceScannerModal();
                    if (typeof unlockDashboardUI === 'function') unlockDashboardUI(matchedAuth);
                    if (typeof showApp === 'function') showApp(matchedAuth);
                    showToast(`Welcome back, ${matchedAuth.displayName}! Successfully authenticated via Facial Recognition.`, 'success');
                } else {
                    showToast(`Attendance recorded! (Note: Learner accounts are for attendance only; administrative login requires staff credentials).`, 'info');
                    closeFaceScannerModal();
                }
            }, 1200);
            return;
        }

    } catch (err) {
        if (statusPill) {
            statusPill.className = 'face-scanner-status-pill warning';
            statusPill.innerHTML = `<i class="fas fa-exclamation-triangle"></i> ${err.message}`;
        }
        showToast(err.message, 'warning');
    }

    setTimeout(() => {
        isScannerCoolingDown = false;
        if (resCard) resCard.style.display = 'none';
        const guideOval = document.getElementById('faceScannerGuideOval');
        if (guideOval) guideOval.className = 'face-guide-oval';
        if (statusPill) {
            statusPill.className = 'face-scanner-status-pill';
            statusPill.innerHTML = '<i class="fas fa-crosshairs"></i> Align face inside the guide frame';
        }
    }, 3200);
}

function openFaceEnrollmentModal(preselectedPersonId = null) {
    if (guardAuditorReadOnly('enrolling facial biometrics')) return;
    const Engine = window.MDSJ_FaceEngine;
    if (!Engine) return;

    const modal = document.getElementById('faceEnrollModal');
    const select = document.getElementById('faceEnrollPersonSelect');
    const errBox = document.getElementById('faceEnrollErrorBox');
    const succBox = document.getElementById('faceEnrollSuccessBox');
    const saveBtn = document.getElementById('btnSaveFaceEnrollment');

    if (errBox) errBox.style.display = 'none';
    if (succBox) succBox.style.display = 'none';
    if (saveBtn) saveBtn.disabled = true;
    pendingEnrollmentEmbedding = null;
    pendingEnrollmentPerson = null;

    if (select) {
        const persons = Engine.getAllDatabasePersons();
        let html = '<option value="">-- Choose Student, Teacher, or Faculty --</option>';
        
        const students = persons.filter(p => p.role === 'Student');
        const teachers = persons.filter(p => p.role === 'Teacher');
        const faculty = persons.filter(p => p.role === 'Faculty');

        if (faculty.length) {
            html += '<optgroup label="★ School Administration & Faculty">';
            faculty.forEach(f => {
                const enrolled = Engine.findEnrollmentByPersonId(f.id) ? ' [Enrolled ✓]' : '';
                html += `<option value="${f.id}" data-role="Faculty">${escHtml(f.name)} (${f.identifier}) - ${escHtml(f.details)}${enrolled}</option>`;
            });
            html += '</optgroup>';
        }

        if (teachers.length) {
            html += '<optgroup label="★ Teaching Faculty / Advisers">';
            teachers.forEach(t => {
                const enrolled = Engine.findEnrollmentByPersonId(t.id) ? ' [Enrolled ✓]' : '';
                html += `<option value="${t.id}" data-role="Teacher">${escHtml(t.name)} (${t.identifier}) - ${escHtml(t.details)}${enrolled}</option>`;
            });
            html += '</optgroup>';
        }

        if (students.length) {
            html += '<optgroup label="★ Enrolled Students (Grade 7 - 10)">';
            students.forEach(s => {
                const enrolled = Engine.findEnrollmentByPersonId(s.id) ? ' [Enrolled ✓]' : '';
                html += `<option value="${s.id}" data-role="Student">${escHtml(s.name)} (LRN: ${s.identifier}) - ${escHtml(s.details)}${enrolled}</option>`;
            });
            html += '</optgroup>';
        }

        select.innerHTML = html;
        if (preselectedPersonId) {
            select.value = preselectedPersonId;
            onFaceEnrollPersonChange(preselectedPersonId);
        }
    }

    if (modal) {
        modal.style.display = 'flex';
        modal.classList.add('active', 'show');
    }

    const video = document.getElementById('faceEnrollVideo');
    Engine.startWebcam(video)
        .catch(err => {
            showEnrollError(err.message || 'Camera access error.');
        });
}

function onFaceEnrollPersonChange(personId) {
    const Engine = window.MDSJ_FaceEngine;
    if (!Engine) return;

    const preview = document.getElementById('faceEnrollPersonPreview');
    const nameEl = document.getElementById('faceEnrollPreviewName');
    const detEl = document.getElementById('faceEnrollPreviewDetails');
    const roleEl = document.getElementById('faceEnrollPreviewRole');

    if (!personId) {
        if (preview) preview.style.display = 'none';
        pendingEnrollmentPerson = null;
        return;
    }

    const person = Engine.resolvePersonFromDatabase(personId);
    if (person) {
        pendingEnrollmentPerson = person;
        if (nameEl) nameEl.textContent = person.name;
        if (detEl) detEl.textContent = `${person.details} • ID: ${person.identifier}`;
        if (roleEl) {
            roleEl.textContent = person.role;
            roleEl.className = 'role-badge ' + person.role.toLowerCase();
        }
        if (preview) preview.style.display = 'block';
    }
}

function captureAndAnalyzeEnrollmentFace() {
    const Engine = window.MDSJ_FaceEngine;
    if (!Engine) return;

    const video = document.getElementById('faceEnrollVideo');
    const canvas = document.getElementById('faceEnrollCanvas');
    const errBox = document.getElementById('faceEnrollErrorBox');
    const succBox = document.getElementById('faceEnrollSuccessBox');
    const saveBtn = document.getElementById('btnSaveFaceEnrollment');

    if (errBox) errBox.style.display = 'none';
    if (succBox) succBox.style.display = 'none';

    if (!pendingEnrollmentPerson) {
        showEnrollError('Please select a student, teacher, or faculty person from the dropdown first.');
        return;
    }

    if (!video || video.readyState < 2) {
        showEnrollError('Camera is not ready. Please wait for the video feed to load.');
        return;
    }

    Engine.captureVideoFrameToCanvas(video, canvas);

    try {
        const extraction = Engine.extractEmbeddingFromCanvas(canvas);

        // Check for collision against other already enrolled persons
        const enrollments = Engine.getEnrollments();
        const threshold = Engine.getConfidenceThreshold();
        const normId = String(pendingEnrollmentPerson.id).toLowerCase();

        for (let i = 0; i < enrollments.length; i++) {
            const existing = enrollments[i];
            if (String(existing.personId).toLowerCase() !== normId) {
                const sim = Engine.computeCosineSimilarity(extraction.embedding, existing.embedding);
                if (sim >= threshold) {
                    showEnrollError(`Biometric collision: This face strongly matches existing record "${existing.name}" (${existing.role}) at ${Math.round(sim * 100)}% confidence. A face cannot be enrolled under multiple records.`);
                    if (saveBtn) saveBtn.disabled = true;
                    return;
                }
            }
        }

        pendingEnrollmentEmbedding = extraction.embedding;
        if (succBox) {
            succBox.innerHTML = `<i class="fas fa-check-circle" style="margin-right:6px;"></i> Face detected and 128-d biometric descriptor verified for <strong>${escHtml(pendingEnrollmentPerson.name)}</strong>! Click "Save Biometrics" to finalize.`;
            succBox.style.display = 'block';
        }
        if (saveBtn) saveBtn.disabled = false;

    } catch (err) {
        pendingEnrollmentEmbedding = null;
        if (saveBtn) saveBtn.disabled = true;
        showEnrollError(err.message);
    }
}

function showEnrollError(msg) {
    const errBox = document.getElementById('faceEnrollErrorBox');
    const errText = document.getElementById('faceEnrollErrorText');
    if (errBox && errText) {
        errText.textContent = msg;
        errBox.style.display = 'block';
    }
}

function saveFaceEnrollmentSubmit() {
    if (guardAuditorReadOnly('saving facial biometrics')) return;
    const Engine = window.MDSJ_FaceEngine;
    if (!Engine || !pendingEnrollmentPerson || !pendingEnrollmentEmbedding) {
        showToast('Please capture and analyze a valid face before saving.', 'warning');
        return;
    }

    try {
        const enrolled = Engine.enrollPerson(pendingEnrollmentPerson, pendingEnrollmentEmbedding);
        closeFaceEnrollmentModal();
        refreshFaceRecognitionPage();
        showToast(`Facial biometrics enrolled successfully for ${enrolled.name} (${enrolled.role})!`, 'success');

        // Instant email notification to ADMIN_EMAIL via nodemailer
        sendNewDataEmailAlert({
            category: 'Biometric Face Recognition',
            action: 'Facial Biometrics Enrolled',
            title: `${enrolled.name} (${enrolled.role} - ${enrolled.identifier})`,
            details: {
                'Person Name': enrolled.name,
                'ID / LRN / Employee No': enrolled.identifier,
                'Role': enrolled.role,
                'Biometric Descriptor': '128-dimensional Normalized Face Vector (Securely Enrolled)',
                'Enrolled At': new Date().toISOString()
            }
        });
    } catch(err) {
        showEnrollError(err.message);
    }
}

function closeFaceEnrollmentModal() {
    const Engine = window.MDSJ_FaceEngine;
    const video = document.getElementById('faceEnrollVideo');
    if (Engine) Engine.stopWebcam(video);

    const modal = document.getElementById('faceEnrollModal');
    if (modal) {
        modal.style.display = 'none';
        modal.classList.remove('active', 'show');
    }
    pendingEnrollmentEmbedding = null;
    pendingEnrollmentPerson = null;
}

function openFaceTestModal() {
    const modal = document.getElementById('faceTestModal');
    if (modal) {
        modal.style.display = 'flex';
        modal.classList.add('active', 'show');
    }
    runInAppTests();
}

function closeFaceTestModal() {
    const modal = document.getElementById('faceTestModal');
    if (modal) {
        modal.style.display = 'none';
        modal.classList.remove('active', 'show');
    }
}

function runInAppTests() {
    const TestModule = window.MDSJ_FaceTests;
    if (!TestModule) {
        showToast('Test module not loaded.', 'error');
        return;
    }

    const container = document.getElementById('testSuitesContainer');
    if (container) container.innerHTML = '<div style="text-align:center; padding:20px;"><i class="fas fa-spinner fa-spin"></i> Executing automated biometric test suites...</div>';

    setTimeout(() => {
        const results = TestModule.runAllTests();

        const totEl = document.getElementById('testSummaryTotal');
        const passEl = document.getElementById('testSummaryPassed');
        const failEl = document.getElementById('testSummaryFailed');

        if (totEl) totEl.textContent = results.total;
        if (passEl) passEl.textContent = results.passed;
        if (failEl) failEl.textContent = results.failed;

        if (container) {
            container.innerHTML = results.suites.map(s => {
                const suitePassed = s.tests.every(t => t.passed);
                const icon = suitePassed ? '<i class="fas fa-check-circle" style="color:#16a34a;"></i>' : '<i class="fas fa-times-circle" style="color:#dc2626;"></i>';

                const items = s.tests.map(t => `
                    <div class="test-item-row ${t.passed ? 'pass' : 'fail'}">
                        <div>
                            <strong>${escHtml(t.name)}</strong>
                            ${t.error ? `<div style="color:#dc2626; font-size:0.75rem; margin-top:2px;">${escHtml(t.error)}</div>` : ''}
                        </div>
                        <span style="font-weight:700; font-size:0.75rem; color:${t.passed ? '#16a34a' : '#dc2626'};">
                            ${t.passed ? '✓ PASSED' : '✗ FAILED'}
                        </span>
                    </div>
                `).join('');

                return `
                    <div class="test-suite-box">
                        <div class="test-suite-title">${icon} ${escHtml(s.name)}</div>
                        ${items}
                    </div>
                `;
            }).join('');
        }

        refreshFaceRecognitionPage();
    }, 150);
}

function exportFaceLogsCSV() {
    const Engine = window.MDSJ_FaceEngine;
    if (!Engine) return;
    const logs = Engine.getAttendanceLogs();
    if (!logs || logs.length === 0) {
        showToast('No attendance logs to export.', 'info');
        return;
    }

    const headers = ['#', 'Timestamp', 'Date', 'Time', 'Person Name', 'ID / LRN / Emp No', 'Role', 'Action', 'Confidence (%)', 'Details'];
    const rows = logs.map((l, idx) => [
        idx + 1,
        `"${l.timestamp || ''}"`,
        `"${l.dateStr || ''}"`,
        `"${l.timeStr || ''}"`,
        `"${(l.name || '').replace(/"/g, '""')}"`,
        `"${(l.identifier || '').replace(/"/g, '""')}"`,
        `"${l.role || ''}"`,
        `"${l.action || ''}"`,
        `${l.confidence || 0}`,
        `"${(l.details || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `MDSJFI_Facial_Attendance_Logs_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast('Facial attendance logs exported as CSV.', 'success');
}

function printFaceLogs() {
    const Engine = window.MDSJ_FaceEngine;
    if (!Engine) return;
    const logs = Engine.getAttendanceLogs();
    const todayStr = new Date().toISOString().split('T')[0];
    const todayLogs = logs.filter(l => l.dateStr === todayStr);

    const printWin = window.open('', '_blank', 'width=900,height=750');
    if (!printWin) {
        window.print();
        return;
    }

    const nowStr = new Date().toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' });
    const rows = (todayLogs.length > 0 ? todayLogs : logs).map((l, idx) => `
        <tr>
            <td style="padding:7px; border:1px solid #cbd5e1; text-align:center;">${idx + 1}</td>
            <td style="padding:7px; border:1px solid #cbd5e1;">${l.dateStr} at ${l.timeStr}</td>
            <td style="padding:7px; border:1px solid #cbd5e1;"><strong>${escHtml(l.name)}</strong></td>
            <td style="padding:7px; border:1px solid #cbd5e1; font-family:monospace;">${escHtml(l.identifier)}</td>
            <td style="padding:7px; border:1px solid #cbd5e1; text-align:center;">${escHtml(l.role)}</td>
            <td style="padding:7px; border:1px solid #cbd5e1; text-align:center; font-weight:bold; color:${l.action === 'LOG_IN' ? '#15803d' : '#b91c1c'};">${l.action === 'LOG_IN' ? 'LOG IN' : 'LOG OUT'}</td>
            <td style="padding:7px; border:1px solid #cbd5e1; text-align:center;">${l.confidence}%</td>
        </tr>
    `).join('');

    printWin.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>MDSJFI - Official Facial Biometric Attendance Report</title>
            <style>
                body { font-family: Arial, sans-serif; margin: 25px; color: #1e293b; font-size: 12px; }
                .header { display: flex; align-items: center; justify-content: center; gap: 14px; border-bottom: 2px solid #0b2545; padding-bottom: 12px; margin-bottom: 18px; }
                .header h2 { margin: 0; color: #0b2545; font-size: 19px; }
                table { width: 100%; border-collapse: collapse; margin-top: 10px; }
                th { background: #0b2545; color: #fff; padding: 7px 8px; text-align: left; }
                .signatures { margin-top: 40px; display: flex; justify-content: space-between; }
                .sig-box { text-align: center; width: 44%; }
                .sig-line { border-top: 1.5px solid #000; margin-top: 40px; margin-bottom: 4px; }
                @media print {
                    @page { size: portrait; margin: 12mm; }
                    body { margin: 0; }
                }
            </style>
        </head>
        <body>
            <div class="header">
                <img src="school-logo.png" alt="MDSJFI Logo" style="height:65px; width:65px; object-fit:contain;" onerror="this.style.display='none'">
                <div style="text-align:center;">
                    <h2>MONTESSORI DE SAN JOSE FOUNDATION INC.</h2>
                    <p style="margin:2px 0 0 0; font-size:11px; color:#64748b;">0696 P. Burgos St., Brgy. Pag-asa, San Jose, Occidental Mindoro &bull; DepEd Recognized</p>
                    <h3 style="margin:6px 0 0 0; font-size:13px; color:#0b2545;">OFFICIAL FACIAL ATTENDANCE DAILY TIME RECORD</h3>
                    <p style="margin:2px 0 0 0; font-size:10.5px; color:#64748b;">Generated on: ${nowStr}</p>
                </div>
            </div>
            <table>
                <thead>
                    <tr>
                        <th style="width:30px; text-align:center;">#</th>
                        <th>Timestamp</th>
                        <th>Personnel / Learner Name</th>
                        <th>ID / LRN</th>
                        <th style="text-align:center;">Role</th>
                        <th style="text-align:center;">Action</th>
                        <th style="text-align:center;">Confidence</th>
                    </tr>
                </thead>
                <tbody>
                    ${rows || '<tr><td colspan="7" style="text-align:center; padding:15px;">No attendance entries recorded.</td></tr>'}
                </tbody>
            </table>
            <div class="signatures">
                <div class="sig-box">
                    <div class="sig-line"></div>
                    <div style="font-weight:bold;">CARRELLE B. COLEGADO</div>
                    <div style="font-size:10.5px; color:#475569;">Registrar / In-Charge, Accounting</div>
                </div>
                <div class="sig-box">
                    <div class="sig-line"></div>
                    <div style="font-weight:bold;">NIÑO ALOYSIUS B. COLEGADO</div>
                    <div style="font-size:10.5px; color:#475569;">School President</div>
                </div>
            </div>
        </body>
        </html>
    `);
    printWin.document.close();
    printWin.focus();
    setTimeout(() => {
        printWin.print();
    }, 350);
}

// Window exports for Facial Recognition Controller
window.refreshFaceRecognitionPage = refreshFaceRecognitionPage;
window.onConfidenceThresholdSliderChange = onConfidenceThresholdSliderChange;
window.switchFaceSubTab = switchFaceSubTab;
window.filterFaceLogsTable = filterFaceLogsTable;
window.filterFaceProfilesTable = filterFaceProfilesTable;
window.deleteEnrolledFaceProfile = deleteEnrolledFaceProfile;
window.openFaceScannerModal = openFaceScannerModal;
window.openLoginFaceScannerModal = openLoginFaceScannerModal;
window.closeFaceScannerModal = closeFaceScannerModal;
window.setFaceScannerMode = setFaceScannerMode;
window.switchScannerCamera = switchScannerCamera;
window.openFaceEnrollmentModal = openFaceEnrollmentModal;
window.onFaceEnrollPersonChange = onFaceEnrollPersonChange;
window.captureAndAnalyzeEnrollmentFace = captureAndAnalyzeEnrollmentFace;
window.saveFaceEnrollmentSubmit = saveFaceEnrollmentSubmit;
window.closeFaceEnrollmentModal = closeFaceEnrollmentModal;
window.openFaceTestModal = openFaceTestModal;
window.closeFaceTestModal = closeFaceTestModal;
window.runInAppTests = runInAppTests;
window.exportFaceLogsCSV = exportFaceLogsCSV;
window.printFaceLogs = printFaceLogs;

function openFaceEnrollmentForCurrentStudent() {
    if (window.currentViewId) {
        closeModal('viewModal');
        openFaceEnrollmentModal(window.currentViewId);
    }
}
window.openFaceEnrollmentForCurrentStudent = openFaceEnrollmentForCurrentStudent;

function openFaceEnrollmentForCurrentTeacher(empId) {
    if (!empId && typeof activeTeacherProfileEmp !== 'undefined' && activeTeacherProfileEmp) {
        empId = activeTeacherProfileEmp.id || activeTeacherProfileEmp.employeeNo;
    }
    if (typeof closeTeacherProfileModal === 'function') closeTeacherProfileModal();
    openFaceEnrollmentModal(empId);
}
window.openFaceEnrollmentForCurrentTeacher = openFaceEnrollmentForCurrentTeacher;


// Safe Table Action Click Delegation (Only targets rows without explicit inline onclick)
document.addEventListener('click', function(e) {
    const btn = e.target.closest('.actions-cell button, tr button.btn-icon');
    if (!btn) return;

    // If element already has an inline onclick, let browser execute it natively!
    if (btn.hasAttribute('onclick')) {
        return;
    }

    let action = btn.dataset.action;
    if (!action) {
        if (btn.classList.contains('view')) action = 'view';
        else if (btn.classList.contains('soa')) action = 'soa';
        else if (btn.classList.contains('edit')) action = 'edit';
        else if (btn.classList.contains('delete')) action = 'delete';
    }

    if (!action) return;

    let id = btn.dataset.id;
    if (!id) {
        const tr = btn.closest('tr');
        if (tr) id = tr.dataset.studentId || tr.dataset.id;
    }

    if (!id) return;

    e.preventDefault();
    if (action === 'view') viewStudent(id);
    else if (action === 'qr') openLearnerMobilePass(id);
    else if (action === 'soa') openSOAModal(id);
    else if (action === 'edit') editStudent(id);
    else if (action === 'delete') confirmDelete(id);
});

// ======================== PDF EXPORT SUITE ========================
function genericExportElementToPdf(elementId, defaultFilename, orientation = 'portrait', margin = [10, 10, 10, 10]) {
    const el = (typeof elementId === 'string') ? document.getElementById(elementId) : elementId;
    if (!el) {
        if (typeof showToast === 'function') showToast('Element to export was not found.', 'warning');
        return;
    }
    if (typeof html2pdf !== 'undefined') {
        const opt = {
            margin: margin,
            filename: (defaultFilename || 'MDSJFI_Export').replace(/[^a-z0-9_\-\.]/gi, '_') + '.pdf',
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2, useCORS: true, logging: false },
            jsPDF: { unit: 'mm', format: 'a4', orientation: orientation }
        };
        if (typeof showToast === 'function') showToast('Preparing PDF export...', 'info');
        html2pdf().set(opt).from(el).save().then(() => {
            if (typeof showToast === 'function') showToast('PDF downloaded successfully!', 'success');
        }).catch(err => {
            console.warn('html2pdf error, falling back to print:', err);
            window.print();
        });
    } else {
        window.print();
    }
}
window.genericExportElementToPdf = genericExportElementToPdf;

function exportActiveProfilePdf() {
    const modalContent = document.querySelector('#viewModal .modal-content') || document.getElementById('viewModal');
    const name = document.getElementById('viewFullName')?.textContent || 'Learner_Profile';
    genericExportElementToPdf(modalContent, `MDSJFI_Profile_${name}`, 'portrait', [8, 8, 8, 8]);
}
window.exportActiveProfilePdf = exportActiveProfilePdf;

function exportSOAToPdf() {
    if (typeof printSOAModal === 'function') {
        printSOAModal();
    }
}
window.exportSOAToPdf = exportSOAToPdf;

function exportClearanceRosterPdf() {
    if (typeof printClearanceRoster === 'function') {
        printClearanceRoster();
    }
}
window.exportClearanceRosterPdf = exportClearanceRosterPdf;

function exportCashFlowVoucherPdf() {
    const vcfModal = document.querySelector('#viewCashFlowModal .modal-content') || document.getElementById('viewCashFlowModal');
    const ref = document.getElementById('vcfRefNo')?.textContent || 'Voucher';
    genericExportElementToPdf(vcfModal, `MDSJFI_Voucher_${ref}`, 'portrait', [8, 8, 8, 8]);
}
window.exportCashFlowVoucherPdf = exportCashFlowVoucherPdf;

function exportCashFlowReportPdf() {
    if (typeof printCashFlowReport === 'function') {
        printCashFlowReport();
    }
}
window.exportCashFlowReportPdf = exportCashFlowReportPdf;

function exportPayrollSummaryPdf() {
    if (typeof printPayrollSummaryReport === 'function') {
        printPayrollSummaryReport();
    }
}
window.exportPayrollSummaryPdf = exportPayrollSummaryPdf;

// ======================== SESSION PERSISTENCE ========================
// Session is stored in sessionStorage (preserved across browser refresh F5, but purposely closing the window clears the session so reopening starts at the login screen). Explicit logout is handled via handleLogout.

// ======================== BOOT ========================
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}


// ======================== IN-APP & EMAIL NOTIFICATION SYSTEM + ONLINE PRESENCE ========================

let mdsjNotificationsList = [];
let mdsjKnownUnreadIds = new Set();
let mdsjNotificationsInitialized = false;
let mdsjNotificationPollTimer = null;
let mdsjPresenceHeartbeatTimer = null;
let mdsjOnlineUsersRefreshTimer = null;
let mdsjOnlineUsersCache = [];
let mdsjSelectedOnlineRecipients = new Set();
let mdsjPresenceLoginAt = Date.now();

function getAuthApiHeaders() {
    const u = (typeof getCurrentUser === 'function') ? getCurrentUser() : null;
    if (!u) return { 'Content-Type': 'application/json' };
    return {
        'Content-Type': 'application/json',
        'x-mdsj-user-id': String(u.id || u.username || ''),
        'x-mdsj-username': String(u.username || u.id || ''),
        'x-mdsj-role': String(u.role || ''),
        'x-mdsj-display-name': String(u.displayName || u.username || ''),
        'x-mdsj-email': String(u.email || '')
    };
}

function toggleActionMenuDropdown(event) {
    if (event) {
        if (typeof event.preventDefault === 'function') event.preventDefault();
        if (typeof event.stopPropagation === 'function') event.stopPropagation();
    }
    if (typeof isAdmin !== 'function' || !isAdmin()) return;
    const dd = document.getElementById('navActionDropdown');
    const toggle = document.getElementById('btnActionMenuToggle');
    if (!dd) return;
    const nextOpen = !dd.classList.contains('open');
    dd.classList.toggle('open', nextOpen);
    if (toggle) toggle.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
}
window.toggleActionMenuDropdown = toggleActionMenuDropdown;

function applyAdminActionTabVisibility() {
    const adminActive = typeof isAdmin === 'function' && isAdmin();
    const actionNav = document.getElementById('navActionDropdown');
    if (actionNav) {
        actionNav.style.display = adminActive ? '' : 'none';
    }
    const exportBtn = document.getElementById('btnExportFullBackup');
    if (exportBtn) {
        exportBtn.style.display = adminActive ? '' : 'none';
    }
    const importBtn = document.getElementById('btnImportFullBackup');
    if (importBtn) {
        importBtn.style.display = adminActive ? '' : 'none';
    }
    const onlineSection = document.getElementById('page-online-users');
    if (onlineSection && !adminActive) {
        onlineSection.classList.remove('active');
        onlineSection.style.display = 'none';
    } else if (onlineSection && adminActive) {
        onlineSection.style.display = '';
    }
}
window.applyAdminActionTabVisibility = applyAdminActionTabVisibility;

function formatRelativeTime(ts) {
    const t = Number(ts || 0);
    if (!t) return '—';
    const diffSec = Math.max(0, Math.floor((Date.now() - t) / 1000));
    if (diffSec < 45) return 'Just now';
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr}h ago`;
    return new Date(t).toLocaleString('en-PH', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}

function formatShortClockTime(ts) {
    const t = Number(ts || 0);
    if (!t) return '—';
    return new Date(t).toLocaleString('en-PH', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}

async function sendPresenceHeartbeat(action = 'heartbeat') {
    const u = (typeof getCurrentUser === 'function') ? getCurrentUser() : null;
    if (!u || !u.username) return;
    if (typeof fetch !== 'function' || !window.location || !window.location.protocol.startsWith('http')) return;
    const origin = (typeof getAppOrigin === 'function') ? getAppOrigin() : '';
    const endpoint = (origin || '') + '/api/presence?_ts=' + Date.now();
    try {
        await fetch(endpoint, {
            method: 'POST',
            cache: 'no-store',
            keepalive: action === 'logout',
            headers: getAuthApiHeaders(),
            body: JSON.stringify({
                action,
                loginAt: mdsjPresenceLoginAt,
                user: {
                    id: u.id || u.username,
                    username: u.username,
                    displayName: u.displayName || u.username,
                    email: u.email || '',
                    role: u.role || 'User',
                    department: u.department || ''
                }
            })
        });
    } catch (e) {}
}

function notifyPresenceLogout() {
    sendPresenceHeartbeat('logout');
    if (mdsjPresenceHeartbeatTimer) {
        clearInterval(mdsjPresenceHeartbeatTimer);
        mdsjPresenceHeartbeatTimer = null;
    }
    if (mdsjNotificationPollTimer) {
        clearInterval(mdsjNotificationPollTimer);
        mdsjNotificationPollTimer = null;
    }
    if (mdsjOnlineUsersRefreshTimer) {
        clearInterval(mdsjOnlineUsersRefreshTimer);
        mdsjOnlineUsersRefreshTimer = null;
    }
}
window.notifyPresenceLogout = notifyPresenceLogout;

function updateNotificationBadges(unreadCount) {
    const count = Number(unreadCount || 0);
    const desktopBadge = document.getElementById('notificationUnreadBadge');
    const mobileBadge = document.getElementById('mobileNotificationUnreadBadge');
    const panelCount = document.getElementById('notificationPanelCount');
    [desktopBadge, mobileBadge].forEach(el => {
        if (!el) return;
        if (count > 0) {
            el.textContent = count > 99 ? '99+' : String(count);
            el.style.display = 'inline-block';
        } else {
            el.style.display = 'none';
        }
    });
    if (panelCount) {
        if (count > 0) {
            panelCount.textContent = String(count);
            panelCount.style.display = 'inline-block';
        } else {
            panelCount.style.display = 'none';
        }
    }
}

function renderNotificationDropdownList() {
    const listEl = document.getElementById('notificationDropdownList');
    if (!listEl) return;
    if (!Array.isArray(mdsjNotificationsList) || mdsjNotificationsList.length === 0) {
        listEl.innerHTML = `
            <div class="notif-empty-state">
                <i class="far fa-bell-slash"></i>
                <p>No notifications yet</p>
            </div>`;
        return;
    }

    listEl.innerHTML = mdsjNotificationsList.map(n => {
        const typeKey = ['info', 'reminder', 'urgent'].includes(String(n.type || '').toLowerCase())
            ? String(n.type).toLowerCase()
            : 'info';
        const typeLabel = typeKey === 'urgent' ? 'Urgent' : (typeKey === 'reminder' ? 'Reminder' : 'Info');
        const readCls = n.isRead ? 'read' : 'unread';
        return `
            <div class="notif-item ${readCls}" onclick="markNotificationRead('${escapeHtml(n.id)}')">
                <div class="notif-item-top">
                    <span class="notif-type-badge ${typeKey}">${typeLabel}</span>
                    <span class="notif-item-time">${escapeHtml(formatRelativeTime(n.createdAt))}</span>
                </div>
                <div class="notif-item-title">
                    ${!n.isRead ? '<span class="notif-unread-dot" title="Unread"></span>' : ''}
                    <span>${escapeHtml(n.title)}</span>
                </div>
                <div class="notif-item-body">${escapeHtml(n.message)}</div>
                <div class="notif-item-meta">From: ${escapeHtml(n.senderName || 'Administration')}</div>
            </div>`;
    }).join('');
}

async function fetchMyNotifications(options = {}) {
    const u = (typeof getCurrentUser === 'function') ? getCurrentUser() : null;
    if (!u || !u.username) return;
    if (typeof fetch !== 'function' || !window.location || !window.location.protocol.startsWith('http')) return;

    const origin = (typeof getAppOrigin === 'function') ? getAppOrigin() : '';
    const endpoint = (origin || '') + '/api/notifications?_ts=' + Date.now();
    try {
        const resp = await fetch(endpoint, {
            method: 'GET',
            cache: 'no-store',
            headers: getAuthApiHeaders()
        });
        if (!resp.ok) return;
        const data = await resp.json();
        if (!data || !data.ok) return;

        const incoming = Array.isArray(data.notifications) ? data.notifications : [];
        const newUnreads = incoming.filter(n => !n.isRead && !mdsjKnownUnreadIds.has(n.id));
        if (options.showUnreadToastOnLogin && (data.unreadCount || 0) > 0 && typeof showToast === 'function') {
            showToast(`You have ${data.unreadCount} unread notification(s). Click the bell icon to view.`, 'info');
        } else if (mdsjNotificationsInitialized && newUnreads.length > 0 && typeof showToast === 'function' && !options.silent) {
            const latest = newUnreads[0];
            showToast(`New notification: ${latest.title}`, latest.type === 'urgent' ? 'warning' : 'info');
        }
        mdsjNotificationsList = incoming;
        mdsjKnownUnreadIds = new Set(incoming.filter(n => !n.isRead).map(n => n.id));
        mdsjNotificationsInitialized = true;

        updateNotificationBadges(data.unreadCount || 0);
        renderNotificationDropdownList();
    } catch (e) {}
}
window.fetchMyNotifications = fetchMyNotifications;

function toggleNotificationDropdown(event) {
    if (event) {
        if (typeof event.preventDefault === 'function') event.preventDefault();
        if (typeof event.stopPropagation === 'function') event.stopPropagation();
    }
    const panel = document.getElementById('notificationDropdownPanel');
    const btn = document.getElementById('notificationBellBtn');
    if (!panel) return;
    const isOpen = panel.classList.contains('open');
    if (!isOpen) {
        try { if (typeof closeUserProfileDropdown === 'function') closeUserProfileDropdown(); } catch (e) {}
        panel.classList.add('open');
        if (btn) btn.setAttribute('aria-expanded', 'true');
        fetchMyNotifications({ silent: true });
    } else {
        panel.classList.remove('open');
        if (btn) btn.setAttribute('aria-expanded', 'false');
    }
}
window.toggleNotificationDropdown = toggleNotificationDropdown;

async function markNotificationRead(notifId) {
    if (!notifId) return;
    const target = mdsjNotificationsList.find(n => n.id === notifId);
    if (target && !target.isRead) {
        target.isRead = true;
        target.readAt = Date.now();
        updateNotificationBadges(mdsjNotificationsList.filter(n => !n.isRead).length);
        renderNotificationDropdownList();
    }
    try {
        const origin = (typeof getAppOrigin === 'function') ? getAppOrigin() : '';
        await fetch((origin || '') + '/api/notifications', {
            method: 'PATCH',
            cache: 'no-store',
            headers: getAuthApiHeaders(),
            body: JSON.stringify({ action: 'mark_read', id: notifId })
        });
    } catch (e) {}
}
window.markNotificationRead = markNotificationRead;

async function markAllNotificationsRead() {
    const hasUnread = mdsjNotificationsList.some(n => !n.isRead);
    if (!hasUnread) return;
    mdsjNotificationsList = mdsjNotificationsList.map(n => ({ ...n, isRead: true, readAt: n.readAt || Date.now() }));
    updateNotificationBadges(0);
    renderNotificationDropdownList();
    try {
        const origin = (typeof getAppOrigin === 'function') ? getAppOrigin() : '';
        await fetch((origin || '') + '/api/notifications', {
            method: 'PATCH',
            cache: 'no-store',
            headers: getAuthApiHeaders(),
            body: JSON.stringify({ action: 'mark_all_read' })
        });
        if (typeof showToast === 'function') showToast('All notifications marked as read.', 'success');
    } catch (e) {}
}
window.markAllNotificationsRead = markAllNotificationsRead;

async function deleteAllNotifications() {
    if (!Array.isArray(mdsjNotificationsList) || mdsjNotificationsList.length === 0) {
        if (typeof showToast === 'function') showToast('No notifications to delete.', 'info');
        return;
    }
    if (!confirm('Are you sure you want to delete all notifications?')) return;

    mdsjNotificationsList = [];
    mdsjKnownUnreadIds.clear();
    updateNotificationBadges(0);
    renderNotificationDropdownList();
    try {
        const origin = (typeof getAppOrigin === 'function') ? getAppOrigin() : '';
        await fetch((origin || '') + '/api/notifications', {
            method: 'DELETE',
            cache: 'no-store',
            headers: getAuthApiHeaders()
        });
        if (typeof showToast === 'function') showToast('All notifications deleted.', 'success');
    } catch (e) {
        if (typeof showToast === 'function') showToast('Failed to delete notifications from server.', 'error');
    }
}
window.deleteAllNotifications = deleteAllNotifications;

function initNotificationsAndPresence() {
    const u = (typeof getCurrentUser === 'function') ? getCurrentUser() : null;
    if (!u || !u.username) return;
    mdsjPresenceLoginAt = mdsjPresenceLoginAt || Date.now();
    applyAdminActionTabVisibility();

    sendPresenceHeartbeat('heartbeat');
    fetchMyNotifications({ silent: true, showUnreadToastOnLogin: true });

    if (!mdsjPresenceHeartbeatTimer) {
        mdsjPresenceHeartbeatTimer = setInterval(() => {
            if (typeof getCurrentUser === 'function' && getCurrentUser()) {
                sendPresenceHeartbeat('heartbeat');
            }
        }, 20000);
    }

    if (!mdsjNotificationPollTimer) {
        mdsjNotificationPollTimer = setInterval(() => {
            fetchMyNotifications();
        }, 8000);
    }

    if (!window._mdsjNotifGlobalListenersBound) {
        window._mdsjNotifGlobalListenersBound = true;
        document.addEventListener('click', (e) => {
            const wrap = document.getElementById('notificationBellWrap');
            const mobBtn = document.getElementById('mobileNotificationBellBtn');
            const panel = document.getElementById('notificationDropdownPanel');
            if (panel && panel.classList.contains('open')) {
                const insideWrap = wrap && wrap.contains(e.target);
                const insideMob = mobBtn && mobBtn.contains(e.target);
                if (!insideWrap && !insideMob) {
                    panel.classList.remove('open');
                    const btn = document.getElementById('notificationBellBtn');
                    if (btn) btn.setAttribute('aria-expanded', 'false');
                }
            }
        });
        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible' && getCurrentUser()) {
                sendPresenceHeartbeat('heartbeat');
                fetchMyNotifications();
            }
        });
    }
}
window.initNotificationsAndPresence = initNotificationsAndPresence;

// ======================== ADMIN ONLINE USERS SUB-TAB & COMPOSER ========================

function getAllUsersMergedWithPresence() {
    const onlineByKey = new Map();
    (Array.isArray(mdsjOnlineUsersCache) ? mdsjOnlineUsersCache : []).forEach(u => {
        const key = String(u.username || u.userId || '').trim().toLowerCase();
        if (key) onlineByKey.set(key, u);
    });

    const empList = (typeof getPayrollEmployees === 'function') ? getPayrollEmployees() : [];
    const mergedMap = new Map();

    (Array.isArray(USERS) ? USERS : []).forEach(u => {
        const key = String(u.username || u.id || '').trim().toLowerCase();
        if (!key) return;
        const empMatch = empList.find(e =>
            (u.empId && e.id && String(e.id).toLowerCase() === String(u.empId).toLowerCase()) ||
            (u.employeeNo && e.employeeNo && String(e.employeeNo).toLowerCase() === String(u.employeeNo).toLowerCase())
        );
        const onlineRec = onlineByKey.get(key);
        mergedMap.set(key, {
            userId: u.id || u.username,
            username: u.username,
            displayName: (empMatch && empMatch.name) || u.displayName || u.username,
            email: (empMatch && empMatch.email) || u.email || '',
            role: (empMatch && empMatch.position) || u.role || 'User',
            department: (empMatch && empMatch.department) || u.department || '',
            isOnline: Boolean(onlineRec),
            loginAt: onlineRec ? onlineRec.loginAt : null,
            lastActiveAt: onlineRec ? onlineRec.lastActiveAt : null
        });
    });

    onlineByKey.forEach((onlineRec, key) => {
        if (!mergedMap.has(key)) {
            mergedMap.set(key, {
                userId: onlineRec.userId || onlineRec.username,
                username: onlineRec.username,
                displayName: onlineRec.displayName || onlineRec.username,
                email: onlineRec.email || '',
                role: onlineRec.role || 'User',
                department: onlineRec.department || '',
                isOnline: true,
                loginAt: onlineRec.loginAt || null,
                lastActiveAt: onlineRec.lastActiveAt || null
            });
        }
    });

    return Array.from(mergedMap.values()).sort((a, b) => {
        if (a.isOnline !== b.isOnline) return a.isOnline ? -1 : 1;
        if (a.isOnline && b.isOnline) return Number(b.lastActiveAt || 0) - Number(a.lastActiveAt || 0);
        return String(a.displayName || '').localeCompare(String(b.displayName || ''));
    });
}

function getFilteredUsersForOnlineTab() {
    const allUsers = getAllUsersMergedWithPresence();
    const q = String(document.getElementById('onlineUsersSearchInput')?.value || '').trim().toLowerCase();
    const statusFilter = String(document.getElementById('onlineUsersStatusFilter')?.value || 'all').toLowerCase();
    return allUsers.filter(u => {
        if (statusFilter === 'online' && !u.isOnline) return false;
        if (statusFilter === 'offline' && u.isOnline) return false;
        if (!q) return true;
        return [u.displayName, u.username, u.email, u.role, u.department].some(v => String(v || '').toLowerCase().includes(q));
    });
}

function updateComposerSelectedBadge() {
    const badge = document.getElementById('composerSelectedCountBadge');
    if (badge) {
        badge.textContent = `${mdsjSelectedOnlineRecipients.size} selected`;
    }
    const selectAllCb = document.getElementById('onlineSelectAllCheckbox');
    const visibleUsers = getFilteredUsersForOnlineTab();
    if (selectAllCb && visibleUsers.length > 0) {
        const allSelected = visibleUsers.every(u => mdsjSelectedOnlineRecipients.has(String(u.username || u.userId).toLowerCase()));
        selectAllCb.checked = allSelected;
    } else if (selectAllCb) {
        selectAllCb.checked = false;
    }
}

function toggleOnlineRecipientSelection(userKey, checked) {
    const key = String(userKey || '').trim().toLowerCase();
    if (!key) return;
    if (checked) mdsjSelectedOnlineRecipients.add(key);
    else mdsjSelectedOnlineRecipients.delete(key);
    updateComposerSelectedBadge();
}
window.toggleOnlineRecipientSelection = toggleOnlineRecipientSelection;

function toggleSelectAllOnlineUsers(checked) {
    if (typeof isAdmin !== 'function' || !isAdmin()) return;
    const visibleUsers = getFilteredUsersForOnlineTab();
    if (checked) {
        visibleUsers.forEach(u => {
            const key = String(u.username || u.userId || '').trim().toLowerCase();
            if (key) mdsjSelectedOnlineRecipients.add(key);
        });
    } else {
        visibleUsers.forEach(u => {
            const key = String(u.username || u.userId || '').trim().toLowerCase();
            if (key) mdsjSelectedOnlineRecipients.delete(key);
        });
    }
    renderOnlineUsersList();
}
window.toggleSelectAllOnlineUsers = toggleSelectAllOnlineUsers;

function renderOnlineUsersList() {
    const tbody = document.getElementById('onlineUsersTableBody');
    const countText = document.getElementById('onlineUsersCountText');
    if (!tbody) return;

    if (typeof isAdmin !== 'function' || !isAdmin()) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:28px; color:#dc2626; font-weight:600;">Access Restricted: Administrator account required.</td></tr>`;
        return;
    }

    const allUsers = getAllUsersMergedWithPresence();
    const onlineCount = allUsers.filter(u => u.isOnline).length;
    const filtered = getFilteredUsersForOnlineTab();

    if (countText) {
        countText.textContent = `${onlineCount} Online • ${allUsers.length} Total`;
    }

    if (filtered.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align:center; padding:34px 16px; color:#64748b;">
                    <i class="fas fa-user-clock" style="font-size:1.6rem; color:#cbd5e1; display:block; margin-bottom:8px;"></i>
                    No matching users found.
                </td>
            </tr>`;
        updateComposerSelectedBadge();
        return;
    }

    const grantsMap = getUserGrantsMap();

    tbody.innerHTML = filtered.map(u => {
        const key = String(u.username || u.userId || '').trim().toLowerCase();
        const isChecked = mdsjSelectedOnlineRecipients.has(key);
        const emailMissing = !u.email;
        const isAdminAccount = key === 'admin' || String(u.role || '').toLowerCase().includes('president');
        const grant = grantsMap[key] || { accessMode: 'default', showHiddenTabs: false };
        const grantSummary = grant.accessMode === 'edit_all'
            ? '<span style="display:inline-block; margin-bottom:4px; font-size:0.68rem; font-weight:700; color:#15803d; background:#dcfce7; padding:2px 6px; border-radius:999px;">Edit &amp; View All</span><br>'
            : (grant.accessMode === 'view_all'
                ? '<span style="display:inline-block; margin-bottom:4px; font-size:0.68rem; font-weight:700; color:#0369a1; background:#e0f2fe; padding:2px 6px; border-radius:999px;">View All Tabs</span><br>'
                : (grant.showHiddenTabs
                    ? '<span style="display:inline-block; margin-bottom:4px; font-size:0.68rem; font-weight:700; color:#b45309; background:#fef3c7; padding:2px 6px; border-radius:999px;">Hidden Tabs Shown</span><br>'
                    : ''));
        const grantsCell = isAdminAccount
            ? '<span style="font-size:0.72rem; font-weight:700; color:#1d4ed8; background:#eff6ff; padding:3px 8px; border-radius:999px;">Full Admin</span>'
            : `${grantSummary}<button type="button" class="btn-sm btn-secondary" onclick="openUserActionGrantsModal('${escapeHtml(key)}', '${escapeHtml(u.displayName || u.username)}')" style="padding:4px 8px; font-size:0.72rem; background:#f8fafc; color:#0f172a; border:1px solid #cbd5e1; border-radius:6px; cursor:pointer; white-space:nowrap;"><i class="fas fa-user-shield" style="color:#2563eb;"></i> Action Grants</button>`;

        const statusPill = u.isOnline
            ? `<span class="online-status-pill"><span class="online-status-pill-dot"></span> Online</span>`
            : `<span class="offline-status-pill"><span class="offline-status-pill-dot"></span> Offline</span>`;
        return `
            <tr>
                <td style="text-align:center;">
                    <input type="checkbox" ${isChecked ? 'checked' : ''} onchange="toggleOnlineRecipientSelection('${escapeHtml(key)}', this.checked)" aria-label="Select ${escapeHtml(u.displayName || u.username)}">
                </td>
                <td>
                    <div class="online-user-cell-flex">
                        ${statusPill}
                        <div class="online-user-name-block">
                            <div class="online-user-fullname">${escapeHtml(u.displayName || u.username)}</div>
                            <div style="font-size:0.72rem; color:#64748b;">@${escapeHtml(u.username)}</div>
                        </div>
                    </div>
                </td>
                <td style="color:${emailMissing ? '#b45309' : '#1e293b'};" title="${emailMissing ? 'No email address' : escapeHtml(u.email)}">
                    ${emailMissing ? '<i class="fas fa-exclamation-triangle"></i> No email' : `<span class="online-user-email-text">${escapeHtml(u.email)}</span>`}
                </td>
                <td><span class="online-role-badge">${escapeHtml(u.role || 'User')}</span></td>
                <td style="color:#475569;">${u.isOnline ? escapeHtml(formatShortClockTime(u.loginAt)) : 'Logged out'}</td>
                <td style="color:${u.isOnline ? '#15803d' : '#64748b'}; font-weight:600;">${u.isOnline ? escapeHtml(formatRelativeTime(u.lastActiveAt)) : 'Offline'}</td>
                <td style="text-align:center;">${grantsCell}</td>
            </tr>`;
    }).join('');

    updateComposerSelectedBadge();
}
window.renderOnlineUsersList = renderOnlineUsersList;

async function fetchOnlineUsers(options = {}) {
    if (typeof isAdmin !== 'function' || !isAdmin()) return;
    const btn = document.getElementById('btnRefreshOnlineUsers');
    if (options.manual && btn) {
        btn.disabled = true;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Refreshing...';
    }
    try {
        const origin = (typeof getAppOrigin === 'function') ? getAppOrigin() : '';
        const resp = await fetch((origin || '') + '/api/presence?_ts=' + Date.now(), {
            method: 'GET',
            cache: 'no-store',
            headers: getAuthApiHeaders()
        });
        const data = await resp.json();
        if (resp.ok && data && data.ok) {
            mdsjOnlineUsersCache = Array.isArray(data.users) ? data.users : [];
            renderOnlineUsersList();
        } else if (options.manual && typeof showToast === 'function') {
            showToast((data && data.error) || 'Failed to load online users.', 'error');
        }
    } catch (e) {
        if (options.manual && typeof showToast === 'function') {
            showToast('Network error loading online users.', 'error');
        }
    } finally {
        if (options.manual && btn) {
            btn.disabled = false;
            btn.innerHTML = '<i class="fas fa-sync-alt"></i> Refresh';
        }
    }
}
window.fetchOnlineUsers = fetchOnlineUsers;

function refreshOnlineUsersPage() {
    if (typeof isAdmin !== 'function' || !isAdmin()) {
        navigateTo('dashboard');
        return;
    }
    sendPresenceHeartbeat('heartbeat').then(() => fetchOnlineUsers());
    if (!mdsjOnlineUsersRefreshTimer) {
        mdsjOnlineUsersRefreshTimer = setInterval(() => {
            const pageEl = document.getElementById('page-online-users');
            if (pageEl && pageEl.classList.contains('active') && isAdmin()) {
                fetchOnlineUsers();
            }
        }, 5000);
    }
}
window.refreshOnlineUsersPage = refreshOnlineUsersPage;

async function submitAdminNotification(event) {
    if (event) event.preventDefault();
    if (typeof isAdmin !== 'function' || !isAdmin()) {
        if (typeof showToast === 'function') showToast('Access Restricted: Admin role required.', 'error');
        return;
    }

    const titleEl = document.getElementById('notifTitleInput');
    const typeEl = document.getElementById('notifTypeSelect');
    const msgEl = document.getElementById('notifMessageInput');
    const btn = document.getElementById('btnSendAdminNotification');
    const feedbackEl = document.getElementById('notifComposerFeedback');

    const title = String(titleEl?.value || '').trim();
    const type = String(typeEl?.value || 'info').trim();
    const message = String(msgEl?.value || '').trim();

    const allUsers = getAllUsersMergedWithPresence();
    const selectedRecipients = allUsers.filter(u =>
        mdsjSelectedOnlineRecipients.has(String(u.username || u.userId || '').trim().toLowerCase())
    );

    if (selectedRecipients.length === 0) {
        if (typeof showToast === 'function') showToast('Please select at least one user recipient.', 'warning');
        return;
    }
    if (!title || !message) {
        if (typeof showToast === 'function') showToast('Please enter both a Title and Message.', 'warning');
        return;
    }

    if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending In-App & Email...';
    }
    if (feedbackEl) feedbackEl.style.display = 'none';

    try {
        const origin = (typeof getAppOrigin === 'function') ? getAppOrigin() : '';
        const resp = await fetch((origin || '') + '/api/notifications', {
            method: 'POST',
            cache: 'no-store',
            headers: getAuthApiHeaders(),
            body: JSON.stringify({
                title,
                message,
                type,
                recipients: selectedRecipients
            })
        });
        const data = await resp.json();
        if (!resp.ok || !data || !data.ok) {
            throw new Error((data && data.error) || 'Failed to send notification.');
        }

        const es = data.emailSummary || {};
        const sentCount = Number(es.sentCount || 0);
        const failedCount = Number(es.failedCount || 0);
        const skippedCount = Number(es.skippedCount || 0);

        let summaryMsg = `Notification sent in-app to ${data.createdCount} user(s) and emailed to ${sentCount} user(s).`;
        if (failedCount > 0 || skippedCount > 0) {
            summaryMsg += ` (${failedCount} email failed, ${skippedCount} missing/skipped email)`;
        }

        if (feedbackEl) {
            feedbackEl.style.display = 'block';
            feedbackEl.style.background = (failedCount > 0) ? '#fef3c7' : '#dcfce7';
            feedbackEl.style.color = (failedCount > 0) ? '#92400e' : '#15803d';
            feedbackEl.style.border = (failedCount > 0) ? '1px solid #fde68a' : '1px solid #bbf7d0';
            feedbackEl.textContent = summaryMsg;
        }
        if (typeof showToast === 'function') {
            showToast(summaryMsg, failedCount > 0 ? 'warning' : 'success');
        }

        if (titleEl) titleEl.value = '';
        if (msgEl) msgEl.value = '';
        fetchMyNotifications({ silent: true });
    } catch (err) {
        if (feedbackEl) {
            feedbackEl.style.display = 'block';
            feedbackEl.style.background = '#fee2e2';
            feedbackEl.style.color = '#b91c1c';
            feedbackEl.style.border = '1px solid #fecaca';
            feedbackEl.textContent = err.message || 'Failed to send notification.';
        }
        if (typeof showToast === 'function') showToast(err.message || 'Failed to send notification.', 'error');
    } finally {
        if (btn) {
            btn.disabled = false;
            btn.innerHTML = '<i class="fas fa-paper-plane"></i> Send In-App &amp; Email Notification';
        }
    }
}
window.submitAdminNotification = submitAdminNotification;


// ======================== ADMIN ACTION GRANTS PER USER ========================

const USER_GRANTS_KEY = 'mdsj_user_grants';

function getUserGrantsMap() {
    try {
        const raw = localStorage.getItem(USER_GRANTS_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed;
        }
    } catch (e) {}
    return {};
}
window.getUserGrantsMap = getUserGrantsMap;

function saveUserGrantsMap(mapObj, options = {}) {
    try {
        localStorage.setItem(USER_GRANTS_KEY, JSON.stringify(mapObj || {}));
        if (typeof pushAppStateToCloud === 'function' && (!options || options.syncToCloud !== false)) {
            pushAppStateToCloud('user_grants', mapObj || {}, Boolean(options && options.immediate));
        }
    } catch (e) {
        console.error('Error saving user grants:', e);
    }
}

function getCurrentUserActionGrant() {
    const u = (typeof getCurrentUser === 'function') ? getCurrentUser() : null;
    if (!u || !u.username) return null;
    const key = String(u.username || '').trim().toLowerCase();
    const map = getUserGrantsMap();
    return map[key] || null;
}

function canCurrentUserEditAllTabs() {
    const g = getCurrentUserActionGrant();
    return Boolean(g && g.accessMode === 'edit_all');
}
window.canCurrentUserEditAllTabs = canCurrentUserEditAllTabs;

function canCurrentUserViewAllTabs() {
    const g = getCurrentUserActionGrant();
    return Boolean(g && g.accessMode === 'view_all');
}
window.canCurrentUserViewAllTabs = canCurrentUserViewAllTabs;

function canCurrentUserShowHiddenTabs() {
    const g = getCurrentUserActionGrant();
    return Boolean(g && (g.showHiddenTabs || g.accessMode === 'view_all' || g.accessMode === 'edit_all'));
}
window.canCurrentUserShowHiddenTabs = canCurrentUserShowHiddenTabs;

function applyUserActionGrantsUI() {
    const editAll = canCurrentUserEditAllTabs();
    const showHidden = canCurrentUserShowHiddenTabs();
    const viewAll = canCurrentUserViewAllTabs();

    if (editAll) {
        document.body.classList.remove('role-teacher', 'role-auditor');
        document.documentElement.classList.remove('role-teacher', 'role-auditor');
        document.body.classList.add('grant-edit-all', 'grant-show-hidden-tabs');
    } else {
        document.body.classList.remove('grant-edit-all');
        document.body.classList.toggle('grant-show-hidden-tabs', showHidden);
        if (viewAll) {
            document.body.classList.add('role-auditor');
            document.documentElement.classList.add('role-auditor');
        }
    }
    try { if (typeof applyAuditorReadOnlyUI === 'function') applyAuditorReadOnlyUI(); } catch (e) {}
}
window.applyUserActionGrantsUI = applyUserActionGrantsUI;

function openUserActionGrantsModal(usernameKey, displayName) {
    if (typeof isAdmin !== 'function' || !isAdmin()) {
        showToast('Access Restricted: Administrator account required.', 'warning');
        return;
    }
    const key = String(usernameKey || '').trim().toLowerCase();
    if (!key) return;
    const map = getUserGrantsMap();
    const current = map[key] || { accessMode: 'default', showHiddenTabs: false };

    const targetInput = document.getElementById('actionGrantsTargetUsername');
    const labelEl = document.getElementById('actionGrantsTargetUserLabel');
    const modeEl = document.getElementById('actionGrantsAccessMode');
    const hiddenEl = document.getElementById('actionGrantsShowHiddenTabs');
    const modal = document.getElementById('userActionGrantsModal');

    if (targetInput) targetInput.value = key;
    if (labelEl) labelEl.textContent = `${displayName || key} (@${key})`;
    if (modeEl) modeEl.value = current.accessMode || 'default';
    if (hiddenEl) hiddenEl.checked = Boolean(current.showHiddenTabs || current.accessMode === 'view_all' || current.accessMode === 'edit_all');
    if (modal) modal.style.display = 'flex';
}
window.openUserActionGrantsModal = openUserActionGrantsModal;

function closeUserActionGrantsModal() {
    const modal = document.getElementById('userActionGrantsModal');
    if (modal) modal.style.display = 'none';
}
window.closeUserActionGrantsModal = closeUserActionGrantsModal;

function saveUserActionGrantsModal() {
    if (typeof isAdmin !== 'function' || !isAdmin()) return;
    const key = String(document.getElementById('actionGrantsTargetUsername')?.value || '').trim().toLowerCase();
    const accessMode = String(document.getElementById('actionGrantsAccessMode')?.value || 'default');
    const showHiddenTabs = Boolean(document.getElementById('actionGrantsShowHiddenTabs')?.checked);
    if (!key) return;

    const map = getUserGrantsMap();
    if (accessMode === 'default' && !showHiddenTabs) {
        delete map[key];
    } else {
        map[key] = {
            accessMode,
            showHiddenTabs: showHiddenTabs || accessMode === 'view_all' || accessMode === 'edit_all',
            updatedAt: Date.now()
        };
    }
    saveUserGrantsMap(map, { immediate: true });
    closeUserActionGrantsModal();
    renderOnlineUsersList();
    showToast(`Action grants updated for @${key}.`, 'success');
}
window.saveUserActionGrantsModal = saveUserActionGrantsModal;

function resetUserActionGrant() {
    if (typeof isAdmin !== 'function' || !isAdmin()) return;
    const key = String(document.getElementById('actionGrantsTargetUsername')?.value || '').trim().toLowerCase();
    if (!key) return;
    const map = getUserGrantsMap();
    delete map[key];
    saveUserGrantsMap(map, { immediate: true });
    closeUserActionGrantsModal();
    renderOnlineUsersList();
    showToast(`Action grants reset to default for @${key}.`, 'info');
}
window.resetUserActionGrant = resetUserActionGrant;
