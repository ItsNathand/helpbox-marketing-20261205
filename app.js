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

// Restrained red and blue light with a centered breathing glow.
const homeCanvas = document.querySelector('#home-motion');
const homeContext = homeCanvas.getContext('2d');
const homePanel = document.querySelector('#demo-panel');
const homeToggle = document.querySelector('#home-motion-toggle');
let homePaused = reducedMotion.matches;
let homeElapsed = 0;
let homeLastFrame;
let homeFrame;
let homeInView = true;
function drawHome(seconds, canvas = homeCanvas) {
  const ctx = canvas.getContext('2d');
  ctx.setTransform(canvas.width / 1512, 0, 0, canvas.height / 982, 0, 0);
  const base = ctx.createLinearGradient(0, 0, 1512, 982);
  base.addColorStop(0, '#a7bfE7');
  base.addColorStop(.5, '#c5d5ef');
  base.addColorStop(1, '#a0bce5');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 1512, 982);
  // Broad, overlapping tints drift independently without a visible orbit.
  const phase = seconds * Math.PI / 10;
  const x = 756 + Math.sin(phase * .73) * 190;
  const y = 491 + Math.sin(phase * .51 + .8) * 100;
  function purpleLight(px, py, radius, opacity) {
    const purple = ctx.createRadialGradient(px, py, 0, px, py, radius);
    purple.addColorStop(0, `rgba(150,112,208,${opacity})`);
    purple.addColorStop(.4, `rgba(170,140,222,${opacity * .65})`);
    purple.addColorStop(1, 'rgba(170,140,222,0)');
    ctx.fillStyle = purple;
    ctx.fillRect(0, 0, 1512, 982);
  }
  purpleLight(930 + Math.sin(phase * .42 + 1.2) * 120, 470 + Math.cos(phase * .37) * 80, 1100, .20);
  purpleLight(x, y, 1000, .38);
  const core = ctx.createRadialGradient(756, 491, 0, 756, 491, 330);
  core.addColorStop(0, 'rgba(235,240,255,.28)');
  core.addColorStop(1, 'rgba(235,240,255,0)');
  ctx.fillStyle = core;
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
  homePanel.classList.toggle('motion-running', current === 0 && !homePaused && !document.hidden && homeInView);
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

// Animate the illustration with the same renderer as the interactive preview.
const illustrationCanvas = document.querySelector('#illustration-motion');
const illustrationToggle = document.querySelector('#illustration-motion-toggle');
let illustrationPaused = reducedMotion.matches;
let illustrationElapsed = 0;
let illustrationLastFrame;
let illustrationFrame;
let illustrationInView = true;
function illustrationTick(timestamp) {
  if (illustrationLastFrame !== undefined) illustrationElapsed += Math.min((timestamp - illustrationLastFrame) / 1000, .1);
  illustrationLastFrame = timestamp;
  drawHome(illustrationElapsed, illustrationCanvas);
  illustrationFrame = requestAnimationFrame(illustrationTick);
}
function syncIllustrationMotion() {
  cancelAnimationFrame(illustrationFrame);
  illustrationFrame = undefined;
  illustrationLastFrame = undefined;
  illustrationToggle.textContent = illustrationPaused ? 'Play motion' : 'Pause motion';
  illustrationToggle.setAttribute('aria-label', `${illustrationPaused ? 'Play' : 'Pause'} illustration animation`);
  drawHome(illustrationElapsed, illustrationCanvas);
  if (!illustrationPaused && !document.hidden && illustrationInView) illustrationFrame = requestAnimationFrame(illustrationTick);
}
function resizeIllustration() {
  const rect = illustrationCanvas.getBoundingClientRect();
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  illustrationCanvas.width = Math.round(rect.width * ratio);
  illustrationCanvas.height = Math.round(rect.height * ratio);
  drawHome(illustrationElapsed, illustrationCanvas);
}
new ResizeObserver(resizeIllustration).observe(illustrationCanvas);
new IntersectionObserver(entries => { illustrationInView = entries[0].isIntersecting; syncIllustrationMotion(); }).observe(illustrationCanvas);
illustrationToggle.addEventListener('click', () => { illustrationPaused = !illustrationPaused; syncIllustrationMotion(); });
document.addEventListener('visibilitychange', syncIllustrationMotion);
reducedMotion.addEventListener('change', event => { illustrationPaused = event.matches; syncIllustrationMotion(); });
resizeIllustration();
syncIllustrationMotion();
