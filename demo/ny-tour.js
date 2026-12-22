(() => {
  'use strict';
  const steps = [
    {target:'platform', title:'플랫폼 시연 시작',desc:'전국 농작업대행 현황으로 이동합니다.', route:{lv:'nation'}, hold:4200},
    {target:'region',title:'전남·광주 지역 선택',desc:'전국 지도에서 전남광주 지역의 운영 현황을 살펴봅니다.',route:{lv:'jeonnam'},hold:4300},
    {target:'county',title:'영암군 지도 선택',desc:'지도에서 참여 조합 6개소가 표시된 영암군을 선택합니다.',route:{lv:'demoa',m:'영암군'},hold:4300},
    {target:'tractor',title:'트랙터 실시간 장비 관제',desc:'가동 중인 트랙터의 상태, 작업 진행률 및 장비 데이터를 확인합니다.',after:'machine-close',hold:6500},
    {target:'site',title:'오늘의 시연회장 · 정밀농업 솔루션',desc:'NY B-01 조합의 정밀농업 시연 현장으로 이동합니다.',closeMachine:true,route:{lv:'site'},hold:4200},
    {target:'precision',title:'정밀농업 데이터 ON · 토양 진단',desc:'정밀농업 데이터 레이어를 켜고 토양 pH를 확인합니다.',route:{lv:'site',layer:'soil'},after:'soil',hold:5800},
    {target:'till',title:'경운·정지',desc:'작업 깊이와 필지별 경운 데이터를 확인합니다.',route:{lv:'site',layer:'till'},hold:4600},
    {target:'fert',title:'변량 시비',desc:'필지별 처방 및 시비량 데이터를 비교합니다.',route:{lv:'site',layer:'fert'},hold:4600},
    {target:'seed',title:'스마트 파종',desc:'파종 간격과 작업 품질 정보를 확인합니다.',route:{lv:'site',layer:'seed'},hold:4600},
    {target:'growth',title:'생육 진단',desc:'드론 영상 기반 생육 지표를 확인합니다.',route:{lv:'site',layer:'growth'},hold:4600},
    {target:'yield',title:'수확량',desc:'필지별 수확량 모니터링으로 시연을 마무리합니다.',route:{lv:'site',layer:'yield'},hold:5700}
  ];
  const panel=document.createElement('aside');
  panel.id='ny-tour-panel';panel.hidden=true;
  panel.setAttribute('aria-label','자동 플랫폼 시연');
  panel.innerHTML='<div class="nyt-head"><span>AUTO TOUR · NY AGRI</span><span class="nyt-count"></span></div><div class="nyt-title" role="status" aria-live="polite"></div><p class="nyt-desc"></p><div class="nyt-track" role="progressbar" aria-valuemin="0" aria-valuemax="11" aria-valuenow="0"><div class="nyt-progress"></div></div><div class="nyt-actions"><button type="button" class="nyt-pause">일시정지</button><button type="button" class="nyt-replay" hidden>다시 시작</button><button type="button" class="nyt-primary nyt-stop">종료</button></div>';
  document.body.append(panel);
  const reopen=document.createElement('button');reopen.id='ny-tour-reopen';reopen.type='button';reopen.textContent='▷ 자동 시연';reopen.hidden=true;document.body.append(reopen);
  const title=panel.querySelector('.nyt-title'), desc=panel.querySelector('.nyt-desc'), count=panel.querySelector('.nyt-count'), progress=panel.querySelector('.nyt-progress'), track=panel.querySelector('.nyt-track'), pauseButton=panel.querySelector('.nyt-pause'), replay=panel.querySelector('.nyt-replay'), stop=panel.querySelector('.nyt-stop');
  let serial=0, running=false, paused=false, highlighted=null;
  const router=()=>window.__nyTourRouter;
  const routeOK=expected=>{const r=router()?.currentRoute?.value;return r?.path==='/ops/nation'&&Object.entries(expected).every(([k,v])=>r.query[k]===v)};
  const visible=el=>el&&el.isConnected&&el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden'&&getComputedStyle(el).display!=='none';
  const target=name=>[...document.querySelectorAll('[data-ny-tour-target="'+name+'"]')].find(visible);
  const delay=ms=>new Promise(r=>setTimeout(r,ms));
  function ensure(id){if(id!==serial||!running)throw new Error('stopped')}
  async function wait(ms,id){let remaining=ms;while(remaining>0){ensure(id);if(paused){await delay(100);continue}const tick=Math.min(100,remaining);await delay(tick);if(!paused)remaining-=tick;}ensure(id)}
  async function until(test,id,timeout=12500){let elapsed=0;while(elapsed<timeout){ensure(id);if(paused){await delay(100);continue}let value=test();if(value)return value;await delay(100);elapsed+=100;}throw new Error('시연 화면을 불러오지 못했습니다.')}
  function clearFocus(){highlighted?.classList.remove('ny-tour-focus');highlighted=null}
  async function click(name,id){const el=await until(()=>target(name),id);clearFocus();highlighted=el;el.classList.add('ny-tour-focus');await wait(650,id);ensure(id);if(typeof el.__nyTourActivate==='function')el.__nyTourActivate();else el.click();await wait(250,id);clearFocus()}
  function setPaused(value){if(!running)return;paused=value;pauseButton.textContent=paused?'계속 재생':'일시정지';panel.dataset.paused=String(paused);if(paused)clearFocus()}
  const updateLauncher=()=>{const onLanding=router()?.currentRoute?.value?.path==='/';reopen.hidden=running||!panel.hidden||onLanding||!router();};
  setInterval(updateLauncher,700);
  function finish(message,detail,failed=false){running=false;paused=false;clearFocus();title.textContent=message;desc.textContent=detail;pauseButton.hidden=true;replay.hidden=false;stop.textContent='닫기';if(!failed){count.textContent='완료';progress.style.width='100%';track.setAttribute('aria-valuenow','11')}}
  async function start(){
    const id=++serial;running=true;paused=false;clearFocus();
    panel.hidden=false;reopen.hidden=true;pauseButton.hidden=false;pauseButton.textContent='일시정지';replay.hidden=true;stop.textContent='종료';count.textContent='시작 준비';title.textContent='자동 시연을 준비합니다';desc.textContent='단계별 안내에 따라 화면이 자동으로 전환됩니다.';progress.style.width='0%';track.setAttribute('aria-valuenow','0');
    try{
      await until(()=>router(),id);
      if(router().currentRoute.value.path!=='/')await router().replace({path:'/'});
      await until(()=>target('platform'),id);
      // Landing CTA has its own entrance animation.
      await wait(850,id);
      for(let i=0;i<steps.length;i++){
        const s=steps[i];ensure(id);
        count.textContent=(i+1)+' / '+steps.length;title.textContent=s.title;desc.textContent=s.desc;progress.style.width=((i+1)/steps.length*100)+'%';track.setAttribute('aria-valuenow',String(i+1));
        if(s.closeMachine&&target('machine-close'))await click('machine-close',id);
        if(s.target==='precision'&&target('precision')?.getAttribute('aria-checked')==='true'){if(!routeOK(s.route))await click('soil',id)}else await click(s.target,id);
        if(s.route)await until(()=>routeOK(s.route),id);
        if(s.after)await until(()=>target(s.after),id);
        await wait(s.hold,id);
      }
      ensure(id);finish('자동 시연 완료','이제 수확량 화면에서 다른 데이터와 기능을 직접 체험하실 수 있습니다.');
    }catch(e){if(id===serial&&running)finish('시연이 중단되었습니다',e.message+' 다시 시작하거나 직접 체험을 이어가세요.',true);}
  }
  function end(){++serial;running=false;paused=false;clearFocus();panel.hidden=true;updateLauncher()}
  window.addEventListener('ny-tour-start',start);
  reopen.addEventListener('click',start);replay.addEventListener('click',start);pauseButton.addEventListener('click',()=>setPaused(!paused));stop.addEventListener('click',end);
  // Manual pointer interaction pauses the tour, leaving the visitor in control.
  document.addEventListener('pointerdown',e=>{if(running&&e.isTrusted&&!panel.contains(e.target)&&!e.target.closest('.ny-auto-cta'))setPaused(true)},true);
  window.addEventListener('keydown',e=>{if(e.key==='Escape'&&running){e.preventDefault();end()}},true);
})();
