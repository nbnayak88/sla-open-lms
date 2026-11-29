(() => {
 const get = id => document.getElementById(id);
 const data = JSON.parse(get('sector-data').textContent);
 const storageKey = 'successlabs-wow-v1';
 const stamp = 'B:' + data.id;
 const stops = [
  ['Meet the challenge', data.problem, 'Tell someone what problem the team needs to solve.'],
  ['Meet the people', data.jobs, 'Choose a job and name one thing that person needs to know.'],
  ['Build the chain', 'Put the four actions in the order they happen.', data.activity],
  ['Test a clue', data.question, 'Pick an answer and explain your thinking.'],
  ['Imagine tomorrow', data.future, 'Add this future idea to your map. Point to what it might change.'],
  ['Choose how to help', 'You could join a team, start a team, or keep exploring. Every choice can help you learn.', 'Tell someone which path you would try and what you want to find out.']
 ];
 const order = [2,0,3,1];
 let position = 0;
 let chain = [];
 let answer = null;
 let path = null;
 let savedHere = false;
 const visited = new Set();
 const nav = stops.map(([name], i) => {
  const button = makeButton(name, () => show(i,true));
  get('chapters').append(button);
  return button;
 });
 function makeButton(text, handler, pressed) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = text;
  button.onclick = handler;
  if (pressed !== undefined) button.setAttribute('aria-pressed',String(pressed));
  return button;
 }
 function hasStamp() {
  try { return savedHere || (JSON.parse(localStorage.getItem(storageKey))?.stamps || []).includes(stamp); }
  catch { return savedHere; }
 }
 function saveStamp() {
  savedHere = true;
  try {
   const saved = JSON.parse(localStorage.getItem(storageKey)) || {};
   const stamps = new Set(Array.isArray(saved.stamps) ? saved.stamps : []);
   stamps.add(stamp);
   localStorage.setItem(storageKey,JSON.stringify({...saved,stamps:[...stamps]}));
  } catch {}
 }
 function paintChain() {
  const list = get('chain');
  list.replaceChildren();
  chain.forEach(i => {
   const item = document.createElement('li');
   item.textContent = data.chain[i];
   list.append(item);
  });
  get('choices').replaceChildren(...order.map(i => {
   const button = makeButton(data.chain[i], () => {
    if (i !== chain.length) {
     get('feedback').textContent = 'Think about what needs to happen first. Try another action.';
     return;
    }
    chain.push(i);
    paintChain();
    get('feedback').textContent = chain.length === order.length ? 'You built the whole chain. What would change if a step were skipped?' : 'That fits. What comes next?';
    get('choices').querySelector('button:not(:disabled)')?.focus();
   });
   button.disabled = chain.includes(i);
   return button;
  }));
 }
 function paintOptions(options, selection, onPick) {
  get('choices').replaceChildren(...options.map(([label, reply],i) => makeButton(label, () => {
   onPick(i);
   [...get('choices').children].forEach((button,n) => button.setAttribute('aria-pressed',String(n === i)));
   get('feedback').textContent = reply;
  },selection === i)));
  if (selection !== null) get('feedback').textContent = options[selection][1];
 }
 function show(i, focus = false) {
  position = i;
  visited.add(i);
  const [heading,story,activity] = stops[i];
  get('heading').textContent = heading;
  get('step').textContent = (i + 1) + ' of ' + stops.length;
  get('story').textContent = story;
  get('activity').textContent = activity;
  get('feedback').textContent = '';
  get('status').textContent = '';
  get('choices').replaceChildren();
  get('chain').hidden = i !== 2;
  if (i === 2) {
   paintChain();
   if (chain.length === order.length) get('feedback').textContent = 'Your chain is complete.';
  }
  if (i === 3) {
   const choices = [[data.correct,'You found the clue! ' + data.reason],
    [data.distractor,'Try again. ' + data.reason]];
   if (data.swap) choices.reverse();
   paintOptions(choices,answer,n => {answer = n;});
  }
  if (i === 5) {
   paintOptions([['Join a team',data.join],['Start a team',data.start],
     ['Keep exploring','Write or draw a question you would ask someone who does this work.']],path,n => {path = n;});
  }
  nav.forEach((button,n) => {
   if (i === n) button.setAttribute('aria-current','step');
   else button.removeAttribute('aria-current');
  });
  const last = i === stops.length - 1;
  get('previous').disabled = i === 0;
  get('next').hidden = last;
  get('finish').hidden = !last;
  get('restart').hidden = !last;
  get('finish').disabled = hasStamp();
  get('finish').textContent = hasStamp() ? '★ Stamp earned' : 'Finish & earn a stamp';
  if (focus) {
   get('heading').focus({preventScroll:true});
   if (window.scrollY > 0) window.scrollTo(0,0);
  }
 }
 get('previous').onclick = () => show(position - 1,true);
 get('next').onclick = () => show(position + 1,true);
 get('restart').onclick = () => { visited.clear(); chain = []; answer = null; path = null; show(0,true); };
 get('finish').onclick = () => {
  if (visited.size < stops.length) {
   get('status').textContent = 'Visit all six stops first.';
  } else if (chain.length !== data.chain.length) {
   get('status').textContent = 'Finish the puzzle at Build the chain first.';
  } else if (path === null) {
   get('status').textContent = 'Pick how you’d like to help, or choose Keep exploring.';
  } else {
   saveStamp();
  document.dispatchEvent(new Event('wow:stamp-earned'));
   get('finish').textContent = '★ Stamp earned';
   get('finish').disabled = true;
   get('status').textContent = 'You earned a Curious Learners stamp! Choose another world when you’re ready.';
   get('status').focus();
  }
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
