const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const browseBtn = document.getElementById('browseBtn');
const filesContainer = document.getElementById('filesContainer');

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf', 
                       'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                       'text/plain'];

let fileList = [];

browseBtn.addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', (e) => handleFiles(e.target.files));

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
    handleFiles(e.dataTransfer.files);
});

function handleFiles(files) {
    Array.from(files).forEach(file => {
        if (validateFile(file)) {
            const fileObj = {
                id: Date.now() + Math.random(),
                file: file,
                progress: 0,
                status: 'uploading'
            };
            fileList.push(fileObj);
            displayFile(fileObj);
            simulateUpload(fileObj);
        }
    });
    fileInput.value = '';
}

function validateFile(file) {
    if (file.size > MAX_FILE_SIZE) {
        alert(`${file.name} exceeds 5MB limit`);
        return false;
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
        alert(`${file.name} is not a supported file type`);
        return false;
    }
    return true;
}

function displayFile(fileObj) {
    const fileItem = document.createElement('div');
    fileItem.className = 'file-item';
    fileItem.id = `file-${fileObj.id}`;

    const isImage = fileObj.file.type.startsWith('image/');
    
    let previewHTML = '';
    if (isImage) {
        const url = URL.createObjectURL(fileObj.file);
        previewHTML = `<div class="file-preview"><img src="${url}" alt="preview"></div>`;
    } else {
        const icon = getFileIcon(fileObj.file.type);
        previewHTML = `<div class="file-icon">${icon}</div>`;
    }

    fileItem.innerHTML = `
        ${previewHTML}
        <div class="file-info">
            <div class="file-name">${fileObj.file.name}</div>
            <div class="file-meta">${formatFileSize(fileObj.file.size)} • ${getFileType(fileObj.file.type)}</div>
            <div class="progress-bar">
                <div class="progress-fill" style="width: 0%"></div>
            </div>
            <div class="file-status uploading">Uploading...</div>
        </div>
        <button class="remove-btn" onclick="removeFile('${fileObj.id}')">×</button>
    `;

    filesContainer.appendChild(fileItem);
}

function simulateUpload(fileObj) {
    const fileItem = document.getElementById(`file-${fileObj.id}`);
    const progressFill = fileItem.querySelector('.progress-fill');
    const statusEl = fileItem.querySelector('.file-status');

    const interval = setInterval(() => {
        fileObj.progress += Math.random() * 15;
        
        if (fileObj.progress >= 100) {
            fileObj.progress = 100;
            fileObj.status = 'success';
            progressFill.style.width = '100%';
            statusEl.textContent = 'Upload complete';
            statusEl.className = 'file-status success';
            clearInterval(interval);
        } else {
            progressFill.style.width = fileObj.progress + '%';
        }
    }, 200);
}

function removeFile(fileId) {
    const fileItem = document.getElementById(`file-${fileId}`);
    fileItem.style.transition = 'opacity 0.3s, transform 0.3s';
    fileItem.style.opacity = '0';
    fileItem.style.transform = 'translateX(20px)';
    
    setTimeout(() => {
        fileItem.remove();
        fileList = fileList.filter(f => f.id != fileId);
    }, 300);
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

function getFileType(mimeType) {
    if (mimeType.startsWith('image/')) return 'Image';
    if (mimeType === 'application/pdf') return 'PDF';
    if (mimeType.includes('word')) return 'Document';
    if (mimeType === 'text/plain') return 'Text';
    return 'File';
}

function getFileIcon(mimeType) {
    if (mimeType === 'application/pdf') return '📄';
    if (mimeType.includes('word')) return '📝';
    if (mimeType === 'text/plain') return '📃';
    return '📎';
}
