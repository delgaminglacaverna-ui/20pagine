(function () {
  const messages = [
    'PERFAVORE CAMBIA',
    'Ti prego, non questi scacchi.',
    'Ho preparato gli orologi per te…',
    'Una partitina nella versione normale?',
    'Qui il tempo non passa MAI.',
    'Mi manca il mio Estremo.',
    'Dai, torna agli scacchi belli.',
    'Anche RISIO va bene, ti prego.',
    'Sto implorando una scheda del browser.',
    'Solo otto caselle? Davvero?',
    'Prometto che farò il bravo.',
    'I miei orologi si sentono soli.',
    'Non lasciarmi nella versione noiosa.',
    'Ti scongiuro, cambia modalità.',
    'PERFAVORE. CAMBIA. TI PREGO.'
  ];
  let index = 0, timer;
  const show = () => { document.title = 'Chronos: ' + messages[index]; };
  function stop() { if (timer !== undefined) clearInterval(timer); timer = undefined; }
  function start() {
    stop();
    if (document.hidden) return;
    timer = setInterval(() => { index = (index + 1) % messages.length; show(); }, 4000);
  }
  document.addEventListener('visibilitychange', start);
  window.addEventListener('pagehide', stop);
  window.addEventListener('pageshow', start);
  show(); start();
})();
