# 🤖 Claude AI — Full Stack Chat App

A complete AI chat application built to work and look exactly like **Claude by Anthropic**.
Built with **Vanilla JavaScript + Node.js** — no complex frameworks needed.

---

## 📌 Table of Contents

1. [What Is This Project?](#what-is-this-project)
2. [What Does It Look Like?](#what-does-it-look-like)
3. [Project Folder Structure](#project-folder-structure)
4. [What Each File Does](#what-each-file-does)
5. [How to Install & Run](#how-to-install--run)
6. [How to Use the App](#how-to-use-the-app)
7. [All Features Explained](#all-features-explained)
8. [How to Add a Real API Key](#how-to-add-a-real-api-key)
9. [How the Code Works (For Beginners)](#how-the-code-works-for-beginners)
10. [Keyboard Shortcuts](#keyboard-shortcuts)
11. [Customization Tips](#customization-tips)
12. [Common Problems & Fixes](#common-problems--fixes)

---

## What Is This Project?

This is a **full-stack web application** that works exactly like Claude AI (claude.ai).

- You type a message → the AI replies with streaming text (word by word)
- You can have **multiple conversations**, edit messages, copy responses, and more
- Works **without any API key** in "Demo Mode" with smart built-in responses
- When you get a **real Anthropic API key**, just add it to `.env` and it uses the real Claude AI

**Tech Stack:**
| Part | Technology |
|------|-----------|
| Frontend (what you see) | HTML + CSS + Vanilla JavaScript |
| Backend (the server) | Node.js + Express |
| AI Streaming | Server-Sent Events (SSE) |
| Data Storage | Browser LocalStorage |
| Fonts | Google Fonts (Inter) |

---

## What Does It Look Like?

```
┌─────────────────────────────────────────────────────┐
│  SIDEBAR          │  MAIN CHAT AREA                  │
│  ─────────────    │  ─────────────────────────────   │
│  + New Chat       │  [Model: Claude Sonnet 4.5 ▼]   │
│                   │                                   │
│  📅 Today         │     🤖 Good morning               │
│  > My first chat  │     How can I help you today?    │
│  > Python help    │                                   │
│                   │  [Suggestion cards grid]          │
│  📅 Yesterday     │                                   │
│  > JS questions   │  ┌──────────────────────────┐    │
│                   │  │ Message Claude...    📎 ↑ │    │
│  🎭 Demo Mode     │  └──────────────────────────┘    │
└─────────────────────────────────────────────────────┘
```

---

## Project Folder Structure

```
Project1/
│
├── 📄 server.js              ← The backend server (Node.js)
├── 📄 package.json           ← Project info and dependencies list
├── 📄 package-lock.json      ← Exact versions of installed packages
├── 📄 .env                   ← Secret config (API keys go here)
├── 📄 .gitignore             ← Files that should NOT be uploaded to GitHub
│
├── 📁 public/                ← All frontend files (served to browser)
│   ├── 📄 index.html         ← The main webpage structure
│   ├── 📄 styles.css         ← All visual design and layout
│   └── 📄 app.js             ← All browser interactivity and logic
│
├── 📁 node_modules/          ← Installed packages (auto-created, don't touch)
└── 📁 .claude/               ← Claude Code editor config (ignore this)
```

> 💡 **Beginner Tip:** You only need to edit `server.js`, `public/index.html`,
> `public/styles.css`, and `public/app.js`. Never manually edit `node_modules/`.

---

## What Each File Does

### 📄 `server.js` — The Brain (Backend)

This is the **Node.js server**. It does 3 things:

1. **Serves your website** — when you go to `http://localhost:3000`, this file sends your HTML/CSS/JS to the browser
2. **Handles chat requests** — when you send a message, it goes to this server which either calls the real Claude API or generates a demo response
3. **Streams the response** — instead of waiting for the full reply, it sends it word-by-word using a technique called **Server-Sent Events (SSE)**

```
Browser → POST /api/chat → server.js → (Claude API or Demo) → streams back word by word
```

---

### 📄 `public/index.html` — The Structure (Frontend)

This file defines **what elements exist** on the page:
- The sidebar (conversation list, new chat button, search)
- The topbar (model selector, theme toggle, share button)
- The chat area (welcome screen + message thread)
- The input box (textarea, attach button, send/stop button)
- The settings modal (popup window)
- The context menu (right-click options for chats)

---

### 📄 `public/styles.css` — The Design (Frontend)

This file makes everything **look like Claude**:
- Dark sidebar, light main area
- Orange accent color (`#c96442`)
- Animated streaming cursor
- Code blocks with dark theme
- Responsive layout for mobile
- Light and Dark mode support
- Smooth hover transitions and animations

---

### 📄 `public/app.js` — The Logic (Frontend)

This is the **largest file** — it controls everything the user interacts with:

| Function | What It Does |
|----------|-------------|
| `newChat()` | Creates a new conversation |
| `sendMessage()` | Sends user message to server |
| `streamAI()` | Receives streaming response and displays it |
| `stopGeneration()` | Cancels the current AI response |
| `editUserMsg()` | Lets you edit a sent message |
| `regenerate()` | Re-generates the last AI response |
| `renderChatList()` | Shows conversations grouped by date |
| `toggleTheme()` | Switches light/dark mode |
| `exportChat()` | Downloads conversation as Markdown file |
| `md()` | Converts **markdown** text to HTML |

---

### 📄 `.env` — Secret Config

This file stores **secret values** that should never be shared publicly:

```env
# Add your Anthropic API key here for real Claude responses
ANTHROPIC_API_KEY=

# Port number (default: 3000)
PORT=3000
```

> ⚠️ **Important:** This file is in `.gitignore` so it will NOT be uploaded to GitHub.
> Never share your API key publicly.

---

### 📄 `package.json` — Project Info

```json
{
  "name": "claude-like-app",
  "scripts": {
    "start": "node server.js",       ← runs the app
    "dev": "node --watch server.js"  ← runs with auto-restart on changes
  },
  "dependencies": {
    "express": "^4.19.2",  ← web server framework
    "dotenv": "^16.4.5"    ← reads .env file
  }
}
```

---

## How to Install & Run

### Step 1 — Make sure Node.js is installed

Open a terminal and type:
```bash
node --version
```
You should see something like `v20.0.0`. If not, download Node.js from **nodejs.org**.

---

### Step 2 — Go to the project folder

```bash
cd C:\Users\2487428\Downloads\Project1
```

---

### Step 3 — Install dependencies (only needed once)

```bash
npm install
```

This downloads `express` and `dotenv` into the `node_modules/` folder.

---

### Step 4 — Start the server

```bash
npm start
```

You should see:
```
╔══════════════════════════════════════╗
║       Claude AI — Full App v2        ║
╠══════════════════════════════════════╣
║  URL  : http://localhost:3000         ║
║  Mode : 🎭 Demo Mode                 ║
╚══════════════════════════════════════╝
```

---

### Step 5 — Open in browser

Go to: **http://localhost:3000**

That's it! 🎉

---

### Development Mode (auto-restart on file save)

```bash
npm run dev
```

Every time you save a file, the server automatically restarts. Great for development!

---

## How to Use the App

### Starting a Conversation

1. Type your message in the box at the bottom
2. Press **Enter** to send (or click the orange ↑ button)
3. The AI reply streams in word by word
4. Press **Shift + Enter** to add a new line without sending

### Using Suggestion Cards

On the welcome screen, click any of the 4 suggestion cards to instantly send that prompt.

### Managing Conversations

| Action | How To |
|--------|--------|
| New conversation | Click **"+ New conversation"** or press `Ctrl+K` |
| Switch conversation | Click any chat in the sidebar |
| Rename a chat | Click `···` next to the chat → Rename |
| Delete a chat | Click `···` next to the chat → Delete |
| Search chats | Type in the search box in the sidebar |

### Message Actions (hover over a message)

**On your own messages:**
- 📋 **Copy** — copies your message text
- ✏️ **Edit** — edit the message and re-send (all replies after it are removed)

**On AI messages:**
- 📋 **Copy** — copies the full response
- 👍 **Thumbs up** — mark as helpful
- 👎 **Thumbs down** — mark as unhelpful
- 🔄 **Regenerate** — get a different response

### Stopping a Response

While the AI is typing, a **red Stop button** appears (⏹). Click it to stop the generation immediately.

### Code Blocks

When the AI gives code, it appears in a dark code block with:
- The programming language shown (e.g. `python`, `javascript`)
- A **Copy** button in the top-right corner of the block

---

## All Features Explained

### 🔄 Streaming Responses
Instead of waiting for the full reply, text appears word by word — just like Claude.
This uses **Server-Sent Events (SSE)**: the server keeps the connection open and sends data chunk by chunk.

### ⏹ Stop Generation
Click the pulsing red button while the AI is typing to cancel the response immediately.
Uses the browser's built-in `AbortController` to cancel the fetch request.

### ✏️ Edit Messages
Click **Edit** on any of your messages. It becomes a text box — change it and click **Save & Send**.
Everything after that message is deleted and a fresh response is generated.

### 🔄 Regenerate
Click **Regenerate** on the last AI response to get a different answer to the same question.

### 🌙 Dark / Light Mode
Click the ☀️/🌙 icon in the top-right. Your preference is saved automatically.

### 📅 Conversation Grouping
The sidebar groups chats by: **Today**, **Yesterday**, **Previous 7 days**, **Older**.

### 📤 Export Chat
Click the share icon (⤴) in the topbar to download the conversation as a `.md` (Markdown) file.

### 🔍 Search
Type in the sidebar search box to filter conversations by title.

### 📱 Mobile Support
On small screens, the sidebar slides in/out as a drawer. Tap the ☰ icon to open it.

### 📝 Markdown Rendering
The AI's responses support full Markdown:
- `**bold**`, `*italic*`, `~~strikethrough~~`
- `# Headings` (H1, H2, H3)
- Bullet lists and numbered lists
- `- [ ]` Task lists with checkboxes
- `> Blockquotes`
- ` ``` ` Code blocks with language labels
- `[links](url)` that open in new tab
- Tables with `|` syntax

---

## How to Add a Real API Key

### Step 1 — Get an API key
1. Go to **console.anthropic.com**
2. Sign up / log in
3. Go to **API Keys** section
4. Click **Create Key** and copy it

### Step 2 — Add it to `.env`

Open the `.env` file in the project folder and paste your key:

```env
ANTHROPIC_API_KEY=sk-ant-api03-xxxxxxxxxxxxxxxxxxxxxxxx
```

### Step 3 — Restart the server

```bash
npm start
```

The console will now show:
```
║  Mode : ✅ Anthropic API             ║
```

The sidebar badge changes from **Demo Mode** to **Claude API** with a green dot.

Now every message goes to the real Claude AI! 🚀

---

## How the Code Works (For Beginners)

### The Request Flow (step by step)

```
1. You type "Hello" and press Enter
         ↓
2. app.js → sendMessage() is called
         ↓
3. Your message is added to the chat history in localStorage
         ↓
4. app.js makes a POST fetch request to → /api/chat
   with all messages in the conversation as JSON
         ↓
5. server.js receives the request
         ↓
6. If ANTHROPIC_API_KEY exists:
      → server.js calls api.anthropic.com
   If not:
      → server.js calls buildReply() for a demo response
         ↓
7. server.js sends the response back word by word
   using Server-Sent Events (SSE format):
   
   data: {"text":"Hello"}\n\n
   data: {"text":" there"}\n\n
   data: {"text":"!"}\n\n
   data: [DONE]\n\n
         ↓
8. app.js reads each chunk with a ReadableStream reader
         ↓
9. Each word is appended to fullText
         ↓
10. contentEl.innerHTML = md(fullText) 
    (converts markdown to HTML and updates the page)
         ↓
11. When [DONE] is received, the message is saved to localStorage
```

---

### What is SSE (Server-Sent Events)?

Normal HTTP: Browser asks → Server replies once → Done.

SSE: Browser asks → Server keeps connection open → Sends small pieces of data over time → Browser receives them live.

This is how Claude.ai shows text appearing word by word!

```
Browser                          Server
   |                               |
   |── POST /api/chat ────────────>|
   |                               |
   |<── data: {"text":"Hello"} ───|
   |<── data: {"text":" there"} ──|
   |<── data: {"text":"!"} ───────|
   |<── data: [DONE] ─────────────|
   |                               |
   Connection closed
```

---

### What is LocalStorage?

Your conversations are saved in the **browser's LocalStorage** — a small database built into every browser. No database server needed!

```javascript
// Save conversations
localStorage.setItem('chats', JSON.stringify(chats));

// Load conversations
let chats = JSON.parse(localStorage.getItem('chats') || '[]');
```

> ⚠️ If you clear your browser data/history, conversations will be deleted.

---

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Enter` | Send message |
| `Shift + Enter` | New line in message |
| `Ctrl + K` (Windows) / `⌘ + K` (Mac) | New conversation |
| `Escape` | Cancel editing / Close menus |

---

## Customization Tips

### Change the accent color

In `public/styles.css`, find:
```css
--accent: #c96442;
```
Change `#c96442` to any color you like. For example:
- Blue: `#2563eb`
- Purple: `#7c3aed`
- Green: `#16a34a`

---

### Change the app name

In `public/index.html`, find:
```html
<title>Claude AI</title>
```
And:
```html
<span class="logo-name">Claude</span>
```
Change "Claude" to your app name.

---

### Add more suggestion cards

In `public/index.html`, find the `suggestion-grid` div and add a new card:
```html
<button class="suggestion-card" onclick="useSuggestion(this)">
  <span class="sug-icon">🚀</span>
  <div>
    <div class="sug-title">Your suggestion title</div>
    <div class="sug-desc">description here</div>
  </div>
</button>
```

---

### Change the server port

In `.env`, change:
```env
PORT=3000
```
To any available port, for example `PORT=8080`. Then visit `http://localhost:8080`.

---

### Add more demo responses

In `server.js`, find the `buildReply()` function. Add a new block like this:
```javascript
if (/your topic keyword/i.test(m)) {
  return `Your custom response here with **markdown** support.`;
}
```
Add it before the `/* ── default ── */` comment at the bottom.

---

## Common Problems & Fixes

### ❌ "npm is not recognized"
**Problem:** Node.js is not installed.
**Fix:** Download from nodejs.org, install it, then restart your terminal.

---

### ❌ "Port 3000 already in use"
**Problem:** Another app is using port 3000.
**Fix:** Change the port in `.env`:
```env
PORT=3001
```
Then visit `http://localhost:3001`

---

### ❌ App opens but shows blank page
**Problem:** Missing files in `public/` folder.
**Fix:** Make sure `index.html`, `styles.css`, and `app.js` are all in the `public/` folder.

---

### ❌ "Cannot find module 'express'"
**Problem:** Dependencies not installed.
**Fix:** Run `npm install` in the project folder.

---

### ❌ Conversations disappeared
**Problem:** Browser's localStorage was cleared (browser history delete, incognito mode, etc.)
**Fix:** This is expected behavior. In the future, use a real database (like SQLite or MongoDB) to persist data on the server instead.

---

### ❌ API key not working
**Problem:** The key might be wrong or inactive.
**Fix:**
1. Make sure there are no spaces around the key in `.env`
2. Check the key is active at console.anthropic.com
3. Restart the server after editing `.env`

---

## 🎓 What You Learned Building This

By studying this project, you have examples of:

- ✅ Setting up an **Express.js server**
- ✅ Serving **static files** (HTML/CSS/JS)
- ✅ Making **POST API endpoints**
- ✅ **Server-Sent Events (SSE)** for real-time streaming
- ✅ Calling a **third-party API** (Anthropic Claude)
- ✅ **Environment variables** with dotenv
- ✅ **LocalStorage** for browser-side data persistence
- ✅ **DOM manipulation** with vanilla JavaScript
- ✅ **Markdown parsing** with regular expressions
- ✅ **AbortController** to cancel fetch requests
- ✅ **CSS variables** for theming (light/dark mode)
- ✅ **Responsive design** with CSS media queries
- ✅ **Async/await** and **ReadableStream** for streaming data

---

## 📞 Quick Reference

| What | Command/URL |
|------|-------------|
| Start app | `npm start` |
| Dev mode (auto-restart) | `npm run dev` |
| Open in browser | http://localhost:3000 |
| Project folder | `C:\Users\2487428\Downloads\Project1` |
| Add API key | Edit `.env` file |
| Change design | Edit `public/styles.css` |
| Change behavior | Edit `public/app.js` |
| Change server logic | Edit `server.js` |

---

*Built with ❤️ using Node.js + Express + Vanilla JS*
