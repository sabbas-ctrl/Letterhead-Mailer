/* ==========================================================================
   LETTERHEAD MAILER — App Logic
   ========================================================================== */

(function () {
  'use strict';

  const LETTERHEAD_FIELDS = [
    'senderName', 'senderTitle', 'companyName', 'tagline', 'skills',
    'senderEmail', 'phone', 'website', 'linkedin', 'github',
  ];

  const STORAGE_KEY = 'letterhead_settings';
  
  const $ = (sel) => document.querySelector(sel);
  
  // Shell elements
  const sidebar = $('#sidebar');
  const sidebarToggle = $('#sidebarToggle');
  const sidebarOpenBtn = $('#sidebarOpenBtn');
  const saveHint = $('#saveHint');
  const toast = $('#toast');
  const toastMessage = $('#toastMessage');
  const sendBtn = $('#sendBtn');

  // Load settings
  function loadSettings() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (!saved) return;
      LETTERHEAD_FIELDS.forEach((key) => {
        const el = document.getElementById(key);
        if (el && saved[key]) el.value = saved[key];
      });
    } catch (_) {}
  }

  // Save settings
  let saveHintTimer;
  function saveSettings() {
    const data = {};
    LETTERHEAD_FIELDS.forEach((key) => {
      const el = document.getElementById(key);
      if (el) data[key] = el.value.trim();
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    
    saveHint.classList.add('visible');
    clearTimeout(saveHintTimer);
    saveHintTimer = setTimeout(() => saveHint.classList.remove('visible'), 2000);
  }

  function getLetterhead() {
    const data = {};
    LETTERHEAD_FIELDS.forEach((key) => {
      const el = document.getElementById(key);
      if (el) data[key] = el.value.trim();
    });
    return data;
  }

  // Toast
  let toastTimer;
  function showToast(message, type = 'success') {
    toast.className = 'toast ' + type;
    toastMessage.textContent = message;
    void toast.offsetWidth;
    toast.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('visible'), 3500);
  }

  function debounce(fn, ms) {
    let timer;
    return function (...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), ms);
    };
  }

  // Initialize App
  document.addEventListener('DOMContentLoaded', async () => {
    loadSettings();

    // Init Visual Editor
    const editor = new window.Editor.EmailEditor($('#livePreview'), $('#blockPalette'));
    
    // Bind inputs to editor updates
    LETTERHEAD_FIELDS.forEach((key) => {
      const el = document.getElementById(key);
      if (el) {
        el.addEventListener('input', debounce(() => {
          saveSettings();
          editor.setData(getLetterhead());
        }, 300));
      }
    });

    // Start editor
    await editor.init();
    editor.setData(getLetterhead());

    // Sidebar toggles
    sidebarToggle.addEventListener('click', () => sidebar.classList.add('collapsed'));
    sidebarOpenBtn.addEventListener('click', () => sidebar.classList.remove('collapsed'));

    // Keyboard shortcut to send
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') sendEmail();
    });

    // Send Logic
    sendBtn.addEventListener('click', sendEmail);
    
    async function sendEmail() {
      const to = $('#recipientEmail').value.trim();
      const subject = $('#subject').value.trim();
      const body = editor.getBodyText();
      const letterhead = getLetterhead();
      const activeBlocks = editor.getActiveBlockIds();

      // Validate
      if (!to) return showToast('Please enter a recipient email', 'error');
      if (!subject) return showToast('Please enter a subject', 'error');
      if (!body.trim()) return showToast('Please write a message in the preview area', 'error');
      if (!letterhead.senderName) return showToast('Please set your name in settings', 'error');
      if (!letterhead.senderEmail) return showToast('Please set your from email in settings', 'error');

      // UI state
      sendBtn.disabled = true;
      sendBtn.querySelector('.btn-label').style.display = 'none';
      sendBtn.querySelector('.btn-icon').style.display = 'none';
      sendBtn.querySelector('.btn-spinner').style.display = 'inline-flex';

      try {
        const res = await fetch('/api/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ to, subject, body, letterhead, activeBlocks }),
        });
        const result = await res.json();

        if (result.success) {
          showToast(`Email sent to ${to}`, 'success');
          $('#recipientEmail').value = '';
          $('#subject').value = '';
          // Optionally clear body:
          // editor.bodyText = ''; editor.saveState(); editor.renderPreview();
        } else {
          showToast(result.error || 'Failed to send email', 'error');
        }
      } catch {
        showToast('Network error — is the server running?', 'error');
      } finally {
        sendBtn.disabled = false;
        sendBtn.querySelector('.btn-label').style.display = '';
        sendBtn.querySelector('.btn-icon').style.display = '';
        sendBtn.querySelector('.btn-spinner').style.display = 'none';
      }
    }
  });
})();
