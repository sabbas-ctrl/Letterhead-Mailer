/**
 * BLOCK-BASED TEMPLATE SYSTEM
 * Each email is composed of independent blocks that can be toggled on/off.
 * Server-side renders proper table-based email HTML for sending.
 */

// ════════════════════════════════════════════
// SHARED UTILITIES
// ════════════════════════════════════════════

function esc(str) {
  if (!str) return '';
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function bodyHTML(body, color='#374151') {
  return esc(body).replace(/\n\n/g,`</p><p style="margin:0 0 18px 0;font-size:15px;line-height:1.8;color:${color};">`).replace(/\n/g,'<br>');
}

function contactLinks(lh) {
  const ic = (n,c='#94A3B8') => {
    const s=14, st=`display:inline-block;vertical-align:middle;margin-right:4px;`;
    const m={
      mail:`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="${st}"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 5l-10 7L2 5"/></svg>`,
      phone:`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="${st}"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/></svg>`,
      globe:`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="${st}"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/></svg>`,
      linkedin:`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="${st}"><path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>`,
      github:`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="${c}" style="${st}"><path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/></svg>`,
    };
    return m[n]||'';
  };
  const r=[];
  if(lh.senderEmail)r.push(`<a href="mailto:${esc(lh.senderEmail)}" style="color:#94A3B8;text-decoration:none;font-size:12px;">${ic('mail')} ${esc(lh.senderEmail)}</a>`);
  if(lh.phone)r.push(`<span style="color:#94A3B8;font-size:12px;">${ic('phone')} ${esc(lh.phone)}</span>`);
  if(lh.website){const u=lh.website.startsWith('http')?lh.website:`https://${lh.website}`;r.push(`<a href="${esc(u)}" style="color:#94A3B8;text-decoration:none;font-size:12px;">${ic('globe')} ${esc(lh.website)}</a>`);}
  if(lh.linkedin){const u=lh.linkedin.startsWith('http')?lh.linkedin:`https://${lh.linkedin}`;r.push(`<a href="${esc(u)}" style="color:#94A3B8;text-decoration:none;font-size:12px;">${ic('linkedin')} LinkedIn</a>`);}
  if(lh.github){const u=lh.github.startsWith('http')?lh.github:`https://${lh.github}`;r.push(`<a href="${esc(u)}" style="color:#94A3B8;text-decoration:none;font-size:12px;">${ic('github')} GitHub</a>`);}
  return r.join('&nbsp;&nbsp;&nbsp;&nbsp;');
}

// ════════════════════════════════════════════
// BLOCK DEFINITIONS
// ════════════════════════════════════════════

const BLOCK_DEFS = [
  // Header
  { id:'windowChrome',   category:'header',     name:'Window Chrome',    default:true },
  { id:'gradientAccent', category:'header',     name:'Gradient Accent',  default:true },
  { id:'solidAccent',    category:'header',     name:'Solid Accent',     default:false },
  // Identity
  { id:'nameHeader',     category:'identity',   name:'Name & Title',     default:true },
  { id:'tagline',        category:'identity',   name:'Tagline',          default:true },
  { id:'statusBadge',    category:'identity',   name:'Status Badge',     default:true },
  // Decorations
  { id:'neuralNetwork',  category:'decoration', name:'Neural Network',   default:true },
  { id:'circuitBoard',   category:'decoration', name:'Circuit Board',    default:false },
  { id:'dataWave',       category:'decoration', name:'Data Wave',        default:false },
  { id:'binaryStream',   category:'decoration', name:'Binary Stream',    default:false },
  { id:'constellation',  category:'decoration', name:'Constellation',    default:false },
  // Content
  { id:'skillBadges',    category:'content',    name:'Skill Badges',     default:true },
  { id:'dividerDashed',  category:'content',    name:'Dashed Divider',   default:true },
  { id:'dividerGradient',category:'content',    name:'Gradient Divider', default:false },
  { id:'dividerDots',    category:'content',    name:'Dot Divider',      default:false },
  { id:'emailBody',      category:'content',    name:'Email Body',       default:true, required:true },
  // Signatures
  { id:'sigTerminal',    category:'signature',  name:'Terminal',         default:true,  group:'signature' },
  { id:'sigMinimal',     category:'signature',  name:'Minimal',          default:false, group:'signature' },
  { id:'sigFormal',      category:'signature',  name:'Formal',           default:false, group:'signature' },
  { id:'sigCreative',    category:'signature',  name:'Creative',         default:false, group:'signature' },
  { id:'sigCodeBlock',   category:'signature',  name:'Code Block',       default:false, group:'signature' },
  // Footer
  { id:'contactFooter',  category:'footer',     name:'Contact Row',      default:true },
  { id:'bottomAccent',   category:'footer',     name:'Bottom Accent',    default:true },
  { id:'craftedTag',     category:'footer',     name:'Crafted Tag',      default:true },
];

// Canonical block order (render sequence)
const BLOCK_ORDER = BLOCK_DEFS.map(b => b.id);

// ════════════════════════════════════════════
// EMAIL BLOCK RENDERERS (table-based HTML)
// ════════════════════════════════════════════

const EMAIL_BLOCKS = {
  windowChrome(lh) {
    const fn = (lh.senderName||'user').split(' ')[0].toLowerCase();
    return `<tr><td style="background-color:#0F172A;padding:14px 20px;">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%"><tr>
        <td width="60" valign="middle"><span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:#EF4444;margin-right:7px;"></span><span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:#F59E0B;margin-right:7px;"></span><span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:#22C55E;"></span></td>
        <td align="center" valign="middle"><span style="font-size:12px;font-family:'SF Mono',Consolas,monospace;color:#64748B;letter-spacing:0.05em;">${esc(fn)}@letterhead ~ $</span></td>
        <td width="60">&nbsp;</td>
      </tr></table></td></tr>`;
  },

  gradientAccent() {
    return `<tr><td style="height:3px;font-size:0;line-height:0;" class="anim-gradient"><div style="height:3px;background:linear-gradient(90deg,#818CF8,#06B6D4,#A78BFA);"></div></td></tr>`;
  },

  solidAccent() {
    return `<tr><td style="height:3px;background-color:#1F2937;font-size:0;line-height:0;">&nbsp;</td></tr>`;
  },

  nameHeader(lh) {
    let sub = [];
    if (lh.senderTitle) sub.push(esc(lh.senderTitle));
    if (lh.companyName) sub.push(esc(lh.companyName));
    const subtitle = sub.join(' · ');
    return `<tr><td style="padding:40px 44px 0 44px;background-color:#FAFBFF;">
      <h1 style="margin:0;font-size:26px;font-weight:700;color:#0F172A;letter-spacing:-0.03em;line-height:1.2;">${esc(lh.senderName)}</h1>
      ${subtitle?`<p style="margin:8px 0 0 0;font-size:14px;font-family:'SF Mono',Consolas,monospace;color:#64748B;"><span style="color:#818CF8;">//</span> ${subtitle}</p>`:''}
    </td></tr>`;
  },

  tagline(lh) {
    if (!lh.tagline) return '';
    return `<tr><td style="padding:12px 44px 0 44px;background-color:#FAFBFF;">
      <p style="margin:0;font-size:13px;color:#94A3B8;font-style:italic;">"${esc(lh.tagline)}"</p>
    </td></tr>`;
  },

  statusBadge() {
    return `<tr><td style="padding:16px 44px 0 44px;background-color:#FAFBFF;">
      <div style="display:inline-block;padding:6px 12px;background-color:#0F172A;border-radius:20px;">
        <span class="anim-pulse" style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#22C55E;margin-right:6px;vertical-align:middle;"></span>
        <span style="font-size:11px;font-family:'SF Mono',Consolas,monospace;color:#94A3B8;vertical-align:middle;">online</span>
      </div>
    </td></tr>`;
  },

  neuralNetwork() {
    return `<tr><td align="center" style="padding:24px 44px 0 44px;background-color:#FAFBFF;">
      <svg width="360" height="32" viewBox="0 0 360 32" fill="none" style="display:block;max-width:100%;">
        <line x1="30" y1="16" x2="90" y2="8" stroke="#C7D2FE" stroke-width="1.5"/><line x1="30" y1="16" x2="90" y2="24" stroke="#C7D2FE" stroke-width="1.5"/>
        <line x1="90" y1="8" x2="150" y2="16" stroke="#C7D2FE" stroke-width="1.5"/><line x1="90" y1="24" x2="150" y2="16" stroke="#C7D2FE" stroke-width="1.5"/>
        <line x1="150" y1="16" x2="210" y2="8" stroke="#C7D2FE" stroke-width="1.5"/><line x1="150" y1="16" x2="210" y2="24" stroke="#C7D2FE" stroke-width="1.5"/>
        <line x1="210" y1="8" x2="270" y2="16" stroke="#C7D2FE" stroke-width="1.5"/><line x1="210" y1="24" x2="270" y2="16" stroke="#C7D2FE" stroke-width="1.5"/>
        <line x1="270" y1="16" x2="330" y2="8" stroke="#C7D2FE" stroke-width="1.5"/><line x1="270" y1="16" x2="330" y2="24" stroke="#C7D2FE" stroke-width="1.5"/>
        <circle cx="30" cy="16" r="5" fill="#818CF8" class="anim-node"/><circle cx="90" cy="8" r="4" fill="#A78BFA" class="anim-node-2"/><circle cx="90" cy="24" r="4" fill="#A78BFA" class="anim-node-3"/>
        <circle cx="150" cy="16" r="6" fill="#6366F1" class="anim-node"/><circle cx="210" cy="8" r="4" fill="#A78BFA" class="anim-node-3"/><circle cx="210" cy="24" r="4" fill="#A78BFA" class="anim-node-2"/>
        <circle cx="270" cy="16" r="5" fill="#818CF8" class="anim-node-2"/><circle cx="330" cy="8" r="4" fill="#A78BFA" class="anim-node"/><circle cx="330" cy="24" r="4" fill="#A78BFA" class="anim-node-3"/>
      </svg></td></tr>`;
  },

  circuitBoard() {
    return `<tr><td align="center" style="padding:24px 44px 0 44px;background-color:#FAFBFF;">
      <svg width="360" height="36" viewBox="0 0 360 36" fill="none" style="display:block;max-width:100%;">
        <line x1="20" y1="18" x2="80" y2="18" stroke="#C7D2FE" stroke-width="1.5"/>
        <line x1="80" y1="18" x2="100" y2="8" stroke="#C7D2FE" stroke-width="1.5"/>
        <line x1="100" y1="8" x2="160" y2="8" stroke="#C7D2FE" stroke-width="1.5"/>
        <line x1="80" y1="18" x2="100" y2="28" stroke="#C7D2FE" stroke-width="1.5"/>
        <line x1="100" y1="28" x2="160" y2="28" stroke="#C7D2FE" stroke-width="1.5"/>
        <line x1="160" y1="8" x2="180" y2="18" stroke="#C7D2FE" stroke-width="1.5"/>
        <line x1="160" y1="28" x2="180" y2="18" stroke="#C7D2FE" stroke-width="1.5"/>
        <line x1="180" y1="18" x2="260" y2="18" stroke="#C7D2FE" stroke-width="1.5"/>
        <line x1="260" y1="18" x2="280" y2="8" stroke="#C7D2FE" stroke-width="1.5"/>
        <line x1="260" y1="18" x2="280" y2="28" stroke="#C7D2FE" stroke-width="1.5"/>
        <line x1="280" y1="8" x2="340" y2="8" stroke="#C7D2FE" stroke-width="1.5"/>
        <line x1="280" y1="28" x2="340" y2="28" stroke="#C7D2FE" stroke-width="1.5"/>
        <rect x="16" y="14" width="8" height="8" rx="1" fill="#818CF8" class="anim-node"/>
        <rect x="96" y="4" width="8" height="8" rx="1" fill="#A78BFA" class="anim-node-2"/>
        <rect x="96" y="24" width="8" height="8" rx="1" fill="#A78BFA" class="anim-node-3"/>
        <circle cx="180" cy="18" r="6" fill="#6366F1" class="anim-node"/>
        <rect x="156" y="4" width="8" height="8" rx="1" fill="#818CF8" class="anim-node-2"/>
        <rect x="156" y="24" width="8" height="8" rx="1" fill="#818CF8" class="anim-node-3"/>
        <rect x="276" y="4" width="8" height="8" rx="1" fill="#A78BFA" class="anim-node"/>
        <rect x="276" y="24" width="8" height="8" rx="1" fill="#A78BFA" class="anim-node-2"/>
        <rect x="336" y="4" width="8" height="8" rx="1" fill="#818CF8" class="anim-node-3"/>
        <rect x="336" y="24" width="8" height="8" rx="1" fill="#818CF8" class="anim-node"/>
      </svg></td></tr>`;
  },

  dataWave() {
    return `<tr><td align="center" style="padding:24px 44px 0 44px;background-color:#FAFBFF;">
      <svg width="360" height="32" viewBox="0 0 360 32" fill="none" style="display:block;max-width:100%;">
        <path d="M0 16 C30 4, 60 4, 90 16 S150 28, 180 16 S240 4, 270 16 S330 28, 360 16" stroke="#C7D2FE" stroke-width="2" fill="none" class="anim-node"/>
        <path d="M0 16 C30 28, 60 28, 90 16 S150 4, 180 16 S240 28, 270 16 S330 4, 360 16" stroke="#818CF8" stroke-width="1.5" fill="none" opacity="0.4" class="anim-node-2"/>
        <circle cx="90" cy="16" r="3" fill="#818CF8" class="anim-node"/><circle cx="180" cy="16" r="4" fill="#6366F1" class="anim-node-2"/>
        <circle cx="270" cy="16" r="3" fill="#818CF8" class="anim-node-3"/>
      </svg></td></tr>`;
  },

  binaryStream() {
    return `<tr><td align="center" style="padding:24px 44px 0 44px;background-color:#FAFBFF;">
      <p style="margin:0;font-family:'SF Mono',Consolas,monospace;font-size:10px;letter-spacing:3px;line-height:1.6;color:#C7D2FE;text-align:center;overflow:hidden;">
        <span class="anim-node" style="opacity:0.5;">01001001</span>&nbsp;&nbsp;<span class="anim-node-2" style="opacity:0.7;">10110100</span>&nbsp;&nbsp;<span class="anim-node-3" style="opacity:0.4;">01100001</span>&nbsp;&nbsp;<span class="anim-node" style="opacity:0.6;">11010010</span>&nbsp;&nbsp;<span class="anim-node-2" style="opacity:0.5;">01001101</span>
      </p>
    </td></tr>`;
  },

  constellation() {
    return `<tr><td align="center" style="padding:24px 44px 0 44px;background-color:#FAFBFF;">
      <svg width="360" height="36" viewBox="0 0 360 36" fill="none" style="display:block;max-width:100%;">
        <line x1="40" y1="10" x2="100" y2="26" stroke="#C7D2FE" stroke-width="1" opacity="0.6"/><line x1="100" y1="26" x2="150" y2="8" stroke="#C7D2FE" stroke-width="1" opacity="0.6"/>
        <line x1="150" y1="8" x2="200" y2="20" stroke="#C7D2FE" stroke-width="1" opacity="0.6"/><line x1="200" y1="20" x2="260" y2="12" stroke="#C7D2FE" stroke-width="1" opacity="0.6"/>
        <line x1="260" y1="12" x2="320" y2="28" stroke="#C7D2FE" stroke-width="1" opacity="0.6"/><line x1="40" y1="10" x2="150" y2="8" stroke="#C7D2FE" stroke-width="0.5" opacity="0.3"/>
        <line x1="100" y1="26" x2="200" y2="20" stroke="#C7D2FE" stroke-width="0.5" opacity="0.3"/><line x1="150" y1="8" x2="260" y2="12" stroke="#C7D2FE" stroke-width="0.5" opacity="0.3"/>
        <circle cx="40" cy="10" r="3" fill="#A78BFA" class="anim-node"/><circle cx="100" cy="26" r="4" fill="#818CF8" class="anim-node-2"/>
        <circle cx="150" cy="8" r="3" fill="#6366F1" class="anim-node-3"/><circle cx="200" cy="20" r="5" fill="#818CF8" class="anim-node"/>
        <circle cx="260" cy="12" r="3" fill="#A78BFA" class="anim-node-2"/><circle cx="320" cy="28" r="4" fill="#6366F1" class="anim-node-3"/>
        <circle cx="70" cy="18" r="1.5" fill="#C7D2FE" class="anim-node-3"/><circle cx="175" cy="14" r="1.5" fill="#C7D2FE" class="anim-node"/>
        <circle cx="290" cy="20" r="1.5" fill="#C7D2FE" class="anim-node-2"/>
      </svg></td></tr>`;
  },

  skillBadges(lh) {
    if (!lh.skills) return '';
    const list = lh.skills.split(',').map(s=>s.trim()).filter(Boolean);
    if (!list.length) return '';
    const badges = list.map(s=>`<span style="display:inline-block;padding:4px 12px;margin:0 6px 6px 0;font-size:11px;font-weight:600;font-family:'SF Mono',Consolas,monospace;color:#818CF8;background-color:#EEF2FF;border:1px solid #C7D2FE;border-radius:20px;letter-spacing:0.03em;text-transform:uppercase;">${esc(s)}</span>`).join('');
    return `<tr><td style="padding:20px 44px 0 44px;background-color:#FAFBFF;">${badges}</td></tr>`;
  },

  dividerDashed() {
    return `<tr><td style="padding:24px 44px 0 44px;"><table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%"><tr><td style="border-top:1px dashed #E2E8F0;font-size:0;line-height:0;">&nbsp;</td></tr></table></td></tr>`;
  },

  dividerGradient() {
    return `<tr><td style="padding:24px 44px 0 44px;"><div style="height:1px;background:linear-gradient(90deg,transparent,#C7D2FE,#818CF8,#C7D2FE,transparent);"></div></td></tr>`;
  },

  dividerDots() {
    return `<tr><td style="padding:24px 44px 0 44px;text-align:center;"><span style="font-size:16px;color:#D1D5DB;letter-spacing:12px;">···</span></td></tr>`;
  },

  emailBody(lh, body) {
    const html = bodyHTML(body);
    return `<tr><td style="padding:28px 44px 40px 44px;"><p style="margin:0 0 18px 0;font-size:15px;line-height:1.8;color:#374151;">${html}</p></td></tr>`;
  },

  sigTerminal(lh) {
    return `<tr><td style="padding:0 44px 32px 44px;">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color:#0F172A;border-radius:8px;overflow:hidden;">
        <tr><td style="padding:10px 16px;border-bottom:1px solid #1E293B;">
          <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#EF4444;margin-right:5px;"></span><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#F59E0B;margin-right:5px;"></span><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#22C55E;margin-right:5px;"></span>
          <span style="font-size:11px;color:#475569;font-family:'SF Mono',Consolas,monospace;margin-left:8px;">terminal</span>
        </td></tr>
        <tr><td style="padding:16px 20px;">
          <p style="margin:0 0 4px 0;font-size:13px;font-family:'SF Mono',Consolas,monospace;line-height:1.7;"><span style="color:#22C55E;">❯</span><span style="color:#94A3B8;"> echo </span><span style="color:#FCD34D;">"Best regards"</span></p>
          <p style="margin:0 0 4px 0;font-size:13px;font-family:'SF Mono',Consolas,monospace;line-height:1.7;color:#F1F5F9;">${esc(lh.senderName)}</p>
          ${lh.senderTitle?`<p style="margin:0;font-size:12px;font-family:'SF Mono',Consolas,monospace;line-height:1.7;color:#64748B;"># ${esc(lh.senderTitle)}${lh.companyName?` @ ${esc(lh.companyName)}`:''}</p>`:''}
          <p style="margin:8px 0 0 0;font-size:13px;font-family:'SF Mono',Consolas,monospace;line-height:1.7;"><span style="color:#22C55E;">❯</span><span class="anim-blink" style="display:inline-block;width:8px;height:16px;background:#94A3B8;vertical-align:text-bottom;margin-left:4px;"></span></p>
        </td></tr>
      </table></td></tr>`;
  },

  sigMinimal(lh) {
    return `<tr><td style="padding:0 44px 36px 44px;">
      <p style="margin:0;font-size:14px;color:#374151;">Best regards,</p>
      <p style="margin:4px 0 0 0;font-size:14px;font-weight:600;color:#111827;">${esc(lh.senderName)}</p>
      ${lh.senderTitle?`<p style="margin:2px 0 0 0;font-size:13px;color:#9CA3AF;">${esc(lh.senderTitle)}${lh.companyName?` · ${esc(lh.companyName)}`:''}</p>`:''}
    </td></tr>`;
  },

  sigFormal(lh) {
    return `<tr><td style="padding:0 44px 36px 44px;border-top:1px solid #F1F5F9;padding-top:28px;">
      <p style="margin:0;font-size:14px;color:#374151;">Warm regards,</p>
      <p style="margin:8px 0 0 0;font-size:16px;font-weight:700;color:#0F172A;">${esc(lh.senderName)}</p>
      ${lh.senderTitle?`<p style="margin:4px 0 0 0;font-size:13px;color:#64748B;">${esc(lh.senderTitle)}${lh.companyName?` — ${esc(lh.companyName)}`:''}</p>`:''}
    </td></tr>`;
  },

  sigCreative(lh) {
    return `<tr><td style="padding:0 44px 36px 44px;">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
        <td style="width:4px;background:linear-gradient(180deg,#7C3AED,#06B6D4);border-radius:4px;"></td>
        <td style="padding:0 0 0 16px;">
          <p style="margin:0;font-size:14px;color:#6B7280;">Cheers,</p>
          <p style="margin:4px 0 0 0;font-size:16px;font-weight:700;color:#1F2937;">${esc(lh.senderName)}</p>
          ${lh.senderTitle?`<p style="margin:2px 0 0 0;font-size:13px;color:#7C3AED;">${esc(lh.senderTitle)}${lh.companyName?` · ${esc(lh.companyName)}`:''}</p>`:''}
        </td>
      </tr></table></td></tr>`;
  },

  sigCodeBlock(lh) {
    return `<tr><td style="padding:0 44px 32px 44px;">
      <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;padding:16px 20px;font-family:'SF Mono',Consolas,monospace;font-size:13px;line-height:1.7;">
        <p style="margin:0;color:#94A3B8;">/* signature */</p>
        <p style="margin:4px 0 0 0;color:#0F172A;font-weight:600;">const sender = "${esc(lh.senderName)}";</p>
        ${lh.senderTitle?`<p style="margin:0;color:#64748B;">const role = "${esc(lh.senderTitle)}";</p>`:''}
        ${lh.companyName?`<p style="margin:0;color:#64748B;">const company = "${esc(lh.companyName)}";</p>`:''}
        <p style="margin:4px 0 0 0;color:#22C55E;">// Let's build something amazing</p>
      </div></td></tr>`;
  },

  contactFooter(lh) {
    const row = contactLinks(lh);
    if (!row) return '';
    return `<tr><td style="background-color:#F8FAFC;border-top:1px solid #F1F5F9;padding:24px 44px;">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%"><tr><td align="center"><p style="margin:0;line-height:2.2;">${row}</p></td></tr></table>
    </td></tr>`;
  },

  bottomAccent() {
    return `<tr><td style="height:3px;font-size:0;line-height:0;" class="anim-gradient"><div style="height:3px;background:linear-gradient(90deg,#818CF8,#06B6D4,#A78BFA);"></div></td></tr>`;
  },

  craftedTag() {
    return ''; // rendered outside the card
  },
};

// ════════════════════════════════════════════
// MAIN RENDER FUNCTION
// ════════════════════════════════════════════

function renderEmailHTML({ activeBlocks, letterhead, body }) {
  const lh = letterhead || {};
  const active = new Set(activeBlocks || BLOCK_ORDER.filter(id => BLOCK_DEFS.find(b=>b.id===id)?.default));

  // Email shell + animations
  let html = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<style>@keyframes gradientSlide{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}@keyframes blink{0%,100%{opacity:1}50%{opacity:0}}
@keyframes nodeGlow{0%,100%{opacity:0.3}50%{opacity:0.7}}
.anim-gradient{background:linear-gradient(90deg,#818CF8,#06B6D4,#A78BFA,#818CF8);background-size:300% 100%;animation:gradientSlide 4s ease infinite;}
.anim-pulse{animation:pulse 2s ease-in-out infinite;}.anim-blink{animation:blink 1.2s step-end infinite;}
.anim-node{animation:nodeGlow 3s ease-in-out infinite;}.anim-node-2{animation:nodeGlow 3s ease-in-out infinite;animation-delay:1s;}.anim-node-3{animation:nodeGlow 3s ease-in-out infinite;animation-delay:2s;}</style>
</head><body style="margin:0;padding:0;background-color:#F1F5F9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI','Inter',Roboto,sans-serif;-webkit-font-smoothing:antialiased;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color:#F1F5F9;"><tr><td align="center" style="padding:32px 16px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="620" style="max-width:620px;width:100%;background-color:#FFFFFF;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">`;

  // Render each active block in order
  for (const id of BLOCK_ORDER) {
    if (!active.has(id)) continue;
    const renderer = EMAIL_BLOCKS[id];
    if (!renderer) continue;
    const blockHTML = id === 'emailBody' ? renderer(lh, body) : renderer(lh);
    if (blockHTML) html += blockHTML;
  }

  html += `</table>`;

  // Crafted tag (outside card)
  if (active.has('craftedTag')) {
    html += `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="620" style="max-width:620px;width:100%;"><tr><td align="center" style="padding:20px 0 0 0;"><p style="margin:0;font-size:11px;font-family:'SF Mono',Consolas,monospace;color:#CBD5E1;">&lt;/&gt; crafted with precision</p></td></tr></table>`;
  }

  html += `</td></tr></table></body></html>`;
  return html;
}

module.exports = { BLOCK_DEFS, BLOCK_ORDER, renderEmailHTML, esc };
