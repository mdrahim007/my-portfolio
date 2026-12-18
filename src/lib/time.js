// Dates on the site are Dhaka dates. Kept apart from site.js so tests can use them
// without a browser.

export const dhaka = (opts) => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dhaka', ...opts });

// 'YYYY-MM' as a number of years, and as 'Mar 2021'.
export const ymNum = (ym) => {
  const [y, m] = ym.split('-').map(Number);
  return y + (m - 1) / 12;
};
export const ymLabel = (ym) => {
  const [y, m] = ym.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleString('en-GB', { month: 'short', year: 'numeric' });
};
export const nowNum = () => {
  const d = new Date();
  return d.getFullYear() + (d.getMonth() + d.getDate() / 31) / 12;
};
