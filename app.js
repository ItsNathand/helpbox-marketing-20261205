const stages=[{glyph:'✳',kicker:'WELCOME TO HELPBOX',title:'How can we help?',text:'Select an option to explore the concept.',button:'Begin preview',progress:'Welcome'},{glyph:'▤',kicker:'RESERVATION PREVIEW',title:'Present your reservation.',text:'Scan a reservation to present your travel details.',button:'Continue',progress:'Reservation preview'},{glyph:'◎',kicker:'AGENT VIEW PREVIEW',title:'Speak with an agent.',text:'Discuss your journey with an agent.',button:'Restart preview',progress:'Agent view preview'}];let current=0;const tabs=[...document.querySelectorAll('[data-stage]')];function setStage(index){current=index;const stage=stages[index];tabs.forEach((tab,i)=>{tab.classList.toggle('active',i===index);tab.setAttribute('aria-selected',String(i===index));tab.tabIndex=i===index?0:-1});document.querySelector('#demo-panel').setAttribute('aria-labelledby',tabs[index].id);['glyph','kicker','title','text','progress'].forEach(key=>document.querySelector('#demo-'+key).textContent=stage[key]);document.querySelector('#demo-next').textContent=stage.button;document.querySelector('#demo-ticket').hidden=index!==1;syncHomeMotion()}tabs.forEach((tab,i)=>{tab.addEventListener('click',()=>setStage(i));tab.addEventListener('keydown',event=>{let next;if(event.key==='ArrowRight'||event.key==='ArrowDown')next=(i+1)%3;if(event.key==='ArrowLeft'||event.key==='ArrowUp')next=(i+2)%3;if(event.key==='Home')next=0;if(event.key==='End')next=2;if(next!==undefined){event.preventDefault();setStage(next);tabs[next].focus()}})});document.querySelector('#demo-next').addEventListener('click',()=>setStage((current+1)%3));document.querySelector('#year').textContent=new Date().getFullYear();

// Match the kiosk's 10-second poster sequence and 700ms crossfade.
const adSlides = [...document.querySelectorAll('.ad-slide')];
const adToggle = document.querySelector('#ad-toggle');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let adIndex = 0;
let adRunning = !reducedMotion.matches;
let adTimer;
function showAd(index) {
  adIndex = (index + adSlides.length) % adSlides.length;
  adSlides.forEach((slide, i) => {
    slide.classList.toggle('is-visible', i === adIndex);
    slide.setAttribute('aria-hidden', String(i !== adIndex));
  });
  document.querySelector('#ad-count').textContent = `${adIndex + 1} / ${adSlides.length}`;
}
function scheduleAds() {
  clearInterval(adTimer);
  adTimer = undefined;
  if (adRunning && !document.hidden) adTimer = setInterval(() => showAd(adIndex + 1), 10000);
  adToggle.textContent = adRunning ? 'Pause' : 'Play';
  adToggle.setAttribute('aria-label', `${adRunning ? 'Pause' : 'Play'} advertisement animation`);
}
adToggle.addEventListener('click', () => { adRunning = !adRunning; scheduleAds(); });
document.querySelector('#ad-next').addEventListener('click', () => { showAd(adIndex + 1); scheduleAds(); });
document.querySelector('#ad-previous').addEventListener('click', () => { showAd(adIndex - 1); scheduleAds(); });
document.addEventListener('visibilitychange', scheduleAds);
reducedMotion.addEventListener('change', event => { adRunning = !event.matches; scheduleAds(); });
scheduleAds();

// Soft red/blue light and two gently floating square companions.
const homeCanvas = document.querySelector('#home-motion');
const homeContext = homeCanvas.getContext('2d');
const homePanel = document.querySelector('#demo-panel');
const homeToggle = document.querySelector('#home-motion-toggle');
let homePaused = reducedMotion.matches;
let homeElapsed = 0;
let homeLastFrame;
let homeFrame;
let homeInView = true;
function drawHome(seconds) {
  const ctx = homeContext;
  ctx.setTransform(homeCanvas.width / 1512, 0, 0, homeCanvas.height / 982, 0, 0);
  ctx.fillStyle = '#fbfcff';
  ctx.fillRect(0, 0, 1512, 982);
  const phase = seconds * Math.PI / 6;
  function glow(x, y, radius, color) {
    const light = ctx.createRadialGradient(x, y, 0, x, y, radius);
    light.addColorStop(0, color);
    light.addColorStop(.55, color.replace(/[^,]+\)$/, '.12)'));
    light.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, 1512, 982);
  }
  glow(30 + Math.sin(phase) * 90, 620 + Math.cos(phase) * 100, 670, 'rgba(90,145,240,.29)');
  glow(1480 + Math.cos(phase) * 70, 260 + Math.sin(phase) * 120, 650, 'rgba(240,118,140,.27)');
  function companion(x, y, size, offset, blue) {
    const bob = Math.sin(phase + offset);
    ctx.save();
    ctx.translate(x + Math.sin(phase * .7 + offset) * 14, y + bob * 24);
    ctx.rotate(Math.sin(phase + offset) * .075);
    const body = ctx.createLinearGradient(-size / 2, -size / 2, size / 2, size / 2);
    body.addColorStop(0, blue ? '#d7e8ff' : '#ffe4e8');
    body.addColorStop(1, blue ? '#9ebff5' : '#f3a9b7');
    ctx.shadowColor = blue ? 'rgba(74,114,183,.13)' : 'rgba(190,93,115,.12)';
    ctx.shadowBlur = 28;
    ctx.shadowOffsetY = 13;
    ctx.beginPath();
    ctx.roundRect(-size / 2, -size / 2, size, size, size * .29);
    ctx.fillStyle = body;
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = 'rgba(255,255,255,.7)';
    ctx.lineWidth = 2;
    ctx.stroke();
    const blink = (seconds + offset) % 6.4 > 6.23;
    ctx.fillStyle = '#344762';
    for (const eye of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(eye * size * .16, -size * .035, size * .027, blink ? size * .009 : size * .04, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.moveTo(-size * .075, size * .12);
    ctx.quadraticCurveTo(0, size * .2, size * .075, size * .12);
    ctx.strokeStyle = '#344762';
    ctx.lineWidth = size * .022;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();
  }
  companion(135, 695, 132, 0, true);
  companion(1375, 245, 120, 2.1, false);
  // Keep the content area quiet and readable throughout the loop.
  const center = ctx.createLinearGradient(0, 0, 1512, 0);
  [[0,0],[.18,0],[.34,.72],[.43,.97],[.57,.97],[.66,.72],[.82,0],[1,0]].forEach(([stop,alpha]) => center.addColorStop(stop, `rgba(255,255,255,${alpha})`));
  ctx.fillStyle = center;
  ctx.fillRect(0, 0, 1512, 982);
}
function homeTick(timestamp) {
  if (homeLastFrame !== undefined) homeElapsed += Math.min((timestamp - homeLastFrame) / 1000, .1);
  homeLastFrame = timestamp;
  drawHome(homeElapsed);
  homeFrame = requestAnimationFrame(homeTick);
}
function syncHomeMotion() {
  cancelAnimationFrame(homeFrame);
  homeFrame = undefined;
  homeLastFrame = undefined;
  homePanel.classList.toggle('home-active', current === 0);
  homeToggle.hidden = current !== 0;
  homeToggle.textContent = homePaused ? 'Play motion' : 'Pause motion';
  homeToggle.setAttribute('aria-label', `${homePaused ? 'Play' : 'Pause'} home screen animation`);
  if (current === 0) {
    drawHome(homeElapsed);
    if (!homePaused && !document.hidden && homeInView) homeFrame = requestAnimationFrame(homeTick);
  }
}
function resizeHome() {
  const rect = homePanel.getBoundingClientRect();
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  homeCanvas.width = Math.round(rect.width * ratio);
  homeCanvas.height = Math.round(rect.height * ratio);
  drawHome(homeElapsed);
}
new ResizeObserver(resizeHome).observe(homePanel);
new IntersectionObserver(entries => { homeInView = entries[0].isIntersecting; syncHomeMotion(); }).observe(homePanel);
homeToggle.addEventListener('click', () => { homePaused = !homePaused; syncHomeMotion(); });
document.addEventListener('visibilitychange', syncHomeMotion);
reducedMotion.addEventListener('change', event => { homePaused = event.matches; syncHomeMotion(); });
resizeHome();
syncHomeMotion();
