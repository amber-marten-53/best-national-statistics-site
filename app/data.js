/* Hand-transcribed, rounded published observations. Units and release vintages are explicit.
   GDP, growth, income and urbanisation use each year's initial national communiqué.
   Population uses the census-rebased year-end series in the China Statistical Yearbook.
   Provincial figures use 2024 provincial communiqués, rounded to ¥0.01 tn and 0.01m. */
const StatsData = (() => {
  const annual = [
    { year: 2015, gdp: 67.6708, growth: 6.9, population: 1383.26, perCapita: 49351, urban: 56.10, income: 21966, urbanIncome: 31195, ruralIncome: 11422 },
    { year: 2016, gdp: 74.4127, growth: 6.7, population: 1392.32, perCapita: 53980, urban: 57.35, income: 23821, urbanIncome: 33616, ruralIncome: 12363 },
    { year: 2017, gdp: 82.7122, growth: 6.9, population: 1400.11, perCapita: 59660, urban: 58.52, income: 25974, urbanIncome: 36396, ruralIncome: 13432 },
    { year: 2018, gdp: 90.0309, growth: 6.6, population: 1405.41, perCapita: 64644, urban: 59.58, income: 28228, urbanIncome: 39251, ruralIncome: 14617 },
    { year: 2019, gdp: 99.0865, growth: 6.1, population: 1410.08, perCapita: 70892, urban: 60.60, income: 30733, urbanIncome: 42359, ruralIncome: 16021 },
    { year: 2020, gdp: 101.5986, growth: 2.3, population: 1412.12, perCapita: 72447, urban: 63.89, income: 32189, urbanIncome: 43834, ruralIncome: 17131 },
    { year: 2021, gdp: 114.3670, growth: 8.1, population: 1412.60, perCapita: 80976, urban: 64.72, income: 35128, urbanIncome: 47412, ruralIncome: 18931 },
    { year: 2022, gdp: 121.0207, growth: 3.0, population: 1411.75, perCapita: 85698, urban: 65.22, income: 36883, urbanIncome: 49283, ruralIncome: 20133 },
    { year: 2023, gdp: 126.0582, growth: 5.2, population: 1409.67, perCapita: 89358, urban: 66.16, income: 39218, urbanIncome: 51821, ruralIncome: 21691 },
    { year: 2024, gdp: 134.9084, growth: 5.0, population: 1408.28, perCapita: 95749, urban: 67.00, income: 41314, urbanIncome: 54188, ruralIncome: 23119 },
  ];
  const provinces = [
    { name: 'Guangdong', chinese: '广东', region: 'East', gdp: 14.16, population: 127.80 },
    { name: 'Jiangsu', chinese: '江苏', region: 'East', gdp: 13.70, population: 85.26 },
    { name: 'Shandong', chinese: '山东', region: 'East', gdp: 9.86, population: 100.80 },
    { name: 'Zhejiang', chinese: '浙江', region: 'East', gdp: 9.01, population: 66.70 },
    { name: 'Sichuan', chinese: '四川', region: 'West', gdp: 6.47, population: 83.64 },
    { name: 'Henan', chinese: '河南', region: 'Central', gdp: 6.36, population: 97.85 },
    { name: 'Hubei', chinese: '湖北', region: 'Central', gdp: 6.00, population: 58.34 },
    { name: 'Fujian', chinese: '福建', region: 'East', gdp: 5.78, population: 41.93 },
    { name: 'Shanghai', chinese: '上海', region: 'East', gdp: 5.39, population: 24.80 },
    { name: 'Hunan', chinese: '湖南', region: 'Central', gdp: 5.32, population: 65.39 },
    { name: 'Anhui', chinese: '安徽', region: 'Central', gdp: 5.06, population: 61.23 },
    { name: 'Beijing', chinese: '北京', region: 'East', gdp: 4.98, population: 21.83 },
    { name: 'Hebei', chinese: '河北', region: 'East', gdp: 4.75, population: 73.78 },
    { name: 'Shaanxi', chinese: '陕西', region: 'West', gdp: 3.55, population: 39.53 },
    { name: 'Jiangxi', chinese: '江西', region: 'Central', gdp: 3.42, population: 45.02 },
    { name: 'Liaoning', chinese: '辽宁', region: 'Northeast', gdp: 3.26, population: 41.55 },
    { name: 'Chongqing', chinese: '重庆', region: 'West', gdp: 3.22, population: 31.90 },
    { name: 'Yunnan', chinese: '云南', region: 'West', gdp: 3.15, population: 46.55 },
    { name: 'Guangxi', chinese: '广西', region: 'West', gdp: 2.86, population: 50.13 },
    { name: 'Inner Mongolia', chinese: '内蒙古', region: 'West', gdp: 2.63, population: 23.88 },
    { name: 'Shanxi', chinese: '山西', region: 'Central', gdp: 2.55, population: 34.45 },
    { name: 'Guizhou', chinese: '贵州', region: 'West', gdp: 2.27, population: 38.60 },
    { name: 'Xinjiang', chinese: '新疆', region: 'West', gdp: 2.05, population: 26.23 },
    { name: 'Tianjin', chinese: '天津', region: 'East', gdp: 1.80, population: 13.64 },
    { name: 'Heilongjiang', chinese: '黑龙江', region: 'Northeast', gdp: 1.65, population: 30.29 },
    { name: 'Jilin', chinese: '吉林', region: 'Northeast', gdp: 1.44, population: 23.17 },
    { name: 'Gansu', chinese: '甘肃', region: 'West', gdp: 1.30, population: 24.58 },
    { name: 'Hainan', chinese: '海南', region: 'East', gdp: 0.79, population: 10.48 },
    { name: 'Ningxia', chinese: '宁夏', region: 'West', gdp: 0.55, population: 7.29 },
    { name: 'Qinghai', chinese: '青海', region: 'West', gdp: 0.40, population: 5.93 },
    { name: 'Xizang', chinese: '西藏', region: 'West', gdp: 0.28, population: 3.70 },
  ];
  const sectors = [
    { label: 'Services', detail: 'Tertiary industry', value: 76.5583, color: '#24675b' },
    { label: 'Industry & construction', detail: 'Secondary industry', value: 49.2087, color: '#aabdb0' },
    { label: 'Agriculture', detail: 'Primary industry', value: 9.1414, color: '#c0874f' },
  ];
  const ages = [
    { label: '0–15 years', value: 239.99, color: '#c0874f' },
    { label: '16–59 years', value: 857.98, color: '#24675b' },
    { label: '60 years & over', value: 310.31, color: '#aabdb0' },
  ];
  const indicators = {
    gdp: { name: 'Gross domestic product', short: 'GDP', unit: 'trillion yuan · current prices', axis: '¥ tn', digits: 1, source: 'N1', color: '#24675b' },
    population: { name: 'Year-end population', short: 'Population', unit: 'million people · census-rebased series', axis: 'million', digits: 2, source: 'N2', color: '#24675b' },
    income: { name: 'Disposable income per person', short: 'Income', unit: 'yuan per person · current prices', axis: 'yuan', digits: 0, source: 'N1', color: '#24675b' },
    urban: { name: 'Urban share of population', short: 'Urbanisation', unit: '% of permanent residents · annual releases', axis: '%', digits: 2, source: 'N1', color: '#24675b' },
    growth: { name: 'Real GDP growth', short: 'GDP growth', unit: '% change on previous year · constant prices', axis: '%', digits: 1, source: 'N1', color: '#24675b' },
  };
  const sources = [
    { id: 'N1', title: 'National economic & social development communiqués', publisher: 'Public national statistics releases, 2015–2024', scope: 'Initial annual GDP, GDP per capita, real growth, urbanisation and household income; 2024 trade, GDP sectors and age structure. These are release vintages, not a back-revised GDP series.' },
    { id: 'N2', title: 'China Statistical Yearbook · Population', publisher: 'Public national statistics releases, 2025 edition', scope: 'Year-end population, 2015–2024, using the population series rebased following the seventh national census. Coverage is the 31 mainland provincial-level regions.' },
    { id: 'H1', title: '2024 statistical bulletin on health development', publisher: 'Public national health statistics releases, 2025', scope: 'Life expectancy 79.0 years; infant mortality 4.0 per 1,000 live births; maternal mortality 14.3 per 100,000 live births; 7.37 health institution beds per 1,000 residents.' },
    { id: 'E1', title: '2024 statistical bulletin on education development', publisher: 'Public national education statistics releases, 2025', scope: 'Higher education gross enrolment 60.8%; nine-year compulsory education consolidation 95.9%; senior secondary gross enrolment 92.0%.' },
    { id: 'P1', title: '2024 provincial economic & social communiqués', publisher: 'Public provincial statistics releases, 2025', scope: 'GDP at current prices and year-end resident population for all 31 mainland provincial-level regions. Rounded to ¥0.01 trillion and 0.01 million; table GDP per person is an approximate calculation from these rounded values.' },
  ];
  const number = (value, digits = 0) => Number(value).toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
  const observation = year => annual.find(row => row.year === Number(year)) || annual[annual.length - 1];
  const provincePerCapita = row => Math.round(row.gdp * 1000000 / row.population / 1000) * 1000;
  return { annual, provinces, sectors, ages, indicators, sources, number, observation, provincePerCapita };
})();
