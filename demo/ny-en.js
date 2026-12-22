(() => {
  const english=new URLSearchParams(location.search).get('lang')==='en';
  if(!english)return;
  document.documentElement.lang='en';
  const dictionary=window.NY_EN_DICTIONARY||{};
  const korean=/[가-힣]/;
  const keys=Object.keys(dictionary).filter(k=>k.length>=2).sort((a,b)=>b.length-a.length);
  const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const terms=new RegExp(keys.map(escape).join('|'),'g');
  const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const days={월:'Mon',화:'Tue',수:'Wed',목:'Thu',금:'Fri',토:'Sat',일:'Sun'};
  const initials=['G','KK','N','D','TT','R','M','B','PP','S','SS','','J','JJ','CH','K','T','P','H'];
  const medial=['a','ae','ya','yae','eo','e','yeo','ye','o','wa','wae','oe','yo','u','wo','we','wi','yu','eu','ui','i'];
  const finals=['','k','k','k','n','n','n','t','l','k','m','l','l','l','p','l','m','p','p','t','t','ng','t','t','k','t','p','t'];
  function romanize(s){return [...s].map(ch=>{let v=ch.charCodeAt(0)-0xac00;if(v<0||v>11171)return ch;return initials[Math.floor(v/588)].toLowerCase()+medial[Math.floor(v%588/28)]+finals[v%28]}).join('')}
  function nameLatin(s){return s.charAt(0).toUpperCase()+s.slice(1)}
  function tr(input,context){
    if(!input||!korean.test(input))return input;
    const trimmed=input.trim();
    if(context?.classList?.contains('hd2')&&days[trimmed])return days[trimmed];
    if(context?.classList?.contains('wn')&&trimmed==='정지')return 'Leveling';
    if(context?.classList?.contains('pl-b')){
      const short={'토양 진단':'Soil','경운·정지':'Tillage','변량 시비':'VRA Fert.','스마트 파종':'Seeding','생육 진단':'Crop Health','수확량':'Yield'};
      if(short[trimmed])return short[trimmed];
    }
    if(Object.hasOwn(dictionary,trimmed))return input.replace(trimmed,dictionary[trimmed]);
    if(/^([가-힣]{2,12})(시|군|구|도)$/.test(trimmed)){
      const m=trimmed.match(/^([가-힣]+)(시|군|구|도)$/);
      return nameLatin(romanize(m[1]))+({시:' City',군:' County',구:' District',도:' Province'}[m[2]]);
    }
    let s=input.replace(/(\d+(?:\.\d+)?)\s*만(?:\s*(호|건))?/g,(_,n,u)=>(Number(n)*10).toLocaleString('en-US',{maximumFractionDigits:1})+'k'+(u?u==='호'?' farms':' jobs':'' )).replace(/(\d{4})년\s*(\d{1,2})월\s*(\d{1,2})일(?:\s*\(([월화수목금토일])\))?/g,(_,y,m,d,w)=>months[Number(m)-1]+' '+d+', '+y+(w?' ('+days[w]+')':''))
      .replace(/(\d{1,2})월\s*(\d{1,2})일/g,(_,m,d)=>months[Number(m)-1]+' '+d)
      .replace(/(\d+(?:\.\d+)?)\s*(시간|분|초|년|일|주|개소|건|호|대|명|개|평|억원|억)(?![가-힣])/g,(_,n,k)=>n+' '+({시간:'h',분:'min',초:'s',년:'yr',일:'d',주:'wk',개소:'sites',건:'jobs',호:'farms',대:'units',명:'people',개:'items',평:'pyeong',억원:'KRW 100M',억:'×100M'}[k]))
      .replace(/([가-힣])○(?:○|\*)/g,(_,c)=>'Operator '+nameLatin(romanize(c)).charAt(0)+'**');
    s=s.replace(terms,(k,offset,full)=>{
      let t=dictionary[k]; if(!t)return ' ';
      const before=full[offset-1],after=full[offset+k.length];
      if(before&&/[A-Za-z0-9가-힣]/.test(before)&&/^[A-Za-z0-9]/.test(t))t=' '+t;
      if(after&&/[A-Za-z0-9가-힣]/.test(after)&&/[A-Za-z0-9]$/.test(t))t+=' ';
      return t;
    });
    s=s.replace(/(?<![가-힣])(벼|콩|밀|계|중|건|호|대|명|개|평)(?![가-힣])/g,k=>dictionary[k]||k);
    return s.replace(/ {2,}/g,' ');
  }
  const attributes=['aria-label','title','placeholder','alt','aria-valuetext'];
  function walk(node){
    if(node.nodeType===Node.TEXT_NODE){
      if(node.parentElement?.closest('script,style,textarea,input,pre,code'))return;
      const v=tr(node.nodeValue,node.parentElement);if(v!==node.nodeValue)node.nodeValue=v;return;
    }
    if(node.nodeType!==Node.ELEMENT_NODE)return;
    if(node.matches('script,style,textarea,pre,code'))return;
    for(const attribute of attributes){const v=node.getAttribute(attribute);if(v&&korean.test(v)){const next=tr(v);if(next!==v)node.setAttribute(attribute,next)}}
    for(const child of node.childNodes)walk(child);
  }
  let scheduled=false;
  const pending=new Set();
  const flush=()=>{scheduled=false;const batch=[...pending];pending.clear();for(const n of batch)if(n.isConnected)walk(n)};
  const schedule=n=>{pending.add(n);if(!scheduled){scheduled=true;queueMicrotask(flush)}};
  const observer=new MutationObserver(records=>{for(const r of records){
    if(r.type==='characterData')schedule(r.target);
    else if(r.type==='attributes')schedule(r.target);
    else for(const n of r.addedNodes)schedule(n);
  }});
  const init=()=>{document.title='NY AGRI | Farm Operations Platform (Demo)';const back=document.getElementById('ny-back');if(back){back.href='../en.html';back.textContent='Portfolio'};walk(document.body);observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attributes});};
  if(document.body)init();else document.addEventListener('DOMContentLoaded',init,{once:true});
})();
