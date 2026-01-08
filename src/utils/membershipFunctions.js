// 三角形歸屬函數 trimf(x, [a, b, c])
export function trimf(x, params) {
  const [a, b, c] = params;
  if (x <= a || x >= c) return 0;
  if (x === b) return 1;
  if (x < b) return (x - a) / (b - a);
  return (c - x) / (c - b);
}

// 梯形歸屬函數 trapmf(x, [a, b, c, d])
export function trapmf(x, params) {
  const [a, b, c, d] = params;
  if (x <= a || x >= d) return 0;
  if (x >= b && x <= c) return 1;
  if (x < b) return (x - a) / (b - a);
  return (d - x) / (d - c);
}

// 高斯歸屬函數 gaussmf(x, [sigma, c])
export function gaussmf(x, params) {
  const [sigma, c] = params;
  return Math.exp(-Math.pow(x - c, 2) / (2 * Math.pow(sigma, 2)));
}

// 根據類型計算歸屬度
export function calculateMembership(x, type, params) {
  switch (type) {
    case 'trimf':
      return trimf(x, params);
    case 'trapmf':
      return trapmf(x, params);
    case 'gaussmf':
      return gaussmf(x, params);
    default:
      return 0;
  }
}

// 產生歸屬函數的繪圖數據
export function generateMFData(type, params, range, points = 100) {
  const [min, max] = range;
  const step = (max - min) / points;
  const data = [];

  for (let i = 0; i <= points; i++) {
    const x = min + i * step;
    const y = calculateMembership(x, type, params);
    data.push({ x, y });
  }

  return data;
}
