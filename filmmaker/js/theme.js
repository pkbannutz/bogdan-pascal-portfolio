/* Start in light mode; keep any deliberate choice made after this update. */
(function () {
  let theme = 'light';
  try {
    const saved = localStorage.getItem('bp-filmmaker-theme-v2');
    if (saved === 'dark' || saved === 'light') theme = saved;
  } catch (error) {}
  document.documentElement.dataset.theme = theme;
})();
