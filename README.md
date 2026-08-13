# Letterhead Mailer

A stunning, professional email client featuring a **Live Visual Editor** with a rich component block system. Built for developers, designers, and professionals to send beautifully crafted HTML emails directly from their desktop without relying on clunky third-party web clients.

## Features

- **Live Visual Editing**: What you see is exactly what gets sent. The entire compose window is your live preview.
- **In-Place Text Editing**: Click directly on the email's body, title, or tagline to edit the content inline.
- **Component Block System**: Choose from over 20+ interchangeable blocks to construct your perfect letterhead.
  - 5 distinctive SVG decorations (Neural Network, Circuit Board, Data Wave, Binary Stream, Constellation).
  - 5 unique signature variants (Terminal, Minimal, Formal, Creative, Code Block).
  - Multiple divider styles (Dashed, Gradient, Dots).
- **Auto-Saving Settings**: Your identity, contact details, and the blocks you have selected automatically save to `localStorage`, so your favorite setup is always ready when you open the app.
- **Table-Based Server Rendering**: While the editor uses modern CSS for a fast web experience, the server compiles your email into robust, table-based HTML, ensuring compatibility with all major email clients (Gmail, Outlook, Apple Mail).
- **Resend Integration**: High deliverability using the [Resend](https://resend.com) SDK.

## Architecture & Tech Stack

This project is a lightweight Single Page Application (SPA) driven by Vanilla JavaScript and a Node/Express backend.

- **Frontend**: Vanilla JS (`editor.js`, `app.js`), Vanilla CSS (`style.css`), HTML5.
- **Backend**: Node.js, Express.js.
- **Email Delivery**: Resend Node SDK.
- **Component Design**: 100% bespoke SVG and CSS implementations (no external component libraries, tailwind, or dependencies).

### Folder Structure

```
Email/
├── server.js              # Express server and API endpoints
├── emailTemplate.js       # Email rendering router
├── templates.js           # Server-side HTML table block renderers
├── package.json           # Node dependencies
├── .env.example           # Example environment variables
└── public/
    ├── index.html         # SPA Shell and Layout
    ├── style.css          # Design system and editor styling
    ├── editor.js          # Client-side visual block rendering & inline editing
    └── app.js             # LocalStorage state management and send logic
```

## Getting Started

### Prerequisites
- Node.js (v16+)
- A [Resend API Key](https://resend.com)

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/your-username/letterhead-mailer.git
   cd letterhead-mailer
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Create a `.env` file in the root of the project and add your Resend API key:
   ```env
   RESEND_API_KEY=re_your_api_key_here
   PORT=3000
   ```

4. **Start the Development Server**:
   ```bash
   npm start
   ```

5. **Open the Application**:
   Navigate to [http://localhost:3000](http://localhost:3000) in your web browser.

## Usage Guide

1. **Set Your Identity**: Fill out the fields in the left-hand sidebar (Name, Title, Tagline, Skills, and Contact Info). These fields will auto-populate across the email components.
2. **Build Your Layout**: Use the **Blocks Palette** strip above the preview window to toggle email sections on or off. You can combine headers, SVGs, dividers, and signatures to create endless unique variations.
3. **Hover Controls**: Hover over any section of the live preview to reveal a red toggle button in the top right corner to instantly hide that specific block.
4. **Edit Inline**: Click directly into the main message body to type your email content. You can also click the name or tagline sections in the preview to edit them directly.
5. **Send**: Type the recipient's email address and subject line in the top compose bar and click "Send".

## Customization

Want to add a new block? It's straightforward:
1. Define the web rendering logic in `public/editor.js`.
2. Define the exact HTML table email structure in `templates.js`.
3. Add the block configuration to the `BLOCK_DEFS` array inside `templates.js`.

---
*Crafted with precision.*
