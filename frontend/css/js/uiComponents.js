// UI Components and Utilities

function showPage(pageId) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    
    // Show the selected page
    const targetPage = document.getElementById(pageId);
    if (targetPage) {
        targetPage.classList.add('active');
    }
    
    // Update active nav link
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('data-page') === pageId) {
            link.classList.add('active');
        }
    });
    
    // Initialize page-specific content
    switch(pageId) {
        case 'home':
            initializeHomePage();
            break;
        case 'files':
            initializeFilesPage();
            break;
        case 'communities':
            initializeCommunitiesPage();
            break;
        case 'profile':
            initializeProfilePage();
            break;
        case 'community-messages':
            initializeCommunityMessagesPage();
            break;
    }
}

function initializeHomePage() {
    renderRecentFiles();
    renderMyCommunities();
    updateQuickStats();
}

function initializeFilesPage() {
    renderFilesList();
    setupFileUpload();
}

function initializeCommunitiesPage() {
    renderMyCommunities();
    setupCommunityModals();
}

function initializeProfilePage() {
    if (appState.currentUser) {
        document.getElementById('profile-username').textContent = appState.currentUser.username;
        document.getElementById('profile-email').textContent = appState.currentUser.email;
        document.getElementById('profile-join-date').textContent = 
            new Date(appState.currentUser.joinedDate).toLocaleDateString();
    }
}

function renderRecentFiles() {
    const recentFiles = appState.files
        .filter(file => file.uploaderId === appState.currentUser.id)
        .sort((a, b) => new Date(b.uploadDate) - new Date(a.uploadDate))
        .slice(0, 5);
    
    const container = document.getElementById('recent-files-list');
    if (!container) return;
    
    if (recentFiles.length === 0) {
        container.innerHTML = `
            <div class="text-center" style="padding: 2rem; opacity: 0.5;">
                <i class="fas fa-cloud-upload-alt" style="font-size: 3rem; margin-bottom: 1rem;"></i>
                <p>No files uploaded yet</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = '';
    recentFiles.forEach(file => {
        const fileItem = createRecentFileItem(file);
        container.appendChild(fileItem);
    });
}

function createRecentFileItem(file) {
    const div = document.createElement('div');
    div.className = 'recent-file-item';
    
    const expiryDate = new Date(file.expiryDate);
    const today = new Date();
    const daysLeft = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));
    
    div.innerHTML = `
        <div class="flex items-center justify-between">
            <div class="flex items-center">
                <div class="file-icon-small" style="background: rgba(99, 102, 241, 0.2); color: #6366f1;">
                    <i class="fas fa-${getFileIcon(file.type)}"></i>
                </div>
                <div>
                    <div class="font-medium text-sm">${file.name}</div>
                    <div class="text-xs opacity-70">${formatFileSize(file.size)}</div>
                </div>
            </div>
            <div class="text-xs ${daysLeft > 7 ? 'text-green-500' : daysLeft > 1 ? 'text-yellow-500' : 'text-red-500'}">
                ${daysLeft > 0 ? `${daysLeft}d` : 'Expired'}
            </div>
        </div>
    `;
    
    div.addEventListener('click', () => {
        showPage('files');
    });
    
    return div;
}

function updateQuickStats() {
    const userFiles = appState.files.filter(file => file.uploaderId === appState.currentUser.id);
    const userCommunities = appState.communities.filter(c => appState.userCommunities.includes(c.id));
    
    const totalFilesElem = document.getElementById('total-files');
    const totalCommunitiesElem = document.getElementById('total-communities');
    const totalStorageElem = document.getElementById('total-storage');
    
    if (totalFilesElem) totalFilesElem.textContent = userFiles.length;
    if (totalCommunitiesElem) totalCommunitiesElem.textContent = userCommunities.length;
    
    const totalSize = userFiles.reduce((sum, file) => sum + file.size, 0);
    if (totalStorageElem) totalStorageElem.textContent = formatFileSize(totalSize);
}

function initTiltEffects() {
    document.querySelectorAll('.tilt-card').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const rotateY = (x - centerX) / 25;
            const rotateX = (centerY - y) / 25;
            
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale3d(1, 1, 1)';
        });
    });
}

function toggleTheme() {
    const body = document.body;
    body.classList.toggle('light-mode');
    appState.isDarkMode = !body.classList.contains('light-mode');
    
    localStorage.setItem('secureShareTheme', appState.isDarkMode ? 'dark' : 'light');
    
    const icon = document.getElementById('theme-icon');
    if (icon) {
        if (appState.isDarkMode) {
            icon.className = 'fas fa-moon';
        } else {
            icon.className = 'fas fa-sun';
        }
    }
}

// Setup FAB (Floating Action Button)
function setupFAB() {
    const fab = document.getElementById('upload-fab');
    if (fab) {
        fab.addEventListener('click', () => {
            showPage('files');
        });
    }
}

// Setup all UI event listeners
function setupUIEventListeners() {
    // Navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', handleNavigation);
    });
    
    // Theme toggle
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }
    
    // Logout
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }
    
    // FAB
    setupFAB();
    
    // Modal backdrop close
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
            }
        });
    });
}