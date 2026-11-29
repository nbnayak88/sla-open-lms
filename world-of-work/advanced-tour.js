(() => {
 const get = id => document.getElementById(id);
 const {track,id,stops} = JSON.parse(get('sector-data').textContent);
 const key = 'successlabs-wow-v1';
 const stamp = track + ':' + id;
 const visited = new Set();
 const answers = new Map();
 let index = 0;
 let completedHere = false;
 function savedStamps() {
  try {
   const saved = JSON.parse(localStorage.getItem(key)) || {};
   return {saved, stamps:new Set(Array.isArray(saved.stamps) ? saved.stamps : [])};
  } catch { return {saved:{},stamps:new Set()}; }
 }
 function hasStamp() { return completedHere || savedStamps().stamps.has(stamp); }
 function button(text, action) {
  const node = document.createElement('button');
  node.type = 'button';
  node.textContent = text;
  node.onclick = action;
  return node;
 }
 const nav = stops.map(([title],i) => {
  const node = button(title,() => show(i,true));
  get('chapters').append(node);
  return node;
 });
 function show(i, moveFocus = false) {
  index = i;
  visited.add(i);
  const [title, story, task, choices] = stops[i];
  get('step').textContent = (i + 1) + ' of ' + stops.length;
  get('heading').textContent = title;
  get('story').textContent = story;
  get('activity').textContent = task;
  get('bridge').hidden = title !== 'Ask someone about SAP';
  get('status').textContent = '';
  const selected = answers.get(i);
  get('feedback').textContent = selected === undefined ? '' : choices[selected][1];
  get('choices').replaceChildren(...(choices || []).map(([label, reply],n) => {
   const choice = button(label,() => {
    answers.set(i,n);
    [...get('choices').children].forEach((item,j) => item.setAttribute('aria-pressed',String(j===n)));
    get('feedback').textContent = reply;
   });
   choice.setAttribute('aria-pressed',String(selected===n));
   return choice;
  }));
  nav.forEach((item,n) => {
   if (i===n) item.setAttribute('aria-current','step');
   else item.removeAttribute('aria-current');
  });
  const last = i===stops.length-1;
  get('previous').disabled = i===0;
  get('next').hidden = last;
  get('finish').hidden = !last;
  get('restart').hidden = !last;
  get('finish').disabled = hasStamp();
  get('finish').textContent = hasStamp() ? '★ Stamp earned' : 'Finish & earn a stamp';
  if (moveFocus) {
   get('heading').focus({preventScroll:true});
   if (window.scrollY) window.scrollTo(0,0);
  }
 }
 get('next').onclick = () => show(index+1,true);
 get('previous').onclick = () => show(index-1,true);
 get('restart').onclick = () => {visited.clear();answers.clear();show(0,true);};
 get('finish').onclick = () => {
  const status = get('status');
  const missing = stops.findIndex((stop,i) => !visited.has(i) || (stop[3] && !answers.has(i)));
  if (missing >= 0) {
   status.textContent = 'Visit and complete the choices at “' + stops[missing][0] + '” before finishing.';
   return;
  }
  completedHere = true;
  const {saved,stamps} = savedStamps();
  stamps.add(stamp);
  try { localStorage.setItem(key,JSON.stringify({...saved,stamps:[...stamps]})); } catch {}
  get('finish').disabled = true;
  get('finish').textContent = '★ Stamp earned';
  status.textContent = 'Your stamp is ready. Return to the dashboard to choose another sector.';
  status.focus();
  document.dispatchEvent(new Event('wow:stamp-earned'));
 };
 show(0);
 let frame = 0;
 function reading() {
  if (frame) return;
  frame = requestAnimationFrame(() => {
   frame = 0;
   const doc = document.scrollingElement;
   const range = doc.scrollHeight - doc.clientHeight;
   get('reading').style.width = (range > 0 ? Math.min(100,Math.max(0,doc.scrollTop / range * 100)) : 0) + '%';
  });
 }
 addEventListener('scroll',reading,{passive:true});
 addEventListener('resize',reading);
 new ResizeObserver(reading).observe(document.body);
 reading();
})();
