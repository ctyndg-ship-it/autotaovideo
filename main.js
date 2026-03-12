document.addEventListener('DOMContentLoaded', () => {
    // --- Quản lý Trạng thái ---
    let queue = JSON.parse(localStorage.getItem('videoQueue')) || [];
    let library = JSON.parse(localStorage.getItem('videoLibrary')) || [
        { id: 'VID-001', topic: 'Phim tài liệu Thiên nhiên', duration: '60s', created: '10/03/2024 10:30' },
        { id: 'VID-002', topic: 'Xu hướng Tương lai AI', duration: '30s', created: '11/03/2024 14:15' }
    ];

    // --- Các phần tử DOM ---
    const navItems = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('.section');
    const createForm = document.getElementById('create-video-form');
    const queueBody = document.getElementById('queue-body');
    const libraryBody = document.getElementById('library-body');
    const generateBatchBtn = document.getElementById('generate-batch');

    // --- Logic Điều hướng ---
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const target = item.getAttribute('data-section');
            
            // Cập nhật Menu đang hoạt động
            navItems.forEach(i => i.classList.remove('active'));
            item.classList.add('active');
            
            // Cập nhật Section đang hiển thị
            sections.forEach(sec => {
                sec.classList.remove('active');
                if (sec.id === target) sec.classList.add('active');
            });

            if (target === 'queue-section') renderQueue();
            if (target === 'library-section') renderLibrary();
        });
    });

    // --- Logic Xử lý Video ---
    function generateVideo(topic, duration, language, voice) {
        const id = `Q-${Math.floor(Math.random() * 9000) + 1000}`;
        const newVideo = {
            id,
            topic,
            duration,
            language,
            voice,
            status: 'Pending',
            rendering: '0%',
            created: new Date().toLocaleString('vi-VN', { hour12: false, month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
        };
        
        queue.push(newVideo);
        saveState();
        simulateProgress(id);
    }

    function simulateProgress(id) {
        const video = queue.find(v => v.id === id);
        if (!video) return;

        video.status = 'Processing';
        let progress = 0;
        
        const interval = setInterval(() => {
            progress += Math.floor(Math.random() * 20) + 5;
            if (progress >= 100) {
                progress = 100;
                video.rendering = '100%';
                video.status = 'Completed';
                clearInterval(interval);
                
                // Chuyển sang thư viện sau 1 giây
                setTimeout(() => {
                    moveToLibrary(id);
                }, 1000);
            } else {
                video.rendering = `${progress}%`;
            }
            renderQueue();
            saveState();
        }, 1500);
    }

    function moveToLibrary(id) {
        const index = queue.findIndex(v => v.id === id);
        if (index === -1) return;
        
        const video = queue.splice(index, 1)[0];
        const libraryItem = {
            id: video.id.replace('Q-', 'VID-'),
            topic: video.topic,
            duration: video.duration,
            created: video.created
        };
        
        library.unshift(libraryItem);
        saveState();
        renderQueue();
        renderLibrary();
    }

    // --- Hàm Hỗ trợ Hiển thị ---
    function renderQueue() {
        if (!queueBody) return;
        queueBody.innerHTML = queue.length ? '' : '<tr><td colspan="7" style="text-align:center; padding: 2rem;">Không có tác vụ đang xử lý</td></tr>';
        
        queue.forEach(v => {
            const row = document.createElement('tr');
            const statusClass = v.status.toLowerCase();
            
            // Dịch trạng thái sang tiếng Việt cho Badge
            let displayStatus = 'Đang chờ';
            if (v.status === 'Processing') displayStatus = 'Đang tạo';
            if (v.status === 'Completed') displayStatus = 'Hoàn tất';

            row.innerHTML = `
                <td>${v.id}</td>
                <td>${v.topic}</td>
                <td><span class="badge badge-${statusClass}">${displayStatus}</span></td>
                <td><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg></td>
                <td>${v.voice}</td>
                <td>
                    <div style="width: 100%; height: 6px; background: rgba(255,255,255,0.05); border-radius: 10px; margin-bottom: 4px;">
                        <div style="width: ${v.rendering}; height: 100%; background: var(--primary); border-radius: 10px; transition: width 0.3s ease;"></div>
                    </div>
                    <span style="font-size: 0.7rem;">${v.rendering}</span>
                </td>
                <td>${v.created}</td>
            `;
            queueBody.appendChild(row);
        });
    }

    function renderLibrary() {
        if (!libraryBody) return;
        libraryBody.innerHTML = library.length ? '' : '<tr><td colspan="5" style="text-align:center; padding: 2rem;">Thư viện trống</td></tr>';
        
        library.forEach(v => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${v.id}</td>
                <td>${v.topic}</td>
                <td>${v.duration}</td>
                <td>
                    <button class="nav-item" style="padding: 0.4rem 0.8rem; font-size: 0.8rem; background: rgba(255,255,255,0.05); border: 1px solid var(--border-glass);">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                        Tải về
                    </button>
                </td>
                <td>${v.created}</td>
            `;
            libraryBody.appendChild(row);
        });
    }

    function saveState() {
        localStorage.setItem('videoQueue', JSON.stringify(queue));
        localStorage.setItem('videoLibrary', JSON.stringify(library));
    }

    // --- Lắng nghe Sự kiện ---
    createForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const data = {
            topic: document.getElementById('topic').value,
            duration: document.getElementById('duration').value,
            language: document.getElementById('language').value,
            voice: document.getElementById('voice').value
        };
        
        generateVideo(data.topic, data.duration, data.language, data.voice);
        createForm.reset();
        
        // Phản hồi trực quan
        const btn = document.getElementById('generate-single');
        btn.innerHTML = 'Đang thêm vào Hàng đợi...';
        btn.style.opacity = '0.7';
        setTimeout(() => {
            btn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg> Tạo Video';
            btn.style.opacity = '1';
            // Chuyển sang hàng đợi
            document.querySelector('[data-section="queue-section"]').click();
        }, 800);
    });

    generateBatchBtn.addEventListener('click', () => {
        const topic = document.getElementById('topic').value || 'Video Loạt';
        const count = parseInt(document.getElementById('count').value) || 3;
        const duration = document.getElementById('duration').value;
        const language = document.getElementById('language').value;
        const voice = document.getElementById('voice').value;

        for (let i = 1; i <= count; i++) {
            generateVideo(`${topic} (Phần ${i})`, duration, language, voice);
        }
        
        createForm.reset();
        document.querySelector('[data-section="queue-section"]').click();
    });

    // Tải dữ liệu ban đầu
    renderQueue();
    renderLibrary();
});
