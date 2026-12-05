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

// Restrained red and blue light with slow, continuous movement.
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
  ctx.fillStyle = '#fbfcfe';
  ctx.fillRect(0, 0, 1512, 982);
  const phase = seconds * Math.PI / 10;
  function light(x, y, radius, rgb, opacity) {
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, `rgba(${rgb},${opacity})`);
    gradient.addColorStop(.55, `rgba(${rgb},${opacity * .38})`);
    gradient.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1512, 982);
  }
  light(-90 + Math.sin(phase) * 90, 630 + Math.cos(phase) * 120, 830, '47,87,151', .24);
  light(1580 + Math.cos(phase) * 80, 320 + Math.sin(phase) * 140, 790, '181,66,85', .19);
  // A soft travelling light sweep draws attention without flashing.
  const sweepPhase = (seconds % 8) / 2.8;
  if (sweepPhase < 1) {
    const x = -650 + sweepPhase * 2812;
    const strength = Math.sin(sweepPhase * Math.PI) * .34;
    const sweep = ctx.createLinearGradient(x - 480, 0, x + 480, 982);
    sweep.addColorStop(0, 'rgba(63,112,192,0)');
    sweep.addColorStop(.35, `rgba(63,112,192,${strength * .45})`);
    sweep.addColorStop(.5, `rgba(63,112,192,${strength})`);
    sweep.addColorStop(.68, `rgba(180,57,79,${strength * .6})`);
    sweep.addColorStop(1, 'rgba(180,57,79,0)');
    ctx.fillStyle = sweep;
    ctx.fillRect(0, 0, 1512, 982);
  }
  const center = ctx.createLinearGradient(0, 0, 1512, 0);
  [[0,0],[.18,.08],[.34,.66],[.44,.95],[.56,.95],[.66,.66],[.82,.08],[1,0]].forEach(([stop,alpha]) => center.addColorStop(stop, `rgba(255,255,255,${alpha})`));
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
