// File Management Module

function getFileType(filename) {
    const ext = filename.split('.').pop().toLowerCase();
    if (['pdf'].includes(ext)) return 'pdf';
    if (['jpg', 'jpeg', 'png', 'gif', 'bmp', 'svg'].includes(ext)) return 'image';
    if (['doc', 'docx', 'txt', 'rtf'].includes(ext)) return 'document';
    if (['zip', 'rar', '7z'].includes(ext)) return 'archive';
    return 'other';
}

function getFileIcon(type) {
    switch(type) {
        case 'pdf': return 'file-pdf';
        case 'image': return 'file-image';
        case 'document': return 'file-word';
        case 'archive': return 'file-archive';
        default: return 'file';
    }
}

async function uploadFile(file, expiryHours) {
    if (!appState.currentUser) {
        showToast('Please login to upload files', 'error');
        return;
    }

    const progressFill = document.getElementById('progress-bar-fill');
    const progressPercent = document.getElementById('progress-percent');
    const progressContainer = document.getElementById('progress-container');
    
    progressContainer.classList.remove('hidden');
    
    // Simulate encryption progress
    for (let i = 0; i <= 100; i += 5) {
        progressFill.style.width = `${i}%`;
        progressPercent.textContent = `${i}%`;
        await new Promise(resolve => setTimeout(resolve, 50));
    }
    
    const expiryDate = expiryHours === 0 ? 
        new Date(Date.now() + 100 * 365 * 24 * 60 * 60 * 1000) :
        new Date(Date.now() + expiryHours * 60 * 60 * 1000);
    
    const newFile = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        name: file.name,
        type: getFileType(file.name),
        size: file.size,
        uploaderId: appState.currentUser.id,
        uploaderName: appState.currentUser.username,
        uploadDate: new Date().toISOString(),
        expiryDate: expiryDate.toISOString(),
        encrypted: true,
        downloadCount: 0
    };
    
    appState.files.push(newFile);
    localStorage.setItem('secureShareFiles', JSON.stringify(appState.files));
    
    showToast(`"${file.name}" uploaded successfully`, 'success');
    resetUploadInterface();
    initializeHomePage();
    if (document.getElementById('files-page').classList.contains('active')) {
        initializeFilesPage();
    }
}

function downloadFile(fileId) {
    const file = appState.files.find(f => f.id === fileId);
    if (!file) {
        showToast('File not found', 'error');
        return;
    }

    // Simulate download
    showToast(`Downloading "${file.name}"...`, 'info');
    
    // Update download count
    file.downloadCount = (file.downloadCount || 0) + 1;
    localStorage.setItem('secureShareFiles', JSON.stringify(appState.files));
    
    // In a real app, this would trigger actual file download
    setTimeout(() => {
        showToast(`"${file.name}" downloaded successfully`, 'success');
    }, 1000);
}

function deleteFile(fileId) {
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
            appState.files = appState.files.filter(file => file.id !== fileId);
            localStorage.setItem('secureShareFiles', JSON.stringify(appState.files));
            if (document.getElementById('files-page').classList.contains('active')) {
                initializeFilesPage();
            }
            initializeHomePage();
            showToast('File deleted successfully', 'success');
        }
    });
}

function renderFilesList(filesToRender = null) {
    const filesListContainer = document.getElementById('files-list-container');
    const files = filesToRender || appState.files.filter(file => file.uploaderId === appState.currentUser.id);
    
    if (files.length === 0) {
        filesListContainer.innerHTML = `
            <div class="text-center" style="padding: 3rem; opacity: 0.5;">
                <i class="fas fa-cloud-upload-alt" style="font-size: 4rem; margin-bottom: 1rem;"></i>
                <h3 class="text-xl font-bold mb-2">No files uploaded yet</h3>
                <p>Upload your first file to get started!</p>
            </div>
        `;
        return;
    }
    
    filesListContainer.innerHTML = '';
    files.forEach(file => {
        const fileCard = createFileCard(file);
        filesListContainer.appendChild(fileCard);
    });
    
    initTiltEffects();
}

function createFileCard(file) {
    const fileCard = document.createElement('div');
    fileCard.className = 'file-card tilt-card';
    
    const expiryDate = new Date(file.expiryDate);
    const today = new Date();
    const daysLeft = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));
    const isExpired = daysLeft <= 0;
    
    fileCard.innerHTML = `
        <div class="flex items-start">
            <div class="file-icon" style="background: rgba(99, 102, 241, 0.2); color: #6366f1;">
                <i class="fas fa-${getFileIcon(file.type)}"></i>
            </div>
            <div class="flex-1">
                <div class="file-info">
                    <h4 class="font-bold">${file.name}</h4>
                    <p>Uploaded on ${new Date(file.uploadDate).toLocaleDateString()}</p>
                    <div class="file-meta">
                        <span class="file-tag">
                            <i class="fas fa-lock"></i> AES-256 Encrypted
                        </span>
                        <span class="file-tag">
                            <i class="fas fa-download"></i> ${file.downloadCount || 0} downloads
                        </span>
                    </div>
                </div>
                <div class="file-actions">
                    <button class="file-action-btn btn-download-file" data-file-id="${file.id}">
                        <i class="fas fa-download"></i> Download
                    </button>
                    <button class="file-action-btn btn-share-file" data-file-id="${file.id}">
                        <i class="fas fa-share"></i> Share
                    </button>
                    <button class="file-action-btn btn-delete-file" data-file-id="${file.id}">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            </div>
            <div class="text-right">
                <div class="text-sm ${isExpired ? 'text-red-500' : daysLeft <= 7 ? 'text-yellow-500' : 'text-green-500'}">
                    ${isExpired ? 'Expired' : daysLeft + ' days left'}
                </div>
                <div class="text-xs opacity-70 mt-1">${formatFileSize(file.size)}</div>
            </div>
        </div>
    `;
    
    // Add event listeners
    const downloadBtn = fileCard.querySelector('.btn-download-file');
    const shareBtn = fileCard.querySelector('.btn-share-file');
    const deleteBtn = fileCard.querySelector('.btn-delete-file');
    
    downloadBtn.addEventListener('click', () => downloadFile(file.id));
    shareBtn.addEventListener('click', () => shareFile(file.id));
    deleteBtn.addEventListener('click', () => deleteFile(file.id));
    
    return fileCard;
}

function shareFile(fileId) {
    const file = appState.files.find(f => f.id === fileId);
    if (!file) return;

    // Create a shareable link (in real app, this would be a proper shareable URL)
    const shareUrl = `${window.location.origin}/file/${file.id}`;
    
    // Copy to clipboard
    navigator.clipboard.writeText(shareUrl).then(() => {
        showToast('Shareable link copied to clipboard!', 'success');
    }).catch(() => {
        // Fallback for older browsers
        const tempInput = document.createElement('input');
        tempInput.value = shareUrl;
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand('copy');
        document.body.removeChild(tempInput);
        showToast('Shareable link copied to clipboard!', 'success');
    });
}

function setupFileUpload() {
    const fileInput = document.getElementById('file-input');
    const uploadArea = document.getElementById('upload-area');
    const fileName = document.getElementById('file-name');
    const uploadBtn = document.getElementById('upload-btn');
    
    if (!uploadArea) return;
    
    uploadArea.addEventListener('click', () => fileInput.click());
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('drag-over');
    });
    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('drag-over');
    });
    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('drag-over');
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            handleFileSelect(files[0]);
        }
    });
    
    fileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            handleFileSelect(e.target.files[0]);
        }
    });
    
    function handleFileSelect(file) {
        if (file.size > 100 * 1024 * 1024) { // 100MB limit
            showToast('File size must be less than 100MB', 'error');
            return;
        }
        
        fileName.textContent = file.name;
        fileName.classList.remove('hidden');
        uploadBtn.disabled = false;
        
        uploadBtn.onclick = () => {
            const expiryHours = parseInt(document.getElementById('expiry-time').value);
            uploadFile(file, expiryHours);
        };
    }
}

function resetUploadInterface() {
    document.getElementById('file-name').classList.add('hidden');
    document.getElementById('upload-btn').disabled = true;
    document.getElementById('progress-container').classList.add('hidden');
    document.getElementById('progress-bar-fill').style.width = '0%';
    document.getElementById('progress-percent').textContent = '0%';
    document.getElementById('file-input').value = '';
}