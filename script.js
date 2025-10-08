
/* // ========== SmartCity Dashboard JS (single-file) ========== */
(function () {
  // Utilities
  const q = (s, root = document) => root.querySelector(s);
  const qa = (s, root = document) => Array.from(root.querySelectorAll(s));
  const now = () => new Date();

  // Theme toggle
  const themeBtn = q('#themeBtn');
  const root = document.documentElement;
  const savedTheme = localStorage.getItem('sc_theme');
  if (savedTheme === 'light') root.setAttribute('data-theme', 'light');
  themeBtn?.addEventListener('click', () => {
    const cur = root.getAttribute('data-theme');
    if (cur === 'light') {
      root.removeAttribute('data-theme');
      localStorage.removeItem('sc_theme');
      themeBtn.setAttribute('aria-pressed', 'false');
    } else {
      root.setAttribute('data-theme', 'light');
      localStorage.setItem('sc_theme', 'light');
      themeBtn.setAttribute('aria-pressed', 'true');
    }
  });

  // Live Clock
  const liveClock = q('#liveClock');
  const localDate = q('#localDate');
  function tickClock() {
    const d = new Date();
    liveClock.textContent = d.toLocaleTimeString();
    localDate.textContent = d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  }
  tickClock(); setInterval(tickClock, 1000);

  // Animated KPIs initial
  function animateCount(el, to, duration = 1100, prefix = '') {
    if (!el) return;
    const from = 0; const start = performance.now();
    function step(t) {
      const p = Math.min(1, (t - start) / duration);
      const val = Math.floor(from + p * (to - from));
      el.textContent = prefix + val.toLocaleString();
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  const kCit = q('#k_citizens'), kEn = q('#k_energy'), kTr = q('#k_traffic');
  animateCount(kCit, 42_315); animateCount(kEn, 1_256); animateCount(kTr, 48);

  // Simulated last update time
  q('#lastUpdate').textContent = new Date().toLocaleTimeString();

  // Traffic line chart (canvas) - simple drawing with animation
  const trafficCanvas = q('#trafficChart');
  const tctx = trafficCanvas.getContext('2d');
  // set actual display size for crispness
  function resizeCanvas(canvas, height = 220) {
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.max(300, rect.width * dpr);
    canvas.height = height * dpr;
    canvas.style.height = height + 'px';
    tctx.scale(dpr, dpr);
  }
  resizeCanvas(trafficCanvas, 220);

  // Demo traffic data: 24 points (hourly)
  let trafficData = Array.from({ length: 24 }, (_, i) => Math.round(30 + 40 * Math.sin(i / 3) + (Math.random() * 20)));
  function drawTraffic(data) {
    const w = trafficCanvas.getBoundingClientRect().width;
    const h = 220;
    const ctx = tctx;
    // clear
    ctx.clearRect(0, 0, w, h);
    // background gradient
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, 'rgba(0,212,255,0.12)');
    grad.addColorStop(1, 'rgba(124,92,255,0.03)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    // axes/grid
    ctx.strokeStyle = 'rgba(255,255,255,0.04)'; ctx.lineWidth = 1;
    for (let y = 0; y <= 4; y++) {
      const yy = (h / 4) * y + 10;
      ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(w, yy); ctx.stroke();
    }
    // line path
    const max = Math.max(...data) * 1.15;
    ctx.beginPath();
    data.forEach((v, i) => {
      const x = (w - 20) / (data.length - 1) * i + 10;
      const y = h - ((v / max) * (h - 30)) - 10;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 2.8; ctx.stroke();
    // points
    data.forEach((v, i) => {
      const x = (w - 20) / (data.length - 1) * i + 10;
      const y = h - ((v / max) * (h - 30)) - 10;
      ctx.beginPath(); ctx.fillStyle = 'white'; ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
    });
  }
  drawTraffic(trafficData);

  // Energy bar chart (canvas)
  const energyCanvas = q('#energyChart');
  const ectx = energyCanvas.getContext('2d');
  resizeCanvas(energyCanvas, 220);
  let neighborhoods = ['Downtown', 'Riverside', 'Uptown', 'Harbor', 'West End'];
  let energyValues = neighborhoods.map(() => Math.round(200 + Math.random() * 600));
  function drawEnergy(labels, values) {
    const w = energyCanvas.getBoundingClientRect().width;
    const h = 220;
    ectx.clearRect(0, 0, w, h);
    // background
    const g = ectx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(124,92,255,0.06)'); g.addColorStop(1, 'rgba(0,212,255,0.02)');
    ectx.fillStyle = g; ectx.fillRect(0, 0, w, h);
    // bars
    const padding = 30; const bw = (w - padding * 2) / values.length - 12;
    const max = Math.max(...values) * 1.15;
    values.forEach((v, i) => {
      const x = padding + i * (bw + 12);
      const barH = (v / max) * (h - 50);
      const y = h - barH - 20;
      // gradient for bar
      const grad = ectx.createLinearGradient(x, y, x, y + barH);
      grad.addColorStop(0, 'rgba(124,92,255,0.98)');
      grad.addColorStop(1, 'rgba(255,107,159,0.9)');
      ectx.fillStyle = grad;
      ectx.beginPath(); ectx.roundRect(x, y, bw, barH, 6); ectx.fill();
      // labels
      ectx.fillStyle = 'rgba(255,255,255,0.9)'; ectx.font = '12px Inter';
      ectx.fillText(labels[i], x, h - 2);
    });
  }
  // polyfill for roundRect if not available
  CanvasRenderingContext2D.prototype.roundRect = CanvasRenderingContext2D.prototype.roundRect || function (x, y, w, h, r) {
    if (typeof r === 'undefined') r = 6;
    this.beginPath();
    this.moveTo(x + r, y);
    this.arcTo(x + w, y, x + w, y + h, r);
    this.arcTo(x + w, y + h, x, y + h, r);
    this.arcTo(x, y + h, x, y, r);
    this.arcTo(x, y, x + w, y, r);
    this.closePath();
  };
  drawEnergy(neighborhoods, energyValues);

  // Widgets values (air quality, energy savings, transport)
  const aqValue = q('#aqValue'), aqBadge = q('#aqBadge');
  const energySaving = q('#energySaving');
  const nextBus = q('#nextBus'), trainStatus = q('#trainStatus');
  function updateWidgets() {
    const aq = Math.round(5 + Math.random() * 60);
    aqValue.textContent = aq + ' μg/m³';
    if (aq < 25) { aqBadge.textContent = 'Good'; aqBadge.style.color = '#021029'; }
    else if (aq < 60) { aqBadge.textContent = 'Moderate'; aqBadge.style.color = '#021029'; }
    else { aqBadge.textContent = 'Unhealthy'; aqBadge.style.color = '#fff'; }
    energySaving.textContent = (2 + Math.floor(Math.random() * 9)) + '%';
    nextBus.textContent = Math.max(1, Math.round(Math.random() * 10)) + 'm';
    trainStatus.textContent = ['On time', 'Delayed', 'Minor delay'][Math.round(Math.random() * 2)];
  }
  updateWidgets(); setInterval(updateWidgets, 6000);

  // Events feed
  const eventsFeed = q('#eventsFeed');
  const sampleEvents = [
    { type: 'info', text: 'Community food drive at Riverside Park — volunteers needed', timeAgo: '10m' },
    { type: 'alert', text: 'Traffic accident on Harbor Bridge, expect delays', timeAgo: '22m' },
    { type: 'info', text: 'Water supply maintenance in West End at 14:00', timeAgo: '1h' },
    { type: 'success', text: 'New green charging stations opened at Uptown', timeAgo: '2h' },
  ];
  function renderFeed() {
    eventsFeed.innerHTML = '';
    sampleEvents.slice().reverse().forEach((ev, i) => {
      const el = document.createElement('div'); el.className = 'event';
      const dot = document.createElement('div'); dot.className = 'dot';
      dot.style.background = ev.type === 'alert' ? '#ff6b6b' : ev.type === 'success' ? '#4ade80' : '#00d4ff';
      el.appendChild(dot);
      const wrap = document.createElement('div');
      const txt = document.createElement('div'); txt.textContent = ev.text; txt.style.fontWeight = '700';
      const when = document.createElement('div'); when.textContent = ev.timeAgo; when.className = 'ev-time';
      wrap.appendChild(txt); wrap.appendChild(when);
      el.appendChild(wrap); eventsFeed.appendChild(el);
    });
  }
  renderFeed();

  // auto-update feed/traffic data to feel live
  setInterval(() => {
    // push new traffic point, shift oldest
    trafficData.push(Math.round(30 + 40 * Math.sin(Date.now() / 600000) + (Math.random() * 30)));
    if (trafficData.length > 24) trafficData.shift();
    drawTraffic(trafficData);

    // update energy values randomly
    energyValues = energyValues.map(v => Math.max(120, Math.round(v + (Math.random() * 200 - 100))));
    drawEnergy(neighborhoods, energyValues);

    // update main KPIs
    const cit = 42315 + Math.round(Math.random() * 120 - 60);
    const eng = 1256 + Math.round((Math.random() * 80 - 40));
    const tr = Math.max(12, Math.round(40 + (Math.sin(Date.now() / 100000) * 20)));
    animateCount(kCit, cit, 800); animateCount(kEn, eng, 800); animateCount(kTr, tr, 800);

    // update feed occasionally
    if (Math.random() > .7) {
      const newEv = { type: ['info', 'alert', 'success'][Math.floor(Math.random() * 3)], text: ['Road works in Downtown', 'Power maintenance in Uptown', 'Volunteer meetup at Central Square', 'Severe weather advisory near Riverside'][Math.floor(Math.random() * 4)], timeAgo: 'just now' };
      sampleEvents.push(newEv); if (sampleEvents.length > 8) sampleEvents.shift();
      renderFeed();
    }

    // last update time
    q('#lastUpdate').textContent = new Date().toLocaleTimeString();
  }, 3000);

  // Search input (simple highlight of neighborhood)
  const searchInput = q('#searchInput');
  searchInput.addEventListener('input', e => {
    const term = e.target.value.trim().toLowerCase();
    // visual feedback: if matches neighborhood, briefly pulse map
    if (term) {
      const found = neighborhoods.find(n => n.toLowerCase().includes(term));
      if (found) {
        const img = q('.map img');
        img.style.transition = 'transform .6s ease'; img.style.transform = 'scale(1.04)';
        setTimeout(() => { img.style.transform = 'scale(1)'; }, 700);
      }
    }
  });

  // Transport values update (bus12, metroA, scooters)
  function updateTransport() {
    q('#bus12').textContent = Math.max(1, Math.round(Math.random() * 6)) + 'm';
    q('#metroA').textContent = Math.max(1, Math.round(Math.random() * 12)) + 'm';
    q('#scooters').textContent = Math.random() > .3 ? 'Available' : 'Low';
  }
  updateTransport(); setInterval(updateTransport, 7000);

  // Image lightbox when clicking map image
  const mapImg = q('.map img');
  const lb = q('#lightbox'), lbImg = q('#lbImg'), lbClose = q('#lbClose');
  mapImg.addEventListener('click', () => { lbImg.src = mapImg.src; lb.style.display = 'flex'; lb.setAttribute('aria-hidden', 'false'); });
  lbClose.addEventListener('click', () => { lb.style.display = 'none'; lb.setAttribute('aria-hidden', 'true'); lbImg.src = ''; });

  // Accessibility: focus visible
  document.addEventListener('keydown', function (e) { if (e.key === 'Tab') document.body.classList.add('user-is-tabbing'); });
  qa('a,button,input,textarea').forEach(el => {
    el.addEventListener('focus', () => el.classList.add('focus-visible'));
    el.addEventListener('blur', () => el.classList.remove('focus-visible'));
  });

  // Reveal on scroll using IntersectionObserver
  const reveals = qa('.reveal');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('show'); io.unobserve(en.target); } });
  }, { threshold: 0.12 });
  reveals.forEach(r => io.observe(r));

  // Keyboard: press "L" to toggle light theme (nice demo trick)
  document.addEventListener('keydown', (e) => { if (e.key.toLowerCase() === 'l') { themeBtn.click(); } });

  // Small helper: animateCount wrapper used above
  function animateCount(el, to, duration = 900) {
    if (!el) return;
    const start = performance.now(); const from = Number(el.textContent.replace(/\D/g, '')) || 0;
    (function step(now) {
      const p = Math.min(1, (now - start) / duration);
      const val = Math.floor(from + p * (to - from));
      el.textContent = val.toLocaleString();
      if (p < 1) requestAnimationFrame(step);
    })(start);
  }

  // On window resize, recalc canvases
  window.addEventListener('resize', () => {
    // reset transforms        tctx.setTransform(1,0,0,1,0,0);
    ectx.setTransform(1, 0, 0, 1, 0, 0);
    resizeCanvas(trafficCanvas, 220);
    resizeCanvas(energyCanvas, 220);
    drawTraffic(trafficData);
    drawEnergy(neighborhoods, energyValues);
  });

  // Make first reveal visible quickly
  setTimeout(() => qa('.reveal').slice(0, 3).forEach(el => el.classList.add('show')), 300);

})();

// Form submission
const form = document.getElementById("feedbackForm");
form.addEventListener("submit", function (e) {
  e.preventDefault();
  document.getElementById("formMsg").innerText = "✅ Thank you! Your feedback has been recorded.";
  form.reset();
});

