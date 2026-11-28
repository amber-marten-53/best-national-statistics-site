/* SVG charts, scales and accessible tabular alternatives. No charting dependency. */
const StatsCharts = (() => {
  const { number } = StatsData;
  const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  const svg = (body, label, className = '', box = '0 0 680 224') => `<svg class="chart-svg ${className}" viewBox="${box}" role="img" aria-label="${escape(label)}"><title>${escape(label)}</title>${body}</svg>`;

  function sparkline(key) {
    const values = StatsData.annual.map(row => row[key]);
    const low = Math.min(...values), range = Math.max(...values) - low || 1;
    const points = values.map((value, index) => `${index * 8},${27 - (value - low) / range * 24}`).join(' ');
    return `<svg class="sparkline" viewBox="0 0 76 32" aria-hidden="true"><polyline points="${points}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }

  function trend(key, year, mode = 'line') {
    const config = StatsData.indicators[key];
    const rows = StatsData.annual;
    if (mode === 'table') return trendTable(key);
    const values = rows.map(row => row[key]);
    const bounds = key === 'population' ? [1380, 1420] : key === 'urban' ? [0, 80] : key === 'growth' ? [0, 10] : key === 'income' ? [0, 50000] : [0, 160];
    const [low, high] = bounds;
    const narrow = window.matchMedia('(max-width: 760px)').matches;
    const width = narrow ? 350 : 680, height = narrow ? 214 : 168;
    const left = narrow ? 45 : 51, right = width - 25, top = 15, bottom = height - 34;
    const barWidth = narrow ? 18 : 34;
    const x = index => left + index * (right - left) / (rows.length - 1);
    const y = value => bottom - (value - low) / (high - low) * (bottom - top);
    let grid = '';
    for (let index = 0; index <= 4; index++) {
      const value = low + (high - low) * index / 4;
      grid += `<line x1="${left}" y1="${y(value)}" x2="${right + 7}" y2="${y(value)}" class="grid-line"/><text x="${left - 11}" y="${y(value) + 4}" text-anchor="end" class="axis-label">${number(value)}</text>`;
    }
    rows.forEach((row, index) => {
      if (index % (narrow ? 3 : 2) === 0 || index === rows.length - 1) grid += `<text x="${x(index)}" y="${height - 8}" text-anchor="middle" class="axis-label">${row.year}</text>`;
    });
    const selected = Math.max(0, rows.findIndex(row => row.year === Number(year)));
    let shape = '';
    if (mode === 'bar') {
      shape = rows.map((row, index) => `<rect x="${x(index) - barWidth / 2}" y="${y(row[key])}" width="${barWidth}" height="${bottom - y(row[key])}" rx="3" fill="${index === selected ? '#b44d36' : '#24675b'}" opacity="${index === selected ? '1' : '.82'}"><title>${row.year}: ${number(row[key], config.digits)} ${config.axis}</title></rect>`).join('');
    } else {
      const points = rows.map((row, index) => `${x(index)},${y(row[key])}`).join(' ');
      const area = `M ${left} ${bottom} L ${points.replace(/ /g, ' L ')} L ${right} ${bottom} Z`;
      shape = `<path d="${area}" fill="#24675b" opacity=".055"/><polyline points="${points}" fill="none" stroke="#24675b" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`;
    }
    shape += `<line x1="${x(selected)}" y1="${top}" x2="${x(selected)}" y2="${bottom}" stroke="#b44d36" stroke-dasharray="3 4" opacity=".45"/>`;
    const points = rows.map((row, index) => {
      const label = `${row.year}: ${number(row[key], config.digits)} ${config.axis}`;
      const tagX = Math.max(99, Math.min(width - 99, x(index)));
      const tagY = Math.max(14, y(row[key]) - 29);
      return `<g class="chart-point" tabindex="0" role="img" aria-label="${escape(label)}"><title>${escape(label)}</title><circle cx="${x(index)}" cy="${y(row[key])}" r="13" fill="transparent"/><circle cx="${x(index)}" cy="${y(row[key])}" r="${index === selected ? 5 : 3}" fill="${index === selected ? '#b44d36' : '#24675b'}" stroke="#fffefa" stroke-width="2"/><g class="point-tooltip"><rect x="${tagX - 92}" y="${tagY - 17}" width="184" height="29" rx="4" fill="#223b32"/><text x="${tagX}" y="${tagY + 2}" text-anchor="middle" fill="#fffefa">${escape(label)}</text></g></g>`;
    }).join('');
    return `<div class="chart-wrap">${svg(grid + shape + points, `${config.name}, 2015 to 2024. ${config.unit}. Selected year ${year}.`, 'trend-svg', `0 0 ${width} ${height}`)}<div class="chart-caption"><span><i class="legend-dot"></i> ${config.short}</span><span>${key === 'population' ? 'Axis begins at 1,380 million' : 'Hover or focus a point for values'}</span></div></div>`;
  }

  function trendTable(key) {
    const config = StatsData.indicators[key];
    return `<div class="data-table-wrap trend-table"><table><caption>${escape(config.name)} · ${escape(config.unit)}</caption><thead><tr><th scope="col">Year</th><th scope="col">${escape(config.short)} (${config.axis})</th></tr></thead><tbody>${StatsData.annual.map(row => `<tr><th scope="row">${row.year}</th><td>${number(row[key], config.digits)}</td></tr>`).join('')}</tbody></table></div>`;
  }

  function sectorDonut() {
    const total = StatsData.sectors.reduce((sum, row) => sum + row.value, 0);
    const radius = 60, circumference = 2 * Math.PI * radius;
    let offset = 0;
    const rings = StatsData.sectors.map(row => {
      const length = row.value / total * circumference;
      const part = `<circle cx="100" cy="88" r="${radius}" fill="none" stroke="${row.color}" stroke-width="22" stroke-dasharray="${length - 3} ${circumference - length + 3}" stroke-dashoffset="${-offset}" transform="rotate(-90 100 88)"><title>${row.label}: ${number(row.value / total * 100, 1)}%</title></circle>`;
      offset += length;
      return part;
    }).join('');
    const center = '<text x="100" y="86" text-anchor="middle" class="donut-value">56.7<tspan class="donut-percent">%</tspan></text><text x="100" y="107" text-anchor="middle" class="donut-label">SERVICES</text>';
    return svg(rings + center, 'GDP composition, 2024: services 56.7%, industry and construction 36.5%, agriculture 6.8%.', 'donut', '0 0 200 178');
  }

  function ageStructure() {
    const total = StatsData.ages.reduce((sum, row) => sum + row.value, 0);
    let start = 0;
    const bars = StatsData.ages.map(row => {
      const width = row.value / total * 620;
      const bar = `<rect x="${start + 20}" y="18" width="${width - 3}" height="48" rx="3" fill="${row.color}"><title>${row.label}: ${number(row.value, 2)} million, ${number(row.value / total * 100, 1)}%</title></rect>`;
      start += width;
      return bar;
    }).join('');
    return `${svg(bars, 'Population by age, 2024. Ages 0–15: 239.99 million; 16–59: 857.98 million; 60 and over: 310.31 million.', 'age-chart', '0 0 680 84')}<div class="age-legend">${StatsData.ages.map(row => `<div><span class="swatch" style="background:${row.color}"></span><span>${row.label}<strong>${number(row.value, 2)}m</strong><small>${number(row.value / total * 100, 1)}% of population</small></span></div>`).join('')}</div>`;
  }

  function incomeComparison(year) {
    const row = StatsData.observation(year);
    const values = [{ label: 'Urban residents', value: row.urbanIncome, color: '#24675b' }, { label: 'Rural residents', value: row.ruralIncome, color: '#c0874f' }];
    const bars = values.map((item, index) => {
      const y = 25 + index * 69;
      return `<text x="0" y="${y}" class="bar-label">${item.label}</text><rect x="0" y="${y + 12}" width="${item.value / 60000 * 465}" height="23" rx="2" fill="${item.color}"/><text x="${item.value / 60000 * 465 + 10}" y="${y + 29}" class="bar-value">¥${number(item.value)}</text>`;
    }).join('');
    return svg(bars, `Disposable income per person, ${year}: urban ${row.urbanIncome} yuan, rural ${row.ruralIncome} yuan.`, 'income-chart', '0 0 570 154');
  }

  function rankings(rows, metric) {
    if (!rows.length) return '<p class="empty-note">No regions match. Clear the search or choose another area.</p>';
    const valueOf = row => metric === 'perCapita' ? StatsData.provincePerCapita(row) : row[metric];
    const ranked = [...rows].sort((a, b) => valueOf(b) - valueOf(a)).slice(0, 6);
    const max = valueOf(ranked[0]);
    const unit = metric === 'gdp' ? '¥ tn' : metric === 'population' ? 'm people' : 'yuan/person';
    return `<div class="ranking-bars">${ranked.map((row, index) => `<div class="ranking-row"><div><span>${String(index + 1).padStart(2, '0')} <strong>${escape(row.name)}</strong></span><span>${number(valueOf(row), metric === 'perCapita' ? 0 : 2)}</span></div><div class="ranking-track"><span style="width:${valueOf(row) / max * 100}%"></span></div></div>`).join('')}<p class="small muted">${unit} · 2024 · P1</p></div>`;
  }
  return { escape, sparkline, trend, trendTable, sectorDonut, ageStructure, incomeComparison, rankings };
})();
