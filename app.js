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

// Port the kiosk home screen's blue-white panels and red/blue edge washes.
const homeCanvas = document.querySelector('#home-motion');
const homeContext = homeCanvas.getContext('2d');
const homePanel = document.querySelector('#demo-panel');
const homeToggle = document.querySelector('#home-motion-toggle');
const homeArtwork = ['assets/home-left.svg', 'assets/home-right.svg'].map(src => {
  const image = new Image();
  image.src = src;
  image.addEventListener('load', () => drawHome(homeElapsed));
  return image;
});
const homeTint = document.createElement('canvas');
homeTint.width = 1512;
homeTint.height = 982;
const tintContext = homeTint.getContext('2d');
let homePaused = reducedMotion.matches;
let homeElapsed = 0;
let homeLastFrame;
let homeFrame;
let homeInView = true;
function drawHome(seconds) {
  const width = homeCanvas.width;
  const height = homeCanvas.height;
  homeContext.setTransform(width / 1512, 0, 0, height / 982, 0, 0);
  homeContext.fillStyle = '#fff';
  homeContext.fillRect(0, 0, 1512, 982);
  const drift = 22 * Math.sin(seconds * .60);
  if (homeArtwork[0].complete && homeArtwork[0].naturalWidth) homeContext.drawImage(homeArtwork[0], -24 + drift, -240, 810, 1460);
  if (homeArtwork[1].complete && homeArtwork[1].naturalWidth) {
    homeContext.save();
    homeContext.translate(1536 + drift, 1220);
    homeContext.rotate(Math.PI);
    homeContext.drawImage(homeArtwork[1], 0, 0, 810, 1460);
    homeContext.restore();
  }
  const swap = (1 - Math.cos(seconds * Math.PI / 3)) / 2;
  const red = [237, 28, 36], blue = [0, 48, 117];
  const color = mix => `rgb(${red.map((value, i) => Math.round(value * (1 - mix) + blue[i] * mix)).join(',')})`;
  for (let side = 0; side < 2; side++) {
    const mix = side ? 1 - swap : swap;
    tintContext.clearRect(0, 0, 1512, 982);
    tintContext.globalCompositeOperation = 'source-over';
    const tint = tintContext.createLinearGradient(0, 0, 0, 982);
    tint.addColorStop(0, color(mix));
    tint.addColorStop(1, color(1 - mix));
    tintContext.fillStyle = tint;
    tintContext.fillRect(0, 0, 1512, 982);
    tintContext.globalCompositeOperation = 'destination-in';
    const edge = tintContext.createLinearGradient(side ? 1512 : 0, 0, 756, 0);
    edge.addColorStop(0, 'rgba(255,255,255,.78)');
    edge.addColorStop(.65, 'rgba(255,255,255,.32)');
    edge.addColorStop(1, 'rgba(255,255,255,0)');
    tintContext.fillStyle = edge;
    tintContext.fillRect(0, 0, 1512, 982);
    homeContext.drawImage(homeTint, 0, 0);
  }
  const center = homeContext.createLinearGradient(0, 0, 1512, 0);
  [[0,0],[.14,.22],[.28,.55],[.38,.9],[.46,1],[.54,1],[.62,.9],[.72,.55],[.86,.22],[1,0]].forEach(([stop,alpha]) => center.addColorStop(stop, `rgba(255,255,255,${alpha})`));
  homeContext.fillStyle = center;
  homeContext.fillRect(0, 0, 1512, 982);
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
