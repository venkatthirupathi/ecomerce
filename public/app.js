/* ════════════════════════════════════════════════════════════
   Claude-like App  ·  app.js
   Features: streaming · stop · edit messages · regenerate ·
             thumbs up/down · copy · markdown tables · code copy ·
             sidebar date groups · scroll-to-bottom FAB ·
             settings modal · export · keyboard shortcuts
   ════════════════════════════════════════════════════════════ */

/* ── State ─────────────────────────────────────────────────── */
let chats    = JSON.parse(localStorage.getItem('chats') || '[]');
let activeId = null;
let isStream = false;
let abortCtl = null;     // AbortController for stop generation
let ctxChatId = null;    // chat targeted by context menu

/* ── Boot ──────────────────────────────────────────────────── */
window.addEventListener('DOMContentLoaded', async () => {
  applyTheme(localStorage.getItem('theme') || 'light');
  setGreeting();
  renderChatList();
  await checkStatus();

  // Restore last chat
  if (chats.length) loadChat(chats[0].id);

  // Scroll FAB logic
  document.getElementById('chatArea').addEventListener('scroll', onChatScroll);

  // Global keys
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') { e.preventDefault(); newChat(); }
    if (e.key === 'Escape') { closeCtxMenu(); closeSettings(); cancelAnyEdit(); }
  });

  // Dismiss context menu on outside click
  document.addEventListener('click', e => {
    if (!e.target.closest('#ctxMenu')) closeCtxMenu();
  });

  // Mobile: start with sidebar closed
  if (window.innerWidth <= 700) closeSidebar();
});

/* ── Status ────────────────────────────────────────────────── */
async function checkStatus() {
  try {
    const { mode } = await fetch('/api/status').then(r => r.json());
    const dot  = document.getElementById('modeDot');
    const text = document.getElementById('modeText');
    const info = document.getElementById('settingsModeText');
    if (mode === 'anthropic') {
      dot.classList.add('live');
      text.textContent = 'Claude API';
      if (info) info.innerHTML = 'Running with <strong>Anthropic API</strong> — real Claude responses.';
    } else {
      dot.classList.remove('live');
      text.textContent = 'Demo Mode';
    }
  } catch (_) {}
}

/* ── Theme ─────────────────────────────────────────────────── */
function applyTheme(t) {
  document.documentElement.setAttribute('data-theme', t);
  localStorage.setItem('theme', t);
}
function toggleTheme() {
  applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
}

/* ── Greeting ──────────────────────────────────────────────── */
function setGreeting() {
  const h = new Date().getHours();
  const g = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  document.getElementById('welcomeGreeting').textContent = g;
}

/* ── Sidebar ───────────────────────────────────────────────── */
function openSidebar()  {
  document.getElementById('sidebar').classList.remove('hidden');
  document.getElementById('sbOverlay').classList.add('show');
  document.getElementById('sbOpenBtn').style.display = 'none';
}
function closeSidebar() {
  document.getElementById('sidebar').classList.add('hidden');
  document.getElementById('sbOverlay').classList.remove('show');
  document.getElementById('sbOpenBtn').style.display = '';
}

/* ── Chat list ─────────────────────────────────────────────── */
function saveChats() { localStorage.setItem('chats', JSON.stringify(chats)); }

function newChat() {
  const c = { id: Date.now().toString(), title: 'New conversation', messages: [], ts: Date.now() };
  chats.unshift(c);
  saveChats();
  loadChat(c.id);
  renderChatList();
  if (window.innerWidth <= 700) closeSidebar();
  document.getElementById('msgInput').focus();
}

function loadChat(id) {
  activeId = id;
  const c   = getChat();
  const thr = document.getElementById('thread');
  thr.innerHTML = '';

  if (!c || !c.messages.length) {
    showWelcome(true);
  } else {
    showWelcome(false);
    c.messages.forEach(m => renderMessage(m.role, m.content));
    scrollToBottom();
  }
  renderChatList();
}

function getChat(id) { return chats.find(c => c.id === (id || activeId)); }

function filterChats(q) { renderChatList(q.trim()); }

function renderChatList(filter = '') {
  const list = document.getElementById('chatList');
  const items = filter
    ? chats.filter(c => c.title.toLowerCase().includes(filter.toLowerCase()))
    : chats;

  if (!items.length) {
    list.innerHTML = `<div class="no-chats">${filter ? 'No results.' : 'No conversations yet.<br>Start a new chat!'}</div>`;
    return;
  }

  // Date grouping
  const now     = Date.now();
  const DAY     = 86400000;
  const groups  = { 'Today': [], 'Yesterday': [], 'Previous 7 days': [], 'Older': [] };
  items.forEach(c => {
    const diff = now - c.ts;
    if (diff < DAY)       groups['Today'].push(c);
    else if (diff < 2*DAY) groups['Yesterday'].push(c);
    else if (diff < 7*DAY) groups['Previous 7 days'].push(c);
    else                   groups['Older'].push(c);
  });

  list.innerHTML = '';
  Object.entries(groups).forEach(([label, arr]) => {
    if (!arr.length) return;
    const lbl = document.createElement('div');
    lbl.className = 'date-group-label';
    lbl.textContent = label;
    list.appendChild(lbl);
    arr.forEach(c => {
      const el = document.createElement('div');
      el.className = 'chat-item' + (c.id === activeId ? ' active' : '');
      el.dataset.id = c.id;
      el.innerHTML = `
        <svg class="chat-item-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
        <span class="chat-item-title">${esc(c.title)}</span>
        <button class="chat-item-more" title="Options">···</button>`;
      el.addEventListener('click', ev => {
        if (ev.target.classList.contains('chat-item-more')) return;
        loadChat(c.id);
        if (window.innerWidth <= 700) closeSidebar();
      });
      el.querySelector('.chat-item-more').addEventListener('click', ev => {
        ev.stopPropagation();
        showCtxMenu(ev, c.id);
      });
      list.appendChild(el);
    });
  });
}

/* ── Context menu ──────────────────────────────────────────── */
function showCtxMenu(e, id) {
  ctxChatId = id;
  const menu = document.getElementById('ctxMenu');
  const x = Math.min(e.clientX, innerWidth - 160);
  const y = Math.min(e.clientY, innerHeight - 90);
  menu.style.left = x + 'px';
  menu.style.top  = y + 'px';
  menu.classList.add('show');
}
function closeCtxMenu() { document.getElementById('ctxMenu').classList.remove('show'); }

function ctxAction(action) {
  closeCtxMenu();
  if (!ctxChatId) return;
  if (action === 'delete') deleteChat(ctxChatId);
  if (action === 'rename') startRename(ctxChatId);
}

function deleteChat(id) {
  if (!confirm('Delete this conversation?')) return;
  chats = chats.filter(c => c.id !== id);
  saveChats();
  if (activeId === id) {
    activeId = null;
    document.getElementById('thread').innerHTML = '';
    showWelcome(true);
  }
  renderChatList();
}

function startRename(id) {
  const el = document.querySelector(`.chat-item[data-id="${id}"] .chat-item-title`);
  if (!el) return;
  const old = el.textContent;
  const inp = document.createElement('input');
  inp.className = 'chat-rename-input';
  inp.value = old;
  el.replaceWith(inp);
  inp.focus(); inp.select();

  const finish = () => {
    const val = inp.value.trim() || old;
    const c = getChat(id);
    if (c) { c.title = val; saveChats(); }
    renderChatList();
  };
  inp.addEventListener('blur', finish);
  inp.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); inp.blur(); }
    if (e.key === 'Escape') { inp.value = old; inp.blur(); }
  });
}

/* ── Welcome ───────────────────────────────────────────────── */
function showWelcome(show) {
  document.getElementById('welcome').style.display = show ? '' : 'none';
  document.getElementById('thread').style.display  = show ? 'none' : '';
}

function useSuggestion(btn) {
  const title = btn.querySelector('.sug-title').textContent;
  const desc  = btn.querySelector('.sug-desc').textContent;
  const text  = title + ' ' + desc;
  const inp   = document.getElementById('msgInput');
  inp.value   = text;
  onInput();
  sendMessage();
}

/* ── Input handlers ────────────────────────────────────────── */
function onInput() {
  const inp = document.getElementById('msgInput');
  inp.style.height = 'auto';
  inp.style.height = Math.min(inp.scrollHeight, 200) + 'px';
  document.getElementById('sendBtn').disabled = !inp.value.trim() || isStream;
}

function onKey(e) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    if (!document.getElementById('sendBtn').disabled) sendMessage();
  }
}

/* ── Send ──────────────────────────────────────────────────── */
async function sendMessage() {
  const inp  = document.getElementById('msgInput');
  const text = inp.value.trim();
  if (!text || isStream) return;

  // Ensure active chat
  if (!activeId) newChat();

  const chat = getChat();
  chat.messages.push({ role: 'user', content: text });
  if (chat.messages.length === 1) {
    chat.title = text.slice(0, 50) + (text.length > 50 ? '…' : '');
    saveChats();
    renderChatList();
  }

  inp.value = '';
  onInput();
  showWelcome(false);

  renderMessage('user', text);
  await streamAI(chat);
}

/* ── Stream AI ─────────────────────────────────────────────── */
async function streamAI(chat) {
  setStreaming(true);

  const streamDiv  = appendStreamingMsg();
  const contentEl  = streamDiv.querySelector('.ai-content');
  let   fullText   = '';
  let   firstChunk = true;

  abortCtl = new AbortController();

  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: abortCtl.signal,
      body: JSON.stringify({
        messages: chat.messages,
        model: document.getElementById('modelSelect').value,
        system: 'You are Claude, a helpful, harmless, and honest AI assistant made by Anthropic.'
      })
    });

    const reader  = res.body.getReader();
    const decoder = new TextDecoder();
    let   buf     = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += decoder.decode(value, { stream: true });

      const lines = buf.split('\n');
      buf = lines.pop();

      for (const line of lines) {
        if (!line.startsWith('data: ')) continue;
        const raw = line.slice(6).trim();
        if (raw === '[DONE]') continue;
        try {
          const { text: chunk, error } = JSON.parse(raw);
          if (error) throw new Error(error);
          if (chunk) {
            if (firstChunk) { contentEl.innerHTML = ''; firstChunk = false; }
            fullText += chunk;
            contentEl.innerHTML = md(fullText) + '<span class="cursor"></span>';
            smartScroll();
          }
        } catch (_) {}
      }
    }
  } catch (e) {
    if (e.name !== 'AbortError')
      fullText = `*Error: ${e.message}. Please try again.*`;
  }

  // Finalize
  finalizeMsg(streamDiv, fullText, chat.messages.length - 1);
  chat.messages.push({ role: 'assistant', content: fullText });
  saveChats();
  setStreaming(false);
  scrollToBottom();
}

function setStreaming(on) {
  isStream = on;
  document.getElementById('sendBtn').style.display = on ? 'none' : '';
  document.getElementById('stopBtn').style.display = on ? '' : 'none';
  document.getElementById('sendBtn').disabled = on;
}

/* ── Stop ──────────────────────────────────────────────────── */
function stopGeneration() {
  if (abortCtl) { abortCtl.abort(); abortCtl = null; }
}

/* ── Render message (history replay) ──────────────────────── */
function renderMessage(role, content) {
  showWelcome(false);
  const chat = getChat();
  const idx  = chat ? chat.messages.filter(m => m.role === role).length - 1 : -1;

  if (role === 'user') {
    appendUserMsg(content, idx);
  } else {
    const div = appendAiShell();
    finalizeMsg(div, content, idx);
  }
}

/* ── Append user message ───────────────────────────────────── */
function appendUserMsg(content, idx) {
  const div = document.createElement('div');
  div.className = 'msg user';
  div.dataset.idx = idx;
  div.innerHTML = `
    <div class="msg-user-wrap">
      <div class="msg-bubble">${esc(content).replace(/\n/g,'<br>')}</div>
      <div class="user-actions">
        <button class="act-btn" onclick="copyText(this,'${esc(content).replace(/'/g,"\\'")}')">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
          Copy
        </button>
        <button class="act-btn" onclick="editUserMsg(this)">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          Edit
        </button>
      </div>
    </div>`;
  document.getElementById('thread').appendChild(div);
  return div;
}

/* ── Append AI shell (while streaming) ────────────────────── */
function appendStreamingMsg() {
  showWelcome(false);
  const div = document.createElement('div');
  div.className = 'msg ai';
  div.innerHTML = `
    <div class="ai-avatar">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </div>
    <div class="ai-body">
      <div class="ai-content"><span class="typing-dots"><span></span><span></span><span></span></span></div>
      <div class="ai-actions"></div>
    </div>`;
  document.getElementById('thread').appendChild(div);
  scrollToBottom();
  return div;
}

function appendAiShell() {
  const div = document.createElement('div');
  div.className = 'msg ai';
  div.innerHTML = `
    <div class="ai-avatar">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </div>
    <div class="ai-body">
      <div class="ai-content"></div>
      <div class="ai-actions"></div>
    </div>`;
  document.getElementById('thread').appendChild(div);
  return div;
}

/* ── Finalize AI message ───────────────────────────────────── */
function finalizeMsg(div, text, aiIdx) {
  const contentEl = div.querySelector('.ai-content');
  const actionsEl = div.querySelector('.ai-actions');
  contentEl.innerHTML = md(text);
  actionsEl.innerHTML = '';

  // Wire code-copy buttons
  div.querySelectorAll('.code-copy-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const code = btn.closest('.code-block').querySelector('pre').textContent;
      navigator.clipboard.writeText(code).then(() => {
        btn.textContent = '✓ Copied'; btn.classList.add('copied');
        setTimeout(() => { btn.textContent = 'Copy'; btn.classList.remove('copied'); }, 2000);
      });
    });
  });

  // Action bar: copy · thumbs up · thumbs down · regenerate
  actionsEl.innerHTML = `
    <button class="act-btn copy-msg-btn" title="Copy response">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
      Copy
    </button>
    <button class="act-btn thumb-btn" data-dir="up" title="Good response">
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3H14z"/><path d="M7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/></svg>
    </button>
    <button class="act-btn thumb-btn" data-dir="down" title="Bad response">
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3H10z"/><path d="M17 2h2.67A2.31 2.31 0 0 1 22 4v7a2.31 2.31 0 0 1-2.33 2H17"/></svg>
    </button>
    <button class="act-btn regen-btn" title="Regenerate response">
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-5.53"/></svg>
      Regenerate
    </button>`;

  // Copy btn
  actionsEl.querySelector('.copy-msg-btn').addEventListener('click', function() {
    navigator.clipboard.writeText(text).then(() => {
      this.classList.add('copied'); this.innerHTML = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg> Copied`;
      setTimeout(() => { this.classList.remove('copied'); this.innerHTML = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg> Copy`; }, 2000);
    });
  });

  // Thumbs
  actionsEl.querySelectorAll('.thumb-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      actionsEl.querySelectorAll('.thumb-btn').forEach(b => b.classList.remove('liked','disliked'));
      this.classList.add(this.dataset.dir === 'up' ? 'liked' : 'disliked');
    });
  });

  // Regenerate
  actionsEl.querySelector('.regen-btn').addEventListener('click', () => regenerate());
}

/* ── Edit user message ─────────────────────────────────────── */
function editUserMsg(btn) {
  if (isStream) return;
  const msgDiv  = btn.closest('.msg.user');
  const bubble  = msgDiv.querySelector('.msg-bubble');
  const orig    = bubble.innerText;

  // Replace bubble with textarea
  const area = document.createElement('textarea');
  area.className = 'edit-area';
  area.value = orig;
  bubble.replaceWith(area);
  area.style.height = area.scrollHeight + 'px';
  area.focus();

  // Add save/cancel buttons
  const controls = document.createElement('div');
  controls.className = 'edit-btns';
  controls.innerHTML = `<button class="edit-cancel">Cancel</button><button class="edit-save">Save &amp; Send</button>`;
  msgDiv.querySelector('.msg-user-wrap').appendChild(controls);

  controls.querySelector('.edit-cancel').addEventListener('click', () => {
    area.replaceWith(bubble); controls.remove();
  });

  controls.querySelector('.edit-save').addEventListener('click', () => {
    const newText = area.value.trim();
    if (!newText) return;
    saveEditedMsg(msgDiv, newText, orig);
  });

  area.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); controls.querySelector('.edit-save').click(); }
    if (e.key === 'Escape') controls.querySelector('.edit-cancel').click();
  });
}

function saveEditedMsg(msgDiv, newText, _orig) {
  if (!activeId) return;
  const chat   = getChat();
  const thread = document.getElementById('thread');
  const nodes  = [...thread.children];
  const idx    = nodes.indexOf(msgDiv);

  // Remove all DOM messages from this point forward
  for (let i = nodes.length - 1; i >= idx; i--) nodes[i].remove();

  // Truncate messages array to match
  // Find which user-message index this is
  let userCount = 0;
  for (let i = 0; i < idx; i++) {
    if (nodes[i].classList.contains('user')) userCount++;
  }
  // Remove all messages from that user message onward
  const msgUserIdx = chat.messages.findIndex((m, i) => {
    if (m.role !== 'user') return false;
    let cnt = 0;
    for (let j = 0; j < i; j++) if (chat.messages[j].role === 'user') cnt++;
    return cnt === userCount;
  });
  if (msgUserIdx !== -1) chat.messages.splice(msgUserIdx);

  // Add new user message and stream
  chat.messages.push({ role: 'user', content: newText });
  chat.title = newText.slice(0, 50) + (newText.length > 50 ? '…' : '');
  saveChats(); renderChatList();

  appendUserMsg(newText, userCount);
  streamAI(chat);
}

function cancelAnyEdit() {
  document.querySelectorAll('.edit-cancel').forEach(b => b.click());
}

/* ── Regenerate ────────────────────────────────────────────── */
async function regenerate() {
  if (isStream || !activeId) return;
  const chat   = getChat();
  const thread = document.getElementById('thread');

  // Remove last AI message from DOM
  const lastAI = [...thread.querySelectorAll('.msg.ai')].pop();
  if (lastAI) lastAI.remove();

  // Remove last assistant message from array
  const lastAIIdx = chat.messages.map(m => m.role).lastIndexOf('assistant');
  if (lastAIIdx !== -1) chat.messages.splice(lastAIIdx, 1);

  saveChats();
  await streamAI(chat);
}

/* ── Copy helper ───────────────────────────────────────────── */
function copyText(btn, text) {
  navigator.clipboard.writeText(text).then(() => {
    btn.classList.add('copied');
    const orig = btn.innerHTML;
    btn.innerHTML = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg> Copied`;
    setTimeout(() => { btn.classList.remove('copied'); btn.innerHTML = orig; }, 2000);
  });
}

/* ── Scroll helpers ────────────────────────────────────────── */
let userScrolledUp = false;

function onChatScroll() {
  const el  = document.getElementById('chatArea');
  const fab = document.getElementById('scrollFab');
  const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
  userScrolledUp = !atBottom;
  fab.classList.toggle('show', !atBottom);
}

function scrollToBottom() {
  const el = document.getElementById('chatArea');
  el.scrollTop = el.scrollHeight;
  userScrolledUp = false;
  document.getElementById('scrollFab').classList.remove('show');
}

function smartScroll() {
  if (!userScrolledUp) scrollToBottom();
}

/* ── Settings modal ────────────────────────────────────────── */
function openSettings()  { document.getElementById('settingsModal').classList.add('show'); }
function closeSettings() { document.getElementById('settingsModal').classList.remove('show'); }
// Close on overlay click
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('settingsModal').addEventListener('click', function(e) {
    if (e.target === this) closeSettings();
  });
});

/* ── Export conversation ───────────────────────────────────── */
function exportChat() {
  const chat = getChat();
  if (!chat || !chat.messages.length) { alert('No conversation to export.'); return; }

  const lines = [`# ${chat.title}`, `*Exported ${new Date().toLocaleString()}*`, ''];
  chat.messages.forEach(m => {
    lines.push(`## ${m.role === 'user' ? 'You' : 'Claude'}`);
    lines.push(m.content, '');
  });

  const blob = new Blob([lines.join('\n')], { type: 'text/markdown' });
  const a = Object.assign(document.createElement('a'), {
    href: URL.createObjectURL(blob),
    download: `${chat.title.replace(/[^a-z0-9]/gi,'_')}.md`
  });
  a.click();
}

/* ══ Markdown renderer ═══════════════════════════════════════ */
function md(raw) {
  if (!raw) return '';
  let s = esc(raw);

  // Fenced code blocks
  s = s.replace(/```(\w*)\n?([\s\S]*?)```/g, (_, lang, code) =>
    `<div class="code-block">
      <div class="code-hdr">
        <span class="code-lang">${lang || 'text'}</span>
        <button class="code-copy-btn">Copy</button>
      </div>
      <div class="code-body"><pre><code class="blk">${code.trim()}</code></pre></div>
    </div>`);

  // Inline code
  s = s.replace(/`([^`\n]+)`/g, '<code>$1</code>');
  // Bold + italic
  s = s.replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>');
  // Bold
  s = s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  // Italic
  s = s.replace(/(?<!\*)\*([^*\n]+)\*(?!\*)/g, '<em>$1</em>');
  // Strikethrough
  s = s.replace(/~~(.+?)~~/g, '<s>$1</s>');

  // Headings
  s = s.replace(/^### (.+)$/gm, '<h3>$1</h3>');
  s = s.replace(/^## (.+)$/gm,  '<h2>$1</h2>');
  s = s.replace(/^# (.+)$/gm,   '<h1>$1</h1>');

  // HR
  s = s.replace(/^---+$/gm, '<hr>');

  // Blockquotes
  s = s.replace(/^&gt; (.+)$/gm, '<blockquote>$1</blockquote>');

  // Tables
  s = s.replace(/((?:\|.+\|\n?)+)/g, (table) => {
    const rows = table.trim().split('\n').filter(r => r.trim());
    if (rows.length < 2) return table;
    const isHeader = r => /^\|[-:| ]+\|$/.test(r);
    let html = '<table>';
    let inBody = false;
    rows.forEach((row, i) => {
      if (isHeader(row)) { if (!inBody) { html += '<tbody>'; inBody = true; } return; }
      const cells = row.split('|').filter((_, j, a) => j > 0 && j < a.length - 1);
      const tag = (i === 0 && !inBody) ? 'th' : 'td';
      if (i === 0) html += '<thead><tr>';
      else if (!inBody) { html += '</thead><tbody>'; inBody = true; html += '<tr>'; }
      else html += '<tr>';
      cells.forEach(c => { html += `<${tag}>${c.trim()}</${tag}>`; });
      html += '</tr>';
      if (i === 0) html += '</thead>';
    });
    if (inBody) html += '</tbody>';
    html += '</table>';
    return html;
  });

  // Task lists
  s = s.replace(/^- \[x\] (.+)$/gim, '<li class="task-li"><input type="checkbox" checked disabled> $1</li>');
  s = s.replace(/^- \[ \] (.+)$/gim, '<li class="task-li"><input type="checkbox" disabled> $1</li>');

  // Unordered list
  s = s.replace(/^[*\-] (.+)$/gm, '<li>$1</li>');
  s = s.replace(/(<li>(?!<input).*<\/li>\n?)+/g, m => `<ul>${m}</ul>`);

  // Ordered list
  s = s.replace(/^\d+\. (.+)$/gm, '<li>$1</li>');

  // Links
  s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');

  // Paragraphs
  s = s.split(/\n{2,}/).map(b => {
    b = b.trim();
    if (!b) return '';
    if (/^<(h[1-3]|ul|ol|li|hr|div|blockquote|table|pre)/.test(b)) return b;
    return `<p>${b.replace(/\n/g, '<br>')}</p>`;
  }).join('\n');

  return s;
}

/* ── HTML escape ───────────────────────────────────────────── */
function esc(s) {
  return String(s)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}
