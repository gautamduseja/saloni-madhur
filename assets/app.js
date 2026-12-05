/* Shared logic. Each page defines window.INVITE before loading this file. */
(function () {
  const D = window.INVITE;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- Image fallbacks ---------- */
  function tryImage(srcs, ok, fail) {
    const list = srcs.filter(Boolean);
    const next = (i) => {
      if (i >= list.length) return fail && fail();
      const im = new Image();
      im.onload = () => ok(list[i]);
      im.onerror = () => next(i + 1);
      im.src = list[i];
    };
    next(0);
  }
  tryImage(['assets/img/divider.webp'], () => {}, () => document.querySelectorAll('.divider').forEach((d) => d.classList.add('fallback')));
  tryImage(['assets/img/ganesh.webp'], (src) => { $('#gimg').innerHTML = `<img class="g-img" src="${src}" alt="Shri Ganesh">`; },
    () => { $('#gimg').innerHTML = '<div class="g-fallback deva">ॐ</div>'; });

  /* ---------- Events ---------- */
  const fmtDay = (iso) => new Date(iso).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });
  const gcal = (e) => {
    const s = new Date(e.start), en = new Date(s.getTime() + (e.hours || 2) * 3600e3);
    const f = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const p = new URLSearchParams({ action: 'TEMPLATE', text: `${e.title} – Saloni & Madhur`, dates: `${f(s)}/${f(en)}`, details: e.desc, location: `${e.venue}, ${D.venueAddress}` });
    return 'https://calendar.google.com/calendar/render?' + p.toString();
  };
  /* Group events into day tabs. An event can set `day: 'YYYY-MM-DD'` to sit under
     a different tab than its start time (e.g. Pheras after midnight -> 24th). */
  const dayKey = (e) => e.day || new Date(e.start).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  const days = [...new Set(D.events.map(dayKey))];
  const tabLabel = (k) => new Date(k + 'T12:00:00+05:30').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' });
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  // Default tab: the latest day that has already started (on/before 23rd -> 23rd,
  // 24th -> 24th, and after the 24th - e.g. during Pheras/Vidaai after midnight - stays on the last day).
  let active = days.filter((k) => k <= today).pop() || days[0];
  let html = `<div class="tabs" role="tablist">${days.map((k) =>
    `<button type="button" role="tab" class="tab cinzel" data-day="${k}">${tabLabel(k)}<small>${new Date(k + 'T12:00:00+05:30').toLocaleDateString('en-IN', { weekday: 'long', timeZone: 'Asia/Kolkata' })}</small></button>`).join('')}</div>`;
  days.forEach((k) => {
    html += `<div class="panel" role="tabpanel" data-day="${k}"><div class="day cinzel">${fmtDay(k + 'T12:00:00+05:30')}</div>`;
    D.events.forEach((e, i) => { if (dayKey(e) === k) html += card(e, i); });
    html += '</div>';
  });
  function card(e, i) {
    return `<article class="ev">
      <div class="pic" id="evpic${i}"><img alt="${esc(e.title)}" loading="lazy"><span class="zoom" aria-hidden="true">⤢</span></div>
      <div class="body">
        <h3>${esc(e.title)}</h3>
        <p class="desc">${esc(e.desc)}</p>
        <div class="meta"><span>🕰 ${esc(e.time)}</span><span>📍 ${esc(e.venue)}</span></div>
        <a class="cal" href="${gcal(e)}" target="_blank" rel="noopener">＋ Add to Calendar</a>
      </div></article>`;
  }
  $('#eventList').innerHTML = html;
  const showDay = (k) => {
    active = k;
    document.querySelectorAll('#eventList .tab').forEach((b) => { const on = b.dataset.day === k; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    document.querySelectorAll('#eventList .panel').forEach((p) => { p.hidden = p.dataset.day !== k; });
  };
  document.querySelectorAll('#eventList .tab').forEach((b) => b.addEventListener('click', () => {
    showDay(b.dataset.day);
    const top = $('#eventList').getBoundingClientRect().top + window.scrollY - 10;
    if (window.scrollY > top) window.scrollTo({ top, behavior: 'smooth' });
  }));
  showDay(active);
  D.events.forEach((e, i) => tryImage(e.img, (src) => { const im = $('#evpic' + i + ' img'); im.src = src; im.dataset.caption = `${e.title} · ${e.time} · ${e.venue}`; },
    () => $('#evpic' + i).classList.add('none')));

  /* RSVP event checkboxes */
  $('#rsvpEvents').innerHTML = D.events.map((e) => `<label><input type="checkbox" value="${esc(e.title)}" checked> ${esc(e.title)}</label>`).join('');

  /* ---------- Tap any photo to view it full-screen ---------- */
  const lb = document.createElement('div');
  lb.id = 'lightbox'; lb.hidden = true;
  lb.innerHTML = '<button class="lb-x" aria-label="Close">✕</button><img alt=""><p class="lb-cap"></p>';
  document.body.appendChild(lb);
  const lbImg = lb.querySelector('img'), lbCap = lb.querySelector('.lb-cap');
  const closeLb = () => { lb.hidden = true; document.body.classList.remove('lb-open'); };
  document.addEventListener('click', (ev) => {
    const im = ev.target.closest('.ev .pic img, .frame img, #venue img, #gimg img') ||
               (ev.target.closest('.ev .pic') && ev.target.closest('.ev .pic').querySelector('img'));
    if (!im || !im.src || ev.target.closest('#lightbox')) return;
    lbImg.src = im.src; lbImg.alt = im.alt;
    lbCap.textContent = im.dataset.caption || im.alt || '';
    lb.hidden = false; document.body.classList.add('lb-open');
  });
  lb.addEventListener('click', closeLb);
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') closeLb(); });

  /* ---------- Countdown ---------- */
  const target = new Date(D.countdownTo).getTime();
  const tick = () => {
    let s = Math.max(0, Math.floor((target - Date.now()) / 1000));
    const v = [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60];
    ['cd-d', 'cd-h', 'cd-m', 'cd-s'].forEach((id, k) => { $('#' + id).textContent = String(v[k]).padStart(2, '0'); });
    if (s === 0) $('#cdNote').textContent = 'The celebrations have begun!';
  };
  tick(); setInterval(tick, 1000);

  /* ---------- Music ---------- */
  const audio = $('#bgm'), mbtn = $('#music');
  const setBtn = () => { mbtn.textContent = audio.paused ? '🔇' : '🎵'; mbtn.classList.toggle('playing', !audio.paused); };
  const play = () => audio.play().then(setBtn).catch(setBtn);
  mbtn.onclick = () => { audio.paused ? play() : (audio.pause(), setBtn()); };
  audio.onerror = () => { mbtn.style.display = 'none'; };

  /* ---------- Door ---------- */
  const door = $('#door');
  door.addEventListener('click', () => {
    door.classList.add('open'); document.body.classList.remove('locked');
    play(); petals(40);
    setTimeout(() => door.classList.add('gone'), 2400);
  }, { once: true });

  function petals(n) {
    for (let i = 0; i < n; i++) {
      const p = document.createElement('div');
      p.className = 'petal';
      p.style.left = Math.random() * 100 + 'vw';
      p.style.setProperty('--dx', (Math.random() * 160 - 80) + 'px');
      p.style.animationDuration = 4 + Math.random() * 4 + 's';
      p.style.animationDelay = Math.random() * 2 + 's';
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 11000);
    }
  }

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { threshold: .15 });
  document.querySelectorAll('.reveal,.shlok').forEach((el) => io.observe(el));

  /* ---------- RSVP via WhatsApp ---------- */
  $('#rsvpForm').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const f = ev.target;
    const chosen = [...f.querySelectorAll('#rsvpEvents input:checked')].map((c) => c.value);
    const msg = `🙏 RSVP – Saloni & Madhur Wedding (${D.side})\n\nName: ${f.name.value}\nAttending: ${f.attend.value}\nNo. of guests: ${f.guests.value}\nEvents: ${chosen.join(', ') || '-'}\nMessage: ${f.note.value || '-'}`;
    window.open(`https://wa.me/${D.rsvpPhone}?text=${encodeURIComponent(msg)}`, '_blank');
  });
})();
