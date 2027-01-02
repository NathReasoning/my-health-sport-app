/* My Health Sport — offline share card canvas renderer & export helpers */
(function () {
  'use strict';

  function defaultMmss(s) {
    s = Math.max(0, Math.round(s || 0));
    return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  }

  function render(canvas, entry, opts) {
    if (!canvas || !entry) return;
    opts = opts || {};
    var W = 720, H = 900;
    canvas.width = W;
    canvas.height = H;
    var ctx = canvas.getContext('2d');
    var accent = opts.accent || (
      typeof getComputedStyle === 'function' && typeof document !== 'undefined' && document.body
        ? getComputedStyle(document.body).getPropertyValue('--accent').trim()
        : ''
    ) || '#ff5e3a';
    var loc = opts.loc || 'en-US';
    var L = opts.L || function (en) { return en; };
    var U = opts.U || null;
    var mmss = opts.mmss || defaultMmss;
    var fmtNum = opts.fmtNum || function (n) { return Math.round(n || 0).toLocaleString(loc); };
    var streakVal = typeof opts.streak === 'number' ? opts.streak : 0;
    var rk = opts.rank || { idx: 0, cur: { name: L('Athlete', 'Athlète') } };
    var xp = typeof opts.xp === 'number' ? opts.xp : 0;
    var ath = opts.athleteName || L('Athlete', 'Athlète');

    // Aerospace obsidian background + subtle radial glow
    var bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#070a10');
    bg.addColorStop(1, '#111827');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    var glow = ctx.createRadialGradient(W * 0.82, H * 0.16, 20, W * 0.82, H * 0.16, 360);
    glow.addColorStop(0, accent + '44');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // Border frame
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 3;
    ctx.strokeRect(36, 36, W - 72, H - 72);

    // Brand eyebrow
    ctx.fillStyle = accent;
    ctx.font = '700 22px "Space Grotesk", system-ui, sans-serif';
    ctx.fillText('MY HEALTH SPORT', 76, 108);

    var d = new Date(entry.date || Date.now());
    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 20px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(d.toLocaleDateString(loc, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }), 76, 148);

    // Workout title (auto-fit inside frame)
    ctx.fillStyle = '#f8fafc';
    var title = String(entry.name || 'Workout').slice(0, 32);
    ctx.font = (title.length > 20 ? '800 42px' : '800 54px') + ' "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(title, 76, 250, W - 152);

    // Accent bar
    ctx.fillStyle = accent;
    ctx.fillRect(76, 282, 92, 6);

    // 2x2 KPI telemetry blocks
    var thirdKpi = entry.kind === 'weekly'
      ? { lbl: L('WORKOUTS', 'SÉANCES'), val: String(entry.weeklyLabel || entry.sets || 0) }
      : entry.kind === 'machine' && entry.met
        ? { lbl: 'INTENSITY', val: entry.met + ' MET' }
        : (entry.volume > 0 ? { lbl: 'VOLUME', val: (U ? U.fmtTotalVol(entry.volume, loc) : entry.volume + ' kg') } : { lbl: L('SETS', 'SÉRIES'), val: String(entry.sets || 1) });
    var kpis = [
      { lbl: L('DURATION', 'DURÉE'), val: mmss(entry.duration || 0) },
      { lbl: L('CALORIES', 'CALORIES'), val: (entry.kcal || 0) + ' kcal' },
      thirdKpi,
      { lbl: L('STREAK', 'SÉRIE'), val: streakVal + ' ' + L('days', 'jours') }
    ];
    kpis.forEach(function (k, i) {
      var col = i % 2, row = Math.floor(i / 2);
      var x = 76 + col * 300;
      var y = 370 + row * 170;
      ctx.fillStyle = 'rgba(255,255,255,0.045)';
      ctx.fillRect(x, y, 268, 134);
      ctx.strokeStyle = 'rgba(255,255,255,0.09)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, 268, 134);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '700 17px "Space Grotesk", system-ui, sans-serif';
      ctx.fillText(k.lbl, x + 24, y + 44);
      ctx.fillStyle = i === 1 ? accent : '#f8fafc';
      ctx.font = '700 38px "Space Grotesk", system-ui, sans-serif';
      ctx.fillText(k.val, x + 24, y + 98);
    });

    // Athlete footer
    ctx.fillStyle = '#f8fafc';
    ctx.font = '800 28px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(ath, 76, 770);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 20px "Space Grotesk", system-ui, sans-serif';
    ctx.fillText('Lv ' + (rk.idx + 1) + ' · ' + rk.cur.name + ' · ' + fmtNum(xp) + ' XP', 76, 808);
    ctx.fillStyle = accent;
    ctx.font = '700 18px "Space Grotesk", system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(entry.place === 'gym' ? L('GYM', 'SALLE') : L('HOME', 'MAISON'), W - 76, 808);
    ctx.textAlign = 'left';
  }

  function download(dataUrl, title, opts) {
    if (!dataUrl) return;
    opts = opts || {};
    var L = opts.L || function (en) { return en; };
    var toast = opts.toast || function () {};
    var dk = opts.dk || function () { return new Date().toISOString().slice(0, 10); };
    var fname = 'my-health-sport-' + dk() + '.png';
    if (window.NATIVE && typeof window.NATIVE.hasShare === 'function' && window.NATIVE.hasShare()) {
      var b64 = dataUrl.replace(/^data:image\/png;base64,/, '');
      window.NATIVE.shareFile(fname, b64, true, title || 'My Health Sport').then(function (ok) {
        toast(ok ? L('Share menu opened ✓', 'Menu de partage ouvert ✓') : L('Could not save image', 'Impossible d’enregistrer l’image'));
      });
      return;
    }
    var a = document.createElement('a');
    a.href = dataUrl;
    a.download = fname;
    a.click();
    toast(L('Image saved ✓', 'Image enregistrée ✓'));
  }

  async function shareNative(canvas, dataUrl, title, opts) {
    opts = opts || {};
    var dk = opts.dk || function () { return new Date().toISOString().slice(0, 10); };
    var safeTitle = title || 'My Health Sport';
    if (window.NATIVE && typeof window.NATIVE.hasShare === 'function' && window.NATIVE.hasShare() && dataUrl) {
      var nativeName = 'my-health-sport-' + dk() + '.png';
      var b64 = dataUrl.replace(/^data:image\/png;base64,/, '');
      await window.NATIVE.shareFile(nativeName, b64, true, safeTitle);
      return;
    }
    if (!canvas || typeof navigator === 'undefined' || !navigator.share) return;
    try {
      var blob = await new Promise(function (res) { canvas.toBlob(res, 'image/png'); });
      var file = new File([blob], 'my-health-sport-' + dk() + '.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ title: safeTitle, text: 'My Health Sport — ' + safeTitle, files: [file] });
      } else {
        download(dataUrl, safeTitle, opts);
      }
    } catch (e) { /* user cancelled */ }
  }

  window.SHARE_CARD = {
    render: render,
    download: download,
    shareNative: shareNative
  };
})();
