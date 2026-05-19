// script.js
let currentUser = {
    id: 1,
    name: "Syed Sajeel",
    handle: "@sajeel_dev",
    avatar: "https://picsum.photos/id/64/150/150",
    bannerColor: "from-blue-500 to-purple-600",
    bio: "Frontend Engineer | Building cool web experiences",
    following: 142,
    followers: 1240,
    isOwn: true
};
let allUsers = {
    1: currentUser,
    2: { id: 2, name: "Elon Musk", handle: "@elonmusk", avatar: "https://picsum.photos/id/201/150/150", bannerColor: "from-gray-800 to-black", bio: "CEO of SpaceX & Tesla", following: 450, followers: 189000000, isOwn: false },
    3: { id: 3, name: "Taylor Swift", handle: "@taylorswift13", avatar: "https://picsum.photos/id/64/150/150", bannerColor: "from-pink-500 to-purple-600", bio: "Singer, songwriter, and cat lover", following: 0, followers: 95000000, isOwn: false }
};
let myTweets = [];
let allTweets = [
    { id: 101, user: allUsers[2], content: "The future is going to be wild. AI, space travel, and sustainable energy are just the beginning.", time: "14m", likes: 45230, comments: 892, liked: false },
    { id: 102, user: allUsers[3], content: "New album dropping soon. Can't wait for you to hear it ❤️", time: "2h", likes: 89340, comments: 1240, liked: true }
];

function viewProfile(user) {
    const profileUser = typeof user === 'object' ? user : Object.values(allUsers).find(u => u.name === user);
    if (!profileUser) return;
    document.getElementById('home-view').classList.add('hidden');
    document.getElementById('profile-view').classList.remove('hidden');
    document.getElementById('nav-home').classList.remove('active');
    document.getElementById('nav-profile').classList.add('active');
    document.getElementById('page-title').textContent = profileUser.name;
    
    document.getElementById('profile-header').innerHTML = `
        <div class="relative">
            <div class="h-48 bg-gradient-to-r ${profileUser.bannerColor}"></div>
            <div class="absolute -bottom-12 left-6 border-4 border-black rounded-full">
                <img src="${profileUser.avatar}" class="w-32 h-32 rounded-full object-cover">
            </div>
            ${profileUser.isOwn ? `
            <div class="flex justify-end pt-4 px-4">
                <button onclick="showEditModal()" class="border border-gray-400 hover:bg-gray-900 px-6 py-2 rounded-3xl font-bold">Edit profile</button>
            </div>` : ''}
        </div>
        <div class="px-6 pt-14">
            <h1 class="text-2xl font-bold">${profileUser.name}</h1>
            <p class="text-gray-500">${profileUser.handle}</p>
            <p class="mt-3">${profileUser.bio}</p>
            <div class="flex gap-6 mt-4">
                <div><span class="font-bold">${profileUser.following}</span> <span class="text-gray-500">Following</span></div>
                <div><span class="font-bold">${(profileUser.followers/1000000).toFixed(1)}M</span> <span class="text-gray-500">Followers</span></div>
            </div>
        </div>
    `;
    
    const feed = document.getElementById('profile-feed');
    feed.innerHTML = (profileUser.isOwn && myTweets.length > 0) 
        ? myTweets.map(t => `
            <div class="p-4 flex gap-4 tweet-hover border-b border-gray-800">
                <img src="${t.user.avatar}" class="w-11 h-11 rounded-full">
                <div class="flex-1 min-w-0">
                    <div class="flex items-center gap-2">
                        <span class="font-bold">${t.user.name}</span>
                        <span class="text-gray-500">${t.user.handle}</span>
                        <span class="text-gray-500">· now</span>
                        <div class="ml-auto flex gap-3">
                            <button onclick="editTweet(${t.id}); event.stopImmediatePropagation()" class="text-blue-500 hover:text-blue-400"><i class="fa-solid fa-pen"></i></button>
                            <button onclick="deleteTweet(${t.id}); event.stopImmediatePropagation()" class="text-red-500 hover:text-red-400"><i class="fa-solid fa-trash"></i></button>
                        </div>
                    </div>
                    <p class="tweet-content mt-1">${t.content}</p>
                </div>
            </div>`).join('')
        : `<div class="p-10 text-center text-gray-500">No posts available yet.</div>`;
}

function renderFeed() {
    const container = document.getElementById('feed');
    container.innerHTML = '';
    
    [...myTweets, ...allTweets].forEach(tweet => {
        // Sirf un tweets par edit/delete dikhao jo logged-in user (Syed Sajeel) ke hain
        const isMyTweet = tweet.user.id === currentUser.id;
        
        const div = document.createElement('div');
        div.className = `p-4 flex gap-4 tweet-hover border-b border-gray-800`;
        div.innerHTML = `
            <img src="${tweet.user.avatar}" onclick="viewProfile('${tweet.user.name}')" class="w-11 h-11 rounded-full cursor-pointer user-clickable">
            <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2">
                    <span onclick="viewProfile('${tweet.user.name}')" class="font-bold cursor-pointer user-clickable">${tweet.user.name}</span>
                    <span class="text-gray-500">${tweet.user.handle}</span>
                    <span class="text-gray-500">· ${tweet.time}</span>
                    
                    ${isMyTweet ? `
                    <div class="ml-auto flex gap-3">
                        <button onclick="editTweet(${tweet.id}); event.stopImmediatePropagation()" class="text-blue-500 hover:text-blue-400"><i class="fa-solid fa-pen"></i></button>
                        <button onclick="deleteTweet(${tweet.id}); event.stopImmediatePropagation()" class="text-red-500 hover:text-red-400"><i class="fa-solid fa-trash"></i></button>
                    </div>
                    ` : ''}
                </div>
                <p class="tweet-content mt-1">${tweet.content}</p>
                <div class="flex justify-between mt-5 text-gray-500">
                    <button onclick="comment(${tweet.id}); event.stopImmediatePropagation()" class="flex items-center gap-2 hover:text-blue-400">
                        <i class="fa-regular fa-comment"></i><span>${tweet.comments}</span>
                    </button>
                    <button onclick="likeTweet(${tweet.id}); event.stopImmediatePropagation()" class="flex items-center gap-2 ${tweet.liked ? 'text-red-500' : 'hover:text-red-500'}">
                        <i class="${tweet.liked ? 'fa-solid' : 'fa-regular'} fa-heart"></i><span>${tweet.likes}</span>
                    </button>
                </div>
            </div>
        `;
        container.appendChild(div);
    });
}

function renderWhoToFollow() {
    const container = document.getElementById('who-to-follow');
    const suggested = [allUsers[2], allUsers[3]];
    container.innerHTML = suggested.map(user => `
        <div class="flex items-center justify-between">
            <div class="flex items-center gap-3">
                <img src="${user.avatar}" onclick="viewProfile('${user.name}')" class="w-10 h-10 rounded-full cursor-pointer">
                <div>
                    <div class="font-bold text-sm">${user.name}</div>
                    <div class="text-gray-500 text-sm">${user.handle}</div>
                </div>
            </div>
            <button onclick="alert('Followed ${user.name} (Demo)')" class="border border-white px-5 py-1 text-sm font-bold rounded-3xl hover:bg-white hover:text-black">Follow</button>
        </div>
    `).join('');
}

function postTweet() {
    const input = document.getElementById('tweet-input');
    const text = input.value.trim();
    if (!text) return;
    
    myTweets.unshift({
        id: Date.now(),
        user: currentUser,
        content: text,
        time: "now",
        likes: 0,
        comments: 0,
        liked: false
    });
    
    input.value = '';
    document.getElementById('tweet-btn').disabled = true;
    document.getElementById('char-count').textContent = 280;
    renderFeed();
    
    if (!document.getElementById('profile-view').classList.contains('hidden')) {
        viewProfile(currentUser);
    }
}

// EDIT TWEET FUNCTION (NEW)
function editTweet(id) {
    const tweetIndex = myTweets.findIndex(t => t.id === id);
    if (tweetIndex !== -1) {
        const currentText = myTweets[tweetIndex].content;
        const newText = prompt("Edit your tweet:", currentText);
        
        // Agar user ne cancel nahi kiya aur text khali nahi hai toh update kar do
        if (newText !== null && newText.trim() !== '') {
            myTweets[tweetIndex].content = newText.trim();
            renderFeed();
            
            // Agar profile view khula hai toh usay bhi update karo
            if (!document.getElementById('profile-view').classList.contains('hidden')) {
                viewProfile(currentUser);
            }
        }
    }
}

function deleteTweet(id) {
    if (confirm("Delete this tweet?")) {
        myTweets = myTweets.filter(t => t.id !== id);
        renderFeed();
        
        if (!document.getElementById('profile-view').classList.contains('hidden')) {
            viewProfile(currentUser);
        }
    }
}

function likeTweet(id) {
    const tweet = [...myTweets, ...allTweets].find(t => t.id === id);
    if (tweet) {
        tweet.liked = !tweet.liked;
        tweet.likes += tweet.liked ? 1 : -1;
        renderFeed();
    }
}

function comment(id) {
    const text = prompt("Write your comment:");
    if (text) alert("Comment posted! (Demo)");
}

function switchTab(tab) {
    if (tab === 'home') {
        document.getElementById('home-view').classList.remove('hidden');
        document.getElementById('profile-view').classList.add('hidden');
        document.getElementById('nav-home').classList.add('active');
        document.getElementById('nav-profile').classList.remove('active');
        document.getElementById('page-title').textContent = 'Home';
        renderFeed(); // Home par wapis aane par feed dobara render karo taake updates dikhein
    } else {
        viewProfile(currentUser);
    }
}

function showEditModal() {
    document.getElementById('modal-name').value = currentUser.name;
    document.getElementById('modal-bio').value = currentUser.bio;
    document.getElementById('edit-modal').classList.remove('hidden');
}

function hideEditModal() {
    document.getElementById('edit-modal').classList.add('hidden');
}

function saveProfile() {
    currentUser.name = document.getElementById('modal-name').value || currentUser.name;
    currentUser.bio = document.getElementById('modal-bio').value || currentUser.bio;
    hideEditModal();
    viewProfile(currentUser);
}

document.getElementById('tweet-input').addEventListener('input', function () {
    const count = 280 - this.value.length;
    document.getElementById('char-count').textContent = count;
    document.getElementById('tweet-btn').disabled = count < 0 || this.value.trim() === '';
});

window.onload = () => {
    renderFeed();
    renderWhoToFollow();
};