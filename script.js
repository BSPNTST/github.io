// ============================================
// AMBIENT SCAN BACKGROUND (canvas)
// Subtle grid + a slow-moving "scan pulse"
// ============================================
(function ambientBackground() {
  const canvas = document.getElementById('scan-bg');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let w, h, dpr;
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.width = window.innerWidth * dpr;
    h = canvas.height = window.innerHeight * dpr;
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';
  }
  resize();
  window.addEventListener('resize', resize);

  const cell = 42;
  let pulseY = 0;

  function drawGrid() {
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(77, 217, 201, 0.05)';
    ctx.lineWidth = 1 * dpr;

    for (let x = 0; x < w; x += cell * dpr) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += cell * dpr) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // moving scan band
    const gradient = ctx.createLinearGradient(0, pulseY - 160 * dpr, 0, pulseY + 160 * dpr);
    gradient.addColorStop(0, 'rgba(77, 217, 201, 0)');
    gradient.addColorStop(0.5, 'rgba(77, 217, 201, 0.06)');
    gradient.addColorStop(1, 'rgba(77, 217, 201, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, pulseY - 160 * dpr, w, 320 * dpr);

    pulseY += 0.6 * dpr;
    if (pulseY > h + 200 * dpr) pulseY = -200 * dpr;
  }

  if (reduceMotion) {
    drawGrid();
    return;
  }

  function loop() {
    drawGrid();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();

// ============================================
// TERMINAL TYPING SEQUENCE
// ============================================
(function terminalTyping() {
  const output = document.getElementById('terminal-output');
  if (!output) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const lines = [
    { text: '$ nmap -sV --top-ports 100 target-site.com', cls: 'cmd' },
    { text: 'Scan complete: 7 open ports detected.', cls: 'out' },
    { text: '$ whatweb https://target-site.com', cls: 'cmd' },
    { text: 'Stack: nginx, React, revealing "X-Powered-By" header...', cls: 'out' },
    { text: '$ curl -s /api/v1/users/1234 | jq', cls: 'cmd' },
    { text: '[!] No authorization check on endpoint — IDOR confirmed.', cls: 'warn' },
    { text: '$ audit-report --severity=high --status=draft', cls: 'cmd' },
    { text: '[OK] Audit report saved. Client notified in 41 min.', cls: 'ok' },
  ];

  if (reduceMotion) {
    output.innerHTML = lines.map(l => `<div class="t-${l.cls}">${l.text}</div>`).join('');
    return;
  }

  let lineIndex = 0;
  let charIndex = 0;
  let currentDiv = null;

  function typeStep() {
    if (lineIndex >= lines.length) {
      // pause, then loop back
      setTimeout(() => {
        output.innerHTML = '';
        lineIndex = 0;
        charIndex = 0;
        typeStep();
      }, 2800);
      return;
    }

    const line = lines[lineIndex];

    if (charIndex === 0) {
      currentDiv = document.createElement('div');
      currentDiv.className = `t-${line.cls}`;
      output.appendChild(currentDiv);
    }

    if (charIndex < line.text.length) {
      currentDiv.textContent += line.text[charIndex];
      charIndex++;
      const speed = line.cls === 'cmd' ? 28 : 12;
      setTimeout(typeStep, speed + Math.random() * 18);
    } else {
      lineIndex++;
      charIndex = 0;
      setTimeout(typeStep, line.cls === 'cmd' ? 260 : 480);
    }
  }

  typeStep();
})();

// ============================================
// SCROLL REVEAL — audit process log
// ============================================
(function scrollReveal() {
  const entries = document.querySelectorAll('.log-entry');
  if (!entries.length) return;

  const observer = new IntersectionObserver((items) => {
    items.forEach((item, i) => {
      if (item.isIntersecting) {
        setTimeout(() => item.target.classList.add('in-view'), i * 90);
        observer.unobserve(item.target);
      }
    });
  }, { threshold: 0.2 });

  entries.forEach(el => observer.observe(el));
})();

// ============================================
// SKILL BARS — animate on viewport entry
// ============================================
(function skillBars() {
  const fills = document.querySelectorAll('.skill-fill');
  if (!fills.length) return;

  const observer = new IntersectionObserver((items) => {
    items.forEach(item => {
      if (item.isIntersecting) {
        item.target.classList.add('filled');
        observer.unobserve(item.target);
      }
    });
  }, { threshold: 0.4 });

  fills.forEach(el => observer.observe(el));
})();

// ============================================
// STAT COUNTERS
// ============================================
(function counters() {
  const nums = document.querySelectorAll('.proof-number');
  if (!nums.length) return;

  function animateCount(el) {
    const target = parseInt(el.dataset.target, 10);
    const duration = 1400;
    const start = performance.now();

    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target);
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target;
    }
    requestAnimationFrame(step);
  }

  const observer = new IntersectionObserver((items) => {
    items.forEach(item => {
      if (item.isIntersecting) {
        animateCount(item.target);
        observer.unobserve(item.target);
      }
    });
  }, { threshold: 0.5 });

  nums.forEach(el => observer.observe(el));
})();

// ============================================
// CONTACT FORM (demo, no backend)
// ============================================
(function contactForm() {
  const form = document.getElementById('contact-form');
  const status = document.getElementById('form-status');
  if (!form || !status) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    const label = btn.querySelector('.btn-label');
    const originalText = label.textContent;

    label.textContent = 'Sending...';
    btn.disabled = true;
    status.textContent = '';

    setTimeout(() => {
      label.textContent = originalText;
      btn.disabled = false;
      status.textContent = '> Request queued. We will respond within 24h.';
      form.reset();
    }, 900);
  });
})();
