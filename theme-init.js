(function () {
  var VALID_ACCENTS = { emerald: true, sky: true, crimson: true, gold: true };
  try {
    var savedTheme = localStorage.getItem('portfolio-theme');
    var theme = savedTheme === 'light' || savedTheme === 'dark' ? savedTheme : 'dark';
    document.documentElement.setAttribute('data-theme', theme);

    var savedAccent = localStorage.getItem('portfolio-accent-v2');
    var accent = savedAccent && VALID_ACCENTS[savedAccent] ? savedAccent : 'emerald';
    document.documentElement.setAttribute('data-accent', accent);
  } catch (e) {
    document.documentElement.setAttribute('data-theme', 'dark');
    document.documentElement.setAttribute('data-accent', 'emerald');
  }
})();
