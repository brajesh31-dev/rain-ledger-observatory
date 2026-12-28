import {dates,FIRST,LAST,validateCatalogue,explore,mm} from './model.mjs?v=7b0a8d85bb8f';

const $ = id => document.getElementById(id);
let stations;
let applied;
let busy = false;
const controls = ['start','end','group'].map($);

function cell(tag, value, parent) {
  const element = document.createElement(tag);
  element.textContent = value;
  parent.append(element);
  return element;
}

function selectDates() {
  for (const id of ['start','end']) {
    const menu = $(id);
    menu.replaceChildren();
    for (const date of dates) {
      const option = cell('option',date,menu);
      option.value = date;
    }
  }
}

function stats(name, summary) {
  const root = document.createElement('article');
  root.className = 'receipt';
  cell('h3',name,root);
  const total = cell('p',mm(summary.total) + (summary.total === null ? '' : ' mm'),root);
  total.className = 'amount';
  const dl = document.createElement('dl');
  root.append(dl);
  for (const [label,value] of [
    ['Maximum daily',mm(summary.max)],['Measured entries',summary.measured],
    ['Missing entries',summary.missing],['Zero entries',summary.zero],['Positive entries',summary.wet]
  ]) {
    cell('dt',label,dl);
    cell('dd',String(value),dl);
  }
  return root;
}

function svgElement(tag, attrs, parent) {
  const el = document.createElementNS('http://www.w3.org/2000/svg',tag);
  for (const [key,value] of Object.entries(attrs)) el.setAttribute(key,String(value));
  parent.append(el);
  return el;
}

function chart(groups) {
  const wrapper = $('chart');
  wrapper.replaceChildren();
  const maximum = Math.max(1,...groups.flatMap(g => [g.a.total ?? 0,g.b.total ?? 0]));
  const svg = svgElement('svg',{viewBox:'0 0 660 170',width:'660',height:'170',preserveAspectRatio:'none'},wrapper);
  for (const y of [20,60,100,140]) {
    svgElement('line',{x1:0,x2:660,y1:y,y2:y,stroke:'#173d46','stroke-opacity':'.19'},svg);
  }
  const stride = 660/groups.length;
  groups.forEach((group,i) => {
    [group.a.total,group.b.total].forEach((value,j) => {
      const x = i*stride+j*stride/2+stride/12;
      const w = stride/3;
      const color = j===0 ? '#316b78' : '#a04a32';
      if (value === null) {
        svgElement('path',{d:`M${x} 148l${w} 12m0 -12l-${w} 12`,stroke:color,'stroke-width':2},svg);
      } else if (value === 0) {
        svgElement('ellipse',{cx:x+w/2,cy:140,rx:Math.min(w/2,4),ry:3,fill:'none',stroke:color,'stroke-width':2},svg);
      } else {
        const height = value/maximum*120;
        svgElement('rect',{x,y:140-height,width:w,height,fill:color},svg);
      }
    });
  });
  $('scale').textContent = `Scale: 0–${mm(maximum)} mm · ${groups.length} plotted periods`;
}

function describe(summary,grouping,count) {
  if (summary.total === null) return `Missing (0/${count} measured)`;
  if (grouping === 'day') return mm(summary.total)+' mm';
  return `${mm(summary.total)} mm (${summary.measured}/${count} measured)`;
}

function render() {
  const result = explore(stations,applied.start,applied.end,applied.group);
  $('results').hidden = false;
  $('range-title').textContent = applied.start+' – '+applied.end;
  $('calendar').textContent = result.daily.length+' calendar days';
  $('receipts').replaceChildren(stats(stations[0].name,result.first),stats(stations[1].name,result.second));
  const pair = result.pair;
  $('pair').textContent = pair.count
    ? `${pair.count}/${result.daily.length} paired days · Cinder Glass ${mm(pair.a)} mm · Moss Arcade ${mm(pair.b)} mm · difference ${mm(pair.delta)} mm`
    : `0/${result.daily.length} paired days · no shared readings; difference N/A`;
  $('caption').textContent = applied.group === 'day' ? 'Daily entries, millimetres' : 'Monthly subtotals with measured coverage';
  $('table').replaceChildren();
  for (const row of result.groups) {
    const tr = document.createElement('tr');
    const th = cell('th',row.label,tr);
    th.scope = 'row';
    for (const summary of [row.a,row.b]) {
      const td = cell('td',describe(summary,applied.group,row.dates),tr);
      if (summary.total === null) td.className = 'missing-text';
    }
    $('table').append(tr);
  }
  chart(result.groups);
  $('pending').textContent = 'Applied window shown.';
  $('error').hidden = true;
}

function reset() {
  $('start').value = FIRST;
  $('end').value = LAST;
  $('group').value = 'day';
  applied = {start:FIRST,end:LAST,group:'day'};
  render();
}

function apply() {
  const draft = {start:$('start').value,end:$('end').value,group:$('group').value};
  try {
    explore(stations,draft.start,draft.end,draft.group);
    applied = draft;
    render();
  } catch {
    $('error').textContent = 'Choose a start on or before the end.';
    $('error').hidden = false;
    $('results').hidden = true;
    $('pending').textContent = 'Window not applied.';
  }
}

async function load() {
  if (busy) return;
  busy = true;
  $('load').textContent = 'Opening the sample register…';
  $('retry').hidden = true;
  $('work').hidden = true;
  try {
    const response = await fetch('./catalogue.json?v=1d27a2b17841');
    if (!response.ok) throw new Error('Local register unavailable.');
    stations = validateCatalogue(await response.json());
    selectDates();
    reset();
    $('work').hidden = false;
    $('load').textContent = 'Fictional register loaded: two gauges, 60 dates.';
  } catch {
    $('load').textContent = 'The local register could not be opened. No readings are shown.';
    $('retry').hidden = false;
  } finally {
    busy = false;
  }
}

for (const control of controls) {
  control.addEventListener('change', () => {
    $('pending').textContent = 'Selection changed. Apply window to update the receipt.';
  });
}
$('apply').addEventListener('click',apply);
$('reset').addEventListener('click',reset);
$('retry').addEventListener('click',load);
load();
