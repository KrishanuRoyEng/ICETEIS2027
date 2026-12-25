
const { REG_URL, QR_IMAGE } = CONFIG;

const $ = s => document.querySelector(s), all = s => document.querySelectorAll(s);
if (QR_IMAGE) $('#qr').innerHTML = '<img alt="Registration QR code" src="' + QR_IMAGE + '">';
if (REG_URL) { const b = $('#go'); b.disabled = false; b.textContent = 'Open registration form'; b.onclick = () => window.open(REG_URL, '_blank', 'noopener'); }

all('ul[data-r]').forEach(u => u.innerHTML = u.dataset.r.split(';').map(r => { const [a,b] = r.split('|'); return `<li><b>${a}</b>${u.classList.contains('plain')?'<br>':''}<span>${b}</span></li>`; }).join(''));
all('table[data-r]').forEach(t => { const row = (r,c) => '<tr>' + r.split('|').map(x => `<${c}>${x}</${c}>`).join('') + '</tr>'; t.innerHTML = row(t.dataset.h,'th') + t.dataset.r.split(';').map(r => row(r,'td')).join(''); });

const T = CONFIG.TRACKS.map(t => t[0]);
$('#tracks').innerHTML = T.map((t,i) => `<li style="--c:${CONFIG.TRACKS[i][1]}">${icon(CONFIG.TRACKS[i][2])}${t}</li>`).join('');
const pt = (r,d) => [r*Math.sin(d*Math.PI/180), -r*Math.cos(d*Math.PI/180)].map(n => n.toFixed(1)).join(' ');
$('.dial').innerHTML = '<defs><linearGradient id="hexGrad" x1="0" y1="-92" x2="80" y2="92" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#1d4ed8"/><stop offset="100%" stop-color="#0d1b4c"/></linearGradient></defs>' + T.map((t,i) => { const a = i*36-17, b = i*36+17, [x,y] = pt(178,i*36).split(' '); return `<g style="--c:${CONFIG.TRACKS[i][1]}" tabindex="0" role="button" aria-label="Track ${i+1}: ${t.replace('&','and')}"><path d="M${pt(240,a)}L${pt(240,b)}L${pt(115,b)}L${pt(115,a)}Z"/>${icon(CONFIG.TRACKS[i][2], `x="${x-18}" y="${y-18}" width="36" height="36"`)}</g>`; }).join('') + '<g class="dial-center" tabindex="0" role="button" aria-label="Jump to all 10 tracks"><path class="hex-bg" d="M0 -92L80 -46V46L0 92L-80 46V-46Z"/><path class="hex-in" d="M0 -80L69.3 -40V40L0 80L-69.3 40V-40Z"/><text class="hex-num" y="-14">10</text><text class="hex-lbl" y="18">TRACKS</text><path class="hex-arr" d="M-8 38L0 46L8 38"/></g>';
const center = $('.dial-center');
const goTracks = () => $('#ten-tracks').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
center.onclick = goTracks;
center.onkeydown = k => { if (k.key==='Enter'||k.key===' ') { k.preventDefault(); goTracks(); } };
const g = all('.dial g:not(.dial-center)'), pick = i => { g.forEach((e,j) => e.setAttribute('aria-pressed', i===j)); $('#pick').textContent = T[i]; };
g.forEach((e,i) => { e.onclick = e.onmouseenter = e.onfocus = () => pick(i); e.onkeydown = k => { if (k.key==='Enter'||k.key===' ') { k.preventDefault(); pick(i); } }; });
pick(3);
let n = 3;
const spin = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : setInterval(() => pick(n = (n+1) % 10), 2500);
['pointerenter','focusin','pointerdown'].forEach(e => $('.dial').addEventListener(e, () => clearInterval(spin)));
all('[data-icon]').forEach(e => e.insertAdjacentHTML('afterbegin', icon(e.dataset.icon)));

const days = Math.ceil((new Date(CONFIG.ABSTRACT_DEADLINE) - Date.now()) / 864e5);
$('#left').textContent = days > 0 ? days + (days===1?' day':' days') + ' left to submit your abstract' : '';

function route() {
  const id = [...all('.page')].some(p => p.id === location.hash.slice(1)) ? location.hash.slice(1) : 'home';
  all('.page').forEach(p => p.hidden = p.id !== id);
  all('nav a').forEach(a => a.hash === '#'+id ? a.setAttribute('aria-current','page') : a.removeAttribute('aria-current'));
  scrollTo(0,0);
}
addEventListener('hashchange', route); route();

const up = $('#up');
addEventListener('scroll', () => up.hidden = scrollY < 300, { passive: true });
up.onclick = () => scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
