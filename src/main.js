// ============================================================
// AXIOMWAR — Main Entry Point
// Orchestrates engine, rendering, and UI
// ============================================================

import { TemporalEngine } from './engine/temporal.js';
import { narrateMove, narrateProphesy, narrateGameEnd } from './engine/narrative.js';
import { renderMainBoard, renderMiniBoard } from './components/board.js';
import { updateHUD, updateMoveLog, setNarrative, showModal, hideModal } from './components/hud.js';

const engine = new TemporalEngine();

let prophesyMode = false;

const mainBoardEl = document.getElementById('main-board');
const pastBoardEl = document.getElementById('past-board');
const futureBoardEl = document.getElementById('future-board');

function fullRender() {
  renderMainBoard(engine, mainBoardEl, { onSquareClick: handleSquareClick });
  renderMiniBoard(engine.getPast(2), pastBoardEl);
  renderMiniBoard(engine.board, futureBoardEl, engine.getFutureProphecies());
  updateHUD(engine);
  updateMoveLog(engine.moveLog);
}

function handleSquareClick(row, col) {
  if (engine.gameOver) return;

  // Prophesy mode
  if (prophesyMode) {
    const result = engine.useProphesy(row, col);
    if (result) {
      setNarrative(narrateProphesy());
      updateHUD(engine);
      updateMoveLog(engine.moveLog);
      renderMainBoard(engine, mainBoardEl, { onSquareClick: handleSquareClick });
      renderMiniBoard(engine.board, futureBoardEl, engine.getFutureProphecies());
    }
    prophesyMode = false;
    document.getElementById('prophesy-btn').classList.remove('active');
    return;
  }

  const result = engine.selectSquare(row, col);
  if (!result) return;

  if (result.type === 'move') {
    // Determine if opponent is in check
    const inCheck = engine._isInCheck(engine.turn);
    const narrative = narrateMove({
      piece: result.piece,
      captured: result.captured,
      check: inCheck,
      paradox: engine.paradox,
      temporal: false
    });
    setNarrative(narrative);

    fullRender();

    if (result.gameOver) {
      const endText = narrateGameEnd(result.gameResult);
      const title = result.gameResult.reason === 'checkmate'
        ? `${result.gameResult.winner === 'w' ? 'WHITE' : 'BLACK'} WINS`
        : result.gameResult.reason === 'stalemate' ? 'STALEMATE' : 'PARADOX COLLAPSE';
      setTimeout(() => showModal(title, endText), 600);
    }
  } else if (result.type === 'prophesy_block') {
    setNarrative(result.narrative);
  } else {
    // Just a selection/deselection
    renderMainBoard(engine, mainBoardEl, { onSquareClick: handleSquareClick });
  }
}

// ── Token buttons ──
document.getElementById('rewind-btn').addEventListener('click', () => {
  if (engine.rewindTokens <= 0 || engine.history.length < 2) return;
  const result = engine.useRewind();
  if (result) {
    setNarrative(narrateMove({ temporal: true }));
    fullRender();
  }
});

document.getElementById('prophesy-btn').addEventListener('click', () => {
  if (engine.prophesyTokens <= 0) return;
  prophesyMode = !prophesyMode;
  document.getElementById('prophesy-btn').classList.toggle('active', prophesyMode);
  if (prophesyMode) {
    setNarrative('Click any square to lock it as a prophesy — preventing all movement into that space.');
  } else {
    setNarrative('Prophesy mode cancelled.');
  }
});

// ── New Game modal ──
document.getElementById('modal-ok').addEventListener('click', () => {
  engine.reset();
  prophesyMode = false;
  document.getElementById('prophesy-btn').classList.remove('active');
  hideModal();
  setNarrative('The axioms of war have been reset. Make your move.');
  fullRender();
});

// ── Initial render ──
fullRender();
setNarrative('The axioms of war have been set. White moves first.');
