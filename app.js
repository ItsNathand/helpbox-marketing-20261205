const stages=[{glyph:'✳',kicker:'WELCOME TO HELPBOX',title:'How can we help?',text:'Select an option to explore the concept.',button:'Begin preview',progress:'Welcome'},{glyph:'▤',kicker:'RESERVATION PREVIEW',title:'Present your reservation.',text:'Scan a reservation to present your travel details.',button:'Continue',progress:'Reservation preview'},{glyph:'◎',kicker:'AGENT VIEW PREVIEW',title:'Speak with an agent.',text:'Discuss your journey with an agent.',button:'Restart preview',progress:'Agent view preview'}];let current=0;const tabs=[...document.querySelectorAll('[data-stage]')];function setStage(index){current=index;const stage=stages[index];tabs.forEach((tab,i)=>{tab.classList.toggle('active',i===index);tab.setAttribute('aria-selected',String(i===index));tab.tabIndex=i===index?0:-1});document.querySelector('#demo-panel').setAttribute('aria-labelledby',tabs[index].id);['glyph','kicker','title','text','progress'].forEach(key=>document.querySelector('#demo-'+key).textContent=stage[key]);document.querySelector('#demo-next').textContent=stage.button;document.querySelector('#demo-ticket').hidden=index!==1}tabs.forEach((tab,i)=>{tab.addEventListener('click',()=>setStage(i));tab.addEventListener('keydown',event=>{let next;if(event.key==='ArrowRight'||event.key==='ArrowDown')next=(i+1)%3;if(event.key==='ArrowLeft'||event.key==='ArrowUp')next=(i+2)%3;if(event.key==='Home')next=0;if(event.key==='End')next=2;if(next!==undefined){event.preventDefault();setStage(next);tabs[next].focus()}})});document.querySelector('#demo-next').addEventListener('click',()=>setStage((current+1)%3));document.querySelector('#year').textContent=new Date().getFullYear();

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
