// ============================================================
// AXIOMWAR — HUD Controller
// Updates paradox bar, tokens, turn, narrative, move log
// ============================================================

export function updateHUD(engine) {
  // Paradox
  const paradox = engine.paradox;
  document.getElementById('paradox-fill').style.width = paradox + '%';
  document.getElementById('paradox-value').textContent = paradox + '%';

  // Tokens
  const rewindBtn = document.getElementById('rewind-btn');
  const prophesyBtn = document.getElementById('prophesy-btn');
  document.getElementById('rewind-count').textContent = engine.rewindTokens;
  document.getElementById('prophesy-count').textContent = engine.prophesyTokens;
  rewindBtn.disabled = engine.rewindTokens <= 0 || engine.history.length < 2 || engine.gameOver;
  prophesyBtn.disabled = engine.prophesyTokens <= 0 || engine.gameOver;

  // Turn
  const turnText = document.getElementById('turn-text');
  if (engine.gameOver) {
    turnText.textContent = 'GAME OVER';
  } else {
    turnText.textContent = engine.turn === 'w' ? "WHITE'S TURN" : "BLACK'S TURN";
  }
}

export function updateMoveLog(moveLog) {
  const list = document.getElementById('move-list');
  list.innerHTML = '';
  const recent = moveLog.slice(-20);
  recent.forEach(({ notation, temporal }) => {
    const li = document.createElement('li');
    li.textContent = notation;
    if (temporal) li.classList.add('temporal');
    list.appendChild(li);
  });
  list.scrollTop = list.scrollHeight;
}

export function setNarrative(text) {
  const el = document.getElementById('narrative-text');
  el.style.opacity = '0';
  setTimeout(() => {
    el.textContent = text;
    el.style.opacity = '1';
  }, 150);
}

export function showModal(title, body) {
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').textContent = body;
  document.getElementById('modal').classList.remove('hidden');
}

export function hideModal() {
  document.getElementById('modal').classList.add('hidden');
}
