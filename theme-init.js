(function () {
  var VALID_ACCENTS = { sky: true, crimson: true, emerald: true, gold: true };
  try {
    var savedTheme = localStorage.getItem('portfolio-theme');
    var prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
    var theme = savedTheme === 'light' || savedTheme === 'dark' ? savedTheme : (prefersLight ? 'light' : 'dark');
    document.documentElement.setAttribute('data-theme', theme);

    var savedAccent = localStorage.getItem('portfolio-accent');
    var accent = savedAccent && VALID_ACCENTS[savedAccent] ? savedAccent : 'sky';
    document.documentElement.setAttribute('data-accent', accent);
  } catch (e) {
    document.documentElement.setAttribute('data-theme', 'dark');
    document.documentElement.setAttribute('data-accent', 'sky');
  }
})();
