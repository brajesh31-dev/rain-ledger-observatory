import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {dates,FIRST,LAST,validateCatalogue,range,summarize,explore,mm} from '../site/model.mjs';

const read = name => fs.readFileSync(new URL('../site/'+name,import.meta.url));
const raw = JSON.parse(read('catalogue.json'));
const stations = validateCatalogue(raw);

function oracle(values) {
  let total = 0;
  let max = -1;
  let measured = 0;
  let missing = 0;
  let zero = 0;
  let wet = 0;
  for (const value of values) {
    if (value === null) {
      missing++;
      continue;
    }
    total += value;
    measured++;
    if (value > max) max = value;
    if (value === 0) zero++;
    else wet++;
  }
  return {total:measured?total:null,max:measured?max:null,measured,missing,zero,wet};
}

test('fixed leap-year window and station identities', () => {
  assert.equal(dates.length,60);
  assert.equal(dates[30],'2024-01-31');
  assert.equal(dates[31],'2024-02-01');
  assert.equal(dates.at(-1),'2024-02-29');
  assert.deepEqual(range(FIRST,LAST),[0,59]);
  assert.deepEqual(stations.map(x=>x.name),['Cinder Glass','Moss Arcade']);
});

test('all 1,830 contiguous windows in two groupings, independent loop oracle', () => {
  let cases = 0;
  for (let i=0;i<60;i++) {
    for (let j=i;j<60;j++) {
      const a = raw.stations[0].values.slice(i,j+1);
      const b = raw.stations[1].values.slice(i,j+1);
      const pa = [];
      const pb = [];
      for (let k=0;k<a.length;k++) {
        if (a[k]!==null && b[k]!==null) {
          pa.push(a[k]);
          pb.push(b[k]);
        }
      }
      for (const grouping of ['day','month']) {
        const actual = explore(stations,dates[i],dates[j],grouping);
        assert.deepEqual(actual.first,oracle(a));
        assert.deepEqual(actual.second,oracle(b));
        const sa = oracle(pa);
        const sb = oracle(pb);
        assert.deepEqual(actual.pair,{
          count:pa.length,a:sa.total,b:sb.total,delta:pa.length?sb.total-sa.total:null
        });
        assert.equal(actual.daily.length,j-i+1);
        assert.equal(actual.groups.length,grouping==='day'?j-i+1:(i<31&&j>=31?2:1));
        let cursor=i;
        for (const group of actual.groups) {
          const length=grouping==='day'?1:(cursor<31?Math.min(j,30)-cursor+1:j-cursor+1);
          assert.equal(group.dates,length);
          assert.deepEqual(group.a,oracle(raw.stations[0].values.slice(cursor,cursor+length)));
          assert.deepEqual(group.b,oracle(raw.stations[1].values.slice(cursor,cursor+length)));
          cursor += length;
        }
        assert.equal(cursor,j+1);
        cases++;
      }
    }
  }
  assert.equal(cases,3660);
});

test('all-missing and zero windows remain distinct', () => {
  const absent = explore(stations,'2024-01-11','2024-01-11');
  const zero = explore(stations,FIRST,FIRST);
  assert.deepEqual(absent.first,{total:null,max:null,measured:0,missing:1,zero:0,wet:0});
  assert.deepEqual(absent.pair,{count:0,a:null,b:null,delta:null});
  assert.deepEqual(zero.first,{total:0,max:0,measured:1,missing:0,zero:1,wet:0});
  assert.deepEqual(zero.pair,{count:1,a:0,b:0,delta:0});
  assert.deepEqual(summarize([]),oracle([]));
});

test('default and month receipts are exact', () => {
  const r = explore(stations,FIRST,LAST,'month');
  assert.deepEqual([r.first.total,r.second.total,r.first.max,r.second.max],[876,753,126,105]);
  assert.deepEqual(r.pair,{count:53,a:870,b:729,delta:-141});
  assert.deepEqual(r.groups.map(g=>[g.label,g.dates,g.a.total,g.b.total]),[
    ['2024-01',31,492,449],['2024-02',29,384,304]
  ]);
});

test('all summary partitions conserve their counts', () => {
  for (const values of [[null],[0],[1000,0,null],[null,0,1,2,3]]) {
    const s = summarize(values);
    assert.equal(s.measured+s.missing,values.length);
    assert.equal(s.zero+s.wet,s.measured);
    assert.deepEqual(s,oracle(values));
  }
});

test('invalid catalogue, date and grouping are rejected', () => {
  for (const bad of [null,{}, {...raw,kind:'official'}, {...raw,unit:'mm'}]) {
    assert.throws(()=>validateCatalogue(bad),TypeError);
  }
  for (const invalid of [-1,1.2,1001,'0',false]) {
    const copy=structuredClone(raw);
    copy.stations[0].values[0]=invalid;
    assert.throws(()=>validateCatalogue(copy),TypeError);
  }
  assert.throws(()=>range(LAST,FIRST),RangeError);
  assert.throws(()=>range('2024-02-30',LAST),RangeError);
  assert.throws(()=>explore(stations,FIRST,LAST,'week'),RangeError);
});

test('integer tenths format exactly without floating point unit conversion', () => {
  assert.equal(mm(null),'N/A');
  assert.equal(mm(0),'0.0');
  assert.equal(mm(876),'87.6');
  assert.equal(mm(-141),'−14.1');
  assert.throws(()=>mm(1.2),TypeError);
  for (let n=0;n<=60000;n++) {
    assert.equal(mm(n),(n/10).toFixed(1));
  }
});

test('exact canonical, local CSP and asset version references', () => {
  const html=read('index.html').toString();
  const app=read('app.mjs').toString();
  const notFound=read('404.html').toString();
  const canonical=Array.from(html.matchAll(/<link rel="canonical" href="([^"]+)">/g),m=>m[1]);
  assert.deepEqual(canonical,['https://brajesh31-dev.github.io/rain-ledger-observatory/']);
  assert.ok(html.includes("default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'"));
  for (const [file,parent] of [['plate.svg',html],['style.css',html],['style.css',notFound],['app.mjs',html],['model.mjs',app],['catalogue.json',app]]) {
    const hash=crypto.createHash('sha256').update(read(file)).digest('hex').slice(0,12);
    assert.ok(parent.includes(file+'?v='+hash),file);
  }
});
