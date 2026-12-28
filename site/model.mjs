export const FIRST = '2024-01-01';
export const LAST = '2024-02-29';
export const dates = Array.from({length: 60}, (_, i) =>
  new Date(Date.UTC(2024, 0, i + 1)).toISOString().slice(0, 10));

export function validateCatalogue(data) {
  if (!data || data.kind !== 'fictional-demonstration' || data.unit !== '0.1 mm' ||
      !Array.isArray(data.stations) || data.stations.length !== 2) {
    throw new TypeError('Invalid fictional catalogue.');
  }
  const names = ['Cinder Glass', 'Moss Arcade'];
  return data.stations.map((station, i) => {
    if (station.name !== names[i] || !Array.isArray(station.values) ||
        station.values.length !== dates.length ||
        !station.values.every(v => v === null || Number.isInteger(v) && v >= 0 && v <= 1000)) {
      throw new TypeError('Invalid station readings.');
    }
    return {name: station.name, values: station.values.slice()};
  });
}

export function range(start, end) {
  const a = dates.indexOf(start);
  const b = dates.indexOf(end);
  if (a < 0 || b < 0 || a > b) throw new RangeError('Choose a start on or before the end.');
  return [a, b];
}

export function summarize(values) {
  const measured = values.filter(v => v !== null);
  return {
    total: measured.length ? measured.reduce((sum, v) => sum + v, 0) : null,
    max: measured.length ? Math.max(...measured) : null,
    measured: measured.length,
    missing: values.length - measured.length,
    zero: measured.filter(v => v === 0).length,
    wet: measured.filter(v => v > 0).length
  };
}

export function explore(stations, start, end, grouping = 'day') {
  if (!['day', 'month'].includes(grouping)) throw new RangeError('Unknown grouping.');
  const [a,b] = range(start, end);
  const daily = dates.slice(a,b+1).map((date, i) => ({
    date, a: stations[0].values[i+a], b: stations[1].values[i+a]
  }));
  const first = summarize(daily.map(row => row.a));
  const second = summarize(daily.map(row => row.b));
  const paired = daily.filter(row => row.a !== null && row.b !== null);
  const pairA = summarize(paired.map(row => row.a));
  const pairB = summarize(paired.map(row => row.b));
  const partition = new Map();
  for (const row of daily) {
    const label = grouping === 'day' ? row.date : row.date.slice(0,7);
    if (!partition.has(label)) partition.set(label, []);
    partition.get(label).push(row);
  }
  const groups = Array.from(partition, ([label, rows]) => ({
    label, dates: rows.length,
    a: summarize(rows.map(row => row.a)),
    b: summarize(rows.map(row => row.b))
  }));
  return {
    daily, first, second, groups,
    pair: {count: paired.length, a: pairA.total, b: pairB.total,
      delta: paired.length ? pairB.total - pairA.total : null}
  };
}

export function mm(value) {
  if (value === null) return 'N/A';
  if (!Number.isSafeInteger(value)) throw new TypeError('Expected integer tenths.');
  return (value < 0 ? '−' : '') + Math.floor(Math.abs(value)/10) + '.' + Math.abs(value)%10;
}
