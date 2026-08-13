/* ==========================================================================
   VISUAL EMAIL EDITOR
   Client-side block renderer with inline editing.
   ========================================================================== */

window.Editor = (function () {
  'use strict';

  // Block palette category icons
  const CAT_ICONS = {
    header:     '⬛', decoration: '✦', identity: '👤',
    content:    '📝', signature:  '✍', footer:   '⬇',
  };

  // ═══════════════════════════════
  // CLIENT-SIDE BLOCK RENDERERS
  // (Web-native HTML, editable)
  // ═══════════════════════════════

  const R = {
    windowChrome(d) {
      const fn = (d.senderName||'user').split(' ')[0].toLowerCase();
      return `<div style="background:#0F172A;padding:14px 20px;display:flex;align-items:center;border-radius:12px 12px 0 0;">
        <div style="display:flex;gap:7px;min-width:60px;"><span style="width:12px;height:12px;border-radius:50%;background:#EF4444;display:inline-block;"></span><span style="width:12px;height:12px;border-radius:50%;background:#F59E0B;display:inline-block;"></span><span style="width:12px;height:12px;border-radius:50%;background:#22C55E;display:inline-block;"></span></div>
        <div style="flex:1;text-align:center;font-size:12px;font-family:'JetBrains Mono',monospace;color:#64748B;letter-spacing:0.05em;">${e(fn)}@letterhead ~ $</div>
        <div style="min-width:60px;"></div>
      </div>`;
    },

    gradientAccent() {
      return `<div style="height:3px;background:linear-gradient(90deg,#818CF8,#06B6D4,#A78BFA);background-size:300% 100%;animation:gradientSlide 4s ease infinite;"></div>`;
    },

    solidAccent() {
      return `<div style="height:3px;background:#1F2937;"></div>`;
    },

    nameHeader(d) {
      let sub = [];
      if (d.senderTitle) sub.push(e(d.senderTitle));
      if (d.companyName) sub.push(e(d.companyName));
      return `<div style="padding:40px 44px 0;background:#FAFBFF;">
        <h1 data-editable="senderName" style="margin:0;font-size:26px;font-weight:700;color:#0F172A;letter-spacing:-0.03em;line-height:1.2;cursor:text;outline:none;">${e(d.senderName)||'<span style="color:#D1D5DB;">Your Name</span>'}</h1>
        ${sub.length?`<p style="margin:8px 0 0;font-size:14px;font-family:'JetBrains Mono',monospace;color:#64748B;"><span style="color:#818CF8;">//</span> <span data-editable="senderTitle" style="cursor:text;outline:none;">${sub.join(' · ')}</span></p>`:'<p style="margin:8px 0 0;font-size:14px;font-family:\'JetBrains Mono\',monospace;color:#D1D5DB;"><span style="color:#818CF8;">//</span> <span data-editable="senderTitle" style="cursor:text;outline:none;">Title · Company</span></p>'}
      </div>`;
    },

    tagline(d) {
      return `<div style="padding:12px 44px 0;background:#FAFBFF;">
        <p data-editable="tagline" style="margin:0;font-size:13px;color:#94A3B8;font-style:italic;cursor:text;outline:none;">"${e(d.tagline)||'Your tagline here'}"</p>
      </div>`;
    },

    statusBadge() {
      return `<div style="padding:16px 44px 0;background:#FAFBFF;">
        <span style="display:inline-flex;align-items:center;gap:6px;padding:6px 12px;background:#0F172A;border-radius:20px;">
          <span style="width:8px;height:8px;border-radius:50%;background:#22C55E;animation:pulse 2s ease-in-out infinite;"></span>
          <span style="font-size:11px;font-family:'JetBrains Mono',monospace;color:#94A3B8;">online</span>
        </span>
      </div>`;
    },

    neuralNetwork() {
      return `<div style="padding:24px 44px 0;background:#FAFBFF;text-align:center;">
        <svg width="100%" height="32" viewBox="0 0 360 32" preserveAspectRatio="xMidYMid meet" fill="none" style="max-width:360px;">
          <line x1="30" y1="16" x2="90" y2="8" stroke="#C7D2FE" stroke-width="1.5"/><line x1="30" y1="16" x2="90" y2="24" stroke="#C7D2FE" stroke-width="1.5"/><line x1="90" y1="8" x2="150" y2="16" stroke="#C7D2FE" stroke-width="1.5"/><line x1="90" y1="24" x2="150" y2="16" stroke="#C7D2FE" stroke-width="1.5"/><line x1="150" y1="16" x2="210" y2="8" stroke="#C7D2FE" stroke-width="1.5"/><line x1="150" y1="16" x2="210" y2="24" stroke="#C7D2FE" stroke-width="1.5"/><line x1="210" y1="8" x2="270" y2="16" stroke="#C7D2FE" stroke-width="1.5"/><line x1="210" y1="24" x2="270" y2="16" stroke="#C7D2FE" stroke-width="1.5"/><line x1="270" y1="16" x2="330" y2="8" stroke="#C7D2FE" stroke-width="1.5"/><line x1="270" y1="16" x2="330" y2="24" stroke="#C7D2FE" stroke-width="1.5"/>
          <circle cx="30" cy="16" r="5" fill="#818CF8"/><circle cx="90" cy="8" r="4" fill="#A78BFA"/><circle cx="90" cy="24" r="4" fill="#A78BFA"/><circle cx="150" cy="16" r="6" fill="#6366F1"/><circle cx="210" cy="8" r="4" fill="#A78BFA"/><circle cx="210" cy="24" r="4" fill="#A78BFA"/><circle cx="270" cy="16" r="5" fill="#818CF8"/><circle cx="330" cy="8" r="4" fill="#A78BFA"/><circle cx="330" cy="24" r="4" fill="#A78BFA"/>
        </svg></div>`;
    },

    circuitBoard() {
      return `<div style="padding:24px 44px 0;background:#FAFBFF;text-align:center;">
        <svg width="100%" height="36" viewBox="0 0 360 36" preserveAspectRatio="xMidYMid meet" fill="none" style="max-width:360px;">
          <line x1="20" y1="18" x2="80" y2="18" stroke="#C7D2FE" stroke-width="1.5"/><line x1="80" y1="18" x2="100" y2="8" stroke="#C7D2FE" stroke-width="1.5"/><line x1="100" y1="8" x2="160" y2="8" stroke="#C7D2FE" stroke-width="1.5"/><line x1="80" y1="18" x2="100" y2="28" stroke="#C7D2FE" stroke-width="1.5"/><line x1="100" y1="28" x2="160" y2="28" stroke="#C7D2FE" stroke-width="1.5"/><line x1="160" y1="8" x2="180" y2="18" stroke="#C7D2FE" stroke-width="1.5"/><line x1="160" y1="28" x2="180" y2="18" stroke="#C7D2FE" stroke-width="1.5"/><line x1="180" y1="18" x2="260" y2="18" stroke="#C7D2FE" stroke-width="1.5"/><line x1="260" y1="18" x2="280" y2="8" stroke="#C7D2FE" stroke-width="1.5"/><line x1="260" y1="18" x2="280" y2="28" stroke="#C7D2FE" stroke-width="1.5"/><line x1="280" y1="8" x2="340" y2="8" stroke="#C7D2FE" stroke-width="1.5"/><line x1="280" y1="28" x2="340" y2="28" stroke="#C7D2FE" stroke-width="1.5"/>
          <rect x="16" y="14" width="8" height="8" rx="1" fill="#818CF8"/><rect x="96" y="4" width="8" height="8" rx="1" fill="#A78BFA"/><rect x="96" y="24" width="8" height="8" rx="1" fill="#A78BFA"/><circle cx="180" cy="18" r="6" fill="#6366F1"/><rect x="156" y="4" width="8" height="8" rx="1" fill="#818CF8"/><rect x="156" y="24" width="8" height="8" rx="1" fill="#818CF8"/><rect x="276" y="4" width="8" height="8" rx="1" fill="#A78BFA"/><rect x="276" y="24" width="8" height="8" rx="1" fill="#A78BFA"/><rect x="336" y="4" width="8" height="8" rx="1" fill="#818CF8"/><rect x="336" y="24" width="8" height="8" rx="1" fill="#818CF8"/>
        </svg></div>`;
    },

    dataWave() {
      return `<div style="padding:24px 44px 0;background:#FAFBFF;text-align:center;">
        <svg width="100%" height="32" viewBox="0 0 360 32" preserveAspectRatio="xMidYMid meet" fill="none" style="max-width:360px;">
          <path d="M0 16 C30 4,60 4,90 16 S150 28,180 16 S240 4,270 16 S330 28,360 16" stroke="#C7D2FE" stroke-width="2" fill="none"/>
          <path d="M0 16 C30 28,60 28,90 16 S150 4,180 16 S240 28,270 16 S330 4,360 16" stroke="#818CF8" stroke-width="1.5" fill="none" opacity="0.4"/>
          <circle cx="90" cy="16" r="3" fill="#818CF8"/><circle cx="180" cy="16" r="4" fill="#6366F1"/><circle cx="270" cy="16" r="3" fill="#818CF8"/>
        </svg></div>`;
    },

    binaryStream() {
      return `<div style="padding:24px 44px 0;background:#FAFBFF;">
        <p style="margin:0;font-family:'JetBrains Mono',monospace;font-size:10px;letter-spacing:3px;line-height:1.6;color:#C7D2FE;text-align:center;overflow:hidden;">
          <span style="opacity:0.5;">01001001</span>&nbsp;&nbsp;<span style="opacity:0.7;">10110100</span>&nbsp;&nbsp;<span style="opacity:0.4;">01100001</span>&nbsp;&nbsp;<span style="opacity:0.6;">11010010</span>&nbsp;&nbsp;<span style="opacity:0.5;">01001101</span>
        </p></div>`;
    },

    constellation() {
      return `<div style="padding:24px 44px 0;background:#FAFBFF;text-align:center;">
        <svg width="100%" height="36" viewBox="0 0 360 36" preserveAspectRatio="xMidYMid meet" fill="none" style="max-width:360px;">
          <line x1="40" y1="10" x2="100" y2="26" stroke="#C7D2FE" stroke-width="1" opacity="0.6"/><line x1="100" y1="26" x2="150" y2="8" stroke="#C7D2FE" stroke-width="1" opacity="0.6"/><line x1="150" y1="8" x2="200" y2="20" stroke="#C7D2FE" stroke-width="1" opacity="0.6"/><line x1="200" y1="20" x2="260" y2="12" stroke="#C7D2FE" stroke-width="1" opacity="0.6"/><line x1="260" y1="12" x2="320" y2="28" stroke="#C7D2FE" stroke-width="1" opacity="0.6"/>
          <line x1="40" y1="10" x2="150" y2="8" stroke="#C7D2FE" stroke-width="0.5" opacity="0.3"/><line x1="100" y1="26" x2="200" y2="20" stroke="#C7D2FE" stroke-width="0.5" opacity="0.3"/><line x1="150" y1="8" x2="260" y2="12" stroke="#C7D2FE" stroke-width="0.5" opacity="0.3"/>
          <circle cx="40" cy="10" r="3" fill="#A78BFA"/><circle cx="100" cy="26" r="4" fill="#818CF8"/><circle cx="150" cy="8" r="3" fill="#6366F1"/><circle cx="200" cy="20" r="5" fill="#818CF8"/><circle cx="260" cy="12" r="3" fill="#A78BFA"/><circle cx="320" cy="28" r="4" fill="#6366F1"/>
          <circle cx="70" cy="18" r="1.5" fill="#C7D2FE"/><circle cx="175" cy="14" r="1.5" fill="#C7D2FE"/><circle cx="290" cy="20" r="1.5" fill="#C7D2FE"/>
        </svg></div>`;
    },

    skillBadges(d) {
      const list = (d.skills||'').split(',').map(s=>s.trim()).filter(Boolean);
      if (!list.length) return `<div style="padding:20px 44px 0;background:#FAFBFF;"><span data-editable="skills" style="font-size:12px;color:#D1D5DB;cursor:text;outline:none;">Add skills (comma-separated)</span></div>`;
      const badges = list.map(s=>`<span style="display:inline-block;padding:4px 12px;margin:0 6px 6px 0;font-size:11px;font-weight:600;font-family:'JetBrains Mono',monospace;color:#818CF8;background:#EEF2FF;border:1px solid #C7D2FE;border-radius:20px;letter-spacing:0.03em;text-transform:uppercase;">${e(s)}</span>`).join('');
      return `<div style="padding:20px 44px 0;background:#FAFBFF;">${badges}</div>`;
    },

    dividerDashed() { return `<div style="padding:24px 44px 0;"><div style="border-top:1px dashed #E2E8F0;"></div></div>`; },
    dividerGradient() { return `<div style="padding:24px 44px 0;"><div style="height:1px;background:linear-gradient(90deg,transparent,#C7D2FE,#818CF8,#C7D2FE,transparent);"></div></div>`; },
    dividerDots() { return `<div style="padding:24px 44px 0;text-align:center;"><span style="font-size:16px;color:#D1D5DB;letter-spacing:12px;">···</span></div>`; },

    emailBody(d) {
      return `<div style="padding:28px 44px 40px;">
        <div data-editable="body" data-multiline="true" style="min-height:80px;font-size:15px;line-height:1.8;color:#374151;cursor:text;outline:none;">${d._bodyHTML||'<span style="color:#D1D5DB;">Write your message here...</span>'}</div>
      </div>`;
    },

    sigTerminal(d) {
      return `<div style="padding:0 44px 32px;">
        <div style="background:#0F172A;border-radius:8px;overflow:hidden;">
          <div style="padding:10px 16px;border-bottom:1px solid #1E293B;display:flex;align-items:center;gap:5px;">
            <span style="width:8px;height:8px;border-radius:50%;background:#EF4444;display:inline-block;"></span><span style="width:8px;height:8px;border-radius:50%;background:#F59E0B;display:inline-block;"></span><span style="width:8px;height:8px;border-radius:50%;background:#22C55E;display:inline-block;"></span>
            <span style="font-size:11px;color:#475569;font-family:'JetBrains Mono',monospace;margin-left:8px;">terminal</span>
          </div>
          <div style="padding:16px 20px;font-family:'JetBrains Mono',monospace;font-size:13px;line-height:1.7;">
            <p style="margin:0 0 4px;"><span style="color:#22C55E;">❯</span><span style="color:#94A3B8;"> echo </span><span style="color:#FCD34D;">"Best regards"</span></p>
            <p style="margin:0 0 4px;color:#F1F5F9;">${e(d.senderName)}</p>
            ${d.senderTitle?`<p style="margin:0;color:#64748B;"># ${e(d.senderTitle)}${d.companyName?` @ ${e(d.companyName)}`:''}</p>`:''}
            <p style="margin:8px 0 0;"><span style="color:#22C55E;">❯</span><span style="display:inline-block;width:8px;height:16px;background:#94A3B8;vertical-align:text-bottom;margin-left:4px;animation:blink 1.2s step-end infinite;"></span></p>
          </div>
        </div></div>`;
    },

    sigMinimal(d) {
      return `<div style="padding:0 44px 36px;">
        <p style="margin:0;font-size:14px;color:#374151;">Best regards,</p>
        <p style="margin:4px 0 0;font-size:14px;font-weight:600;color:#111827;">${e(d.senderName)}</p>
        ${d.senderTitle?`<p style="margin:2px 0 0;font-size:13px;color:#9CA3AF;">${e(d.senderTitle)}${d.companyName?` · ${e(d.companyName)}`:''}</p>`:''}
      </div>`;
    },

    sigFormal(d) {
      return `<div style="padding:28px 44px 36px;border-top:1px solid #F1F5F9;">
        <p style="margin:0;font-size:14px;color:#374151;">Warm regards,</p>
        <p style="margin:8px 0 0;font-size:16px;font-weight:700;color:#0F172A;">${e(d.senderName)}</p>
        ${d.senderTitle?`<p style="margin:4px 0 0;font-size:13px;color:#64748B;">${e(d.senderTitle)}${d.companyName?` — ${e(d.companyName)}`:''}</p>`:''}
      </div>`;
    },

    sigCreative(d) {
      return `<div style="padding:0 44px 36px;">
        <div style="display:flex;gap:16px;">
          <div style="width:4px;border-radius:4px;background:linear-gradient(180deg,#7C3AED,#06B6D4);"></div>
          <div>
            <p style="margin:0;font-size:14px;color:#6B7280;">Cheers,</p>
            <p style="margin:4px 0 0;font-size:16px;font-weight:700;color:#1F2937;">${e(d.senderName)}</p>
            ${d.senderTitle?`<p style="margin:2px 0 0;font-size:13px;color:#7C3AED;">${e(d.senderTitle)}${d.companyName?` · ${e(d.companyName)}`:''}</p>`:''}
          </div>
        </div></div>`;
    },

    sigCodeBlock(d) {
      return `<div style="padding:0 44px 32px;">
        <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;padding:16px 20px;font-family:'JetBrains Mono',monospace;font-size:13px;line-height:1.7;">
          <p style="margin:0;color:#94A3B8;">/* signature */</p>
          <p style="margin:4px 0 0;color:#0F172A;font-weight:600;">const sender = "${e(d.senderName)}";</p>
          ${d.senderTitle?`<p style="margin:0;color:#64748B;">const role = "${e(d.senderTitle)}";</p>`:''}
          ${d.companyName?`<p style="margin:0;color:#64748B;">const company = "${e(d.companyName)}";</p>`:''}
          <p style="margin:4px 0 0;color:#22C55E;">// Let's build something amazing</p>
        </div></div>`;
    },

    contactFooter(d) {
      const items = [];
      if(d.senderEmail)items.push(e(d.senderEmail));
      if(d.phone)items.push(e(d.phone));
      if(d.website)items.push(e(d.website));
      if(d.linkedin)items.push('LinkedIn');
      if(d.github)items.push('GitHub');
      if(!items.length)return `<div style="background:#F8FAFC;border-top:1px solid #F1F5F9;padding:24px 44px;text-align:center;font-size:12px;color:#D1D5DB;">Contact info from settings</div>`;
      return `<div style="background:#F8FAFC;border-top:1px solid #F1F5F9;padding:24px 44px;text-align:center;font-size:12px;color:#94A3B8;line-height:2.2;">${items.join('&nbsp;&nbsp;·&nbsp;&nbsp;')}</div>`;
    },

    bottomAccent() {
      return `<div style="height:3px;background:linear-gradient(90deg,#818CF8,#06B6D4,#A78BFA);background-size:300% 100%;animation:gradientSlide 4s ease infinite;border-radius:0 0 12px 12px;"></div>`;
    },

    craftedTag() {
      return `<div style="text-align:center;padding:20px 0 0;">
        <span style="font-size:11px;font-family:'JetBrains Mono',monospace;color:#CBD5E1;">&lt;/&gt; crafted with precision</span>
      </div>`;
    },
  };

  function e(s) { return (s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

  // ═══════════════════════════════
  // EDITOR CLASS
  // ═══════════════════════════════

  class EmailEditor {
    constructor(previewEl, paletteEl) {
      this.previewEl = previewEl;
      this.paletteEl = paletteEl;
      this.blockDefs = [];
      this.activeBlocks = new Set();
      this.data = {};
      this.bodyText = '';
      this.onChangeCallbacks = [];
    }

    async init() {
      // Fetch block definitions
      try {
        const res = await fetch('/api/blocks');
        const json = await res.json();
        this.blockDefs = json.blocks || [];
      } catch { this.blockDefs = []; }

      // Load saved state
      this.loadState();

      // Render
      this.renderPalette();
      this.renderPreview();
    }

    onChange(cb) { this.onChangeCallbacks.push(cb); }
    _emitChange() { this.onChangeCallbacks.forEach(cb => cb()); }

    // ── State persistence ──
    loadState() {
      try {
        const saved = JSON.parse(localStorage.getItem('editor_active_blocks'));
        if (saved) { this.activeBlocks = new Set(saved); }
        else { this.blockDefs.forEach(b => { if (b.default) this.activeBlocks.add(b.id); }); }
      } catch { this.blockDefs.forEach(b => { if (b.default) this.activeBlocks.add(b.id); }); }

      try {
        const body = localStorage.getItem('editor_body');
        if (body) this.bodyText = body;
      } catch {}
    }

    saveState() {
      localStorage.setItem('editor_active_blocks', JSON.stringify([...this.activeBlocks]));
      localStorage.setItem('editor_body', this.bodyText);
    }

    setData(data) {
      this.data = data;
      this.renderPreview();
    }

    getActiveBlockIds() { return [...this.activeBlocks]; }
    getBodyText() { return this.bodyText; }

    // ── Block toggle ──
    toggleBlock(id) {
      const def = this.blockDefs.find(b => b.id === id);
      if (!def) return;
      if (def.required) return; // Can't disable required blocks

      // Signature exclusivity
      if (def.group === 'signature' && !this.activeBlocks.has(id)) {
        this.blockDefs.filter(b => b.group === 'signature').forEach(b => this.activeBlocks.delete(b.id));
      }

      if (this.activeBlocks.has(id)) this.activeBlocks.delete(id);
      else this.activeBlocks.add(id);

      this.saveState();
      this.renderPalette();
      this.renderPreview();
      this._emitChange();
    }

    // ── Palette rendering ──
    renderPalette() {
      const categories = ['header','identity','decoration','content','signature','footer'];
      let html = '';
      for (const cat of categories) {
        const blocks = this.blockDefs.filter(b => b.category === cat);
        if (!blocks.length) continue;
        blocks.forEach(b => {
          const active = this.activeBlocks.has(b.id);
          const required = b.required;
          html += `<button class="palette-chip ${active?'active':''} ${required?'required':''}" data-block-id="${b.id}" title="${b.name}${b.group?' ('+b.group+')':''}">
            <span class="palette-chip-icon">${CAT_ICONS[cat]||'■'}</span>
            <span class="palette-chip-name">${b.name}</span>
          </button>`;
        });
      }
      this.paletteEl.innerHTML = html;

      // Bind clicks
      this.paletteEl.querySelectorAll('.palette-chip').forEach(chip => {
        chip.addEventListener('click', () => this.toggleBlock(chip.dataset.blockId));
      });
    }

    // ── Preview rendering ──
    renderPreview() {
      const d = { ...this.data };
      d._bodyHTML = this.bodyText ? e(this.bodyText).replace(/\n/g,'<br>') : '';

      // Block order from defs
      const order = this.blockDefs.map(b => b.id);

      let html = '<div class="email-card">';
      for (const id of order) {
        if (!this.activeBlocks.has(id)) continue;
        const renderer = R[id];
        if (!renderer) continue;
        const blockHTML = renderer(d);
        if (!blockHTML) continue;
        html += `<div class="block-wrapper" data-block="${id}">
          <div class="block-content">${blockHTML}</div>
          <div class="block-overlay">
            <span class="block-label">${this.blockDefs.find(b=>b.id===id)?.name||id}</span>
            <button class="block-toggle-btn" data-toggle-block="${id}" title="Hide this block">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
            </button>
          </div>
        </div>`;
      }
      html += '</div>';

      this.previewEl.innerHTML = html;

      // Bind inline editing
      this.previewEl.querySelectorAll('[data-editable]').forEach(el => {
        el.addEventListener('click', (ev) => {
          ev.stopPropagation();
          if (el.getAttribute('contenteditable') === 'true') return;
          el.setAttribute('contenteditable', 'true');
          el.classList.add('editing');
          el.focus();
          // Select all text
          const range = document.createRange();
          range.selectNodeContents(el);
          const sel = window.getSelection();
          sel.removeAllRanges();
          sel.addRange(range);
        });

        el.addEventListener('blur', () => {
          el.removeAttribute('contenteditable');
          el.classList.remove('editing');
          const field = el.dataset.editable;
          const value = el.innerText.trim();

          if (field === 'body') {
            this.bodyText = value;
            this.saveState();
          } else {
            // Notify app to update the sidebar field
            const input = document.getElementById(field);
            if (input) {
              input.value = value;
              input.dispatchEvent(new Event('input', { bubbles: true }));
            }
          }
          this._emitChange();
        });

        el.addEventListener('keydown', (ev) => {
          if (ev.key === 'Enter' && !el.dataset.multiline) {
            ev.preventDefault();
            el.blur();
          }
        });
      });

      // Bind block toggle buttons
      this.previewEl.querySelectorAll('[data-toggle-block]').forEach(btn => {
        btn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          this.toggleBlock(btn.dataset.toggleBlock);
        });
      });

      // Body editable setup
      const bodyEl = this.previewEl.querySelector('[data-editable="body"]');
      if (bodyEl) {
        bodyEl.addEventListener('input', () => {
          this.bodyText = bodyEl.innerText;
          this.saveState();
          this._emitChange();
        });
        bodyEl.addEventListener('focus', () => {
          if (!this.bodyText) bodyEl.innerHTML = '';
        });
        bodyEl.addEventListener('blur', () => {
          if (!bodyEl.innerText.trim()) {
            bodyEl.innerHTML = '<span style="color:#D1D5DB;">Write your message here...</span>';
            this.bodyText = '';
          }
        });
        // Make body always editable
        bodyEl.setAttribute('contenteditable', 'true');
      }
    }
  }

  return { EmailEditor };
})();
