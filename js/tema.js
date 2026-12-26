/* tema antes do primeiro desenho: escolha guardada, depois o tema de quem abre */
(function () {
  var h = document.documentElement,
    t = null;
  try {
    t = localStorage.getItem('js-tema');
  } catch (e) {}
  if (t !== 'claro' && t !== 'escuro') {
    var d = h.getAttribute('data-theme');
    t = d === 'dark' || (!d && matchMedia('(prefers-color-scheme: dark)').matches) ? 'escuro' : 'claro';
  }
  h.dataset.tema = t;
})();
