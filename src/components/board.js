// ============================================================
// AXIOMWAR — Board Renderer
// Renders main board and mini timeline boards
// ============================================================

import { PIECES } from '../engine/temporal.js';

function pieceSymbol(code) {
  return code ? (PIECES[code] || '') : '';
}

export function renderMainBoard(engine, container, { onSquareClick }) {
  container.innerHTML = '';
  const board = engine.board;
  const selected = engine.selected;
  const legalMoves = engine.legalMoves;
  const lastMove = engine.lastMove;
  const prophesyLocks = engine.getFutureProphecies();

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const sq = document.createElement('div');
      const isLight = (r + c) % 2 === 0;
      sq.className = 'sq ' + (isLight ? 'light' : 'dark');
      sq.dataset.row = r;
      sq.dataset.col = c;

      // Highlight last move
      if (lastMove) {
        if ((lastMove.from.row === r && lastMove.from.col === c) ||
            (lastMove.to.row === r && lastMove.to.col === c)) {
          sq.classList.add('last-move');
        }
      }

      // Selected
      if (selected && selected.row === r && selected.col === c) {
        sq.classList.add('selected');
      }

      // Legal moves
      const legal = legalMoves.find(m => m.row === r && m.col === c);
      if (legal) {
        sq.classList.add(legal.capture ? 'legal-capture' : 'legal-move');
      }

      // Prophesy locks
      if (prophesyLocks.has(`${r}-${c}`)) {
        sq.classList.add('prophesy-locked');
      }

      // Piece
      const piece = board[r][c];
      if (piece) {
        const span = document.createElement('span');
        span.className = 'piece';
        span.textContent = pieceSymbol(piece);
        sq.appendChild(span);
      }

      sq.addEventListener('click', () => onSquareClick(r, c));
      container.appendChild(sq);
    }
  }
}

export function renderMiniBoard(boardData, container, prophesyLocks = new Set()) {
  container.innerHTML = '';
  if (!boardData) {
    container.innerHTML = '<div style="color:var(--text-dim);font-size:0.7rem;padding:10px;text-align:center">No data</div>';
    return;
  }

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const sq = document.createElement('div');
      const isLight = (r + c) % 2 === 0;
      sq.className = 'sq ' + (isLight ? 'light' : 'dark');

      if (prophesyLocks.has(`${r}-${c}`)) {
        sq.classList.add('prophesy-locked');
      }

      const piece = boardData[r][c];
      if (piece) {
        sq.textContent = pieceSymbol(piece);
      }
      container.appendChild(sq);
    }
  }
}
