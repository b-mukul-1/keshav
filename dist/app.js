const zoom = document.querySelector('#zoom');
const drawing = document.querySelector('#drawing');
const level = document.querySelector('#level');
zoom.addEventListener('input', () => {
  level.value = zoom.value + '%';
  drawing.style.width = zoom.value + '%';
  drawing.style.height = zoom.value + '%';
});
const notes = document.querySelector('#plots');
const status = document.querySelector('#status');
const storageKey = 'prebola-keshav-kunj-plot-notes';
try { notes.value = localStorage.getItem(storageKey) || ''; } catch {}
document.querySelector('#notes').addEventListener('submit', event => {
  event.preventDefault();
  try {
    localStorage.setItem(storageKey, notes.value);
    status.textContent = 'Saved on this device.';
  } catch {
    status.textContent = 'Browser storage is unavailable. You can download your notes instead.';
  }
});
document.querySelector('#download').addEventListener('click', () => {
  if (!notes.value.trim() && !shortlist.size) {
    status.textContent = 'Enter a plot reference or note first.';
    return;
  }
  const file = new Blob(['Keshav Kunj 2 — Plot notes\n\n', [...shortlist].map(id => id + ' · ' + plots.get(id).area.toFixed(2) + ' m²').join('\n'), '\n\n', notes.value], { type: 'text/plain' });
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'keshav-kunj-2-plot-notes.txt';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

const ns = 'http://www.w3.org/2000/svg';
function svg(tag, attrs, value) {
  const node = document.createElementNS(ns, tag);
  for (const [key, attr] of Object.entries(attrs)) node.setAttribute(key, attr);
  if (value) node.textContent = value;
  return node;
}
function block(x, y, width, height, fill, label) {
  drawing.append(svg('rect', {x,y,width,height,fill,rx:3}));
  if (label) drawing.append(svg('text', {x:x+width/2,y:y+height/2,'text-anchor':'middle',fill:'#294536','font-size':10}, label));
}
block(65,183,590,281,'#b6c3b3');
block(269,124,386,797,'#bac8b9');
block(318,356,114,360,'#e9e8de','Outside project');
block(289,222,141,102,'#8caf84','Green 1');
block(380,124,114,70,'#d9c2a0','Commercial');
block(432,359,10,350,'#8caf84');
block(412,806,214,114,'#a6ba98','Community facility');
block(321,760,88,160,'#e9e8de','Outside project');
block(67,385,201,29,'#f1eee4','Internal road');
block(493,124,27,590,'#f1eee4');
block(271,716,382,27,'#f1eee4','Internal road');
block(268,125,19,261,'#f1eee4');
block(118,185,32,199,'#f1eee4');
block(629,125,26,591,'#f1eee4');
drawing.append(svg('text',{x:450,y:117,'text-anchor':'middle',fill:'#294536','font-size':11},'Existing revenue road'));
const plots = new Map();
const refs = document.querySelector('#refs');
function plot(id,x,y,width,height,area) {
  const element = svg('g',{class:'plot',tabindex:0,role:'button','aria-label':'Plot reference '+id,'aria-pressed':'false'});
  element.append(svg('rect',{x,y,width,height,rx:1}),svg('text',{x:x+width/2,y:y+height/2+3},id));
  drawing.append(element);
  plots.set(id,{id,area,element});
  const option = document.createElement('option');
  option.value = id;
  refs.append(option);
  element.addEventListener('click', () => select(id));
  element.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      select(id);
    }
  });
}
function strip(type,count,x,y,width,height,area,horizontal=false,start=1) {
  for (let i=0;i<count;i++) {
    plot(type+'-'+(start+i),x+(horizontal?i*width:0),y+(horizontal?0:i*height),width,height,area);
  }
}
strip('A',25,575,124,53,23.35,138.96);
strip('B',25,521,124,54,23.35,131.24);
strip('B1',3,489,744,22,60,142.82,true);
strip('B1',2,584,744,22,60,142.82,true,4);
strip('B2',1,467,744,22,60,138.574,true);
strip('C',5,434,220,60,21.3,150);
strip('D',9,68,185,50,22.2,123.25);
strip('D',9,150,185,51,22.2,123.25,false,10);
strip('F',9,201,185,67,22.2,134.9);
strip('E',9,68,414,22.2,51,120.416,true);
const areas=[107.340,107.210,105.270,100.900,104.836,108.780,112.725,116.670,120.615,124.560,128.500,132.450,134.438,134.438,134.438,140.780,88.245,129.250,81.150,69.950,73.880,77.830,81.780,85.720,89.660,93.610,97.550,101.450,105.440,109.380,113.320,117.280];
areas.forEach((area,i)=>{
  const n=i+1;
  const x=n<=15?442:270;
  const y=n<=15?685-i*23:n<=23?466+(n-16)*31.3:719+(n-24)*22.35;
  plot('O'+n,x,y,n<=15?51:42,n<=15?23:n<=23?31.3:22.35,area);
});
let active;
const shortlist = new Set();
const shortlistKey = 'prebola-kk2-shortlist';
try {
  for (const id of JSON.parse(localStorage.getItem(shortlistKey)||'[]')) if (plots.has(id)) shortlist.add(id);
} catch {}
const selection = document.querySelector('#selection');
const toggle = document.querySelector('#shortlist');
const saved = document.querySelector('#saved');
const find = document.querySelector('#find');
function select(id) {
  if (!plots.has(id)) {
    status.textContent = 'Choose a reference from the suggestions or the map.';
    return;
  }
  if (active) {
    active.element.classList.remove('is-active');
    active.element.setAttribute('aria-pressed','false');
  }
  active = plots.get(id);
  active.element.classList.add('is-active');
  active.element.setAttribute('aria-pressed','true');
  const dimensions = dimensionsOf(id);
  selection.innerHTML = '<small>PLOT REFERENCE</small><h3>'+id+'</h3><dl><dt>Plot area</dt><dd>'+active.area.toFixed(2)+' m²</dd><dt>Approximate area</dt><dd>'+Math.round(active.area*1.19599)+' sq yd</dd><dt>Frontage × depth</dt><dd>'+dimensions+'</dd></dl><p>Confirm availability with the developer.</p>';
  toggle.disabled = false;
  toggle.textContent = shortlist.has(id)?'Remove from shortlist':'Add to shortlist';
  find.value = id;
  status.textContent = '';
}
function renderShortlist() {
  updateComparison();
  saved.replaceChildren();
  const heading = document.createElement('h3');
  heading.textContent = 'Shortlist ('+shortlist.size+')';
  saved.append(heading);
  for (const {id,element,area} of plots.values()) {
    element.classList.toggle('is-saved',shortlist.has(id));
    if (!shortlist.has(id)) continue;
    const row = document.createElement('div');
    row.className = 'saved-row';
    const link = document.createElement('a');
    link.href = '#plan';
    link.textContent = id;
    link.addEventListener('click', () => select(id));
    row.append(link, area.toFixed(2)+' m²');
    saved.append(row);
  }
}
toggle.addEventListener('click',()=>{
  if (!active) return;
  const id = active.id;
  if (shortlist.has(id)) shortlist.delete(id);
  else shortlist.add(id);
  try { localStorage.setItem(shortlistKey,JSON.stringify([...shortlist])); } catch {}
  renderShortlist();
  select(id);
});
document.querySelector('#locate').addEventListener('click',()=>{
  const id = find.value.trim().toUpperCase();
  select(id);
  if (plots.has(id)) plots.get(id).element.scrollIntoView({block:'nearest',inline:'nearest'});
});
find.addEventListener('keydown',event=>{
  if (event.key==='Enter') document.querySelector('#locate').click();
});
const dimensions = {A:'7.72 × 18', B:'7.72 × 17', B1:'7.40 × 19.30', B2:'7.18 × 19.30', C:'7.50 × 20', D:'7.25 × 17', E:'7.10 × 16.96', F:'7.10 × 19'};
function dimensionsOf(id) {
  if (/^O1[345]$/.test(id)) return '7.50 × 17.925 m';
  return dimensions[id.split('-')[0]] ? dimensions[id.split('-')[0]]+' m' : 'See filed plan';
}
function updateComparison() {
  const ids = [...shortlist];
  document.querySelector('#compare').hidden = ids.length < 2;
  document.querySelector('#comparison').innerHTML = '<table><caption>Shortlisted plot specifications</caption><thead><tr><th>Reference</th>'+ids.map(id=>'<th>'+id+'</th>').join('')+'</tr></thead><tbody>'+[
    ['Area',id=>plots.get(id).area.toFixed(2)+' m²'],
    ['Approx. area',id=>Math.round(plots.get(id).area*1.19599)+' sq yd'],
    ['Frontage × depth',dimensionsOf]
  ].map(([name,value])=>'<tr><th>'+name+'</th>'+ids.map(id=>'<td>'+value(id)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
}
const typeFilter=document.querySelector('#type');
const sizeFilter=document.querySelector('#size');
function typeOf(id) { return id.startsWith('O')?'O':id.split('-')[0]; }
for (const type of new Set([...plots.keys()].map(typeOf))) typeFilter.add(new Option('Type '+type,type));
function filterMap() {
  let count=0;
  for (const {id,area,element} of plots.values()) {
    const size=area<110?'small':area<=135?'mid':'large';
    const match=(!typeFilter.value || typeOf(id)===typeFilter.value) && (!sizeFilter.value || size===sizeFilter.value);
    element.classList.toggle('dimmed',!match);
    if (match) count++;
  }
  document.querySelector('#matches').textContent=count+' of '+plots.size+' plots highlighted';
}
for (const control of [typeFilter,sizeFilter]) control.addEventListener('change',filterMap);
document.querySelector('#fit').addEventListener('click',()=>{
  zoom.value=100;
  zoom.dispatchEvent(new Event('input'));
  document.querySelector('.viewport').scrollTo(0,0);
});
filterMap();
select('A-1');
renderShortlist();
