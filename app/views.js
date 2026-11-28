/* Page composition and explanatory copy. Interaction lives in app.js; graphics in charts.js. */
const StatsViews = (() => {
  const { number, observation } = StatsData;
  const { escape, sparkline } = StatsCharts;
  const routes = ['overview', 'population', 'economy', 'living', 'regions', 'methodology'];
  const pageInfo = {
    overview: { eyebrow: 'THE NATIONAL PICTURE', title: 'China, in perspective.', description: 'The people, the economy, the everyday. Explore the numbers that connect them.' },
    population: { eyebrow: '02 / PEOPLE & PLACES', title: 'A population in transition.', description: 'A decade of change in how many people live in China, and how they live.' },
    economy: { eyebrow: '03 / OUTPUT & OPPORTUNITY', title: 'Inside a changing economy.', description: 'Follow growth, see what drives output, and put household income in context.' },
    living: { eyebrow: '04 / EVERYDAY PROGRESS', title: 'Beyond the headline numbers.', description: 'Income, education and health: a closer look at the conditions of everyday life.' },
    regions: { eyebrow: '05 / THE PROVINCIAL PICTURE', title: 'One country. Many perspectives.', description: 'Compare 31 provincial-level regions by output, population and GDP per person.' },
    methodology: { eyebrow: '06 / A NOTE ON THE NUMBERS', title: 'Good data needs context.', description: 'What these figures measure, where they come from, and how to read them.' },
  };

  function heading(route, year) {
    const page = pageInfo[route];
    return `<section class="page-heading"><div><p class="eyebrow">${page.eyebrow}</p><h1>${page.title}</h1><p class="page-description">${page.description}</p></div><div class="edition-stamp"><span>${route === 'methodology' ? 'REFERENCE EDITION' : 'ANNUAL SNAPSHOT'}</span><strong>${['regions', 'methodology'].includes(route) ? 2024 : year}</strong><span>CHINA · MAINLAND</span></div></section>`;
  }

  function metric({ label, value, unit = '', note, year, source = 'N1', key, route = 'methodology', tone = '' }) {
    return `<a class="metric-card ${tone}" href="#${route}"><div class="metric-top"><span>${label}</span><span class="metric-year">${year} <span aria-hidden="true">↗</span></span></div><div class="metric-number">${value}<span class="metric-unit">${unit}</span></div><div class="metric-bottom"><span>${note}</span>${key ? sparkline(key) : `<span class="metric-source">${source}</span>`}</div><span class="sr-only"> Source ${source}.</span></a>`;
  }

  function populationChange(year) {
    const previous = StatsData.annual.find(row => row.year === year - 1);
    if (!previous) return 'Year-end resident population';
    const change = observation(year).population - previous.population;
    return `${change < 0 ? '−' : '+'}${number(Math.abs(change), 2)}m from ${year - 1}`;
  }

  function nationalCards(year) {
    const row = observation(year), previous = StatsData.annual.find(item => item.year === year - 1);
    return `<div class="metrics-grid">${[
      metric({ label: 'Gross domestic product', value: `¥${number(row.gdp, 1)}`, unit: 'trillion', note: `↗ ${number(row.growth, 1)}% real annual growth`, year, key: 'gdp', route: 'economy' }),
      metric({ label: 'Population', value: number(row.population / 1000, 3), unit: 'billion', note: populationChange(year), year, source: 'N2', key: 'population', route: 'population', tone: 'ochre' }),
      metric({ label: 'Disposable income / person', value: `¥${number(row.income)}`, note: previous ? `↗ ${number((row.income / previous.income - 1) * 100, 1)}% nominal annual change` : 'Annual mean · all residents', year, key: 'income', route: 'living' }),
      metric({ label: 'Urbanisation', value: number(row.urban, 1), unit: '%', note: previous ? `+${number(row.urban - previous.urban, 2)} percentage points` : 'Share living in urban areas', year, key: 'urban', route: 'population' }),
    ].join('')}</div>`;
  }

  function sourceNote(ids, extra = '') {
    return `<p class="source-note"><span class="source-mark">↳</span> ${extra ? `${extra} ` : ''}Source: ${ids} · public statistics releases. <a href="#methodology">Notes & definitions ↗</a></p>`;
  }

  function trendPanel(state, title = 'A decade of change') {
    const config = StatsData.indicators[state.indicator], row = observation(state.year);
    return `<section class="panel trend-panel"><div class="panel-top"><div><span class="mini-label">2015 — 2024</span><h2>${title}</h2></div><label class="sr-only" for="indicator">Chart indicator</label><select id="indicator">${Object.entries(StatsData.indicators).map(([key, item]) => `<option value="${key}" ${key === state.indicator ? 'selected' : ''}>${item.short}</option>`).join('')}</select></div><div class="chart-meta"><p>${config.name}<br><span>${config.unit}</span></p><div class="selected-reading"><strong>${number(row[state.indicator], config.digits)}</strong><span>${config.axis} · ${state.year}</span></div></div><div id="trend-chart">${StatsCharts.trend(state.indicator, state.year, state.mode)}</div><div class="chart-toolbar"><div class="segmented" role="group" aria-label="Chart display">${['line', 'bar', 'table'].map(mode => `<button type="button" data-view="${mode}" aria-pressed="${mode === state.mode}">${mode === 'bar' ? 'Bars' : mode[0].toUpperCase() + mode.slice(1)}</button>`).join('')}</div><span class="chart-source">${config.source} · ${state.year}</span><button type="button" class="text-button download" data-action="download-trend">↓ Download CSV</button></div></section>`;
  }

  function sectorPanel() {
    return `<section class="panel sector-panel"><div class="panel-top"><div><span class="mini-label">GDP COMPOSITION · 2024</span><h2>The shape of the economy</h2></div><a href="#economy" class="circle-link" aria-label="Explore economy">↗</a></div><div class="sector-body">${StatsCharts.sectorDonut()}<div class="sector-legend">${StatsData.sectors.map(row => `<div><span class="swatch" style="background:${row.color}"></span><span>${row.label}<strong>¥${number(row.value, 1)} tn <small>${number(row.value / 134.9084 * 100, 1)}%</small></strong></span></div>`).join('')}</div></div><div class="panel-insight"><span class="insight-index">01 /</span><p>Services contribute <strong>more than half</strong> of national output.</p></div><div class="panel-foot">Current prices · N1 <a href="#methodology">Sector definitions ↗</a></div></section>`;
  }

  function overview(state) {
    const row = observation(state.year);
    return `${nationalCards(state.year)}<div class="charts-grid">${trendPanel(state)}${sectorPanel()}</div><div class="explore-strip"><a href="#economy"><span class="mini-label">OUTPUT PER PERSON · ${state.year}</span><strong>¥${number(row.perCapita)}</strong><span>GDP per capita <b>↗</b></span></a><a href="#living"><span class="mini-label">HEALTH & WELLBEING · 2024</span><strong>79.0 <small>years</small></strong><span>Life expectancy · H1 <b>↗</b></span></a><a href="#regions"><span class="mini-label">LOOK A LITTLE CLOSER · 2024</span><strong>31 <small>regions</small></strong><span>Explore the provincial picture <b>↗</b></span></a></div>${sourceNote('N1, N2 & H1', 'National series are release vintages; the sector snapshot stays at 2024.')}`;
  }

  function population(state) {
    const row = observation(state.year);
    const cards = [
      metric({ label: 'Year-end population', value: number(row.population / 1000, 3), unit: 'billion', note: populationChange(state.year), year: state.year, source: 'N2', key: 'population' }),
      metric({ label: 'Living in urban areas', value: number(row.urban, 1), unit: '%', note: 'Share of permanent residents', year: state.year, key: 'urban' }),
      metric({ label: 'Aged 60 & over', value: '310.31', unit: 'million', note: '22.0% of the population', year: 2024 }),
      metric({ label: 'Births during the year', value: '9.54', unit: 'million', note: '6.77 births per 1,000 people', year: 2024 }),
    ].join('');
    return `<div class="metrics-grid">${cards}</div><div class="charts-grid">${trendPanel(state, 'Counting a decade')}<section class="panel age-panel"><div class="panel-top"><div><span class="mini-label">AGE STRUCTURE · 2024</span><h2>Generations, side by side</h2></div></div>${StatsCharts.ageStructure()}<div class="panel-insight"><span class="insight-index">02 /</span><p>About <strong>one in five</strong> residents is aged 60 or older.</p></div><div class="panel-foot">Year-end residents · N1 <a href="#methodology">Population scope ↗</a></div></section></div><div class="two-notes"><article><span class="mini-label">THE LONG VIEW</span><h3>A turning point in 2021</h3><p>The year-end population reached 1,412.60 million in 2021, then fell in each of the next three years. It was 1,408.28 million in 2024.</p></article><article><span class="mini-label">READING THE SERIES</span><h3>Count people, then compare</h3><p>The population trend uses census-rebased estimates. Urban shares retain their annual release vintage, including a census-related change in 2020.</p></article></div>${sourceNote('N1 & N2', 'Age structure and births are fixed 2024 observations.')}`;
  }

  function economy(state) {
    const row = observation(state.year);
    const cards = [
      metric({ label: 'Gross domestic product', value: `¥${number(row.gdp, 1)}`, unit: 'trillion', note: 'Total output · current prices', year: state.year, key: 'gdp' }),
      metric({ label: 'Real GDP growth', value: number(row.growth, 1), unit: '%', note: 'Change at constant prices', year: state.year, key: 'growth' }),
      metric({ label: 'GDP per capita', value: `¥${number(row.perCapita)}`, note: 'Output per person · published value', year: state.year }),
      metric({ label: 'Goods trade', value: '¥43.85', unit: 'trillion', note: 'Exports + imports · customs basis', year: 2024 }),
    ].join('');
    return `<div class="metrics-grid">${cards}</div><div class="charts-grid">${trendPanel(state, 'The rhythm of growth')}${sectorPanel()}</div><div class="insights-row"><article class="small-panel"><span class="mini-label">SELLING TO THE WORLD · 2024</span><h3>¥25.45 <small>trillion</small></h3><p>Goods exports · N1</p></article><article class="small-panel"><span class="mini-label">BUYING FROM THE WORLD · 2024</span><h3>¥18.39 <small>trillion</small></h3><p>Goods imports · N1</p></article><article class="small-panel tinted"><span class="mini-label">THE HOUSEHOLD VIEW · ${state.year}</span><h3>¥${number(row.income)}</h3><p>Disposable income per person · N1 <a href="#living" aria-label="Explore living standards">↗</a></p></article></div>${sourceNote('N1', 'GDP and income are nominal levels; growth is measured at constant prices. Trade stays at 2024.')}`;
  }

  function living(state) {
    const row = observation(state.year);
    const cards = [
      metric({ label: 'Life expectancy at birth', value: '79.0', unit: 'years', note: 'National average · both sexes', year: 2024, source: 'H1' }),
      metric({ label: 'Higher education enrolment', value: '60.8', unit: '%', note: 'Gross enrolment ratio', year: 2024, source: 'E1' }),
      metric({ label: 'Infant mortality', value: '4.0', unit: 'per 1,000', note: 'Deaths under age 1 / live births', year: 2024, source: 'H1', tone: 'ochre' }),
      metric({ label: 'Disposable income / person', value: `¥${number(row.income)}`, note: 'Annual mean · all residents', year: state.year, key: 'income' }),
    ].join('');
    return `<div class="metrics-grid">${cards}</div><div class="charts-grid">${trendPanel(state, 'The household income story')}<section class="panel"><div class="panel-top"><div><span class="mini-label">INCOME COMPARISON · ${state.year}</span><h2>Two sides of the average</h2></div></div>${StatsCharts.incomeComparison(state.year)}<div class="panel-insight"><span class="insight-index">04 /</span><p>Mean urban income is <strong>${number(row.urbanIncome / row.ruralIncome, 2)} times</strong> mean rural income in ${state.year}.</p></div><div class="panel-foot">Yuan per resident · current prices · N1</div></section></div><div class="insights-row"><article class="small-panel"><span class="mini-label">COMPULSORY EDUCATION · 2024</span><h3>95.9<small>%</small></h3><p>Nine-year consolidation rate · E1</p></article><article class="small-panel"><span class="mini-label">HEALTH CAPACITY · 2024</span><h3>7.37 <small>beds / 1,000</small></h3><p>Health institution beds per resident · H1</p></article><article class="small-panel"><span class="mini-label">MATERNAL HEALTH · 2024</span><h3>14.3 <small>per 100,000</small></h3><p>Maternal deaths per live births · H1</p></article></div>${sourceNote('N1, H1 & E1', 'The year slider changes income; health and education are fixed 2024 snapshots.')}`;
  }

  function regionRows(state) {
    const query = state.search.trim().toLocaleLowerCase('en-US');
    return StatsData.provinces.filter(row => (!query || row.name.toLocaleLowerCase('en-US').includes(query) || row.chinese.includes(query)) && (state.region === 'All' || row.region === state.region)).sort((a, b) => {
      const aValue = state.sort === 'perCapita' ? StatsData.provincePerCapita(a) : a[state.sort];
      const bValue = state.sort === 'perCapita' ? StatsData.provincePerCapita(b) : b[state.sort];
      return (typeof aValue === 'string' ? aValue.localeCompare(bValue, 'en') : aValue - bValue) * state.direction;
    });
  }

  function provinceTable(state) {
    const rows = regionRows(state);
    const columns = [{ key: 'name', label: 'Region' }, { key: 'gdp', label: 'GDP', unit: '¥ trillion' }, { key: 'population', label: 'Population', unit: 'million' }, { key: 'perCapita', label: 'GDP / person', unit: '¥ · approx.' }];
    return `<div class="data-table-wrap province-table" tabindex="0" aria-label="Scrollable province comparison"><table><caption class="sr-only">2024 provincial comparisons. Sort by activating a column heading.</caption><thead><tr><th scope="col" class="row-number">#</th>${columns.map(column => `<th scope="col" aria-sort="${state.sort === column.key ? state.direction === 1 ? 'ascending' : 'descending' : 'none'}"><button type="button" data-sort="${column.key}">${column.label} <span aria-hidden="true">${state.sort === column.key ? state.direction === 1 ? '↑' : '↓' : '↕'}</span></button>${column.unit ? `<small>${column.unit}</small>` : ''}</th>`).join('')}</tr></thead><tbody>${rows.length ? rows.map((row, index) => `<tr><td class="row-number">${String(index + 1).padStart(2, '0')}</td><th scope="row"><strong>${escape(row.name)}</strong><span class="province-detail"><span lang="zh">${row.chinese}</span> · ${row.region}</span></th><td><span class="table-bar" style="width:${row.gdp / 14.16 * 100}%"></span><span class="table-value">${number(row.gdp, 2)}</span></td><td>${number(row.population, 2)}</td><td>${number(StatsData.provincePerCapita(row))}</td></tr>`).join('') : '<tr><td colspan="5" class="empty-note">No matching regions. Try an English or Chinese name, or reset the filters.</td></tr>'}</tbody></table></div>`;
  }

  function regions(state) {
    return `<div class="region-tools panel"><div class="search-field"><label class="mini-label" for="region-search">FIND A REGION</label><div><span aria-hidden="true">⌕</span><input id="region-search" type="search" placeholder="Search English or Chinese name" value="${escape(state.search)}" autocomplete="off"></div></div><div><label class="mini-label" for="region-filter">AREA</label><select id="region-filter">${['All', 'East', 'Central', 'West', 'Northeast'].map(region => `<option value="${region}" ${state.region === region ? 'selected' : ''}>${region === 'All' ? 'All areas' : region}</option>`).join('')}</select></div><div><label class="mini-label" for="region-metric">COMPARE BY</label><select id="region-metric">${[['gdp', 'GDP'], ['population', 'Population'], ['perCapita', 'GDP per person']].map(([key, label]) => `<option value="${key}" ${state.regionMetric === key ? 'selected' : ''}>${label}</option>`).join('')}</select></div><button type="button" class="text-button" data-action="reset-regions">Reset</button><button type="button" class="solid-button" data-action="download-regions">↓ Export CSV</button></div><div class="regions-summary"><span><strong id="region-count">${regionRows(state).length}</strong> of 31 regions <span class="muted">· 2024 annual figures</span></span><span class="muted">Click a column to sort <span aria-hidden="true">↕</span></span></div><div class="regions-grid"><section class="panel table-panel" id="province-table">${provinceTable(state)}</section><aside class="panel ranking-panel"><div class="panel-top"><div><span class="mini-label">A COMPARATIVE VIEW · 2024</span><h2>Leading the picture</h2></div></div><div id="region-ranking">${StatsCharts.rankings(regionRows(state), state.regionMetric)}</div><div class="panel-insight"><span class="insight-index">05 /</span><p>Scale is one perspective. Compare <strong>GDP per person</strong> to account for population.</p></div></aside></div>${sourceNote('P1', 'Provincial GDP per person is calculated from rounded GDP and year-end population; it is not household income.')}<div class="region-scope"><span class="mini-label">COVERAGE</span><p>22 provinces, 5 autonomous regions and 4 municipalities. Hong Kong, Macao and Taiwan are outside this dataset. Provincial totals need not sum to the national figure.</p></div>`;
  }

  function methodology() {
    return `<div class="method-grid"><aside class="method-intro"><span class="mini-label">THE FIELDNOTE APPROACH</span><h2>A readable atlas.<br>A transparent record.</h2><p>Fieldnote is an independent presentation of published statistics. This fixed reference edition centres on 2024, with a decade of national trends for context.</p><div class="method-stat"><strong>10</strong><span>years of national trends<br>2015–2024</span></div><div class="method-stat"><strong>31</strong><span>provincial-level regions<br>2024 comparisons</span></div><a class="text-link" href="#overview">Back to the national picture ↗</a></aside><div><section class="panel method-panel"><span class="mini-label">START HERE</span><h2>Four things to know</h2><ol class="method-list"><li><strong>The scope is mainland China.</strong> National population covers the 31 mainland provincial-level regions. Hong Kong, Macao and Taiwan are outside the series.</li><li><strong>A year is not a publication date.</strong> A 2024 observation can have been published in 2025. Every figure carries its reference year, and the source register below names the release.</li><li><strong>Revisions change comparisons.</strong> GDP, growth, income and urbanisation retain the initial annual communiqué values. Population uses census-rebased yearbook estimates. Do not derive real growth from the nominal GDP line.</li><li><strong>Rounding is deliberate.</strong> National GDP is displayed to ¥0.1 trillion; provincial GDP to ¥0.01 trillion. Calculated provincial GDP per person is rounded to the nearest ¥1,000. Rounded components may not sum exactly.</li></ol></section><section class="source-register"><span class="mini-label">SOURCE REGISTER</span><h2>Public releases, clearly credited</h2><p class="muted">The values were transcribed from public national statistics releases and the provincial, health and education releases below.</p>${StatsData.sources.map(source => `<article class="source-entry" id="source-${source.id}"><span class="source-id">${source.id}</span><div><h3>${source.title}</h3><p class="source-publisher">${source.publisher}</p><p>${source.scope}</p></div></article>`).join('')}</section><section class="panel definition-panel"><span class="mini-label">READ THE SMALL PRINT</span><h2>Definitions that make a difference</h2><details open><summary>GDP, real growth and GDP per person</summary><p>GDP is the value of final production within a region. The level is in current yuan; real growth adjusts for price changes. National GDP per capita is the published figure, generally using average population. Provincial GDP per person here is an approximation using year-end population, so it differs from an official per-capita series.</p></details><details><summary>Income is an average, not a typical household</summary><p>Disposable income is income available for consumption and saving after relevant deductions. The figures are annual means per resident in current yuan, not median income, wages or income per household. Urban and rural averages describe different resident groups.</p></details><details><summary>Urbanisation and age groups</summary><p>Urbanisation is the share of permanent residents living in urban areas. The age breakdown is 0–15, 16–59 and 60+, matching the annual release categories. It should not be compared directly with a 0–14 / 15–64 / 65+ breakdown. The 65+ population was 220.23 million in 2024 (N1).</p></details><details><summary>Education and health indicators</summary><p>Gross enrolment counts students at a level relative to the population of the official age group; it is not the share of all residents holding a degree. Compulsory education consolidation tracks retention through nine years. Life expectancy is a period measure of mortality conditions. Infant and maternal mortality use live births as the denominator.</p></details><details><summary>Exports, uncertainty and this edition</summary><p>Exports and imports cover goods measured by customs, not services. Values are rounded independently. This atlas is a fixed 2024 reference edition, not a live release feed; later revisions are not silently substituted. CSV downloads include units, year and source IDs. The year explorer updates annual series, while health, education, age, sector, trade and provincial snapshots remain explicitly labelled 2024.</p></details></section></div></div>`;
  }

  function render(route, state) {
    if (route === 'population') return population(state);
    if (route === 'economy') return economy(state);
    if (route === 'living') return living(state);
    if (route === 'regions') return regions(state);
    if (route === 'methodology') return methodology();
    return overview(state);
  }
  return { routes, pageInfo, heading, render, regionRows, provinceTable };
})();
