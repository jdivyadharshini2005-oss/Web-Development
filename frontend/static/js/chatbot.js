// Chatbot Page JS — Full chat UI logic

const chatMessages = document.getElementById('chatMessages');
const userInput = document.getElementById('userInput');
const sendBtn = document.getElementById('sendBtn');
const typingIndicator = document.getElementById('typingIndicator');
const imageModal = new bootstrap.Modal(document.getElementById('imageModal'));

// Configure marked.js for markdown rendering
if (typeof marked !== 'undefined') {
    marked.setOptions({
        breaks: true,
        gfm: true
    });
}

// ─── Send Message ─────────────────────────────────────────────────────────────
async function sendMessage() {
    const text = userInput.value.trim();
    if (!text) return;

    // Add user bubble
    appendMessage(text, 'user');
    userInput.value = '';
    autoResize(userInput);
    userInput.focus();

    // Disable input while processing
    setInputDisabled(true);
    showTyping(true);

    try {
        const res = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: text, college_id: COLLEGE_ID })
        });
        const data = await res.json();

        // Simulate thinking delay (0.8–1.5s)
        const delay = 800 + Math.random() * 700;
        await sleep(delay);

        showTyping(false);
        appendBotMessage(data);

    } catch (err) {
        await sleep(800);
        showTyping(false);
        appendBotMessage({
            text: '⚠️ Sorry, I encountered a connection issue. Please try again or contact us at **+91 98765 43210**.',
            type: 'text'
        });
    } finally {
        setInputDisabled(false);
        userInput.focus();
    }
}

// ─── Quick Question ───────────────────────────────────────────────────────────
function sendQuickQuestion(question) {
    userInput.value = question;
    sendMessage();
    // Close sidebar on mobile
    if (window.innerWidth < 992) {
        closeSidebar();
    }
}

// ─── Append User Message ──────────────────────────────────────────────────────
function appendMessage(text, type) {
    const div = document.createElement('div');
    div.className = `message ${type}-message`;

    const timeStr = getCurrentTime();

    if (type === 'user') {
        div.innerHTML = `
            <div class="message-bubble user-bubble">
                <p>${escapeHtml(text)}</p>
                <div class="message-time">${timeStr}</div>
            </div>
            <div class="user-avatar-icon">
                <i class="fas fa-user"></i>
            </div>`;
    }

    chatMessages.appendChild(div);
    scrollToBottom();
}

// ─── Append Bot Message ───────────────────────────────────────────────────────
function appendBotMessage(data) {
    const div = document.createElement('div');
    div.className = 'message bot-message';

    const timeStr = getCurrentTime();
    let contentHtml = '';

    // Render markdown text
    const renderedText = typeof marked !== 'undefined'
        ? marked.parse(data.text || '')
        : (data.text || '').replace(/\n/g, '<br>');

    contentHtml += renderedText;

    // Add image if present
    if (data.type === 'image' && data.image) {
        const imgSrc = `/static/images/${data.image}`;
        const caption = data.image_caption || '';
        contentHtml += `
            <div class="chat-image-wrap" onclick="openImageModal('${imgSrc}', '${escapeHtml(caption)}')">
                <img src="${imgSrc}" alt="${escapeHtml(caption)}" loading="lazy"
                     onerror="this.parentElement.style.display='none'">
                <div class="chat-image-caption">
                    <i class="fas fa-expand-alt me-1"></i>${escapeHtml(caption)}
                </div>
            </div>`;
    }

    div.innerHTML = `
        <div class="bot-avatar">
            <i class="fas fa-robot"></i>
        </div>
        <div class="message-bubble bot-bubble">
            ${contentHtml}
            <div class="message-time">${timeStr}</div>
        </div>`;

    chatMessages.appendChild(div);
    scrollToBottom();
}

// ─── Typing Indicator ─────────────────────────────────────────────────────────
function showTyping(show) {
    typingIndicator.classList.toggle('active', show);
    scrollToBottom();
}

// ─── Image Modal ──────────────────────────────────────────────────────────────
function openImageModal(src, caption) {
    document.getElementById('modalImage').src = src;
    document.getElementById('modalCaption').textContent = caption;
    document.getElementById('imageModalLabel').textContent = caption;
    imageModal.show();
}

// ─── Clear Chat ───────────────────────────────────────────────────────────────
function clearChat() {
    const msgs = chatMessages.querySelectorAll('.message:not(#welcomeMsg)');
    msgs.forEach(m => m.remove());
}

// ─── Sidebar Controls ─────────────────────────────────────────────────────────
function openSidebar() {
    document.getElementById('chatSidebar').classList.add('open');
    document.getElementById('sidebarOverlay').classList.add('active');
}
function closeSidebar() {
    document.getElementById('chatSidebar').classList.remove('open');
    document.getElementById('sidebarOverlay').classList.remove('active');
}

// ─── Input Handling ───────────────────────────────────────────────────────────
function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
}

function autoResize(el) {
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 120) + 'px';
}

function setInputDisabled(disabled) {
    userInput.disabled = disabled;
    sendBtn.disabled = disabled;
    if (disabled) {
        sendBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
    } else {
        sendBtn.innerHTML = '<i class="fas fa-paper-plane"></i>';
    }
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function scrollToBottom() {
    setTimeout(() => {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }, 50);
}

function getCurrentTime() {
    return new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#x27;');
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// ─── Init ─────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', function () {
    userInput.focus();
    scrollToBottom();

    // Bot avatar uses college icon — update from topbar
    const botAvatars = document.querySelectorAll('.bot-avatar');
    botAvatars.forEach(av => {
        // already set via template
    });
});
