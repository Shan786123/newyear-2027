// Harmless by design: no data is read, no requests are made, no permissions are asked.
const $ = id => document.getElementById(id);
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const COLORS = ['#39ff9f', '#38bdf8', '#ffd166', '#ff4d9d'];

/* ---------- Screen switching ---------- */
function show(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === id));
  window.scrollTo(0, 0);
}

/* ---------- Countdown to midnight, 1 Jan 2027 (visitor's clock) ---------- */
function tick() {
  const left = new Date(2027, 0, 1) - Date.now();
  if (left <= 0) {
    $('countdown').textContent = '✨ 2027 is here! ✨';
    return;
  }
  const s = Math.floor(left / 1000);
  $('countdown').textContent =
    `${Math.floor(s / 86400)}d ${Math.floor(s / 3600) % 24}h ${Math.floor(s / 60) % 60}m ${s % 60}s to midnight`;
}
tick();
setInterval(tick, 1000);

/* ---------- Fireworks, confetti and glowing particles ---------- */
const canvas = $('sky');
const ctx = canvas.getContext('2d');
let bits = [];

function resize() {
  canvas.width = innerWidth;
  canvas.height = innerHeight;
}
addEventListener('resize', resize);
resize();

function addBit(x, y, vx, vy, gravity, life, size, square) {
  const color = COLORS[Math.floor(Math.random() * COLORS.length)];
  bits.push({ x, y, vx, vy, gravity, life, size, square, color });
}

function firework() {
  const x = Math.random() * canvas.width;
  const y = Math.random() * canvas.height * 0.55;
  for (let i = 0; i < 50; i++) {
    const angle = (i / 50) * Math.PI * 2;
    const speed = 1 + Math.random() * 3;
    addBit(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed, 0.03, 80, 2.5);
  }
}

function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  // Falling confetti and rising sparks
  if (Math.random() < 0.15) addBit(Math.random() * canvas.width, -10, Math.random() - 0.5, 1.5, 0, 400, 4, true);
  if (Math.random() < 0.15) addBit(Math.random() * canvas.width, canvas.height, 0, -0.8, 0, 300, 1.8);
  if (Math.random() < 0.025) firework();

  bits = bits.filter(b => b.life-- > 0);
  for (const b of bits) {
    b.vy += b.gravity;
    b.x += b.vx;
    b.y += b.vy;
    ctx.globalAlpha = Math.min(1, b.life / 40);
    ctx.fillStyle = b.color;
    ctx.beginPath();
    if (b.square) ctx.rect(b.x, b.y, b.size * 1.8, b.size);
    else ctx.arc(b.x, b.y, b.size, 0, Math.PI * 2);
    ctx.fill();
  }
  requestAnimationFrame(animate);
}
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) animate();

/* ---------- Fake hacking simulation (every value is invented) ---------- */
const SCRIPT = [
  '> Connecting to remote server...',
  '> Connection established (pretend)',
  '> Detecting IP address... 203.0.113.27 [made-up example]',
  '> Scanning device security...',
  '  [####------] 40%',
  '  [##########] 100%',
  '> Scanning files...',
  '  /demo/photos/holiday_001.jpg',
  '  /demo/documents/bank_notes.pdf',
  '  /demo/chats/family_group.db',
  '> Running account security check...',
  '  Password strength: "123456" ... very funny',
  '> Checking suspicious activity...',
  '!! WARNING: Your personal data may be at risk!',
  '!! Security breach simulation detected!',
  '!! Uploading imaginary data... 3... 2... 1...'
];
let run = 0; // Changing this cancels a simulation in progress

async function simulate() {
  const current = ++run;
  const log = $('log');
  log.textContent = '';
  $('fill').style.width = '0';
  $('terminal').classList.remove('danger');
  show('terminal');

  for (let i = 0; i < SCRIPT.length; i++) {
    const line = document.createElement('div');
    if (SCRIPT[i].startsWith('!!')) {
      line.className = 'warn';
      $('terminal').classList.add('danger');
    }
    log.appendChild(line);
    for (const char of SCRIPT[i]) {
      if (current !== run) return;
      line.textContent += char;
      log.scrollTop = log.scrollHeight;
      await wait(22);
    }
    $('fill').style.width = `${((i + 1) / SCRIPT.length) * 100}%`;
    await wait(250);
  }
  await wait(1200);
  if (current === run) show('reveal');
}

/* ---------- Buttons ---------- */
$('claim').onclick = simulate;
$('skip').onclick = () => { run++; show('reveal'); };
$('next').onclick = () => show('final');
$('replay').onclick = () => { $('status').textContent = ''; show('landing'); };

$('share').onclick = async () => {
  if (location.protocol === 'file:') {
    $('status').textContent = 'Put the site online first, then this button can share its link.';
    return;
  }
  const data = {
    title: 'Cyber Safety This New Year',
    text: 'Try this safe cyber scam awareness simulation and think before you click!',
    url: location.href
  };
  try {
    if (navigator.share) {
      await navigator.share(data);
    } else {
      await navigator.clipboard.writeText(`${data.text} ${data.url}`);
      $('status').textContent = 'Link copied. Paste it to your family and friends.';
    }
  } catch (error) {
    if (error.name !== 'AbortError') $('status').textContent = 'Could not share. Copy the link from the address bar.';
  }
};
