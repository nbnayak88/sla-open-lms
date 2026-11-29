(() => {
 const data = JSON.parse(document.getElementById('sector-data').textContent);
 const {id, story, activity, question, correct, distractor, reason, now, future, join, start, draw} = data;
 const get = id => document.getElementById(id);
 const key = 'successlabs-wow-v1';
 const stamp = 'A:' + id;
 const steps = [
  ['Spot it', story, activity, [[correct,'You found it! ' + reason],[distractor,'Try again. ' + reason]], question],
  ['Meet a helper', now, 'Point to a place you might see this job. Tell a grown-up what the helper does.'],
  ['Imagine tomorrow', future, 'What would make this idea useful? Tell a grown-up one thing you would try.'],
  ['Join a team', join, 'Pretend you are on the team. Show one thing you could do to help.', [['I’ll try joining','You can learn a job and help a team do good work.']]],
  ['Start a team', start, 'Think of someone who has this problem. Ask what could help before you build anything.', [['I’ll try starting','A new idea can grow into a team. It may create jobs as it grows.']]],
  ['Choose what to try', 'You can join a team or start one. Both can help people. You can change your mind as you grow.', draw, [
   ['Join a team','Draw yourself helping a team that already does this work.'],
   ['Start a team','Draw your idea and one person who could help you try it.'],
   ['Keep exploring','Draw a question you want to ask a grown-up about this work.']
  ]]
 ];
 let position = 0;
 const picked = new Map();
 const seen = new Set();
 let completedHere = false;
 function hasStamp() {
  try { return (JSON.parse(localStorage.getItem(key))?.stamps || []).includes(stamp); } catch { return completedHere; }
 }
 function saveStamp() {
  completedHere = true;
  try {
   const saved = JSON.parse(localStorage.getItem(key)) || {};
   const stamps = new Set(Array.isArray(saved.stamps) ? saved.stamps : []);
   stamps.add(stamp);
   localStorage.setItem(key, JSON.stringify({...saved,stamps:[...stamps]}));
  } catch {}
 }
 const nav = steps.map(([title], i) => {
  const button = document.createElement('button');
  button.textContent = title;
  button.onclick = () => show(i,true);
  get('chapters').append(button);
  return button;
 });
 function show(i, focus = false) {
  position = i;
  seen.add(i);
  const [title, text, action, options, questionText] = steps[i];
  get('step').textContent = (i + 1) + ' of ' + steps.length;
  get('heading').textContent = title;
  get('story').textContent = text;
  get('activity').textContent = action;
  get('question').textContent = questionText || '';
  get('feedback').textContent = '';
  get('choices').replaceChildren(...(options || []).map(([label, reply], index) => {
   const button = document.createElement('button');
   button.textContent = label;
   button.setAttribute('aria-pressed',String(picked.get(i) === index));
   button.onclick = () => {
    picked.set(i,index);
    [...get('choices').children].forEach((choice,n) => choice.setAttribute('aria-pressed',String(n === index)));
    get('feedback').textContent = reply;
   };
   if (picked.get(i) === index) get('feedback').textContent = reply;
   return button;
  }));
  nav.forEach((button,n) => {
   if (i === n) button.setAttribute('aria-current','step');
   else button.removeAttribute('aria-current');
  });
  get('previous').disabled = i === 0;
  get('next').hidden = i === steps.length - 1;
  get('finish').hidden = i !== steps.length - 1;
  get('finish').disabled = hasStamp();
  get('finish').textContent = hasStamp() ? '★ Stamp earned' : 'Finish & earn a stamp';
  get('restart').hidden = i !== steps.length - 1;
  get('status').textContent = '';
  if (focus) {
   get('heading').focus({preventScroll:true});
   if (window.scrollY > 0) window.scrollTo(0,0);
  }
 }
 get('previous').onclick = () => show(position - 1,true);
 get('next').onclick = () => show(position + 1,true);
 get('restart').onclick = () => { seen.clear(); picked.clear(); show(0,true); };
 get('finish').onclick = () => {
  if (seen.size < steps.length) {
   get('status').textContent = 'Visit each stop first. Choose a stop on the tour map.';
   return;
  }
  if (!picked.has(steps.length - 1)) {
   get('status').textContent = 'Choose what you’d like to try first.';
   return;
  }
  saveStamp();
  document.dispatchEvent(new Event('wow:stamp-earned'));
  get('finish').textContent = '★ Stamp earned';
  get('finish').disabled = true;
  get('status').textContent = 'You explored this world! Pick another world when you’re ready.';
 };
 show(0);
})();

const readingBar = document.getElementById('reading');
let readingFrame = 0;
function updateReading() {
 if (readingFrame) return;
 readingFrame = requestAnimationFrame(() => {
  readingFrame = 0;
  const page = document.scrollingElement;
  const range = page.scrollHeight - page.clientHeight;
  readingBar.style.width = (range > 0 ? Math.min(100,Math.max(0,page.scrollTop / range * 100)) : 0) + '%';
 });
}
addEventListener('scroll',updateReading,{passive:true});
addEventListener('resize',updateReading);
new ResizeObserver(updateReading).observe(document.body);
updateReading();

document.getElementById("academy-logo").src = "https://raw.githubusercontent.com/nbnayak88/sla-branding/main/assets/logos/sla-logo-aspirational.png";
