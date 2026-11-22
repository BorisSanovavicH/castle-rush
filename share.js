/* ============================================================================
   TypeBound — sharing a finished result
   Facebook, Messenger, Discord, X, WhatsApp, copy link, download the PNG card, and the device's
   own share menu. Everything shared comes from the saved result's public link
   (/result/{id}); the stats on that page and in its image are read from the database, so the link
   can't be used to change them.
   Page API:  TB_SHARE.reset() / pending() / guest() / unavailable(text, html) / ready({shareId,wpm,accuracy,errors,duration,personalBest}) / isOpen()
   ============================================================================ */
(function () {
  'use strict';

  // Brand icons: simple-icons (CC0), 24x24
  var ICON = {"facebook":"M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z","messenger":"M12 0C5.24 0 0 4.952 0 11.64c0 3.499 1.434 6.521 3.769 8.61a.96.96 0 0 1 .323.683l.065 2.135a.96.96 0 0 0 1.347.85l2.381-1.053a.96.96 0 0 1 .641-.046A13 13 0 0 0 12 23.28c6.76 0 12-4.952 12-11.64S18.76 0 12 0m6.806 7.44c.522-.03.971.567.63 1.094l-4.178 6.457a.707.707 0 0 1-.977.208l-3.87-2.504a.44.44 0 0 0-.49.007l-4.363 3.01c-.637.438-1.415-.317-.995-.966l4.179-6.457a.706.706 0 0 1 .977-.21l3.87 2.505c.15.097.344.094.491-.007l4.362-3.008a.7.7 0 0 1 .364-.13","discord":"M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z","x":"M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z","whatsapp":"M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"};
  var COLOR = { facebook: '#4C9BFF', messenger: '#2AA9FF', discord: '#8E9AFF', x: '#F1F5F9', whatsapp: '#34D17A' };
  var STROKE = {
    link: '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.1 1.1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.1-1.1"/>',
    download: '<path d="M12 3v12"/><path d="M7 10.5l5 5 5-5"/><path d="M4 20h16"/>',
    more: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
    share: '<circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="M8.3 10.8l7.4-4.3M8.3 13.2l7.4 4.3"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>'
  };
  function brandIcon(name) { return '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" fill="currentColor"><path d="' + ICON[name] + '"/></svg>'; }
  function strokeIcon(name, size) { return '<svg viewBox="0 0 24 24" width="' + (size || 24) + '" height="' + (size || 24) + '" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + STROKE[name] + '</svg>'; }

  var CSS = [
    '.share-backdrop{position:fixed;inset:0;z-index:90;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(5,6,12,.72);backdrop-filter:blur(4px);overflow-y:auto}',
    '.share-backdrop.hidden{display:none !important}',
    '.share-dialog{position:relative;width:100%;max-width:640px;max-height:calc(100vh - 32px);overflow-y:auto;background:var(--card);border:1px solid var(--border);border-radius:20px;padding:26px 26px 22px;box-shadow:0 40px 90px -30px rgba(0,0,0,.85);background-image:radial-gradient(420px 180px at 100% 0%,rgba(139,92,246,.2),transparent 70%),radial-gradient(360px 160px at 0% 0%,rgba(56,189,248,.1),transparent 70%)}',
    '.share-dialog:focus{outline:none}',
    '.share-dialog h2{font-size:22px;letter-spacing:-.01em;margin-bottom:4px}',
    '.share-dialog .share-sub{color:var(--text-2);font-size:14px;margin-bottom:16px}',
    '.share-close{position:absolute;top:14px;right:14px;width:38px;height:38px;display:flex;align-items:center;justify-content:center;border-radius:10px;background:var(--bg-2);border:1px solid var(--border);color:var(--text);cursor:pointer}',
    '.share-close:hover{border-color:var(--violet)}',
    '.share-preview{position:relative;width:100%;aspect-ratio:1200/630;border-radius:14px;overflow:hidden;background:var(--bg-2);border:1px solid var(--border);margin-bottom:18px}',
    '.share-preview img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .3s ease}',
    '.share-preview img.loaded{opacity:1}',
    '.share-preview .ph{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;padding:14px;color:var(--text-2);font-size:13px;font-family:var(--font-mono)}',
    '.share-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}',
    '.share-opt{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;min-height:84px;padding:12px 6px;border-radius:14px;background:var(--bg-2);border:1px solid var(--border);color:var(--text);font-family:var(--font-ui);font-size:13px;font-weight:600;text-align:center;cursor:pointer;text-decoration:none;transition:border-color .15s ease,background .15s ease,transform .12s ease}',
    '.share-opt:hover{border-color:var(--violet);background:#151A33}',
    '.share-opt:active{transform:translateY(1px)}',
    '.share-status{min-height:22px;margin-top:14px;text-align:center;font-family:var(--font-mono);font-size:12.5px;color:var(--text-2)}',
    '.share-status.ok{color:var(--success)}',
    '.share-btn{position:relative;gap:10px;border:1.5px solid transparent;background:linear-gradient(var(--elevated),var(--elevated)) padding-box,var(--grad) border-box}',
    '.share-btn:hover:not(:disabled){background:linear-gradient(#252B4C,#252B4C) padding-box,var(--grad) border-box}',
    '.share-btn:disabled{opacity:.55}',
    '.share-note{min-height:18px;margin-top:10px;text-align:center;font-family:var(--font-mono);font-size:11.5px;color:var(--text-2)}',
    '.share-note a{color:var(--blue);text-decoration:underline;text-underline-offset:3px}',
    '.share-note:empty{display:none}',
    '.res-primary{display:flex;gap:12px;flex-wrap:wrap;justify-content:center;align-items:center}',
    '@media (max-width:520px){.share-grid{grid-template-columns:repeat(3,minmax(0,1fr))}.share-dialog{padding:22px 16px 18px}}',
    '@media (max-width:360px){.share-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}',
    'body.share-lock{overflow:hidden}'
  ].join('\n');

  var btn, note, modal, dialog, previewImg, previewPh, statusEl, closeBtn;
  var result = null;      // { shareId, wpm, accuracy, errors, duration, personalBest }
  var urls = null;
  var lastFocus = null;
  var open = false;

  function $(id) { return document.getElementById(id); }
  function enc(s) { return encodeURIComponent(s); }
  function isMobile() { return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }

  function buildUrls(r) {
    var link = location.origin + '/result/' + r.shareId;
    var text = 'I just typed ' + r.wpm + ' WPM with ' + r.accuracy + '% accuracy on TypeBound' +
      (r.personalBest ? ' \u2014 a new personal best!' : '!') + ' Can you beat it?';
    return {
      link: link,
      image: link + '/card.png',
      text: text,
      title: r.wpm + ' WPM on TypeBound',
      facebook: 'https://www.facebook.com/sharer/sharer.php?u=' + enc(link),
      messengerApp: 'fb-messenger://share/?link=' + enc(link),
      x: 'https://twitter.com/intent/tweet?text=' + enc(text) + '&url=' + enc(link) + '&hashtags=TypeBound',
      whatsapp: 'https://wa.me/?text=' + enc(text + ' ' + link)
    };
  }

  // ---------- status line (announced to screen readers) ----------
  var statusTimer = null;
  function say(msg, ok) {
    if (!statusEl) return;
    statusEl.textContent = msg;
    statusEl.className = 'share-status' + (ok ? ' ok' : '');
    clearTimeout(statusTimer);
    statusTimer = setTimeout(function () { statusEl.textContent = ''; statusEl.className = 'share-status'; }, 6000);
  }

  // ---------- actions ----------
  function legacyCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:-1000px;opacity:0';
      document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, text.length);
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return !!ok;
    } catch (e) { return false; }
  }
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }
  function fetchImageBlob() {
    return fetch(urls.image, { cache: 'force-cache' }).then(function (r) {
      if (!r.ok) throw new Error('image ' + r.status);
      return r.blob();
    });
  }
  function fileName() { return 'typebound-' + result.wpm + 'wpm-' + result.duration + 's.png'; }

  function actCopy(extraMsg) {
    return copyText(urls.link).then(function (ok) {
      say(ok ? (extraMsg || 'Link copied \u2713') : 'Couldn\u2019t copy automatically \u2014 select and copy: ' + urls.link, ok);
      return ok;
    });
  }
  function actDownload() {
    say('Preparing your image\u2026');
    return fetchImageBlob().then(function (blob) {
      var a = document.createElement('a');
      var obj = URL.createObjectURL(blob);
      a.href = obj; a.download = fileName(); a.rel = 'noopener';
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(obj); }, 4000);
      say('Image downloaded \u2713', true);
    }).catch(function () {
      // some mobile browsers block programmatic downloads: open the image so it can be saved by hand
      try { window.open(urls.image, '_blank', 'noopener'); } catch (e) {}
      say('Couldn\u2019t download automatically \u2014 the image opened in a new tab (press and hold to save).');
    });
  }
  function actNative() {
    var shareData = { title: urls.title, text: urls.text, url: urls.link };
    function linkOnly() { return navigator.share(shareData); }
    var p;
    if (navigator.canShare && window.File) {
      p = fetchImageBlob().then(function (blob) {
        var file = new File([blob], fileName(), { type: 'image/png' });
        var withFile = { title: urls.title, text: urls.text + ' ' + urls.link, files: [file] };
        return navigator.canShare({ files: [file] }) ? navigator.share(withFile) : linkOnly();
      }, linkOnly);
    } else {
      p = linkOnly();
    }
    return p.then(function () { say('Shared \u2713', true); }, function (err) {
      if (err && err.name === 'AbortError') return;                    // the player closed the share menu
      return actCopy('Couldn\u2019t open the share menu \u2014 link copied instead \u2713');
    });
  }

  function onOptionClick(e) {
    var el = e.target.closest('[data-act]');
    if (!el || !result) return;
    var act = el.getAttribute('data-act');
    try {
      if (act === 'copy') { actCopy(); }
      else if (act === 'download') { actDownload(); }
      else if (act === 'native') { actNative(); }
      else if (act === 'discord') { actCopy('Link copied \u2014 paste it into Discord and your result card will appear \u2713'); }
      else if (act === 'messenger-desktop') {
        try { window.open('https://www.messenger.com/', '_blank', 'noopener'); } catch (err) {}
        actCopy('Link copied \u2014 paste it into a Messenger chat \u2713');
      }
      else if (act === 'facebook' || act === 'x' || act === 'whatsapp' || act === 'messenger-app') {
        say('Opening\u2026');                                           // these are real links; the browser opens them
      }
    } catch (err) {
      say('Something went wrong. You can still copy the link: ' + urls.link);
    }
  }

  // ---------- the dialog ----------
  function injectStyles() {
    if (document.getElementById('shareStyles')) return;
    var s = document.createElement('style'); s.id = 'shareStyles'; s.textContent = CSS; document.head.appendChild(s);
  }
  function build() {
    if (modal) return;
    injectStyles();
    modal = document.createElement('div');
    modal.className = 'share-backdrop hidden'; modal.id = 'shareModal';
    var mobile = isMobile();
    var canNative = !!navigator.share;
    modal.innerHTML =
      '<div class="share-dialog" role="dialog" aria-modal="true" aria-labelledby="shareTitle" tabindex="-1">' +
        '<button class="share-close" id="shareClose" type="button" aria-label="Close">' + strokeIcon('close', 20) + '</button>' +
        '<h2 id="shareTitle">Share your result</h2>' +
        '<p class="share-sub">Post it, send it to a friend, or save the image.</p>' +
        '<div class="share-preview"><div class="ph" id="sharePh">Preparing your result card\u2026</div>' +
          '<img id="sharePreview" alt="Your TypeBound result card" width="1200" height="630"></div>' +
        '<div class="share-grid" role="group" aria-label="Share options">' +
          '<a class="share-opt" data-act="facebook" id="shFacebook" target="_blank" rel="noopener noreferrer" style="color:' + COLOR.facebook + '">' + brandIcon('facebook') + '<span style="color:var(--text)">Facebook</span></a>' +
          (mobile
            ? '<a class="share-opt" data-act="messenger-app" id="shMessenger" style="color:' + COLOR.messenger + '">' + brandIcon('messenger') + '<span style="color:var(--text)">Messenger</span></a>'
            : '<button class="share-opt" data-act="messenger-desktop" id="shMessenger" type="button" style="color:' + COLOR.messenger + '">' + brandIcon('messenger') + '<span style="color:var(--text)">Messenger</span></button>') +
          '<button class="share-opt" data-act="discord" type="button" style="color:' + COLOR.discord + '">' + brandIcon('discord') + '<span style="color:var(--text)">Discord</span></button>' +
          '<a class="share-opt" data-act="x" id="shX" target="_blank" rel="noopener noreferrer" style="color:' + COLOR.x + '">' + brandIcon('x') + '<span style="color:var(--text)">X (Twitter)</span></a>' +
          '<a class="share-opt" data-act="whatsapp" id="shWhatsapp" target="_blank" rel="noopener noreferrer" style="color:' + COLOR.whatsapp + '">' + brandIcon('whatsapp') + '<span style="color:var(--text)">WhatsApp</span></a>' +
          '<button class="share-opt" data-act="copy" type="button" style="color:var(--blue)">' + strokeIcon('link') + '<span style="color:var(--text)">Copy link</span></button>' +
          '<button class="share-opt" data-act="download" type="button" style="color:var(--violet-hi)">' + strokeIcon('download') + '<span style="color:var(--text)">Download image</span></button>' +
          (canNative ? '<button class="share-opt" data-act="native" id="shNative" type="button" style="color:var(--text-2)">' + strokeIcon('more') + '<span style="color:var(--text)">More options</span></button>' : '') +
        '</div>' +
        '<div class="share-status" id="shareStatus" role="status" aria-live="polite"></div>' +
      '</div>';
    document.body.appendChild(modal);
    dialog = modal.querySelector('.share-dialog');
    statusEl = $('shareStatus'); closeBtn = $('shareClose');
    previewImg = $('sharePreview'); previewPh = $('sharePh');
    closeBtn.addEventListener('click', close);
    modal.addEventListener('mousedown', function (e) { if (e.target === modal) close(); });
    modal.addEventListener('click', onOptionClick);
    previewImg.addEventListener('load', function () { previewImg.classList.add('loaded'); previewPh.style.display = 'none'; });
    previewImg.addEventListener('error', function () {
      previewPh.style.display = 'flex';
      previewPh.textContent = 'The preview isn\u2019t available yet. You can still try the share options.';
    });
  }

  function focusables() {
    return Array.prototype.filter.call(dialog.querySelectorAll('a[href],button:not([disabled])'), function (el) { return el.offsetParent !== null; });
  }

  function openDialog() {
    if (!result) return;
    build();
    urls = buildUrls(result);
    $('shFacebook').setAttribute('href', urls.facebook);
    $('shX').setAttribute('href', urls.x);
    $('shWhatsapp').setAttribute('href', urls.whatsapp);
    if (isMobile()) $('shMessenger').setAttribute('href', urls.messengerApp);
    previewImg.classList.remove('loaded');
    previewPh.style.display = 'flex'; previewPh.textContent = 'Preparing your result card\u2026';
    previewImg.src = urls.image;
    statusEl.textContent = '';
    lastFocus = document.activeElement;
    modal.classList.remove('hidden');
    document.body.classList.add('share-lock');
    open = true;
    dialog.focus();
  }
  function close() {
    if (!open) return;
    open = false;
    modal.classList.add('hidden');
    document.body.classList.remove('share-lock');
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) {} }
  }

  // Escape closes, Tab stays inside the dialog. Capture phase + stopImmediatePropagation so the game's own
  // shortcuts (Esc = restart, Enter = play again) never see these keys while the dialog is open.
  document.addEventListener('keydown', function (e) {
    if (!open) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); close(); return; }
    if (e.key === 'Tab') {
      var f = focusables(); if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === dialog)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }, true);

  // ---------- the Share Result button on the results screen ----------
  function setBtn(enabled, noteHtml) {
    if (!btn) return;
    btn.disabled = !enabled;
    btn.setAttribute('aria-disabled', String(!enabled));
    if (note) note.innerHTML = noteHtml || '';
  }
  var API = {
    reset: function () { close(); result = null; urls = null; setBtn(false, ''); },
    pending: function () { result = null; setBtn(false, 'Preparing your result\u2026'); },
    guest: function () { result = null; setBtn(false, '<a href="index.html">Sign up</a> to share your results.'); },
    unavailable: function (text, html) { result = null; setBtn(false, html || text || ''); },
    ready: function (r) { result = r; setBtn(true, ''); },
    isOpen: function () { return open; }
  };

  function init() {
    btn = $('shareBtn'); note = $('shareNote');
    if (btn) {
      var icon = btn.querySelector('.share-icon');
      if (icon) icon.innerHTML = strokeIcon('share', 20);
      injectStyles();                                                   // the button's own styles live here too
      btn.addEventListener('click', function () { if (!btn.disabled) openDialog(); });
    }
  }
  init();
  window.TB_SHARE = API;
})();
