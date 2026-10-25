/**
 * LUMINA: Interactive Engine
 * - Kinetic Ambient Procedural Canvas
 * - Multi-depth GPU-Accelerated Parallax
 * - Interactive 3D Card Tilt
 * - Web Audio API Binaural Ambient Sound Synthesizer
 * - Dynamic Metrics Counter via IntersectionObserver
 * - Form Validation & Honest Demonstration Feedback
 */

document.addEventListener('DOMContentLoaded', () => {
  initAmbientCanvas();
  initParallax();
  initInteractiveTilt();
  initMetricsCounter();
  initAudioSynthesizer();
  initCircadianSlider();
  initFormHandlers();
  initBottomFlyingButton();
});

/* --------------------------------------------------------------------------
   1. Kinetic Ambient Canvas (Procedural Flowing Light)
   -------------------------------------------------------------------------- */
function initAmbientCanvas() {
  const canvas = document.getElementById('ambient-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let width, height;
  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let targetMouseX = mouseX;
  let targetMouseY = mouseY;

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  window.addEventListener('mousemove', (e) => {
    targetMouseX = e.clientX;
    targetMouseY = e.clientY;
  });

  // Ambient light nodes
  const nodes = [
    { x: width * 0.2, y: height * 0.3, vx: 0.35, vy: 0.25, r: 280, color: 'rgba(168, 85, 247, 0.14)' },
    { x: width * 0.8, y: height * 0.4, vx: -0.28, vy: 0.3, r: 340, color: 'rgba(99, 102, 241, 0.12)' },
    { x: width * 0.5, y: height * 0.75, vx: 0.2, vy: -0.32, r: 300, color: 'rgba(56, 189, 248, 0.08)' },
    { x: width * 0.3, y: height * 0.85, vx: -0.25, vy: -0.2, r: 260, color: 'rgba(236, 72, 153, 0.07)' }
  ];

  let animationFrameId;

  function animate() {
    // Smooth mouse interpolation
    mouseX += (targetMouseX - mouseX) * 0.05;
    mouseY += (targetMouseY - mouseY) * 0.05;

    ctx.clearRect(0, 0, width, height);

    // Render light orbs with soft blend
    ctx.globalCompositeOperation = 'screen';

    nodes.forEach((node, i) => {
      node.x += node.vx;
      node.y += node.vy;

      if (node.x < -100 || node.x > width + 100) node.vx *= -1;
      if (node.y < -100 || node.y > height + 100) node.vy *= -1;

      // Mouse subtle gravitational pull
      const dx = mouseX - node.x;
      const dy = mouseY - node.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 400) {
        node.x += (dx / dist) * 0.4;
        node.y += (dy / dist) * 0.4;
      }

      const grad = ctx.createRadialGradient(node.x, node.y, 0, node.x, node.y, node.r);
      grad.addColorStop(0, node.color);
      grad.addColorStop(1, 'transparent');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Dynamic cursor glow aura
    const cursorGrad = ctx.createRadialGradient(mouseX, mouseY, 0, mouseX, mouseY, 220);
    cursorGrad.addColorStop(0, 'rgba(168, 85, 247, 0.09)');
    cursorGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = cursorGrad;
    ctx.beginPath();
    ctx.arc(mouseX, mouseY, 220, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalCompositeOperation = 'source-over';
    animationFrameId = requestAnimationFrame(animate);
  }

  // Check prefers-reduced-motion
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    animate();
  }
}

/* --------------------------------------------------------------------------
   2. Multi-depth Parallax Scroll Engine (Etap 8)
   -------------------------------------------------------------------------- */
function initParallax() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const parallaxElements = document.querySelectorAll('[data-speed]');
  const backgroundOrbs = document.querySelectorAll('.glow-orb');

  let currentScroll = window.scrollY;
  let targetScroll = currentScroll;
  let isTicking = false;

  function onScroll() {
    targetScroll = window.scrollY;
    if (!isTicking) {
      requestAnimationFrame(updateParallax);
      isTicking = true;
    }
  }

  function updateParallax() {
    currentScroll += (targetScroll - currentScroll) * 0.12;

    // Foreground & Content Elements Parallax
    parallaxElements.forEach((el) => {
      const speed = parseFloat(el.getAttribute('data-speed')) || 0;
      const yOffset = -(currentScroll * speed);
      el.style.transform = `translate3d(0, ${yOffset.toFixed(2)}px, 0)`;
    });

    // Deep Background Orbs Parallax
    backgroundOrbs.forEach((orb) => {
      const speed = parseFloat(orb.getAttribute('data-speed')) || 0.2;
      const yOffset = -(currentScroll * speed);
      orb.style.transform = `translate3d(0, ${yOffset.toFixed(2)}px, 0)`;
    });

    if (Math.abs(targetScroll - currentScroll) > 0.1) {
      requestAnimationFrame(updateParallax);
    } else {
      isTicking = false;
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
}

/* --------------------------------------------------------------------------
   3. Interactive 3D Card Tilt
   -------------------------------------------------------------------------- */
function initInteractiveTilt() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cards = document.querySelectorAll('.interactive-tilt');

  cards.forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const rotateX = ((y - centerY) / centerY) * -5;
      const rotateY = ((x - centerX) / centerX) * 5;

      card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0)';
    });
  });
}

/* --------------------------------------------------------------------------
   4. Dynamic Metrics Counter (Etap 9)
   -------------------------------------------------------------------------- */
function initMetricsCounter() {
  const metricElements = document.querySelectorAll('.metric-number');
  let hasAnimated = false;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && !hasAnimated) {
        hasAnimated = true;
        metricElements.forEach((el) => animateValue(el));
      }
    });
  }, { threshold: 0.3 });

  const metricsSection = document.getElementById('metryki');
  if (metricsSection) {
    observer.observe(metricsSection);
  }

  function animateValue(el) {
    const target = parseFloat(el.getAttribute('data-target')) || 0;
    const decimals = parseInt(el.getAttribute('data-decimals')) || 0;
    const duration = 1600;
    const startTime = performance.now();

    function update(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const ease = 1 - Math.pow(1 - progress, 3);
      const current = (ease * target);

      if (decimals > 0) {
        el.textContent = current.toFixed(decimals);
      } else {
        el.textContent = Math.floor(current).toLocaleString('pl-PL');
      }

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        if (decimals > 0) {
          el.textContent = target.toFixed(decimals);
        } else {
          el.textContent = target.toLocaleString('pl-PL');
        }
      }
    }

    requestAnimationFrame(update);
  }
}

/* --------------------------------------------------------------------------
   5. Web Audio API Binaural Ambient Sound Synthesizer
   -------------------------------------------------------------------------- */
let audioCtx = null;
let isPlaying = false;
let masterGain = null;
let oscillators = [];

function initAudioSynthesizer() {
  const toggleBtn = document.getElementById('btn-sound-toggle');
  if (!toggleBtn) return;

  toggleBtn.addEventListener('click', () => {
    if (!isPlaying) {
      startAmbientAudio();
      toggleBtn.innerHTML = '<span class="sound-state-icon">❚❚</span><span class="sound-state-text">Wstrzymaj dźwięk Theta</span>';
      toggleBtn.style.background = 'rgba(56, 189, 248, 0.25)';
      toggleBtn.style.borderColor = 'rgba(56, 189, 248, 0.5)';
      showToast('Sesja audio aktywna', 'Syntetyzowane fale Theta 6.5 Hz (relaksacja i skupienie).');
    } else {
      stopAmbientAudio();
      toggleBtn.innerHTML = '<span class="sound-state-icon">▶</span><span class="sound-state-text">Odtwórz próbkę Theta</span>';
      toggleBtn.style.background = '';
      toggleBtn.style.borderColor = '';
      showToast('Dźwięk zatrzymany', 'Tryb wyciszony.');
    }
    isPlaying = !isPlaying;
  });
}

function startAmbientAudio() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    audioCtx = new AudioContextClass();
    masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(0.01, audioCtx.currentTime);
    masterGain.gain.exponentialRampToValueAtTime(0.12, audioCtx.currentTime + 1.5);
    masterGain.connect(audioCtx.destination);

    // Warm chord (C minor ambient chord with 6.5 Hz binaural delta/theta beat)
    const baseFreqs = [130.81, 196.00, 261.63, 311.13];

    oscillators = baseFreqs.map((freq, index) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = index % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq + (index === 0 ? 6.5 : 0), audioCtx.currentTime);
      gain.gain.setValueAtTime(0.25 / baseFreqs.length, audioCtx.currentTime);
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start();
      return osc;
    });
  } catch (err) {
    console.warn('Web Audio not allowed or failed:', err);
  }
}

function stopAmbientAudio() {
  if (masterGain && audioCtx) {
    masterGain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.5);
    setTimeout(() => {
      oscillators.forEach(osc => osc.stop());
      oscillators = [];
      if (audioCtx && audioCtx.state !== 'closed') audioCtx.close();
    }, 550);
  }
}

/* --------------------------------------------------------------------------
   6. Circadian Rhythm Slider Interaction
   -------------------------------------------------------------------------- */
function initCircadianSlider() {
  const slider = document.getElementById('circadian-slider');
  if (!slider) return;

  slider.addEventListener('input', (e) => {
    const val = parseInt(e.target.value);
    const root = document.documentElement;

    if (val < 33) {
      // Dawn (Sunrise)
      root.style.setProperty('--accent-violet', '#f59e0b');
      root.style.setProperty('--accent-indigo', '#f97316');
      root.style.setProperty('--bg-dark', '#0c0a08');
    } else if (val < 66) {
      // Peak Focus (Daylight)
      root.style.setProperty('--accent-violet', '#06b6d4');
      root.style.setProperty('--accent-indigo', '#3b82f6');
      root.style.setProperty('--bg-dark', '#05070c');
    } else {
      // Night Calm (Violet & Obsidian)
      root.style.setProperty('--accent-violet', '#a855f7');
      root.style.setProperty('--accent-indigo', '#6366f1');
      root.style.setProperty('--bg-dark', '#050608');
    }
  });
}

/* --------------------------------------------------------------------------
   7. Form Handlers & Feedback Notification (Etap 10B)
   -------------------------------------------------------------------------- */
function initFormHandlers() {
  const heroForm = document.getElementById('hero-signup-form');
  const ctaForm = document.getElementById('cta-signup-form');

  function handleFormSubmit(e) {
    e.preventDefault();
    const emailInput = e.target.querySelector('input[type="email"]');
    const email = emailInput ? emailInput.value.trim() : '';

    if (email) {
      showToast(
        'Witaj w LUMINA!',
        `Konto dla ${email} zostało przygotowane. (Demonstrator lokalny - brak ukrytych opłat)`
      );
      if (emailInput) emailInput.value = '';
    }
  }

  if (heroForm) heroForm.addEventListener('submit', handleFormSubmit);
  if (ctaForm) ctaForm.addEventListener('submit', handleFormSubmit);

  // Social Auth Buttons simulation
  const socialButtons = document.querySelectorAll('.btn-social');
  socialButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const provider = btn.classList.contains('btn-google') ? 'Google' : 'Apple';
      showToast(
        `Autoryzacja ${provider}`,
        `Szybki start 1-klikiem. Przygotowano sesję bez karty kredytowej.`
      );
    });
  });
}

/* --------------------------------------------------------------------------
   Notification Toast System
   -------------------------------------------------------------------------- */
let toastTimeout;
function showToast(title, desc) {
  const toast = document.getElementById('toast');
  const toastTitle = document.getElementById('toast-title');
  const toastDesc = document.getElementById('toast-desc');

  if (!toast || !toastTitle || !toastDesc) return;

  toastTitle.textContent = title;
  toastDesc.textContent = desc;

  toast.classList.add('show');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.remove('show');
  }, 4500);
}
// Expose globally so inline onclick handlers can use it
window.showToast = showToast;

/* --------------------------------------------------------------------------
   8. FlyingButton Initialization at the Bottom (React Bits Component)
   -------------------------------------------------------------------------- */
function initBottomFlyingButton() {
  const container = document.getElementById('flying-button-container');
  if (!container || typeof window.mountFlyingButton !== 'function') return;

      window.mountFlyingButton(container, {
    children: 'Przeglądaj oferty →',
    theme: 'dark',
    size: 'large',
    altitude: 175,
    hoverTime: 2.5,
    jets: 2,
    thrusters: true,
    trigger: 'click',
    carryCursor: true,
    smoke: 1.2,
    turbulence: 1.1,
    wobble: 1,
    ramp: false,
    thrustColor: '#8ec5ff',
    smokeColor: '#eef1f6',
    buttonColor: '#1d1b2b',
    textColor: '#ffffff'
  });
}
