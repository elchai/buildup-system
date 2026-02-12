/* ============================================
   BuildUp - Construction Company Improvement System
   Main Application JavaScript
   ============================================ */

document.addEventListener('DOMContentLoaded', function() {

    // ===== DOM Elements =====
    const sidebar = document.getElementById('sidebar');
    const sidebarOverlay = document.getElementById('sidebarOverlay');
    const sidebarClose = document.getElementById('sidebarClose');
    const hamburger = document.getElementById('hamburger');
    const navItems = document.querySelectorAll('.nav-item[data-page]');
    const pages = document.querySelectorAll('.page');
    const notificationBtn = document.getElementById('notificationBtn');
    const notificationPanel = document.getElementById('notificationPanel');
    const modalOverlay = document.getElementById('modalOverlay');
    const modalClose = document.getElementById('modalClose');
    const modalCancel = document.getElementById('modalCancel');
    const fullscreenBtn = document.getElementById('fullscreenBtn');

    // ===== Sidebar Toggle =====
    hamburger.addEventListener('click', function() {
        sidebar.classList.add('open');
        sidebarOverlay.classList.add('show');
        document.body.style.overflow = 'hidden';
    });

    function closeSidebar() {
        sidebar.classList.remove('open');
        sidebarOverlay.classList.remove('show');
        document.body.style.overflow = '';
    }

    sidebarClose.addEventListener('click', closeSidebar);
    sidebarOverlay.addEventListener('click', closeSidebar);

    // ===== Page Router =====
    function navigateTo(pageId) {
        // Update nav items
        navItems.forEach(item => item.classList.remove('active'));
        const activeNav = document.querySelector(`.nav-item[data-page="${pageId}"]`);
        if (activeNav) activeNav.classList.add('active');

        // Show/hide pages
        pages.forEach(page => page.classList.remove('active'));
        const targetPage = document.getElementById('page-' + pageId);
        if (targetPage) targetPage.classList.add('active');

        // Close sidebar on mobile
        closeSidebar();

        // Scroll to top
        document.querySelector('.content-area').scrollTop = 0;

        // Initialize charts for the page
        setTimeout(() => initChartsForPage(pageId), 100);

        // Animate stat numbers
        animateNumbers();
    }

    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const pageId = this.getAttribute('data-page');
            navigateTo(pageId);
            window.location.hash = pageId;
        });
    });

    // Handle hash navigation
    function handleHash() {
        const hash = window.location.hash.replace('#', '');
        if (hash) {
            navigateTo(hash);
        }
    }

    window.addEventListener('hashchange', handleHash);
    if (window.location.hash) {
        handleHash();
    }

    // ===== Notification Panel =====
    notificationBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        notificationPanel.classList.toggle('show');
    });

    document.addEventListener('click', function(e) {
        if (!notificationPanel.contains(e.target) && e.target !== notificationBtn) {
            notificationPanel.classList.remove('show');
        }
    });

    // Mark all as read
    const markAllRead = document.querySelector('.mark-all-read');
    if (markAllRead) {
        markAllRead.addEventListener('click', function() {
            document.querySelectorAll('.notification-item.unread').forEach(item => {
                item.classList.remove('unread');
            });
            const badge = document.querySelector('.notification-btn .badge');
            if (badge) badge.style.display = 'none';
        });
    }

    // ===== Modal =====
    function openModal(title, bodyHtml, onConfirm) {
        document.getElementById('modalTitle').textContent = title;
        document.getElementById('modalBody').innerHTML = bodyHtml;
        modalOverlay.classList.add('show');
        document.body.style.overflow = 'hidden';

        const confirmBtn = document.getElementById('modalConfirm');
        const newConfirmBtn = confirmBtn.cloneNode(true);
        confirmBtn.parentNode.replaceChild(newConfirmBtn, confirmBtn);
        newConfirmBtn.id = 'modalConfirm';

        newConfirmBtn.addEventListener('click', function() {
            if (onConfirm) onConfirm();
            closeModal();
        });
    }

    function closeModal() {
        modalOverlay.classList.remove('show');
        document.body.style.overflow = '';
    }

    modalClose.addEventListener('click', closeModal);
    modalCancel.addEventListener('click', closeModal);
    modalOverlay.addEventListener('click', function(e) {
        if (e.target === modalOverlay) closeModal();
    });

    // ===== Report Incident Modal =====
    const reportIncidentBtn = document.getElementById('reportIncidentBtn');
    if (reportIncidentBtn) {
        reportIncidentBtn.addEventListener('click', function() {
            openModal('דיווח על מפגע חדש', `
                <form class="modal-form">
                    <div class="form-group">
                        <label>אתר</label>
                        <select>
                            <option>תל אביב - מגדל A</option>
                            <option>רמת גן - פארק עסקים</option>
                            <option>הרצליה - מגורים</option>
                            <option>ירושלים - משרדים</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>מיקום מדויק</label>
                        <input type="text" placeholder="לדוגמא: קומה 5, אזור צפוני">
                    </div>
                    <div class="form-group">
                        <label>חומרה</label>
                        <select>
                            <option value="high">גבוהה - סכנת חיים</option>
                            <option value="medium" selected>בינונית - סיכון לפציעה</option>
                            <option value="low">נמוכה - מפגע קל</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>תיאור המפגע</label>
                        <textarea placeholder="תאר את המפגע בפירוט..."></textarea>
                    </div>
                    <div class="form-group">
                        <label>צילום (אופציונלי)</label>
                        <input type="file" accept="image/*">
                    </div>
                </form>
            `, function() {
                showToast('המפגע דווח בהצלחה!', 'success');
            });
        });
    }

    // ===== New Survey Modal =====
    const newSurveyBtn = document.getElementById('newSurveyBtn');
    if (newSurveyBtn) {
        newSurveyBtn.addEventListener('click', function() {
            openModal('יצירת סקר חדש', `
                <form class="modal-form">
                    <div class="form-group">
                        <label>שם הסקר</label>
                        <input type="text" placeholder="לדוגמא: סקר שביעות רצון Q1 2026">
                    </div>
                    <div class="form-group">
                        <label>אתרים</label>
                        <select>
                            <option>כל האתרים</option>
                            <option>תל אביב</option>
                            <option>רמת גן</option>
                            <option>הרצליה</option>
                            <option>ירושלים</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>סוג הסקר</label>
                        <select>
                            <option>שביעות רצון כללית</option>
                            <option>בטיחות</option>
                            <option>תנאי עבודה</option>
                            <option>מנהלים ישירים</option>
                            <option>מותאם אישית</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>תאריך סיום</label>
                        <input type="date">
                    </div>
                </form>
            `, function() {
                showToast('הסקר נוצר ונשלח לעובדים!', 'success');
            });
        });
    }

    // ===== New Suggestion Modal =====
    const newSuggestionBtn = document.getElementById('newSuggestionBtn');
    if (newSuggestionBtn) {
        newSuggestionBtn.addEventListener('click', function() {
            openModal('הצעת שיפור חדשה', `
                <form class="modal-form">
                    <div class="form-group">
                        <label>כותרת ההצעה</label>
                        <input type="text" placeholder="תאר בקצרה את ההצעה">
                    </div>
                    <div class="form-group">
                        <label>קטגוריה</label>
                        <select>
                            <option>ייעול תהליכים</option>
                            <option>חיסכון בעלויות</option>
                            <option>בטיחות</option>
                            <option>טכנולוגיה</option>
                            <option>תנאי עבודה</option>
                            <option>אחר</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>עדיפות</label>
                        <select>
                            <option value="high">דחוף</option>
                            <option value="medium" selected>בינוני</option>
                            <option value="low">נמוך</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>תיאור מפורט</label>
                        <textarea placeholder="תאר את ההצעה, הבעיה שהיא פותרת, ואת היתרונות הצפויים..."></textarea>
                    </div>
                    <div class="form-group">
                        <label>חיסכון משוער (ש"ח/חודש)</label>
                        <input type="number" placeholder="0">
                    </div>
                </form>
            `, function() {
                showToast('ההצעה נשלחה בהצלחה!', 'success');
            });
        });
    }

    // ===== Fullscreen =====
    if (fullscreenBtn) {
        fullscreenBtn.addEventListener('click', function() {
            if (!document.fullscreenElement) {
                document.documentElement.requestFullscreen();
                this.innerHTML = '<i class="fas fa-compress"></i>';
            } else {
                document.exitFullscreen();
                this.innerHTML = '<i class="fas fa-expand"></i>';
            }
        });
    }

    // ===== Theme Toggle =====
    const themeBtns = document.querySelectorAll('.theme-btn');
    themeBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            themeBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            const theme = this.getAttribute('data-theme');
            if (theme === 'dark') {
                document.documentElement.setAttribute('data-theme', 'dark');
            } else {
                document.documentElement.removeAttribute('data-theme');
            }
            localStorage.setItem('buildup-theme', theme);
        });
    });

    // Load saved theme
    const savedTheme = localStorage.getItem('buildup-theme');
    if (savedTheme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
        const darkBtn = document.querySelector('.theme-btn[data-theme="dark"]');
        if (darkBtn) {
            document.querySelectorAll('.theme-btn').forEach(b => b.classList.remove('active'));
            darkBtn.classList.add('active');
        }
    }

    // ===== Toast Notification =====
    function showToast(message, type) {
        const toast = document.createElement('div');
        toast.style.cssText = `
            position: fixed;
            bottom: 24px;
            left: 50%;
            transform: translateX(-50%);
            padding: 14px 28px;
            border-radius: 12px;
            color: #fff;
            font-weight: 600;
            font-size: 0.95rem;
            z-index: 9999;
            animation: toastIn 0.3s ease;
            display: flex;
            align-items: center;
            gap: 10px;
            box-shadow: 0 8px 24px rgba(0,0,0,0.2);
        `;

        if (type === 'success') {
            toast.style.background = '#4caf50';
            toast.innerHTML = '<i class="fas fa-check-circle"></i> ' + message;
        } else if (type === 'error') {
            toast.style.background = '#f44336';
            toast.innerHTML = '<i class="fas fa-times-circle"></i> ' + message;
        } else {
            toast.style.background = '#2196f3';
            toast.innerHTML = '<i class="fas fa-info-circle"></i> ' + message;
        }

        document.body.appendChild(toast);

        setTimeout(() => {
            toast.style.animation = 'toastOut 0.3s ease forwards';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    // Add toast animations
    const toastStyle = document.createElement('style');
    toastStyle.textContent = `
        @keyframes toastIn {
            from { opacity: 0; transform: translateX(-50%) translateY(20px); }
            to { opacity: 1; transform: translateX(-50%) translateY(0); }
        }
        @keyframes toastOut {
            from { opacity: 1; transform: translateX(-50%) translateY(0); }
            to { opacity: 0; transform: translateX(-50%) translateY(20px); }
        }
    `;
    document.head.appendChild(toastStyle);

    // ===== Animate Numbers =====
    function animateNumbers() {
        const numbers = document.querySelectorAll('.page.active .stat-number[data-count]');
        numbers.forEach(num => {
            const target = parseFloat(num.getAttribute('data-count'));
            const isFloat = target % 1 !== 0;
            let current = 0;
            const increment = target / 40;
            const timer = setInterval(() => {
                current += increment;
                if (current >= target) {
                    current = target;
                    clearInterval(timer);
                }
                num.textContent = isFloat ? current.toFixed(1) : Math.floor(current);
            }, 30);
        });
    }

    // ===== Checklist Interactions =====
    document.querySelectorAll('.checklist-item .checkbox-wrapper input').forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            const statusSpan = this.closest('.checklist-item').querySelector('.checklist-status');
            if (this.checked) {
                statusSpan.textContent = 'בוצע';
                statusSpan.className = 'checklist-status done';
            } else {
                statusSpan.textContent = 'ממתין';
                statusSpan.className = 'checklist-status pending';
            }
        });
    });

    // ===== Knowledge Tags =====
    document.querySelectorAll('.search-tags .tag').forEach(tag => {
        tag.addEventListener('click', function() {
            document.querySelectorAll('.search-tags .tag').forEach(t => t.classList.remove('active'));
            this.classList.add('active');
        });
    });

    // ===== Quarter Tabs =====
    document.querySelectorAll('.quarter-tab').forEach(tab => {
        tab.addEventListener('click', function() {
            document.querySelectorAll('.quarter-tab').forEach(t => t.classList.remove('active'));
            this.classList.add('active');
        });
    });

    // ===== Export Dashboard =====
    const exportBtn = document.getElementById('exportDashboard');
    if (exportBtn) {
        exportBtn.addEventListener('click', function() {
            showToast('הדו"ח מיוצא...', 'info');
            setTimeout(() => {
                showToast('הדו"ח יוצא בהצלחה!', 'success');
            }, 2000);
        });
    }

    // ===== Charts =====
    // Store chart instances
    const chartInstances = {};

    // Chart.js RTL defaults
    Chart.defaults.font.family = 'Heebo';
    Chart.defaults.font.size = 12;
    Chart.defaults.plugins.legend.rtl = true;
    Chart.defaults.plugins.legend.position = 'bottom';
    Chart.defaults.plugins.tooltip.rtl = true;

    function getChartColors() {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        return {
            grid: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)',
            text: isDark ? '#94a3b8' : '#64748b'
        };
    }

    function initChartsForPage(pageId) {
        const colors = getChartColors();

        if (pageId === 'dashboard') {
            initDashboardCharts(colors);
        } else if (pageId === 'safety') {
            initSafetyCharts(colors);
        } else if (pageId === 'hr') {
            initHRCharts(colors);
        } else if (pageId === 'performance') {
            initPerformanceCharts(colors);
        }
    }

    function destroyChart(id) {
        if (chartInstances[id]) {
            chartInstances[id].destroy();
            delete chartInstances[id];
        }
    }

    // ===== Dashboard Charts =====
    function initDashboardCharts(colors) {
        // Projects Status Chart
        destroyChart('projects');
        const projectsCtx = document.getElementById('projectsChart');
        if (projectsCtx) {
            chartInstances['projects'] = new Chart(projectsCtx, {
                type: 'doughnut',
                data: {
                    labels: ['בזמן', 'באיחור קל', 'באיחור משמעותי', 'הושלם'],
                    datasets: [{
                        data: [2, 1, 0, 1],
                        backgroundColor: ['#4caf50', '#ff9800', '#f44336', '#2196f3'],
                        borderWidth: 0,
                        borderRadius: 4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    cutout: '65%',
                    plugins: {
                        legend: {
                            position: 'bottom',
                            labels: { padding: 16 }
                        }
                    }
                }
            });
        }

        // Safety Trend Chart
        destroyChart('safetyTrend');
        const safetyTrendCtx = document.getElementById('safetyTrendChart');
        if (safetyTrendCtx) {
            chartInstances['safetyTrend'] = new Chart(safetyTrendCtx, {
                type: 'line',
                data: {
                    labels: ['ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר', 'ינואר', 'פברואר'],
                    datasets: [
                        {
                            label: 'ציון בטיחות',
                            data: [88, 85, 90, 92, 91, 94],
                            borderColor: '#4caf50',
                            backgroundColor: 'rgba(76,175,80,0.1)',
                            fill: true,
                            tension: 0.4,
                            pointRadius: 4,
                            pointBackgroundColor: '#4caf50'
                        },
                        {
                            label: 'מפגעים שדווחו',
                            data: [8, 12, 6, 5, 7, 3],
                            borderColor: '#f44336',
                            backgroundColor: 'rgba(244,67,54,0.1)',
                            fill: true,
                            tension: 0.4,
                            pointRadius: 4,
                            pointBackgroundColor: '#f44336'
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        y: {
                            beginAtZero: false,
                            grid: { color: colors.grid },
                            ticks: { color: colors.text }
                        },
                        x: {
                            grid: { display: false },
                            ticks: { color: colors.text }
                        }
                    }
                }
            });
        }

        // Satisfaction Chart
        destroyChart('satisfaction');
        const satisfactionCtx = document.getElementById('satisfactionChart');
        if (satisfactionCtx) {
            chartInstances['satisfaction'] = new Chart(satisfactionCtx, {
                type: 'bar',
                data: {
                    labels: ['תל אביב', 'רמת גן', 'הרצליה', 'ירושלים'],
                    datasets: [{
                        label: 'שביעות רצון (%)',
                        data: [85, 71, 82, 74],
                        backgroundColor: ['#2196f3', '#ff9800', '#4caf50', '#7c4dff'],
                        borderRadius: 8,
                        borderSkipped: false,
                        barThickness: 40
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        y: {
                            beginAtZero: true,
                            max: 100,
                            grid: { color: colors.grid },
                            ticks: { color: colors.text }
                        },
                        x: {
                            grid: { display: false },
                            ticks: { color: colors.text }
                        }
                    },
                    plugins: {
                        legend: { display: false }
                    }
                }
            });
        }
    }

    // ===== Safety Charts =====
    function initSafetyCharts(colors) {
        // Safety by Site
        destroyChart('safetySite');
        const safetySiteCtx = document.getElementById('safetySiteChart');
        if (safetySiteCtx) {
            chartInstances['safetySite'] = new Chart(safetySiteCtx, {
                type: 'bar',
                data: {
                    labels: ['תל אביב', 'הרצליה', 'ירושלים', 'רמת גן'],
                    datasets: [{
                        label: 'ציון בטיחות',
                        data: [96, 98, 91, 82],
                        backgroundColor: function(ctx) {
                            const value = ctx.raw;
                            if (value >= 90) return '#4caf50';
                            if (value >= 80) return '#ff9800';
                            return '#f44336';
                        },
                        borderRadius: 8,
                        borderSkipped: false,
                        barThickness: 45
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        y: {
                            beginAtZero: false,
                            min: 60,
                            max: 100,
                            grid: { color: colors.grid },
                            ticks: { color: colors.text }
                        },
                        x: {
                            grid: { display: false },
                            ticks: { color: colors.text }
                        }
                    },
                    plugins: {
                        legend: { display: false }
                    }
                }
            });
        }

        // Incident Types
        destroyChart('incidentTypes');
        const incidentTypesCtx = document.getElementById('incidentTypesChart');
        if (incidentTypesCtx) {
            chartInstances['incidentTypes'] = new Chart(incidentTypesCtx, {
                type: 'doughnut',
                data: {
                    labels: ['פיגומים', 'ציוד מגן', 'חשמל', 'שילוט', 'מעברים', 'אחר'],
                    datasets: [{
                        data: [28, 22, 18, 15, 10, 7],
                        backgroundColor: ['#f44336', '#ff9800', '#ffc107', '#2196f3', '#9c27b0', '#607d8b'],
                        borderWidth: 0,
                        borderRadius: 4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    cutout: '55%',
                    plugins: {
                        legend: {
                            position: 'bottom',
                            labels: { padding: 12 }
                        }
                    }
                }
            });
        }
    }

    // ===== HR Charts =====
    function initHRCharts(colors) {
        // Satisfaction Trend
        destroyChart('satisfactionTrend');
        const satisfactionTrendCtx = document.getElementById('satisfactionTrendChart');
        if (satisfactionTrendCtx) {
            chartInstances['satisfactionTrend'] = new Chart(satisfactionTrendCtx, {
                type: 'line',
                data: {
                    labels: ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'],
                    datasets: [{
                        label: 'שביעות רצון (%)',
                        data: [72, 74, 73, 76, 75, 78, 77, 80, 79, 81, 80, 78],
                        borderColor: '#f57c00',
                        backgroundColor: 'rgba(245,124,0,0.1)',
                        fill: true,
                        tension: 0.4,
                        pointRadius: 4,
                        pointBackgroundColor: '#f57c00'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        y: {
                            beginAtZero: false,
                            min: 60,
                            max: 100,
                            grid: { color: colors.grid },
                            ticks: { color: colors.text }
                        },
                        x: {
                            grid: { display: false },
                            ticks: { color: colors.text }
                        }
                    }
                }
            });
        }

        // Turnover Chart
        destroyChart('turnover');
        const turnoverCtx = document.getElementById('turnoverChart');
        if (turnoverCtx) {
            chartInstances['turnover'] = new Chart(turnoverCtx, {
                type: 'bar',
                data: {
                    labels: ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'],
                    datasets: [
                        {
                            label: 'עזבו',
                            data: [5, 3, 8, 4, 6, 7, 3, 5, 4, 6, 3, 4],
                            backgroundColor: '#f44336',
                            borderRadius: 4,
                            barThickness: 14
                        },
                        {
                            label: 'הצטרפו',
                            data: [8, 6, 4, 7, 5, 9, 6, 8, 7, 5, 8, 6],
                            backgroundColor: '#4caf50',
                            borderRadius: 4,
                            barThickness: 14
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        y: {
                            beginAtZero: true,
                            grid: { color: colors.grid },
                            ticks: { color: colors.text }
                        },
                        x: {
                            grid: { display: false },
                            ticks: { color: colors.text }
                        }
                    }
                }
            });
        }
    }

    // ===== Performance Charts =====
    function initPerformanceCharts(colors) {
        // Site Comparison Radar
        destroyChart('siteComparison');
        const siteComparisonCtx = document.getElementById('siteComparisonChart');
        if (siteComparisonCtx) {
            chartInstances['siteComparison'] = new Chart(siteComparisonCtx, {
                type: 'radar',
                data: {
                    labels: ['לו"ז', 'תקציב', 'איכות', 'בטיחות', 'שביעות רצון'],
                    datasets: [
                        {
                            label: 'תל אביב',
                            data: [95, 94, 93, 96, 85],
                            borderColor: '#2196f3',
                            backgroundColor: 'rgba(33,150,243,0.1)',
                            pointBackgroundColor: '#2196f3',
                            pointRadius: 4
                        },
                        {
                            label: 'רמת גן',
                            data: [75, 85, 88, 82, 71],
                            borderColor: '#ff9800',
                            backgroundColor: 'rgba(255,152,0,0.1)',
                            pointBackgroundColor: '#ff9800',
                            pointRadius: 4
                        },
                        {
                            label: 'הרצליה',
                            data: [92, 96, 90, 98, 82],
                            borderColor: '#4caf50',
                            backgroundColor: 'rgba(76,175,80,0.1)',
                            pointBackgroundColor: '#4caf50',
                            pointRadius: 4
                        },
                        {
                            label: 'ירושלים',
                            data: [82, 90, 89, 91, 74],
                            borderColor: '#7c4dff',
                            backgroundColor: 'rgba(124,77,255,0.1)',
                            pointBackgroundColor: '#7c4dff',
                            pointRadius: 4
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        r: {
                            beginAtZero: false,
                            min: 60,
                            max: 100,
                            ticks: {
                                stepSize: 10,
                                color: colors.text,
                                backdropColor: 'transparent'
                            },
                            grid: { color: colors.grid },
                            pointLabels: {
                                color: colors.text,
                                font: { size: 12, weight: '600' }
                            }
                        }
                    }
                }
            });
        }

        // Productivity Trend
        destroyChart('productivity');
        const productivityCtx = document.getElementById('productivityChart');
        if (productivityCtx) {
            chartInstances['productivity'] = new Chart(productivityCtx, {
                type: 'line',
                data: {
                    labels: ['ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר', 'ינואר', 'פברואר'],
                    datasets: [
                        {
                            label: 'בפועל',
                            data: [76, 78, 80, 79, 82, 83],
                            borderColor: '#f57c00',
                            backgroundColor: 'rgba(245,124,0,0.1)',
                            fill: true,
                            tension: 0.4,
                            borderWidth: 3,
                            pointRadius: 5,
                            pointBackgroundColor: '#f57c00'
                        },
                        {
                            label: 'יעד',
                            data: [80, 80, 80, 80, 80, 80],
                            borderColor: '#94a3b8',
                            borderDash: [8, 4],
                            borderWidth: 2,
                            pointRadius: 0,
                            fill: false
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        y: {
                            beginAtZero: false,
                            min: 60,
                            max: 100,
                            grid: { color: colors.grid },
                            ticks: { color: colors.text }
                        },
                        x: {
                            grid: { display: false },
                            ticks: { color: colors.text }
                        }
                    }
                }
            });
        }
    }

    // ===== Keyboard Shortcuts =====
    document.addEventListener('keydown', function(e) {
        // Escape to close modals
        if (e.key === 'Escape') {
            closeModal();
            notificationPanel.classList.remove('show');
        }

        // Ctrl+K for search focus
        if (e.ctrlKey && e.key === 'k') {
            e.preventDefault();
            const search = document.getElementById('globalSearch');
            if (search) search.focus();
        }
    });

    // ===== Kanban Card Click =====
    document.querySelectorAll('.kanban-card').forEach(card => {
        card.addEventListener('click', function() {
            const title = this.querySelector('h4').textContent;
            const desc = this.querySelector('p').textContent;
            openModal(title, `
                <div style="line-height: 1.8;">
                    <p style="margin-bottom: 16px;">${desc}</p>
                    <div class="form-group" style="margin-bottom: 12px;">
                        <label style="font-weight: 600;">סטטוס:</label>
                        <select class="form-input" style="margin-top: 4px;">
                            <option>הצעה חדשה</option>
                            <option>בבדיקה</option>
                            <option>ביישום</option>
                            <option>הושלם</option>
                            <option>נדחה</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label style="font-weight: 600;">הערות:</label>
                        <textarea class="form-input" style="margin-top: 4px; min-height: 80px;" placeholder="הוסף הערה..."></textarea>
                    </div>
                </div>
            `, function() {
                showToast('ההצעה עודכנה!', 'success');
            });
        });
    });

    // ===== Initialize =====
    // Init dashboard charts on load
    setTimeout(() => {
        initDashboardCharts(getChartColors());
        animateNumbers();
    }, 300);

    // ===== Service Worker Registration (PWA-ready) =====
    // Uncomment when deploying:
    // if ('serviceWorker' in navigator) {
    //     navigator.serviceWorker.register('/sw.js');
    // }

});
