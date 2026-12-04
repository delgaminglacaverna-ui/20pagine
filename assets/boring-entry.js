// Boring opens directly: no homework gate in this variant.
(async function () {
  const container = document.getElementById('entry-root');
  const game = document.getElementById('boring-game');
  try {
    await import('/assets/boring.js');
    container.hidden = true;
    game.hidden = false;
  } catch {
    game.hidden = true;
    container.hidden = false;
    container.textContent = 'Impossibile caricare il gioco. Ricarica la pagina.';
  }
})();
