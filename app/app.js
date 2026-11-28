/* State, hash navigation, filters and data downloads. Works from HTTP and file://. */
(() => {
  const state = {
    route: 'overview', year: 2024, indicator: 'gdp', mode: 'line',
    search: '', region: 'All', regionMetric: 'gdp', sort: 'gdp', direction: -1,
  };
  const content = document.getElementById('page-content');
  const heading = document.getElementById('page-heading');
  const slider = document.getElementById('year');
  const output = document.getElementById('year-output');
  const toolbar = document.getElementById('year-toolbar');
  const announce = text => { document.getElementById('announcement').textContent = text; };
  const phoneLayout = window.matchMedia('(max-width: 760px)');
  phoneLayout.addEventListener('change', () => {
    if (document.getElementById('trend-chart')) {
      document.getElementById('trend-chart').innerHTML = StatsCharts.trend(state.indicator, state.year, state.mode);
    }
  });

  function renderPage() {
    heading.innerHTML = StatsViews.heading(state.route, state.year);
    content.innerHTML = StatsViews.render(state.route, state);
    toolbar.hidden = ['regions', 'methodology'].includes(state.route);
    output.value = String(state.year);
    slider.value = String(state.year);
    slider.setAttribute('aria-valuetext', `${state.year}, statistical reference year`);
    document.getElementById('latest-year').disabled = state.year === 2024;
  }

  function navigate() {
    const requested = location.hash.slice(1) || 'overview';
    // The skip link must move focus without changing the selected section.
    if (requested === 'main') {
      document.getElementById('main').focus();
      return;
    }
    const route = StatsViews.routes.includes(requested) ? requested : 'overview';
    const changed = route !== state.route;
    state.route = route;
    if (changed) {
      const presets = { overview: ['gdp', 'line'], population: ['population', 'line'], economy: ['growth', 'bar'], living: ['income', 'line'] };
      if (presets[route]) [state.indicator, state.mode] = presets[route];
    }
    document.querySelectorAll('[data-route]').forEach(link => {
      if (link.dataset.route === route) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    document.title = `${StatsViews.pageInfo[route].title} — Fieldnote / China`;
    renderPage();
    if (changed) {
      window.scrollTo(0, 0);
      announce(`${StatsViews.pageInfo[route].title} Section opened.`);
    }
  }

  function updateYear(year) {
    state.year = Math.min(2024, Math.max(2015, Number(year)));
    renderPage();
    announce(`Showing ${state.year}. Annual indicators and the chart are updated; fixed snapshots retain their labelled year.`);
  }

  function updateRegions(focusSort) {
    const rows = StatsViews.regionRows(state);
    document.getElementById('province-table').innerHTML = StatsViews.provinceTable(state);
    document.getElementById('region-ranking').innerHTML = StatsCharts.rankings(rows, state.regionMetric);
    document.getElementById('region-count').textContent = String(rows.length);
    if (focusSort) content.querySelector(`[data-sort="${focusSort}"]`)?.focus({ preventScroll: true });
    announce(`${rows.length} regions match. Sorted by ${state.sort === 'perCapita' ? 'GDP per person' : state.sort}, ${state.direction === 1 ? 'ascending' : 'descending'}.`);
  }

  function downloadCSV(filename, rows) {
    const cell = value => `"${String(value).replace(/"/g, '""')}"`;
    const body = '\uFEFF' + rows.map(row => row.map(cell).join(',')).join('\r\n') + '\r\n';
    const url = URL.createObjectURL(new Blob([body], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    announce(`${filename} downloaded.`);
  }

  function exportTrend() {
    const config = StatsData.indicators[state.indicator];
    downloadCSV(`fieldnote-china-${state.indicator}-2015-2024.csv`, [
      ['Year', 'Indicator', 'Value', 'Unit', 'Source ID', 'Vintage'],
      ...StatsData.annual.map(row => [row.year, config.name, row[state.indicator], config.unit, config.source, state.indicator === 'population' ? 'Census-rebased yearbook series' : 'Initial annual national communique']),
    ]);
  }

  function exportRegions() {
    downloadCSV('fieldnote-china-regions-2024.csv', [
      ['Year', 'Region', 'Chinese name', 'Area', 'GDP (trillion current yuan, rounded)', 'Year-end population (million, rounded)', 'Approx GDP per person (yuan, rounded to 1000)', 'Source ID'],
      ...StatsViews.regionRows(state).map(row => [2024, row.name, row.chinese, row.region, row.gdp, row.population, StatsData.provincePerCapita(row), 'P1']),
    ]);
  }

  slider.addEventListener('input', event => updateYear(event.target.value));
  document.getElementById('latest-year').addEventListener('click', () => updateYear(2024));
  window.addEventListener('hashchange', navigate);
  content.addEventListener('input', event => {
    if (event.target.id === 'region-search') {
      state.search = event.target.value;
      updateRegions();
    }
  });
  content.addEventListener('change', event => {
    const control = event.target;
    if (control.id === 'indicator') {
      state.indicator = control.value;
      renderPage();
      document.getElementById('indicator').focus({ preventScroll: true });
      announce(`Chart changed to ${StatsData.indicators[state.indicator].name}.`);
    }
    if (control.id === 'region-filter') {
      state.region = control.value;
      updateRegions();
    }
    if (control.id === 'region-metric') {
      state.regionMetric = control.value;
      state.sort = control.value;
      state.direction = -1;
      updateRegions();
    }
  });
  content.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.view) {
      state.mode = button.dataset.view;
      renderPage();
      content.querySelector(`[data-view="${state.mode}"]`).focus({ preventScroll: true });
      announce(`Showing ${state.mode === 'bar' ? 'bar chart' : state.mode === 'line' ? 'line chart' : 'data table'}.`);
    }
    if (button.dataset.sort) {
      state.direction = state.sort === button.dataset.sort ? -state.direction : button.dataset.sort === 'name' ? 1 : -1;
      state.sort = button.dataset.sort;
      updateRegions(button.dataset.sort);
    }
    if (button.dataset.action === 'download-trend') exportTrend();
    if (button.dataset.action === 'download-regions') exportRegions();
    if (button.dataset.action === 'reset-regions') {
      Object.assign(state, { search: '', region: 'All', regionMetric: 'gdp', sort: 'gdp', direction: -1 });
      renderPage();
      document.getElementById('region-search').focus({ preventScroll: true });
      announce('Filters reset. All 31 regions shown.');
    }
  });
  navigate();
})();
