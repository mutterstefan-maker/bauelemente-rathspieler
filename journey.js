
(() => {
  const match = window.matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = window.matchMedia('(max-width: 850px)');
  const scenes = [...document.querySelectorAll('.journey')].map(section => ({
    section, track: section.querySelector('.journey-track'),
    visual: section.querySelector('.journey-visual'),
    stage: section.querySelector('.journey-stage'),
    count: section.querySelector('.scene-count')
  }));
  const windowScene = document.querySelector('.season-visual');
  if (!windowScene) return;
  const particles = windowScene.querySelector('.weather-particles');
  const seasonNames = {spring:'Frühling',summer:'Sommer',autumn:'Herbst',winter:'Winter'};
  const getSeason = () => {
    const m = Number(new Intl.DateTimeFormat('de-DE',{month:'numeric',timeZone:'Europe/Berlin'}).format(new Date()));
    return m <= 2 || m === 12 ? 'winter' : m <= 5 ? 'spring' : m <= 8 ? 'summer' : 'autumn';
  };
  const seasonButtons = [...document.querySelectorAll('[data-season]')];
  let selectedSeason = 'auto';
  function selectSeason(selection) {
    selectedSeason = selection;
    const season = selection === 'auto' ? getSeason() : selection;
    windowScene.dataset.currentSeason = season;
    document.getElementById('season-name').textContent = seasonNames[season] + (selection === 'auto' ? ' · automatisch' : ' · Vorschau');
    seasonButtons.forEach(b => b.setAttribute('aria-pressed',String(b.dataset.season === selection)));
    particles.replaceChildren();
    if (season === 'summer' || match.matches) return;
    // Deterministic placement, avoiding unnecessary random work on scroll.
    let seed = 7463;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    const count = season === 'winter' ? 45 : 23;
    const fragment = document.createDocumentFragment();
    for(let i=0;i<count;i++){
      const flake = document.createElement('span');
      flake.style.setProperty('--x',(rnd()*100).toFixed(2)+'%');
      flake.style.setProperty('--size',(season==='winter'? 2+rnd()*4: 5+rnd()*7).toFixed(1)+'px');
      flake.style.setProperty('--opacity',(.35+rnd()*.6).toFixed(2));
      const dur = 5+rnd()*9;
      flake.style.setProperty('--duration',dur.toFixed(2)+'s');
      flake.style.setProperty('--delay',(-rnd()*dur).toFixed(2)+'s');
      flake.style.setProperty('--drift',(-45+rnd()*90).toFixed(1)+'px');
      fragment.appendChild(flake);
    }
    particles.appendChild(fragment);
  }
  seasonButtons.forEach(b=>b.addEventListener('click',event=>{
    selectSeason(b.dataset.season);
    if (narrow.matches && event.isTrusted) {
      const area=windowScene.closest('.journey-track');
      const top=document.querySelector('.header').getBoundingClientRect().bottom;
      window.scrollTo({top:area.getBoundingClientRect().top+scrollY-top+Math.max(0,area.offsetHeight-windowScene.offsetHeight),behavior:match.matches?'instant':'smooth'});
    }
  }));
  selectSeason('auto');
  // If a visitor leaves the page open across a season change, refresh on return.
  document.addEventListener('visibilitychange',()=>{if(!document.hidden && selectedSeason==='auto' && windowScene.dataset.currentSeason!==getSeason())selectSeason('auto')});
  const clamp = v=>Math.max(0,Math.min(1,v));
  const smooth = v=>{v=clamp(v);return v*v*(3-2*v)};
  const finish = (p,a,b)=>smooth((p-a)/(b-a));
  let scheduled=false;
  const options = [...document.querySelectorAll('.material-option')];
  const materialName = document.querySelector('.material-name');
  const captions=['Holz','Steinoptik','Vinyloptik'];
  function update(){
    scheduled=false;
    const top = document.querySelector('.header').getBoundingClientRect().bottom;
    for(const scene of scenes){
      const {section,track,visual,stage,count}=scene;
      const area=narrow.matches?track:section;
      const active=narrow.matches?visual:stage;
      const rect=area.getBoundingClientRect();
      let p=match.matches?1:clamp((top-rect.top)/Math.max(1,area.offsetHeight-active.offsetHeight));
      const vrect=visual.getBoundingClientRect();
      visual.classList.toggle('scene-visible',vrect.bottom>top && vrect.top<innerHeight);
      visual.style.setProperty('--p',p.toFixed(4));
      count.textContent=Math.round(p*100)+'%';
      if(section.id==='fenster'){
        visual.style.setProperty('--shutter',(-103*finish(p,.04,.79)).toFixed(2)+'%');
        visual.querySelector('.scene-instruction').textContent=p>.8?'Der Blick ist frei · weiter scrollen':'Scrollen · Rollo öffnen';
      }else if(section.id==='tueren'){
        const open=finish(p,.10,.65), walk=finish(p,.60,1);
        visual.style.setProperty('--door-angle',(-104*open).toFixed(2)+'deg');
        visual.style.setProperty('--approach',(1+.07*finish(p,0,.24)+.70*walk).toFixed(4));
        visual.style.setProperty('--hall-zoom',(1+.05*walk).toFixed(4));
        visual.style.setProperty('--door-glow',(.87*(1-open)).toFixed(3));
        visual.querySelector('.scene-instruction').textContent=p>.65?'Eintreten · weiter zum Boden':'Scrollen · Tür öffnen';
      }else{
        const q=match.matches?0:p;
        const stone=finish(q,.21,.49),vinyl=finish(q,.62,.9);
        visual.style.setProperty('--stone',stone.toFixed(3));
        visual.style.setProperty('--vinyl',vinyl.toFixed(3));
        const activeMaterial=vinyl>.5?2:stone>.5?1:0;
        materialName.textContent=captions[activeMaterial];
        options.forEach((element,i)=>element.classList.toggle('is-current',i===activeMaterial));
      }
    }
  }
  function queue(){if(!scheduled){scheduled=true;requestAnimationFrame(update)}}
  addEventListener('scroll',queue,{passive:true});
  addEventListener('resize',queue,{passive:true});
  match.addEventListener?.('change',()=>{selectSeason(selectedSeason);queue()});
  narrow.addEventListener?.('change',queue);
  update();
})();
