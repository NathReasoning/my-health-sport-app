/* My Health Sport — Offline Vector Icon Pack (Lucide + Phosphor Duotone style)
 * Zero external dependencies, 100% offline-first, inherits currentColor across all themes.
 */
(function () {
  'use strict';

  function ui(inner, cls) {
    return '<svg class="i' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + inner + '</svg>';
  }

  function dt(inner, cls) {
    return '<svg class="i i-dt' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + inner + '</svg>';
  }

  const ICONS = {
    /* ===== Core UI (Lucide stroke style) ===== */
    home: ui('<path d="M3.5 10.5 12 3.5l8.5 7V20a1 1 0 0 1-1 1H15v-6H9v6H4.5a1 1 0 0 1-1-1z"/>'),
    dumbbell: ui('<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/>'),
    today: ui('<path d="M13 2.5 5 13.5h6l-1 8 8-11h-6z"/>'),
    list: ui('<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>'),
    chart: ui('<path d="M4 20V11M10 20V5M16 20v-6M21 20H3"/>'),
    gear: ui('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
    play: ui('<path class="fill" d="M7.5 4.6v14.8a1 1 0 0 0 1.5.86l12-7.4a1 1 0 0 0 0-1.72l-12-7.4a1 1 0 0 0-1.5.86z"/>'),
    pause: ui('<rect class="fill" x="6" y="4" width="4.2" height="16" rx="1.2"/><rect class="fill" x="13.8" y="4" width="4.2" height="16" rx="1.2"/>'),
    next: ui('<path d="M5 5.5 15 12 5 18.5zM19 5v14"/>'),
    prev: ui('<path d="M19 5.5 9 12l10 6.5zM5 5v14"/>'),
    close: ui('<path d="M6 6l12 12M18 6 6 18"/>'),
    back: ui('<path d="M15 5l-7 7 7 7"/>'),
    plus: ui('<path d="M12 5v14M5 12h14"/>'),
    minus: ui('<path d="M5 12h14"/>'),
    edit: ui('<path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4"/>'),
    trash: ui('<path d="M4 7h16M9.5 7V4.5h5V7M6 7l1 13h10l1-13"/>'),
    up: ui('<path d="M6 15l6-6 6 6"/>'),
    down: ui('<path d="M6 9l6 6 6-6"/>'),
    sound: ui('<path d="M4 9.5v5h4l5 4v-13l-5 4zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>'),
    mute: ui('<path d="M4 9.5v5h4l5 4v-13l-5 4zM17 9.5l5 5M22 9.5l-5 5"/>'),
    check: ui('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
    flame: ui('<path d="M12 2.8c1 4.2 5.5 5.6 5.5 10.7a5.5 5.5 0 0 1-11 0c0-2.6 1.4-4.3 2.6-5.4.3 2.1 1.2 3.1 2.2 3.5-.6-3-.4-5.9.7-8.8z"/>'),
    clock: ui('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
    copy: ui('<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>'),
    layers: ui('<path d="M12 3 3 8l9 5 9-5zM3 13l9 5 9-5"/>'),
    music: ui('<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>'),
    calendar: ui('<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M8 3v4M16 3v4M3.5 10h17"/>'),

    /* ===== Semantic Duotone Pack (Phosphor Duotone style) ===== */
    flameDt: dt('<path class="dt-fill" d="M12 2.8c1 4.2 5.5 5.6 5.5 10.7a5.5 5.5 0 0 1-11 0c0-2.6 1.4-4.3 2.6-5.4.3 2.1 1.2 3.1 2.2 3.5-.6-3-.4-5.9.7-8.8z"/><path d="M12 2.8c1 4.2 5.5 5.6 5.5 10.7a5.5 5.5 0 0 1-11 0c0-2.6 1.4-4.3 2.6-5.4.3 2.1 1.2 3.1 2.2 3.5-.6-3-.4-5.9.7-8.8z"/>'),
    boltDt: dt('<path class="dt-fill" d="M13 2.5 5 13.5h6l-1 8 8-11h-6z"/><path d="M13 2.5 5 13.5h6l-1 8 8-11h-6z"/>'),
    droplet: dt('<path class="dt-fill" d="M12 3s6.5 6.8 6.5 11.4a6.5 6.5 0 1 1-13 0C5.5 9.8 12 3 12 3z"/><path d="M12 3s6.5 6.8 6.5 11.4a6.5 6.5 0 1 1-13 0C5.5 9.8 12 3 12 3z"/><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5"/>'),
    snowflake: dt('<circle class="dt-fill" cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4M9.5 5.5 12 8l2.5-2.5M9.5 18.5 12 16l2.5 2.5"/>'),
    trophy: dt('<path class="dt-fill" d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4.5a2.5 2.5 0 0 0 2.5 3.5M17 6h2.5a2.5 2.5 0 0 1-2.5 3.5M12 14v4M8.5 20h7M10 18h4"/>'),
    crown: dt('<path class="dt-fill" d="M4 18 2.5 7.5 8 11l4-6 4 6 5.5-3.5L20 18z"/><path d="M4 18 2.5 7.5 8 11l4-6 4 6 5.5-3.5L20 18z"/>'),
    rocket: dt('<path class="dt-fill" d="M14.5 4.5c2.2 0 4.5.3 5 5-.2 3.2-2.6 6-5.5 8L9 12.5c2-2.9 4.8-5.3 5.5-8z"/><path d="M4.5 16.5c-1.5 1.2-2 3.5-2 3.5s2.3-.5 3.5-2M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>'),
    stretch: dt('<circle class="dt-fill" cx="12" cy="5.5" r="2.2"/><circle cx="12" cy="5.5" r="2.2"/><path d="M6.5 12.5c1.5-2 3.3-3 5.5-3s4 1 5.5 3M12 9.5V15m0 0-4.5 4.5M12 15l4.5 4.5"/>'),
    runner: ui('<circle cx="14.5" cy="5" r="2"/><path d="m7 12.5 3.5-2 2.5 2 3-1M10.5 10.5 9 15l-3.5 3M13 12.5l1.5 3.5 3.5 1.5M9 15l3 2.5"/>'),
    dna: ui('<path d="M7 3c0 4.5 10 4.5 10 9s-10 4.5-10 9M17 3c0 4.5-10 4.5-10 9s10 4.5 10 9M8.5 6.5h7M9 17.5h6M10 12h4"/>'),
    compass: dt('<circle class="dt-fill" cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="9"/><path d="m16 8-2.5 5.5L8 16l2.5-5.5z"/>'),
    sliders: ui('<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>'),
    muscle: dt('<path class="dt-fill" d="M6.5 17.5c0-3.5 1.5-6.5 4.5-8.5 2-1.3 4.5-1 5.5.5 1.3 2-.5 4.5-2 5 2 0 3.5 1.2 3.5 3 0 2-2.2 3-5.5 3s-6-1-6-3z"/><path d="M6.5 17.5c0-3.5 1.5-6.5 4.5-8.5 2-1.3 4.5-1 5.5.5 1.3 2-.5 4.5-2 5 2 0 3.5 1.2 3.5 3 0 2-2.2 3-5.5 3s-6-1-6-3zM12 12.5a3 3 0 0 0-2 3"/>'),
    barbell: dt('<path class="dt-fill" d="M5 7h2.5v10H5zM16.5 7H19v10h-2.5z"/><path d="M5 7h2.5v10H5zM16.5 7H19v10h-2.5zM2.5 9.5H5v5H2.5zM19 9.5h2.5v5H19zM7.5 12h9"/>'),
    shield: dt('<path class="dt-fill" d="M12 3 4.5 6v5.5c0 4.6 3.2 8.2 7.5 9.5 4.3-1.3 7.5-4.9 7.5-9.5V6z"/><path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.2 7.5 9.5 4.3-1.3 7.5-4.9 7.5-9.5V6z"/>'),
    bell: dt('<path class="dt-fill" d="M6 16v-5a6 6 0 1 1 12 0v5l1.5 2h-15z"/><path d="M6 16v-5a6 6 0 1 1 12 0v5l1.5 2h-15zM10 18a2 2 0 0 0 4 0"/>'),
    lock: ui('<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
    sprout: dt('<path class="dt-fill" d="M12 14c-4.5 0-7-2.5-7-7 4.5 0 7 2.5 7 7zM12 12c0-4 2.5-6.5 6.5-6.5 0 4-2.5 6.5-6.5 6.5z"/><path d="M12 20V10M12 14c-4.5 0-7-2.5-7-7 4.5 0 7 2.5 7 7zM12 12c0-4 2.5-6.5 6.5-6.5 0 4-2.5 6.5-6.5 6.5z"/>'),
    target: dt('<circle class="dt-fill" cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle class="fill" cx="12" cy="12" r="1.4"/>'),
    star: dt('<path class="dt-fill" d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1-4.4-4.3 6.1-.9z"/><path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1-4.4-4.3 6.1-.9z"/>'),
    checkCircle: dt('<circle class="dt-fill" cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="9"/><path d="m8.5 12.5 2.5 2.5 4.5-5"/>'),
    smile: dt('<circle class="dt-fill" cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="9"/><path d="M9 10h.01M15 10h.01M8.5 14.5a4.5 4.5 0 0 0 7 0"/>'),
    strict: dt('<circle class="dt-fill" cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="9"/><path d="M8.5 10h2.5M13 10h2.5M9 15.5h6"/>'),
    funny: dt('<circle class="dt-fill" cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="9"/><path d="M8.5 10h.01M15.5 10h.01M8 14a4.5 4.5 0 0 0 8 0z"/>'),
    glasses: ui('<rect x="3" y="9" width="7" height="6" rx="2"/><rect x="14" y="9" width="7" height="6" rx="2"/><path d="M10 12h4"/>'),
    band: ui('<path d="M4 10c4-2 12-2 16 0v3.5c-4-2-12-2-16 0zM19 11.5l2.5-1.5M19 13l2.5 1.5"/>'),
    sparkles: ui('<path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6zM18.5 15l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>'),
    trendDown: ui('<path d="M3 7l6 6 4-4 8 8M15 17h6v-6"/>'),
    leaf: dt('<path class="dt-fill" d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z"/><path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14zM5 19l7-7"/>'),
    award: dt('<circle class="dt-fill" cx="12" cy="9" r="5.5"/><circle cx="12" cy="9" r="5.5"/><path d="M8.5 13.5 7 21l5-2.5L17 21l-1.5-7.5"/>'),
    moon: dt('<path class="dt-fill" d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>'),
    timer: dt('<circle class="dt-fill" cx="12" cy="13.5" r="7.5"/><circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V9.5M9.5 3h5M12 3v3M17.5 8l1.5-1.5"/>'),
    heartPulse: dt('<path class="dt-fill" d="M12 20.5s-7.5-4.7-9-9.4A5.1 5.1 0 0 1 12 6.8a5.1 5.1 0 0 1 9 4.3c-1.5 4.7-9 9.4-9 9.4z"/><path d="M12 20.5s-7.5-4.7-9-9.4A5.1 5.1 0 0 1 12 6.8a5.1 5.1 0 0 1 9 4.3c-1.5 4.7-9 9.4-9 9.4z"/><path d="M7 12h2.5l1.4-2.6 2.2 5.2L14.5 12H17"/>'),
    repeat: ui('<path d="M17 2.5 20.5 6 17 9.5M3.5 11.5V9a3 3 0 0 1 3-3h14M7 21.5 3.5 18 7 14.5M20.5 12.5V15a3 3 0 0 1-3 3h-14"/>'),
    info: ui('<circle cx="12" cy="12" r="9"/><path d="M12 16v-4.5M12 8.2h.01"/>'),
    gauge: dt('<path class="dt-fill" d="M4.5 17a8.5 8.5 0 1 1 15 0z"/><path d="M4.5 17a8.5 8.5 0 1 1 15 0M12 14l4-4M12 14a1.5 1.5 0 1 0 0 .01"/>'),
    share: ui('<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.3 10.8 7.4-4.6M8.3 13.2l7.4 4.6"/>'),
    search: ui('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/>'),
    send: ui('<path d="M21 3 10 14"/><path d="m21 3-7 18-4-7-7-4z"/>'),
    undo: ui('<path d="M3 10h10a5 5 0 1 1 0 10H9"/><path d="M7 6 3 10l4 4"/>'),
    mic: ui('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M9 21h6"/>')
  };

  window.ICONS = ICONS;
})();
