 // ==================== DATA ====================
    let currentUser = JSON.parse(localStorage.getItem('tubehub_user')) || null;
    let videos = JSON.parse(localStorage.getItem('tubehub_videos')) || [
        {
            id: 1,
            title: "JavaScript Tutorial for Beginners",
            description: "Learn JavaScript from scratch! Full course 2025",
            videoId: "dQw4w9WgXcQ",
            channelId: 1,
            channelName: "CodeMaster",
            channelAvatar: "CM",
            views: 1250000,
            likes: [],
            comments: [
                { author: "John", text: "Great video!", date: "2025-01-15" },
                { author: "Anna", text: "Thanks for this!", date: "2025-01-16" }
            ],
            category: "Tutorial",
            date: "2025-01-10"
        },
        {
            id: 2,
            title: "Amazing Nature 4K",
            description: "Beautiful nature footage",
            videoId: "dQw4w9WgXcQ",
            channelId: 2,
            channelName: "NatureWorld",
            channelAvatar: "NW",
            views: 890000,
            likes: [],
            comments: [],
            category: "Entertainment",
            date: "2025-01-12"
        },
        {
            id: 3,
            title: "Top 10 Programming Languages 2025",
            description: "Which language should you learn?",
            videoId: "dQw4w9WgXcQ",
            channelId: 1,
            channelName: "CodeMaster",
            channelAvatar: "CM",
            views: 560000,
            likes: [],
            comments: [],
            category: "Tutorial",
            date: "2025-01-14"
        }
    ];

    let channels = JSON.parse(localStorage.getItem('tubehub_channels')) || [
        { id: 1, name: "CodeMaster", avatar: "CM", subscribers: [], userId: null },
        { id: 2, name: "NatureWorld", avatar: "NW", subscribers: [], userId: null }
    ];

    let nextVideoId = videos.length + 1;
    let nextChannelId = channels.length + 1;

    function saveData() {
        localStorage.setItem('tubehub_user', JSON.stringify(currentUser));
        localStorage.setItem('tubehub_videos', JSON.stringify(videos));
        localStorage.setItem('tubehub_channels', JSON.stringify(channels));
    }

    function getYouTubeId(url) {
        if (!url) return null;
        const patterns = [
            /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&?#]+)/,
            /^([a-zA-Z0-9_-]{11})$/
        ];
        for (let pattern of patterns) {
            const match = url.match(pattern);
            if (match) return match[1];
        }
        return url;
    }

    // ==================== AUTH ====================
    function showAuthModal() {
        document.getElementById('authModal').style.display = 'flex';
    }

    function login() {
        const name = document.getElementById('authName').value.trim();
        const channelName = document.getElementById('authChannel').value.trim();
        
        if (!name) {
            alert("Ismingizni kiriting!");
            return;
        }

        let channel = channels.find(c => c.name === channelName);
        if (!channelName) {
            // Create new channel
            channel = {
                id: nextChannelId++,
                name: name + "'s Channel",
                avatar: name.substring(0, 2).toUpperCase(),
                subscribers: [],
                userId: Date.now()
            };
            channels.push(channel);
        }

        currentUser = {
            id: Date.now(),
            name: name,
            channelId: channel.id,
            channelName: channel.name,
            likedVideos: [],
            subscribedChannels: []
        };

        saveData();
        closeModal('authModal');
        updateUI();
        renderAll();
    }

    function logout() {
        currentUser = null;
        saveData();
        updateUI();
        renderAll();
        showAuthModal();
    }

    function updateUI() {
        const avatar = document.getElementById('userAvatar');
        if (currentUser) {
            avatar.innerHTML = currentUser.name.substring(0, 2).toUpperCase();
            avatar.onclick = () => {
                if (confirm(`${currentUser.name}, chiqish?`)) logout();
            };
        } else {
            avatar.innerHTML = "👤";
            avatar.onclick = showAuthModal;
        }
    }

    // ==================== VIDEO FUNCTIONS ====================
    function showUploadModal() {
        if (!currentUser) {
            alert("Avval kiring!");
            showAuthModal();
            return;
        }
        document.getElementById('uploadModal').style.display = 'flex';
    }

    function uploadVideo() {
        const title = document.getElementById('videoTitle').value.trim();
        const desc = document.getElementById('videoDesc').value.trim();
        const url = document.getElementById('videoUrl').value.trim();
        const category = document.getElementById('videoCategory').value;

        if (!title || !desc || !url) {
            alert("Hamma maydonlarni to'ldiring!");
            return;
        }

        const videoId = getYouTubeId(url);
        if (!videoId) {
            alert("To'g'ri YouTube link yoki ID kiriting!");
            return;
        }

        const newVideo = {
            id: nextVideoId++,
            title: title,
            description: desc,
            videoId: videoId,
            channelId: currentUser.channelId,
            channelName: currentUser.channelName,
            channelAvatar: currentUser.name.substring(0, 2).toUpperCase(),
            views: 0,
            likes: [],
            comments: [],
            category: category,
            date: new Date().toISOString().split('T')[0]
        };

        videos.unshift(newVideo);
        saveData();

        closeModal('uploadModal');
        document.getElementById('videoTitle').value = '';
        document.getElementById('videoDesc').value = '';
        document.getElementById('videoUrl').value = '';
        
        alert("✅ Video yuklandi!");
        renderAll();
        showPage('home');
    }

    function likeVideo(videoId) {
        if (!currentUser) {
            showAuthModal();
            return;
        }
        
        const video = videos.find(v => v.id === videoId);
        if (!video) return;
        
        const index = video.likes.indexOf(currentUser.id);
        if (index === -1) {
            video.likes.push(currentUser.id);
            if (!currentUser.likedVideos.includes(videoId)) {
                currentUser.likedVideos.push(videoId);
            }
        } else {
            video.likes.splice(index, 1);
            currentUser.likedVideos = currentUser.likedVideos.filter(id => id !== videoId);
        }
        
        saveData();
        renderAll();
        if (currentVideoId === videoId) {
            watchVideo(videoId);
        }
    }

    function addComment(videoId) {
        const input = document.getElementById('commentInput');
        const text = input?.value.trim();
        
        if (!text) return;
        if (!currentUser) {
            showAuthModal();
            return;
        }
        
        const video = videos.find(v => v.id === videoId);
        if (video) {
            video.comments.push({
                author: currentUser.name,
                text: text,
                date: new Date().toISOString().split('T')[0]
            });
            saveData();
            input.value = '';
            watchVideo(videoId);
        }
    }

    function subscribe(channelId) {
        if (!currentUser) {
            showAuthModal();
            return;
        }
        
        const channel = channels.find(c => c.id === channelId);
        if (!channel) return;
        
        const index = currentUser.subscribedChannels.indexOf(channelId);
        if (index === -1) {
            currentUser.subscribedChannels.push(channelId);
            channel.subscribers.push(currentUser.id);
        } else {
            currentUser.subscribedChannels.splice(index, 1);
            channel.subscribers = channel.subscribers.filter(id => id !== currentUser.id);
        }
        
        saveData();
        renderAll();
        if (currentVideoId === videoId) {
            watchVideo(currentVideoId);
        }
    }

    // ==================== RENDER ====================
    function renderVideoCard(video) {
        const isLiked = currentUser && video.likes.includes(currentUser.id);
        
        return `
            <div class="video-card" onclick="watchVideo(${video.id})">
                <div class="thumbnail">
                    <iframe src="https://www.youtube.com/embed/${video.videoId}" frameborder="0"></iframe>
                    <div class="video-duration">${Math.floor(Math.random() * 20) + 1}:${Math.floor(Math.random() * 59)}</div>
                </div>
                <div class="video-info">
                    <div class="channel-avatar">${video.channelAvatar}</div>
                    <div class="video-details">
                        <h4>${video.title}</h4>
                        <p>${video.channelName}</p>
                        <p>${video.views.toLocaleString()} ko'rish • ${video.date}</p>
                    </div>
                </div>
            </div>
        `;
    }

    function renderHome() {
        const container = document.getElementById('homeVideos');
        if (container) {
            container.innerHTML = videos.map(v => renderVideoCard(v)).join('');
        }
    }

    function renderTrending() {
        const container = document.getElementById('trendingVideos');
        if (container) {
            const sorted = [...videos].sort((a, b) => b.views - a.views);
            container.innerHTML = sorted.map(v => renderVideoCard(v)).join('');
        }
    }

    function renderSubscriptions() {
        const container = document.getElementById('subscriptionsVideos');
        if (container && currentUser) {
            const subVideos = videos.filter(v => currentUser.subscribedChannels.includes(v.channelId));
            container.innerHTML = subVideos.map(v => renderVideoCard(v)).join('');
            if (subVideos.length === 0) {
                container.innerHTML = '<div style="text-align:center; padding:50px;">📭 Hali obuna bo\'lgan kanallardan video yo\'q</div>';
            }
        } else if (container && !currentUser) {
            container.innerHTML = '<div style="text-align:center; padding:50px;">🔒 Obunalarni ko\'rish uchun kiring</div>';
        }
    }

    function renderLibrary() {
        const container = document.getElementById('likedVideos');
        if (container && currentUser) {
            const liked = videos.filter(v => currentUser.likedVideos.includes(v.id));
            container.innerHTML = liked.map(v => renderVideoCard(v)).join('');
            if (liked.length === 0) {
                container.innerHTML = '<div style="text-align:center; padding:50px;">❤️ Yoqtirgan videolaringiz shu yerda ko\'rinadi</div>';
            }
        } else if (container && !currentUser) {
            container.innerHTML = '<div style="text-align:center; padding:50px;">🔒 Kutubxonani ko\'rish uchun kiring</div>';
        }
    }

    function renderMyChannel() {
        const channelContainer = document.getElementById('channelInfo');
        const videosContainer = document.getElementById('channelVideos');
        
        if (currentUser) {
            const channel = channels.find(c => c.id === currentUser.channelId);
            const userVideos = videos.filter(v => v.channelId === currentUser.channelId);
            
            channelContainer.innerHTML = `
                <div style="background: linear-gradient(135deg, #1a1a1a, #2a2a2a); border-radius: 15px; padding: 30px; margin-bottom: 30px;">
                    <div style="display: flex; gap: 25px; align-items: center; flex-wrap: wrap;">
                        <div style="width: 100px; height: 100px; border-radius: 50%; background: #ff0000; display: flex; align-items: center; justify-content: center; font-size: 40px;">
                            ${channel.avatar}
                        </div>
                        <div>
                            <h2>${channel.name}</h2>
                            <p>📹 ${userVideos.length} video • 👥 ${channel.subscribers.length} obunachi</p>
                        </div>
                    </div>
                </div>
            `;
            
            videosContainer.innerHTML = userVideos.map(v => renderVideoCard(v)).join('');
            if (userVideos.length === 0) {
                videosContainer.innerHTML = '<div style="text-align:center; padding:50px;">📭 Hali video yuklamagansiz. Yuklash uchun yuqoridagi 📤 tugmasini bosing!</div>';
            }
        } else {
            channelContainer.innerHTML = '<div style="text-align:center; padding:50px;">🔒 Kanalni ko\'rish uchun kiring</div>';
            videosContainer.innerHTML = '';
        }
    }

    let currentVideoId = null;

    function watchVideo(videoId) {
        const video = videos.find(v => v.id === videoId);
        if (!video) return;
        
        currentVideoId = videoId;
        video.views++;
        saveData();
        
        const isLiked = currentUser && video.likes.includes(currentUser.id);
        const isSubscribed = currentUser && currentUser.subscribedChannels.includes(video.channelId);
        const channel = channels.find(c => c.id === video.channelId);
        
        const container = document.getElementById('watchContainer');
        container.innerHTML = `
            <div class="watch-container">
                <div class="watch-main">
                    <div class="video-player">
                        <iframe src="https://www.youtube.com/embed/${video.videoId}?autoplay=1" frameborder="0" allowfullscreen></iframe>
                    </div>
                    <h3 class="video-title">${video.title}</h3>
                    <div class="video-stats">
                        ${video.views.toLocaleString()} ko'rish • ${video.date}
                    </div>
                    <div class="channel-section">
                        <div class="channel-info">
                            <div class="channel-avatar" style="width: 50px; height: 50px; font-size: 20px;">${video.channelAvatar}</div>
                            <div>
                                <h4>${video.channelName}</h4>
                                <p>${channel?.subscribers.length || 0} obunachi</p>
                            </div>
                        </div>
                        <div style="display: flex; gap: 10px;">
                            <button class="subscribe-btn ${isSubscribed ? 'subscribed' : ''}" onclick="subscribe(${video.channelId})">
                                ${isSubscribed ? '✅ Obunada' : '➕ Obuna bo\'lish'}
                            </button>
                            <div class="action-btn ${isLiked ? 'liked' : ''}" onclick="likeVideo(${video.id})">
                                👍 ${video.likes.length}
                            </div>
                        </div>
                    </div>
                    <div class="comments-section">
                        <h4>💬 Kommentariyalar (${video.comments.length})</h4>
                        <div class="comment-input">
                            <input type="text" id="commentInput" placeholder="Kommentariya qoldiring...">
                            <button onclick="addComment(${video.id})">Yuborish</button>
                        </div>
                        <div id="commentsList">
                            ${video.comments.map(c => `
                                <div class="comment">
                                    <div class="channel-avatar" style="width: 35px; height: 35px;">${c.author.substring(0,2).toUpperCase()}</div>
                                    <div class="comment-content">
                                        <div class="comment-author">${c.author}</div>
                                        <div class="comment-text">${c.text}</div>
                                        <div class="comment-date">${c.date}</div>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
                <div class="watch-sidebar">
                    <div class="video-grid" style="grid-template-columns: 1fr;">
                        ${videos.filter(v => v.id !== videoId).slice(0, 10).map(v => renderVideoCard(v)).join('')}
                    </div>
                </div>
            </div>
        `;
        
        showPage('watch');
    }

    function showMyChannel() {
        showPage('channel');
        renderMyChannel();
    }

    function searchVideos() {
        const query = document.getElementById('searchInput').value.toLowerCase();
        if (!query) {
            renderHome();
            showPage('home');
            return;
        }
        
        const filtered = videos.filter(v => 
            v.title.toLowerCase().includes(query) || 
            v.channelName.toLowerCase().includes(query)
        );
        
        const container = document.getElementById('homeVideos');
        container.innerHTML = filtered.map(v => renderVideoCard(v)).join('');
        if (filtered.length === 0) {
            container.innerHTML = '<div style="text-align:center; padding:50px;">🔍 Hech narsa topilmadi</div>';
        }
        showPage('home');
    }

    // ==================== PAGE NAVIGATION ====================
    function showPage(page) {
        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        document.getElementById(`${page}Page`).classList.add('active');
        
        if (page === 'home') renderHome();
        if (page === 'trending') renderTrending();
        if (page === 'subscriptions') renderSubscriptions();
        if (page === 'library') renderLibrary();
    }

    function closeModal(modalId) {
        document.getElementById(modalId).style.display = 'none';
    }

    function renderAll() {
        renderHome();
        renderTrending();
        renderSubscriptions();
        renderLibrary();
        if (document.getElementById('channelPage').classList.contains('active')) {
            renderMyChannel();
        }
    }

    // Close modals on click outside
    window.onclick = function(e) {
        if (e.target.classList.contains('modal')) {
            e.target.style.display = 'none';
        }
    }

    // ==================== INIT ====================
    updateUI();
    renderAll();