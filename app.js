// ==========================================================================
// 1. STATE & INITIALIZATION
// ==========================================================================
let duration = 300; // default to 5 minutes (300 seconds)
let timeLeft = duration;
let timerInterval = null;
let isPaused = true;
let currentSeason = 'auto'; // 'auto', 'spring', 'summer', 'autumn', 'winter'
let activeSeason = 'spring'; // currently resolved season
let soundEnabled = false; // off by default (requires interaction)
let audioCtx = null;

// DOM Elements
const timeDisplay = document.getElementById('time-display');
const dispHours = document.getElementById('disp-hours');
const dispMinutes = document.getElementById('disp-minutes');
const dispSeconds = document.getElementById('disp-seconds');
const timerStatusText = document.getElementById('timer-status-text');
const currentSeasonDisplay = document.getElementById('current-season-display');
const progressRingCircle = document.getElementById('progress-ring-circle');
const timerCard = document.getElementById('main-timer-card');

// Buttons
const btnStart = document.getElementById('btn-start');
const startBtnText = document.getElementById('start-btn-text');
const playIcon = document.getElementById('play-icon');
const pauseIcon = document.getElementById('pause-icon');
const btnReset = document.getElementById('btn-reset');
const btnEdit = document.getElementById('btn-edit');
const btnToggleSound = document.getElementById('btn-toggle-sound');
const soundOnIcon = document.getElementById('sound-on-icon');
const soundOffIcon = document.getElementById('sound-off-icon');
const soundStatusText = document.getElementById('sound-status-text');

// Modal Elements
const editModal = document.getElementById('edit-modal');
const inputHours = document.getElementById('input-hours');
const inputMinutes = document.getElementById('input-minutes');
const inputSeconds = document.getElementById('input-seconds');
const btnCancelEdit = document.getElementById('btn-cancel-edit');
const btnApplyEdit = document.getElementById('btn-apply-edit');

// Quick Adjust Buttons
const quickAdjustControls = document.getElementById('quick-adjust-controls');

// Canvas Setup
const canvas = document.getElementById('season-canvas');
const ctx = canvas.getContext('2d');
let particles = [];
let animFrameId = null;

// SVG Progress Ring Parameters
const radius = progressRingCircle.r.baseVal.value;
const circumference = radius * 2 * Math.PI;
progressRingCircle.style.strokeDasharray = `${circumference} ${circumference}`;
progressRingCircle.style.strokeDashoffset = circumference;

// Custom Season details and names
const seasonMeta = {
  spring: {
    label: '春うらら — 舞い散る桜',
    class: 'season-spring',
    particleCount: 55
  },
  summer: {
    label: '夏木立 — 宵闇の蛍火',
    class: 'season-summer',
    particleCount: 40
  },
  autumn: {
    label: '秋うら枯れ — 錦秋の紅葉',
    class: 'season-autumn',
    particleCount: 50
  },
  winter: {
    label: '冬ざれ — 静謐なる粉雪',
    class: 'season-winter',
    particleCount: 120
  }
};

// ==========================================================================
// 2. AUTOMATIC SEASON DETECTION
// ==========================================================================
function getSystemSeason() {
  const month = new Date().getMonth(); // 0 = Jan, 11 = Dec
  // Spring: March (2), April (3), May (4)
  // Summer: June (5), July (6), August (7)
  // Autumn: September (8), October (9), November (10)
  // Winter: December (11), January (0), February (1)
  if (month >= 2 && month <= 4) return 'spring';
  if (month >= 5 && month <= 7) return 'summer';
  if (month >= 8 && month <= 10) return 'autumn';
  return 'winter';
}

function updateActiveSeason() {
  let season = currentSeason;
  if (season === 'auto') {
    season = getSystemSeason();
  }
  
  activeSeason = season;
  
  // Update Body class
  document.body.className = '';
  document.body.classList.add(seasonMeta[season].class);
  if (currentSeason === 'auto') {
    document.body.classList.add('season-auto');
  }
  
  // Update Label
  currentSeasonDisplay.textContent = seasonMeta[season].label;
  
  // Reinitialize particle system for the new season
  initParticles();
}

// ==========================================================================
// 3. CANVAS PARTICLE ANIMATION SYSTEM
// ==========================================================================
function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  initParticles();
}

window.addEventListener('resize', resizeCanvas);

// Sakura Petal (Spring)
class SakuraParticle {
  constructor() {
    this.reset(true);
  }

  reset(init = false) {
    this.x = Math.random() * canvas.width;
    this.y = init ? Math.random() * canvas.height : -20;
    this.r = Math.random() * 6 + 4; // size
    this.d = Math.random() * 150 + 50; // density / weight
    this.vy = Math.random() * 1.2 + 0.8; // fall speed
    this.vx = Math.random() * 1.5 - 0.5; // drift speed
    this.swing = Math.random() * 2 * Math.PI; // swing phase
    this.swingSpeed = Math.random() * 0.02 + 0.01;
    this.opacity = Math.random() * 0.4 + 0.6;
    this.spin = Math.random() * 360;
    this.spinSpeed = (Math.random() - 0.5) * 1.5;
  }

  update() {
    this.y += this.vy;
    this.swing += this.swingSpeed;
    this.x += this.vx + Math.sin(this.swing) * 0.4;
    this.spin += this.spinSpeed;

    // Check bounds
    if (this.y > canvas.height + 20 || this.x < -20 || this.x > canvas.width + 20) {
      this.reset(false);
    }
  }

  draw() {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate((this.spin * Math.PI) / 180);
    ctx.beginPath();
    
    // Draw simple Sakura petal shape (oval teardrop)
    ctx.ellipse(0, 0, this.r * 1.4, this.r, 0, 0, Math.PI * 2);
    
    // Light cherry blossom pink gradient
    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, this.r * 1.5);
    grad.addColorStop(0, `rgba(255, 220, 230, ${this.opacity})`);
    grad.addColorStop(0.7, `rgba(255, 182, 193, ${this.opacity * 0.95})`);
    grad.addColorStop(1, `rgba(253, 147, 172, 0)`);
    
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.restore();
  }
}

// Firefly (Summer)
class FireflyParticle {
  constructor() {
    this.reset(true);
  }

  reset(init = false) {
    this.x = Math.random() * canvas.width;
    this.y = init ? Math.random() * canvas.height : canvas.height + 20;
    this.r = Math.random() * 3 + 2;
    this.vy = -(Math.random() * 0.5 + 0.3); // float upward
    this.vx = Math.random() * 0.8 - 0.4;
    this.pulse = Math.random() * Math.PI * 2;
    this.pulseSpeed = Math.random() * 0.03 + 0.015;
    this.opacity = 0;
  }

  update() {
    this.y += this.vy;
    this.x += this.vx + Math.sin(this.y * 0.01) * 0.2;
    
    this.pulse += this.pulseSpeed;
    // Fade in and out to simulate pulsing glow
    this.opacity = Math.max(0, (Math.sin(this.pulse) + 1) / 2 * 0.8);

    // Bounds check
    if (this.y < -20 || this.x < -20 || this.x > canvas.width + 20) {
      this.reset(false);
    }
  }

  draw() {
    if (this.opacity <= 0.01) return;
    
    ctx.save();
    
    // Outer soft yellow-green glow
    ctx.shadowBlur = this.r * 3.5;
    ctx.shadowColor = `rgba(173, 255, 47, ${this.opacity * 0.9})`;
    
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(220, 255, 120, ${this.opacity})`;
    ctx.fill();
    
    ctx.restore();
  }
}

// Leaves (Autumn)
class LeafParticle {
  constructor() {
    this.reset(true);
  }

  reset(init = false) {
    this.x = Math.random() * canvas.width;
    this.y = init ? Math.random() * canvas.height : -25;
    this.r = Math.random() * 8 + 6;
    this.vy = Math.random() * 1.5 + 0.9;
    this.vx = Math.random() * 2.0 - 0.7;
    this.swing = Math.random() * Math.PI * 2;
    this.swingSpeed = Math.random() * 0.02 + 0.01;
    this.spin = Math.random() * 360;
    this.spinSpeed = (Math.random() - 0.5) * 2;
    
    // Mix of Red maple (momiji) and Golden ginkgo (icho)
    this.type = Math.random() > 0.45 ? 'maple' : 'ginkgo';
    
    // Leaf colors
    if (this.type === 'maple') {
      const redShades = [
        'rgba(192, 57, 43, ',  // crimson
        'rgba(230, 126, 34, ', // orange
        'rgba(150, 25, 25, '   // dark deep red
      ];
      this.colorBase = redShades[Math.floor(Math.random() * redShades.length)];
    } else {
      const goldShades = [
        'rgba(241, 196, 15, ', // pure gold
        'rgba(243, 156, 18, ', // amber
        'rgba(212, 175, 55, '  // metallic gold
      ];
      this.colorBase = goldShades[Math.floor(Math.random() * goldShades.length)];
    }
    this.opacity = Math.random() * 0.35 + 0.65;
  }

  update() {
    this.y += this.vy;
    this.swing += this.swingSpeed;
    this.x += this.vx + Math.sin(this.swing) * 0.6;
    this.spin += this.spinSpeed;

    if (this.y > canvas.height + 25 || this.x < -25 || this.x > canvas.width + 25) {
      this.reset(false);
    }
  }

  draw() {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate((this.spin * Math.PI) / 180);
    ctx.beginPath();

    const color = `${this.colorBase}${this.opacity})`;

    if (this.type === 'maple') {
      // Draw simplified 5-pointed maple leaf shape (momiji)
      ctx.moveTo(0, -this.r);
      // Top points
      ctx.lineTo(this.r * 0.3, -this.r * 0.3);
      ctx.lineTo(this.r * 0.9, -this.r * 0.6);
      ctx.lineTo(this.r * 0.4, -this.r * 0.05);
      // Side points
      ctx.lineTo(this.r * 0.85, this.r * 0.3);
      ctx.lineTo(this.r * 0.2, this.r * 0.2);
      // Bottom points
      ctx.lineTo(this.r * 0.5, this.r * 0.85);
      ctx.lineTo(0, this.r * 0.3);
      ctx.lineTo(-this.r * 0.5, this.r * 0.85);
      ctx.lineTo(-this.r * 0.2, this.r * 0.2);
      // Other side
      ctx.lineTo(-this.r * 0.85, this.r * 0.3);
      ctx.lineTo(-this.r * 0.4, -this.r * 0.05);
      ctx.lineTo(-this.r * 0.9, -this.r * 0.6);
      ctx.lineTo(-this.r * 0.3, -this.r * 0.3);
      ctx.closePath();
    } else {
      // Draw ginkgo fan shape (icho)
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, this.r, -Math.PI * 0.8, -Math.PI * 0.2);
      ctx.closePath();
    }

    ctx.fillStyle = color;
    ctx.fill();
    
    // Draw leaf stem line
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, this.r * 0.45);
    ctx.strokeStyle = `rgba(255, 255, 255, ${this.opacity * 0.3})`;
    ctx.lineWidth = 1;
    ctx.stroke();
    
    ctx.restore();
  }
}

// Snow (Winter)
class SnowParticle {
  constructor() {
    this.reset(true);
  }

  reset(init = false) {
    this.x = Math.random() * canvas.width;
    this.y = init ? Math.random() * canvas.height : -10;
    this.r = Math.random() * 3.5 + 0.8; // snow crystal size
    this.vy = Math.random() * 1.0 + 0.6; // slow fall
    this.vx = Math.random() * 0.6 - 0.2; // slight drift
    this.opacity = Math.random() * 0.55 + 0.45;
  }

  update() {
    this.y += this.vy;
    this.x += this.vx;

    if (this.y > canvas.height + 10 || this.x < -10 || this.x > canvas.width + 10) {
      this.reset(false);
    }
  }

  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 255, 255, ${this.opacity})`;
    ctx.fill();
  }
}

function initParticles() {
  particles = [];
  const count = seasonMeta[activeSeason].particleCount;
  
  for (let i = 0; i < count; i++) {
    if (activeSeason === 'spring') {
      particles.push(new SakuraParticle());
    } else if (activeSeason === 'summer') {
      particles.push(new FireflyParticle());
    } else if (activeSeason === 'autumn') {
      particles.push(new LeafParticle());
    } else {
      particles.push(new SnowParticle());
    }
  }
}

function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  particles.forEach(p => {
    p.update();
    p.draw();
  });
  
  animFrameId = requestAnimationFrame(animate);
}

// ==========================================================================
// 4. WEB AUDIO BELL SYNTHESIZER (和の響き)
// ==========================================================================
// Spring (春) - Glass Wind Chime (ガラス風鈴)
function playSpringSound(now, masterGain) {
  const playChime = (timeOffset, freq, vol) => {
    const time = now + timeOffset;
    
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);
    osc.frequency.exponentialRampToValueAtTime(freq - 5, time + 2.5);
    
    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(vol, time + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 2.5);
    
    const oscOver = audioCtx.createOscillator();
    const gainOver = audioCtx.createGain();
    oscOver.type = 'sine';
    oscOver.frequency.setValueAtTime(freq * 1.85, time);
    
    gainOver.gain.setValueAtTime(0.001, time);
    gainOver.gain.linearRampToValueAtTime(vol * 0.35, time + 0.003);
    gainOver.gain.exponentialRampToValueAtTime(0.001, time + 0.8);
    
    osc.connect(gain);
    gain.connect(masterGain);
    
    oscOver.connect(gainOver);
    gainOver.connect(masterGain);
    
    osc.start(time);
    oscOver.start(time);
    
    osc.stop(time + 2.6);
    oscOver.stop(time + 0.9);
  };
  
  playChime(0, 1300, 0.35);
  playChime(0.12, 1320, 0.25);
}

// Summer (夏) - Iron Wind Chime (南部鉄器の風鈴)
function playSummerSound(now, masterGain) {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  
  const freq = 880; 
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, now);
  
  const oscShimmer = audioCtx.createOscillator();
  const gainShimmer = audioCtx.createGain();
  oscShimmer.type = 'sine';
  oscShimmer.frequency.setValueAtTime(freq * 2.2, now);
  
  gainShimmer.gain.setValueAtTime(0.001, now);
  gainShimmer.gain.linearRampToValueAtTime(0.12, now + 0.01);
  gainShimmer.gain.exponentialRampToValueAtTime(0.001, now + 1.5);
  
  const lfo = audioCtx.createOscillator();
  const lfoGain = audioCtx.createGain();
  lfo.frequency.value = 5.5; 
  lfoGain.gain.value = 2.5;  
  
  lfo.connect(lfoGain);
  lfoGain.connect(osc.frequency);
  
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.4, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 5.5); 
  
  osc.connect(gain);
  gain.connect(masterGain);
  
  oscShimmer.connect(gainShimmer);
  gainShimmer.connect(masterGain);
  
  lfo.start(now);
  osc.start(now);
  oscShimmer.start(now);
  
  lfo.stop(now + 5.7);
  osc.stop(now + 5.7);
  oscShimmer.stop(now + 1.6);
}

// Autumn (秋) - Bell Cricket (鈴虫 / Suzumushi)
function playAutumnSound(now, masterGain) {
  const playChirp = (startTime, durationTime) => {
    const tStart = now + startTime;
    const tEnd = tStart + durationTime;
    
    const carrier = audioCtx.createOscillator();
    carrier.type = 'sine';
    carrier.frequency.value = 4200; 
    
    const modulator = audioCtx.createOscillator();
    modulator.type = 'triangle';
    modulator.frequency.value = 35; 
    
    const modGain = audioCtx.createGain();
    modGain.gain.value = 80; 
    
    modulator.connect(modGain);
    modGain.connect(carrier.frequency);
    
    const chirpGain = audioCtx.createGain();
    chirpGain.gain.setValueAtTime(0.001, tStart);
    chirpGain.gain.linearRampToValueAtTime(0.35, tStart + 0.08);
    
    const ampLfo = audioCtx.createOscillator();
    ampLfo.type = 'sine';
    ampLfo.frequency.value = 35;
    const ampLfoGain = audioCtx.createGain();
    ampLfoGain.gain.value = 0.2; 
    
    ampLfo.connect(ampLfoGain);
    ampLfoGain.connect(chirpGain.gain);
    
    chirpGain.gain.setValueAtTime(0.35, tEnd - 0.12);
    chirpGain.gain.exponentialRampToValueAtTime(0.001, tEnd);
    
    carrier.connect(chirpGain);
    chirpGain.connect(masterGain);
    
    modulator.start(tStart);
    carrier.start(tStart);
    ampLfo.start(tStart);
    
    modulator.stop(tEnd + 0.05);
    carrier.stop(tEnd + 0.05);
    ampLfo.stop(tEnd + 0.05);
  };
  
  playChirp(0, 0.65);
  playChirp(0.9, 0.65);
  playChirp(1.8, 0.65);
}

// Winter (冬) - Temple Bell (梵鐘 / Bonshō)
function playWinterSound(now, masterGain) {
  const baseFreq = 108; 
  const humOsc1 = audioCtx.createOscillator();
  const humOsc2 = audioCtx.createOscillator();
  const humGain = audioCtx.createGain();
  
  humOsc1.type = 'sine';
  humOsc1.frequency.setValueAtTime(baseFreq, now);
  humOsc2.type = 'sine';
  humOsc2.frequency.setValueAtTime(baseFreq + 0.6, now); 
  
  humGain.gain.setValueAtTime(0.45, now);
  humGain.gain.exponentialRampToValueAtTime(0.001, now + 8.5);
  
  humOsc1.connect(humGain);
  humOsc2.connect(humGain);
  humGain.connect(masterGain);
  
  const overtones = [
    { ratio: 2.0, amp: 0.30, dec: 6.0 },   
    { ratio: 2.38, amp: 0.25, dec: 4.5 },  
    { ratio: 2.92, amp: 0.18, dec: 3.5 },  
    { ratio: 3.44, amp: 0.12, dec: 3.0 },  
    { ratio: 4.12, amp: 0.08, dec: 2.2 }   
  ];
  
  overtones.forEach(ot => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    
    osc.type = 'sine';
    const targetFreq = baseFreq * ot.ratio;
    osc.frequency.setValueAtTime(targetFreq, now);
    osc.frequency.linearRampToValueAtTime(targetFreq - 1.5, now + ot.dec);
    
    gain.gain.setValueAtTime(ot.amp, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + ot.dec);
    
    osc.connect(gain);
    gain.connect(masterGain);
    
    osc.start(now);
    osc.stop(now + ot.dec + 0.2);
  });
  
  const thumpOsc = audioCtx.createOscillator();
  const thumpGain = audioCtx.createGain();
  
  thumpOsc.type = 'sine';
  thumpOsc.frequency.setValueAtTime(85, now);
  thumpOsc.frequency.exponentialRampToValueAtTime(45, now + 0.12);
  
  thumpGain.gain.setValueAtTime(0.6, now);
  thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
  
  thumpOsc.connect(thumpGain);
  thumpGain.connect(masterGain);
  
  const rinBaseFreq = 640;
  const rinPartials = [1.0, 1.48, 1.95, 2.55];
  
  rinPartials.forEach((ratio, idx) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(rinBaseFreq * ratio, now);
    
    const rinDecay = 7.0 - idx * 1.2;
    const rinAmp = idx === 0 ? 0.35 : 0.18 / idx;
    
    gain.gain.setValueAtTime(rinAmp, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + rinDecay);
    
    osc.connect(gain);
    gain.connect(masterGain);
    
    osc.start(now);
    osc.stop(now + rinDecay + 0.2);
  });
  
  humOsc1.start(now);
  humOsc2.start(now);
  thumpOsc.start(now);
  
  humOsc1.stop(now + 9.0);
  humOsc2.stop(now + 9.0);
  thumpOsc.stop(now + 0.2);
}

function playSeasonalSound() {
  if (!soundEnabled) return;
  
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    
    const now = audioCtx.currentTime;
    
    // Master Output node with safety limiter/gain
    const masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(0.001, now);
    masterGain.gain.linearRampToValueAtTime(0.8, now + 0.02); // quick initial strike
    masterGain.gain.exponentialRampToValueAtTime(0.001, now + 10.0); // long ringing fade out
    masterGain.connect(audioCtx.destination);
    
    if (activeSeason === 'spring') {
      playSpringSound(now, masterGain);
    } else if (activeSeason === 'summer') {
      playSummerSound(now, masterGain);
    } else if (activeSeason === 'autumn') {
      playAutumnSound(now, masterGain);
    } else {
      playWinterSound(now, masterGain); // Temple Bell
    }
  } catch (err) {
    console.error('Audio context error:', err);
  }
}

// ==========================================================================
// 5. TIMER CONTROLLERS & PROGRESS RING
// ==========================================================================
function updateProgressRing() {
  const percent = timeLeft / duration;
  const offset = circumference - (percent * circumference);
  progressRingCircle.style.strokeDashoffset = offset;
}

function formatTimePart(val) {
  return val.toString().padStart(2, '0');
}

function displayTimer() {
  const hrs = Math.floor(timeLeft / 3600);
  const mins = Math.floor((timeLeft % 3600) / 60);
  const secs = timeLeft % 60;
  
  dispHours.textContent = formatTimePart(hrs);
  dispMinutes.textContent = formatTimePart(mins);
  dispSeconds.textContent = formatTimePart(secs);
  
  // Hide hours parts if not needed (compact display)
  const hoursElement = document.querySelector('.time-part.hours');
  const colonHours = hoursElement.nextSibling;
  if (hrs === 0) {
    hoursElement.style.display = 'none';
    if (colonHours && colonHours.classList && colonHours.classList.contains('time-colon')) {
      colonHours.style.display = 'none';
    } else {
      // In case nextSibling is raw text
      document.querySelectorAll('.time-colon')[0].style.display = 'none';
    }
  } else {
    hoursElement.style.display = 'inline';
    document.querySelectorAll('.time-colon')[0].style.display = 'inline';
  }
  
  updateProgressRing();
}

function setTimerStatus(status) {
  timerStatusText.textContent = status;
  if (status === '計測中') {
    timerCard.classList.remove('paused');
  } else {
    timerCard.classList.add('paused');
  }
}

function tick() {
  if (timeLeft <= 0) {
    clearInterval(timerInterval);
    timerInterval = null;
    timeLeft = 0;
    displayTimer();
    setTimerStatus('終了');
    btnStart.classList.remove('btn-active');
    startBtnText.textContent = '開始';
    playIcon.classList.remove('hidden');
    pauseIcon.classList.add('hidden');
    isPaused = true;
    
    // Play sound!
    playSeasonalSound();
    
    // Visual alert flash
    timerCard.style.animation = 'none';
    setTimeout(() => {
      timerCard.style.animation = 'alarmFlash 1.5s ease infinite';
    }, 10);
    return;
  }
  
  timeLeft--;
  displayTimer();
}

function startTimer() {
  if (timeLeft <= 0) return;
  
  // Create / Resume AudioContext on user interaction
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  
  isPaused = false;
  setTimerStatus('計測中');
  timerCard.style.animation = 'none'; // reset alert flash if any
  startBtnText.textContent = '一時停止';
  playIcon.classList.add('hidden');
  pauseIcon.classList.remove('hidden');
  
  timerInterval = setInterval(tick, 1000);
}

function pauseTimer() {
  isPaused = true;
  setTimerStatus('一時停止中');
  startBtnText.textContent = '再開';
  playIcon.classList.remove('hidden');
  pauseIcon.classList.add('hidden');
  
  clearInterval(timerInterval);
  timerInterval = null;
}

function resetTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
  isPaused = true;
  timeLeft = duration;
  displayTimer();
  setTimerStatus('準備完了');
  timerCard.style.animation = 'none';
  
  startBtnText.textContent = '開始';
  playIcon.classList.remove('hidden');
  pauseIcon.classList.add('hidden');
}

// ==========================================================================
// 6. EVENT LISTENERS
// ==========================================================================

// Start / Pause
btnStart.addEventListener('click', () => {
  if (isPaused) {
    startTimer();
  } else {
    pauseTimer();
  }
});

// Reset
btnReset.addEventListener('click', () => {
  resetTimer();
});

// Quick adjust buttons (+1m, +5m, +10m, -1m)
quickAdjustControls.addEventListener('click', (e) => {
  if (!e.target.classList.contains('btn-adjust')) return;
  
  const adjustment = parseInt(e.target.dataset.seconds);
  let newTime = timeLeft + adjustment;
  
  // Constraints: Between 1 second and 24 hours
  if (newTime < 0) newTime = 0;
  if (newTime > 86399) newTime = 86399; // 23h 59m 59s
  
  timeLeft = newTime;
  
  // If remaining time exceeds total duration, expand duration dynamically
  if (timeLeft > duration) {
    duration = timeLeft;
  }
  
  // If timer is in setup state, adjust the total duration as well
  if (isPaused && timeLeft > 0 && timerStatusText.textContent === '準備完了') {
    duration = timeLeft;
  }
  
  displayTimer();
  timerCard.style.animation = 'none'; // clear alarms
});

// Open Custom Edit Modal
btnEdit.addEventListener('click', () => {
  // Populate current set duration into modal inputs
  const hrs = Math.floor(duration / 3600);
  const mins = Math.floor((duration % 3600) / 60);
  const secs = duration % 60;
  
  inputHours.value = hrs;
  inputMinutes.value = mins;
  inputSeconds.value = secs;
  
  editModal.classList.add('active');
});

// Cancel Modal
btnCancelEdit.addEventListener('click', () => {
  editModal.classList.remove('active');
});

// Apply Modal edits
btnApplyEdit.addEventListener('click', () => {
  const hrs = Math.max(0, parseInt(inputHours.value) || 0);
  const mins = Math.max(0, Math.min(59, parseInt(inputMinutes.value) || 0));
  const secs = Math.max(0, Math.min(59, parseInt(inputSeconds.value) || 0));
  
  const newDuration = (hrs * 3600) + (mins * 60) + secs;
  
  if (newDuration > 0) {
    duration = newDuration;
    timeLeft = duration;
    resetTimer();
    editModal.classList.remove('active');
  } else {
    alert('0秒以上の時間を入力してください。');
  }
});

// Modal close when clicking outside content card
editModal.addEventListener('click', (e) => {
  if (e.target === editModal) {
    editModal.classList.remove('active');
  }
});

// Preset selection
document.querySelectorAll('.preset-card').forEach(card => {
  card.addEventListener('click', () => {
    const sec = parseInt(card.dataset.seconds);
    duration = sec;
    timeLeft = duration;
    resetTimer();
    
    // Auto-start for quick delightful feel
    startTimer();
    
    // Micro-interaction flash
    card.style.transform = 'scale(0.95)';
    setTimeout(() => {
      card.style.transform = '';
    }, 150);
  });
});

// Season switcher
document.querySelectorAll('.season-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.season-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    
    currentSeason = tab.dataset.season;
    updateActiveSeason();
  });
});

// Audio setup and toggle
btnToggleSound.addEventListener('click', () => {
  // Toggle sound activation state
  soundEnabled = !soundEnabled;
  
  if (soundEnabled) {
    soundOnIcon.classList.remove('hidden');
    soundOffIcon.classList.add('hidden');
    soundStatusText.textContent = '音量：有効（クリックでテスト再生）';
    
    // Play quick chime to let user test and approve audio context
    playSeasonalSound();
  } else {
    soundOnIcon.classList.add('hidden');
    soundOffIcon.classList.remove('hidden');
    soundStatusText.textContent = '音量：ミュート（クリックでテスト再生）';
  }
});

// ==========================================================================
// 7. INITIAL KICK-OFF
// ==========================================================================
// Set up canvas sizing
resizeCanvas();

// Set initial season from system & update
updateActiveSeason();

// Init time displays
displayTimer();

// Run Canvas Animation Loop
animate();
