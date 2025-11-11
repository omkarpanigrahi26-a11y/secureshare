// Main Application Initialization
const appState = {
    currentUser: null,
    files: [],
    isDarkMode: true,
    communities: [],
    userCommunities: [],
    communityMessages: {},
    currentCommunity: null,
    notifications: []
};

// Initialize app data
function initAppData() {
    // Load user data
    const userData = JSON.parse(localStorage.getItem('secureShareUser') || 'null');
    if (userData) {
        appState.currentUser = userData;
    }
    
    // Load files data
    const filesData = JSON.parse(localStorage.getItem('secureShareFiles') || '[]');
    if (filesData) {
        appState.files = filesData;
    }
    
    // Load communities data
    const communitiesData = JSON.parse(localStorage.getItem('secureShareCommunities') || '[]');
    if (communitiesData) {
        appState.communities = communitiesData;
    }
    
    // Load user communities
    const userCommunitiesData = JSON.parse(localStorage.getItem('secureShareUserCommunities') || '[]');
    if (userCommunitiesData) {
        appState.userCommunities = userCommunitiesData;
    }
    
    // Load messages
    const messagesData = JSON.parse(localStorage.getItem('secureShareMessages') || '{}');
    if (messagesData) {
        appState.communityMessages = messagesData;
    }
    
    // Load theme preference
    const theme = localStorage.getItem('secureShareTheme');
    if (theme === 'light') {
        document.body.classList.add('light-mode');
        appState.isDarkMode = false;
    }
    
    // Initialize sample communities if none exist
    if (appState.communities.length === 0) {
        appState.communities = [
            {
                id: 'comm_1',
                name: 'PBL',
                description: 'This community we will use to share files related to PBL',
                code: 'PBL2024',
                members: [],
                createdBy: 'system',
                files: [],
                createdDate: new Date().toISOString()
            }
        ];
        localStorage.setItem('secureShareCommunities', JSON.stringify(appState.communities));
    }
}

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('SecureShare App Initializing...');
    
    // Initialize app data
    initAppData();
    
    // Initialize UI components
    initParticles();
    initRippleEffects();
    
    // Setup event listeners
    setupAuthEventListeners();
    setupUIEventListeners();
    
    // Setup form submissions
    document.getElementById('login-form').addEventListener('submit', handleLoginSubmit);
    document.getElementById('signup-form').addEventListener('submit', handleSignupSubmit);
    
    // Check if user is logged in
    if (appState.currentUser) {
        console.log('User is logged in:', appState.currentUser.username);
        document.getElementById('login-page').classList.remove('active');
        document.getElementById('app-pages').classList.add('active');
        showPage('home');
        initTiltEffects();
    } else {
        console.log('No user logged in, showing login page');
        document.getElementById('login-page').classList.add('active');
        document.getElementById('app-pages').classList.remove('active');
    }
    
    console.log('SecureShare App Initialized Successfully!');
});

// Global error handler
window.addEventListener('error', (e) => {
    console.error('Global error:', e.error);
});

// Export for debugging
window.appState = appState;
window.showPage = showPage;