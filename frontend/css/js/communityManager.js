// Community Management Module

function generateCommunityCode() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    document.getElementById('community-code').value = code;
}

function createCommunity(e) {
    e.preventDefault();
    const name = document.getElementById('community-name').value;
    const description = document.getElementById('community-description').value;
    const code = document.getElementById('community-code').value;
    
    if (!name || !description) {
        showToast('Please fill in all fields', 'error');
        return;
    }
    
    const newCommunity = {
        id: Date.now().toString(),
        name: name,
        description: description,
        code: code,
        members: [appState.currentUser.id],
        createdBy: appState.currentUser.id,
        files: [],
        createdDate: new Date().toISOString()
    };
    
    appState.communities.push(newCommunity);
    appState.userCommunities.push(newCommunity.id);
    localStorage.setItem('secureShareCommunities', JSON.stringify(appState.communities));
    localStorage.setItem('secureShareUserCommunities', JSON.stringify(appState.userCommunities));
    
    showToast(`Community "${name}" created successfully!`, 'success');
    document.getElementById('create-community-modal').classList.remove('active');
    
    // Reset form
    document.getElementById('community-name').value = '';
    document.getElementById('community-description').value = '';
    
    renderMyCommunities();
    initializeHomePage();
}

function joinCommunityByCode(e) {
    e.preventDefault();
    const code = document.getElementById('join-community-code').value.toUpperCase();
    
    if (!code) {
        showToast('Please enter a community code', 'error');
        return;
    }
    
    const community = appState.communities.find(c => c.code === code);
    
    if (!community) {
        showToast('Invalid community code', 'error');
        return;
    }
    
    if (community.members.includes(appState.currentUser.id)) {
        showToast('You are already a member of this community', 'info');
        return;
    }
    
    community.members.push(appState.currentUser.id);
    appState.userCommunities.push(community.id);
    
    localStorage.setItem('secureShareCommunities', JSON.stringify(appState.communities));
    localStorage.setItem('secureShareUserCommunities', JSON.stringify(appState.userCommunities));
    
    showToast(`Joined community "${community.name}" successfully!`, 'success');
    document.getElementById('join-community-modal').classList.remove('active');
    document.getElementById('join-community-code').value = '';
    
    renderMyCommunities();
    initializeHomePage();
}

function renderMyCommunities() {
    const container = document.getElementById('my-communities-list');
    const userCommunities = appState.communities.filter(c => appState.userCommunities.includes(c.id));
    
    if (userCommunities.length === 0) {
        container.innerHTML = `
            <div class="col-span-2 text-center" style="padding: 2rem; opacity: 0.5;">
                <i class="fas fa-users" style="font-size: 3rem; margin-bottom: 1rem;"></i>
                <p>You haven't joined any communities yet</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = '';
    userCommunities.forEach(community => {
        const communityCard = createCommunityCard(community);
        container.appendChild(communityCard);
    });
    
    initTiltEffects();
}

function createCommunityCard(community) {
    const communityCard = document.createElement('div');
    communityCard.className = 'community-card tilt-card';
    
    const isOwner = community.createdBy === appState.currentUser.id;
    const memberCount = community.members ? community.members.length : 0;
    
    communityCard.innerHTML = `
        <div class="flex items-center mb-3">
            <div class="community-icon" style="background: rgba(99, 102, 241, 0.2); color: #6366f1;">
                <i class="fas fa-users"></i>
            </div>
            <div style="flex: 1;">
                <h3 class="font-bold">${community.name}</h3>
                <p style="opacity: 0.7; font-size: 0.875rem;">${community.description}</p>
            </div>
        </div>
        
        <div class="flex justify-between items-center mb-3">
            <div class="text-sm" style="opacity: 0.7;">
                <i class="fas fa-users"></i> ${memberCount} members
            </div>
            <div class="text-sm" style="opacity: 0.7;">
                <i class="fas fa-code"></i> ${community.code}
            </div>
        </div>

        <div class="flex justify-between items-center">
            <button class="btn-enter-community" data-community-id="${community.id}">
                <i class="fas fa-door-open"></i> Enter
            </button>
            ${isOwner ? `
                <button class="btn-delete-community" data-community-id="${community.id}">
                    <i class="fas fa-trash"></i> Delete
                </button>
            ` : ''}
        </div>
    `;
    
    const enterButton = communityCard.querySelector('.btn-enter-community');
    enterButton.addEventListener('click', () => enterCommunity(community.id));

    if (isOwner) {
        const deleteButton = communityCard.querySelector('.btn-delete-community');
        deleteButton.addEventListener('click', () => deleteCommunity(community.id));
    }
    
    return communityCard;
}

function enterCommunity(communityId) {
    appState.currentCommunity = communityId;
    showPage('community-messages');
    initializeCommunityMessagesPage();
}

function deleteCommunity(communityId) {
    Swal.fire({
        title: 'Are you sure?',
        text: "You won't be able to revert this!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#6366f1',
        confirmButtonText: 'Yes, delete it!'
    }).then((result) => {
        if (result.isConfirmed) {
            appState.communities = appState.communities.filter(c => c.id !== communityId);
            appState.userCommunities = appState.userCommunities.filter(id => id !== communityId);
            localStorage.setItem('secureShareCommunities', JSON.stringify(appState.communities));
            localStorage.setItem('secureShareUserCommunities', JSON.stringify(appState.userCommunities));
            renderMyCommunities();
            initializeHomePage();
            showToast('Community deleted successfully', 'success');
        }
    });
}

function initializeCommunityMessagesPage() {
    if (!appState.currentCommunity) return;
    
    const community = appState.communities.find(c => c.id === appState.currentCommunity);
    if (!community) return;
    
    document.getElementById('community-messages-title').textContent = community.name;
    document.getElementById('community-messages-description').textContent = community.description;
    
    renderCommunityMessages();
    renderCommunityFiles();
    setupMessageSending();
}

function renderCommunityMessages() {
    const messagesContainer = document.getElementById('community-messages-container');
    const communityId = appState.currentCommunity;
    
    if (!appState.communityMessages[communityId]) {
        appState.communityMessages[communityId] = [];
    }
    
    const messages = appState.communityMessages[communityId];
    
    if (messages.length === 0) {
        messagesContainer.innerHTML = `
            <div class="text-center" style="padding: 2rem; opacity: 0.5;">
                <i class="fas fa-comments" style="font-size: 3rem; margin-bottom: 1rem;"></i>
                <p>No messages yet. Start the conversation!</p>
            </div>
        `;
        return;
    }
    
    messagesContainer.innerHTML = '';
    messages.forEach(message => {
        const messageElement = createMessageElement(message);
        messagesContainer.appendChild(messageElement);
    });
    
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function createMessageElement(message) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${message.senderId === appState.currentUser.id ? 'own-message' : 'other-message'}`;
    
    const isOwnMessage = message.senderId === appState.currentUser.id;
    
    messageDiv.innerHTML = `
        <div class="message-content">
            ${!isOwnMessage ? `<div class="message-sender">${message.senderName}</div>` : ''}
            <div class="message-text">${message.text}</div>
            <div class="message-time">${new Date(message.timestamp).toLocaleTimeString()}</div>
        </div>
    `;
    
    return messageDiv;
}

function setupMessageSending() {
    const messageInput = document.getElementById('community-message-input');
    const sendButton = document.getElementById('send-community-message');
    
    function sendMessage() {
        const text = messageInput.value.trim();
        if (!text) return;
        
        const communityId = appState.currentCommunity;
        if (!appState.communityMessages[communityId]) {
            appState.communityMessages[communityId] = [];
        }
        
        const newMessage = {
            id: Date.now().toString(),
            text: text,
            senderId: appState.currentUser.id,
            senderName: appState.currentUser.username,
            timestamp: new Date().toISOString(),
            communityId: communityId
        };
        
        appState.communityMessages[communityId].push(newMessage);
        localStorage.setItem('secureShareMessages', JSON.stringify(appState.communityMessages));
        
        messageInput.value = '';
        renderCommunityMessages();
    }
    
    sendButton.addEventListener('click', sendMessage);
    messageInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });
}

function renderCommunityFiles() {
    const filesContainer = document.getElementById('community-files-container');
    const communityId = appState.currentCommunity;
    const community = appState.communities.find(c => c.id === communityId);
    
    if (!community || !community.files || community.files.length === 0) {
        filesContainer.innerHTML = `
            <div class="text-center" style="padding: 1rem; opacity: 0.5;">
                <i class="fas fa-folder-open" style="font-size: 2rem; margin-bottom: 0.5rem;"></i>
                <p>No files shared in this community yet</p>
            </div>
        `;
        return;
    }
    
    filesContainer.innerHTML = '';
    community.files.forEach(fileId => {
        const file = appState.files.find(f => f.id === fileId);
        if (file) {
            const fileElement = createCommunityFileElement(file);
            filesContainer.appendChild(fileElement);
        }
    });
}

function createCommunityFileElement(file) {
    const fileDiv = document.createElement('div');
    fileDiv.className = 'community-file';
    
    fileDiv.innerHTML = `
        <div class="flex items-center justify-between p-3">
            <div class="flex items-center">
                <div class="file-icon" style="background: rgba(99, 102, 241, 0.2); color: #6366f1;">
                    <i class="fas fa-${getFileIcon(file.type)}"></i>
                </div>
                <div>
                    <div class="font-medium">${file.name}</div>
                    <div class="text-sm opacity-70">Uploaded by ${file.uploaderName || 'User'}</div>
                </div>
            </div>
            <button class="btn-download-community-file" data-file-id="${file.id}">
                <i class="fas fa-download"></i>
            </button>
        </div>
    `;
    
    const downloadBtn = fileDiv.querySelector('.btn-download-community-file');
    downloadBtn.addEventListener('click', () => downloadFile(file.id));
    
    return fileDiv;
}

function setupCommunityModals() {
    // Create Community Modal
    const createCommunityBtn = document.getElementById('create-community-btn');
    if (createCommunityBtn) {
        createCommunityBtn.addEventListener('click', () => {
            document.getElementById('create-community-modal').classList.add('active');
            generateCommunityCode();
        });
    }
    
    const generateCodeBtn = document.getElementById('generate-new-code');
    if (generateCodeBtn) {
        generateCodeBtn.addEventListener('click', generateCommunityCode);
    }
    
    const createCommunityForm = document.getElementById('create-community-form');
    if (createCommunityForm) {
        createCommunityForm.addEventListener('submit', createCommunity);
    }
    
    // Join Community Modal
    const joinCommunityBtn = document.getElementById('join-community-btn');
    if (joinCommunityBtn) {
        joinCommunityBtn.addEventListener('click', () => {
            document.getElementById('join-community-modal').classList.add('active');
        });
    }
    
    const joinCommunityForm = document.getElementById('join-community-form');
    if (joinCommunityForm) {
        joinCommunityForm.addEventListener('submit', joinCommunityByCode);
    }
    
    // Close modals
    document.querySelectorAll('.modal-close').forEach(closeBtn => {
        closeBtn.addEventListener('click', (e) => {
            e.target.closest('.modal').classList.remove('active');
        });
    });
    
    // Back to communities
    const backToCommunitiesBtn = document.getElementById('back-to-communities');
    if (backToCommunitiesBtn) {
        backToCommunitiesBtn.addEventListener('click', () => {
            showPage('communities');
        });
    }
}