(() => {
 const css = document.createElement('style');
 css.textContent = `
 .wow-earned{display:block;color:#205444;font-size:.84rem;font-weight:700}
 .wow-rewards{margin:12px 0;padding:14px;border:1px solid #b6dfda;border-radius:14px;background:#e2fcfa;color:#153b34}
 .wow-rewards form{display:flex;align-items:end;flex-wrap:wrap;gap:10px;margin-top:10px}
 .wow-rewards label{display:grid;gap:4px;flex:1 1 160px;font-size:.85rem}
 .wow-rewards input{width:100%;min-height:44px;background:white;color:#153b34;border:1px solid #76a49e;border-radius:8px;padding:6px 9px}
 .wow-rewards summary{cursor:pointer;font-weight:700}
 .wow-confetti{position:fixed;inset:0;pointer-events:none;z-index:2147483647;overflow:hidden}
 .wow-confetti i{position:absolute;top:-14px;width:9px;height:13px;background:var(--colour);animation:wow-fall 1.8s var(--delay) ease-in both}
 @keyframes wow-fall{to{transform:translate(var(--drift),105vh) rotate(620deg);opacity:.45}}
 `;
 document.head.append(css);
 const trackNames = {A:'Little Explorers',B:'Curious Learners',C:'Young Seekers',D:'Teen Achievers',SAP:'I AM SAP'};
 const escape = value => value.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
 function svg(name, group, scope, label, badge) {
  const width = badge ? 760 : 1100;
  const height = badge ? 540 : 690;
  const date = new Intl.DateTimeFormat('en-IN',{dateStyle:'long'}).format(new Date());
  const fitted = (value, limit) => value.length > limit ? value.slice(0,limit-1)+'…' : value;
  const text = (y,size,value,weight=400) => `<text x="${width/2}" y="${y}" font-family="system-ui,sans-serif" text-anchor="middle" font-size="${size}" font-weight="${weight}" fill="#173b34">${escape(value)}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs><linearGradient id="teal"><stop stop-color="#53C5C5"/><stop offset="1" stop-color="#E2FCFA"/></linearGradient></defs>
  <rect width="100%" height="100%" rx="30" fill="url(#teal)"/><rect x="22" y="22" width="${width-44}" height="${height-44}" rx="22" fill="#fff" stroke="#2c736c" stroke-width="2"/>
  <circle cx="${width/2}" cy="98" r="36" fill="#e2fcfa" stroke="#2c736c" stroke-width="2"/>
  ${text(111,32,'★',700)}${text(171,18,'SUCCESSLABS ACADEMY',700)}
  ${text(227,badge?34:48,badge?'WOW Explorer Badge':'WOW Completion Certificate',700)}
  ${text(269,21,label)}
  ${text(328,Math.min(43,Math.floor((width-100)/(Math.max(name.length,1)*.66))),name,700)}
  ${text(370,20,'Class / cohort · '+fitted(group,44))}
  ${text(414,22,fitted(scope,68),700)}
  ${text(453,17,'Generated on '+date+' · Based on this device’s WOW Passport')}
  ${badge?'':text(568,18,'Architecting experiences for a better world.')}
  </svg>`;
 }
 function download(markup, filename) {
  const url = URL.createObjectURL(new Blob([markup],{type:'image/svg+xml;charset=utf-8'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url),1000);
 }
 function makePanel(host, label, scope, open = false) {
  host.replaceChildren();
  const box = document.createElement('details');
  box.className = 'wow-rewards';
  box.open = open;
  box.innerHTML = '<summary>Make a badge or certificate</summary><form><label>Your name<input required maxlength="64" autocomplete="off"></label><label>Class / cohort<input required maxlength="44" autocomplete="off"></label><button class="button secondary" type="submit" value="badge">Download badge</button><button class="button" type="submit" value="certificate">Download certificate</button></form><p class="hint">Your name and class stay in this browser tab. Downloads reflect your completed WOW activity.</p>';
  const form = box.querySelector('form');
  form.addEventListener('submit',event=>{
   event.preventDefault();
   const [person,group] = form.querySelectorAll('input');
   const empty = [person,group].find(input=>!input.value.trim());
   if (empty) { empty.value = ''; empty.reportValidity(); return; }
   const badge = event.submitter?.value === 'badge';
   download(svg(person.value.trim(),group.value.trim(),scope,label,badge),badge?'wow-explorer-badge.svg':'wow-completion-certificate.svg');
  });
  host.append(box);
 }
 function celebrate() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const layer = document.createElement('div');
  layer.className = 'wow-confetti';
  layer.setAttribute('aria-hidden','true');
  const colours = ['#53c5c5','#82ba39','#f2c74c','#7e66a8','#266a64'];
  for(let i=0;i<48;i++){
   const bit=document.createElement('i');
   bit.style.left=(i*37%101)+'%';
   bit.style.setProperty('--colour',colours[i%colours.length]);
   bit.style.setProperty('--delay',(i%9)*35+'ms');
   bit.style.setProperty('--drift',((i%11)-5)*13+'px');
   layer.append(bit);
  }
  document.body.append(layer);
  setTimeout(()=>layer.remove(),2250);
 }
 const dashboard = document.getElementById('passport-rewards');
 const tour = document.getElementById('tour-rewards');
 if (dashboard) {
  const refresh = () => {
   const passport = document.getElementById('passport');
   const {rewardTrack,rewardCount,rewardTotal} = passport.dataset;
   const scope = rewardCount+' of '+rewardTotal+' sector tours completed';
   if (dashboard.dataset.state === rewardTrack+':'+scope) return;
   dashboard.dataset.state = rewardTrack+':'+scope;
   if (Number(rewardCount)>0) makePanel(dashboard,trackNames[rewardTrack],scope);
   else dashboard.replaceChildren();
  };
  new MutationObserver(refresh).observe(document.getElementById('passport'),{attributes:true});
  refresh();
 }
 if (tour) {
  const data = JSON.parse(document.getElementById('sector-data').textContent);
  const track = data.track || tour.dataset.track;
  const scope = (document.querySelector('h1').textContent.trim().replace(/^\S+\s+/,''))+' tour completed';
  const refresh = () => {
   if (tour.childElementCount) return;
   let stamps = [];
   try { stamps = JSON.parse(localStorage.getItem('successlabs-wow-v1'))?.stamps || []; } catch {}
   if (stamps.includes(track+':'+data.id)) makePanel(tour,trackNames[track],scope);
  };
  document.addEventListener('wow:stamp-earned',() => {
   makePanel(tour,trackNames[track],scope,true);
   celebrate();
  });
  refresh();
 }
})();
