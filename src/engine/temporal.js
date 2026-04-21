// ============================================================
// AXIOMWAR — Temporal Engine
// Manages causal state: past snapshots, present board, future locks
// ============================================================

export const PIECES = {
  wK: '♔', wQ: '♕', wR: '♖', wB: '♗', wN: '♘', wP: '♙',
  bK: '♚', bQ: '♛', bR: '♜', bB: '♝', bN: '♞', bP: '♟'
};

export const INITIAL_BOARD = [
  ['bR','bN','bB','bQ','bK','bB','bN','bR'],
  ['bP','bP','bP','bP','bP','bP','bP','bP'],
  [null,null,null,null,null,null,null,null],
  [null,null,null,null,null,null,null,null],
  [null,null,null,null,null,null,null,null],
  [null,null,null,null,null,null,null,null],
  ['wP','wP','wP','wP','wP','wP','wP','wP'],
  ['wR','wN','wB','wQ','wK','wB','wN','wR']
];

export class TemporalEngine {
  constructor() {
    this.reset();
  }

  reset() {
    this.board = this._cloneBoard(INITIAL_BOARD);
    this.turn = 'w'; // 'w' or 'b'
    this.history = [];          // array of board snapshots
    this.moveLog = [];          // array of move notations
    this.paradox = 0;           // 0–100
    this.rewindTokens = 3;
    this.prophesyTokens = 2;
    this.prophesyLocks = new Set(); // "row-col" strings
    this.selected = null;       // {row, col}
    this.legalMoves = [];       // [{row, col, capture}]
    this.lastMove = null;       // {from, to}
    this.enPassant = null;      // {row, col} square
    this.castlingRights = { wK: true, wQ: true, bK: true, bQ: true };
    this.halfMoves = 0;
    this.gameOver = false;
    this.gameResult = null;
  }

  _cloneBoard(b) {
    return b.map(r => [...r]);
  }

  getPast(stepsBack = 2) {
    const idx = this.history.length - stepsBack;
    if (idx < 0) return null;
    return this.history[idx].board;
  }

  getFutureProphecies() {
    return this.prophesyLocks;
  }

  // ── SELECTION ──
  selectSquare(row, col) {
    if (this.gameOver) return null;

    const piece = this.board[row][col];

    // If a piece is already selected
    if (this.selected) {
      const move = this.legalMoves.find(m => m.row === row && m.col === col);
      if (move) {
        return this._executeMove(this.selected.row, this.selected.col, row, col);
      }
      // Reselect if clicking own piece
      if (piece && piece[0] === this.turn) {
        this.selected = { row, col };
        this.legalMoves = this._getLegalMoves(row, col);
        return { type: 'select' };
      }
      this.selected = null;
      this.legalMoves = [];
      return { type: 'deselect' };
    }

    // First click — select
    if (piece && piece[0] === this.turn) {
      // Block if prophesy locked
      if (this.prophesyLocks.has(`${row}-${col}`)) {
        return { type: 'prophesy_block', narrative: 'The future has locked this square. Destiny resists.' };
      }
      this.selected = { row, col };
      this.legalMoves = this._getLegalMoves(row, col);
      return { type: 'select' };
    }

    return null;
  }

  // ── MOVE EXECUTION ──
  _executeMove(fr, fc, tr, tc) {
    const piece = this.board[fr][fc];
    const captured = this.board[tr][tc];

    // Check prophesy locks
    if (this.prophesyLocks.has(`${tr}-${tc}`)) {
      // Prophesy locks prevent pieces moving INTO locked squares
      this.selected = null;
      this.legalMoves = [];
      return { type: 'prophesy_block', narrative: 'The future forbids this square. Prophecy holds firm.' };
    }

    // Snapshot for history before move
    this.history.push({
      board: this._cloneBoard(this.board),
      enPassant: this.enPassant,
      castlingRights: { ...this.castlingRights }
    });

    // Execute on board
    this.board[tr][tc] = piece;
    this.board[fr][fc] = null;

    // En passant capture
    if (piece[1] === 'P' && fc !== tc && !captured) {
      this.board[fr][tc] = null;
    }

    // Update en passant
    if (piece[1] === 'P' && Math.abs(tr - fr) === 2) {
      this.enPassant = { row: (fr + tr) / 2, col: fc };
    } else {
      this.enPassant = null;
    }

    // Castling
    if (piece[1] === 'K') {
      if (fc === 4 && tc === 6) { // King-side
        this.board[fr][5] = this.board[fr][7];
        this.board[fr][7] = null;
      } else if (fc === 4 && tc === 2) { // Queen-side
        this.board[fr][3] = this.board[fr][0];
        this.board[fr][0] = null;
      }
      if (piece[0] === 'w') { this.castlingRights.wK = false; this.castlingRights.wQ = false; }
      else { this.castlingRights.bK = false; this.castlingRights.bQ = false; }
    }

    if (piece[1] === 'R') {
      if (fc === 0) { if (piece[0] === 'w') this.castlingRights.wQ = false; else this.castlingRights.bQ = false; }
      if (fc === 7) { if (piece[0] === 'w') this.castlingRights.wK = false; else this.castlingRights.bK = false; }
    }

    // Pawn promotion
    if (piece[1] === 'P' && (tr === 0 || tr === 7)) {
      this.board[tr][tc] = piece[0] + 'Q';
    }

    // Remove expired prophesy locks
    this.prophesyLocks.delete(`${tr}-${tc}`);

    const notation = this._notation(piece, fr, fc, tr, tc, captured);
    this.moveLog.push({ notation, temporal: false });
    this.lastMove = { from: { row: fr, col: fc }, to: { row: tr, col: tc } };

    this.selected = null;
    this.legalMoves = [];
    this.turn = this.turn === 'w' ? 'b' : 'w';

    // Check game end
    const result = this._checkGameEnd();
    if (result) {
      this.gameOver = true;
      this.gameResult = result;
    }

    return {
      type: 'move',
      piece, from: { row: fr, col: fc }, to: { row: tr, col: tc },
      captured, notation,
      gameOver: this.gameOver,
      gameResult: this.gameResult
    };
  }

  // ── REWIND TOKEN ──
  useRewind() {
    if (this.rewindTokens <= 0 || this.history.length < 2) return null;
    const stepsBack = Math.min(2, this.history.length);
    const snapshot = this.history[this.history.length - stepsBack];
    this.history = this.history.slice(0, this.history.length - stepsBack);
    this.board = this._cloneBoard(snapshot.board);
    this.enPassant = snapshot.enPassant;
    this.castlingRights = { ...snapshot.castlingRights };
    this.turn = this.turn === 'w' ? 'b' : 'w';
    if (stepsBack === 2) this.turn = this.turn === 'w' ? 'b' : 'w'; // restore
    this.rewindTokens--;
    this.paradox = Math.min(100, this.paradox + 20);
    this.moveLog.push({ notation: `↺ REWIND`, temporal: true });
    this.lastMove = null;
    this.selected = null;
    this.legalMoves = [];
    this.gameOver = false;
    this.gameResult = null;
    return { paradox: this.paradox };
  }

  // ── PROPHESY TOKEN ──
  useProphesy(row, col) {
    if (this.prophesyTokens <= 0) return null;
    const key = `${row}-${col}`;
    if (this.prophesyLocks.has(key)) {
      this.prophesyLocks.delete(key);
      return { unlocked: true };
    }
    this.prophesyLocks.add(key);
    this.prophesyTokens--;
    this.paradox = Math.min(100, this.paradox + 10);
    this.moveLog.push({ notation: `◈ PROPHESY ${this._sq(row, col)}`, temporal: true });
    return { locked: true, paradox: this.paradox };
  }

  // ── LEGAL MOVE GENERATION ──
  _getLegalMoves(row, col) {
    const piece = this.board[row][col];
    if (!piece) return [];
    const raw = this._rawMoves(row, col, piece);
    return raw.filter(m => !this._wouldBeInCheck(row, col, m.row, m.col, piece[0]));
  }

  _rawMoves(row, col, piece) {
    const color = piece[0];
    const type = piece[1];
    const moves = [];
    const opp = color === 'w' ? 'b' : 'w';

    const add = (r, c, cap = false) => {
      if (r < 0 || r > 7 || c < 0 || c > 7) return false;
      const target = this.board[r][c];
      if (target && target[0] === color) return false;
      if (cap && !target) return false;
      moves.push({ row: r, col: c, capture: !!target });
      return !target;
    };

    const slide = (dr, dc) => {
      let r = row + dr, c = col + dc;
      while (r >= 0 && r <= 7 && c >= 0 && c <= 7) {
        const target = this.board[r][c];
        if (target) { if (target[0] === opp) moves.push({ row: r, col: c, capture: true }); break; }
        moves.push({ row: r, col: c, capture: false });
        r += dr; c += dc;
      }
    };

    switch (type) {
      case 'P': {
        const dir = color === 'w' ? -1 : 1;
        const startRow = color === 'w' ? 6 : 1;
        // Forward
        if (!this.board[row + dir]?.[col]) {
          moves.push({ row: row + dir, col, capture: false });
          if (row === startRow && !this.board[row + 2 * dir]?.[col])
            moves.push({ row: row + 2 * dir, col, capture: false });
        }
        // Captures
        for (const dc of [-1, 1]) {
          const r = row + dir, c = col + dc;
          if (r >= 0 && r <= 7 && c >= 0 && c <= 7) {
            const t = this.board[r][c];
            if (t && t[0] === opp) moves.push({ row: r, col: c, capture: true });
            if (this.enPassant && this.enPassant.row === r && this.enPassant.col === c)
              moves.push({ row: r, col: c, capture: true });
          }
        }
        break;
      }
      case 'N':
        for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]])
          add(row+dr, col+dc);
        break;
      case 'B':
        [[-1,-1],[-1,1],[1,-1],[1,1]].forEach(([dr,dc]) => slide(dr,dc));
        break;
      case 'R':
        [[-1,0],[1,0],[0,-1],[0,1]].forEach(([dr,dc]) => slide(dr,dc));
        break;
      case 'Q':
        [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]].forEach(([dr,dc]) => slide(dr,dc));
        break;
      case 'K': {
        for (const [dr,dc] of [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]])
          add(row+dr, col+dc);
        // Castling
        if (!this._isInCheck(color)) {
          if (color === 'w' && row === 7) {
            if (this.castlingRights.wK && !this.board[7][5] && !this.board[7][6] &&
                !this._squareAttacked(7,5,opp) && !this._squareAttacked(7,6,opp))
              moves.push({ row: 7, col: 6, capture: false });
            if (this.castlingRights.wQ && !this.board[7][3] && !this.board[7][2] && !this.board[7][1] &&
                !this._squareAttacked(7,3,opp) && !this._squareAttacked(7,2,opp))
              moves.push({ row: 7, col: 2, capture: false });
          }
          if (color === 'b' && row === 0) {
            if (this.castlingRights.bK && !this.board[0][5] && !this.board[0][6] &&
                !this._squareAttacked(0,5,color) && !this._squareAttacked(0,6,color))
              moves.push({ row: 0, col: 6, capture: false });
            if (this.castlingRights.bQ && !this.board[0][3] && !this.board[0][2] && !this.board[0][1] &&
                !this._squareAttacked(0,3,color) && !this._squareAttacked(0,2,color))
              moves.push({ row: 0, col: 2, capture: false });
          }
        }
        break;
      }
    }
    return moves;
  }

  _wouldBeInCheck(fr, fc, tr, tc, color) {
    const saved = this._cloneBoard(this.board);
    this.board[tr][tc] = this.board[fr][fc];
    this.board[fr][fc] = null;
    const inCheck = this._isInCheck(color);
    this.board = saved;
    return inCheck;
  }

  _isInCheck(color) {
    // Find king
    let kr = -1, kc = -1;
    for (let r = 0; r < 8; r++)
      for (let c = 0; c < 8; c++)
        if (this.board[r][c] === color + 'K') { kr = r; kc = c; }
    if (kr === -1) return true;
    return this._squareAttacked(kr, kc, color === 'w' ? 'b' : 'w');
  }

  _squareAttacked(row, col, byColor) {
    for (let r = 0; r < 8; r++)
      for (let c = 0; c < 8; c++) {
        const p = this.board[r][c];
        if (!p || p[0] !== byColor) continue;
        const moves = this._rawMoves(r, c, p);
        if (moves.some(m => m.row === row && m.col === col)) return true;
      }
    return false;
  }

  _checkGameEnd() {
    const opp = this.turn;
    const hasLegal = this._hasAnyLegalMoves(opp);
    if (!hasLegal) {
      if (this._isInCheck(opp)) return { winner: opp === 'w' ? 'b' : 'w', reason: 'checkmate' };
      return { winner: null, reason: 'stalemate' };
    }
    if (this.paradox >= 100) return { winner: null, reason: 'paradox' };
    return null;
  }

  _hasAnyLegalMoves(color) {
    for (let r = 0; r < 8; r++)
      for (let c = 0; c < 8; c++) {
        const p = this.board[r][c];
        if (p && p[0] === color && this._getLegalMoves(r, c).length > 0) return true;
      }
    return false;
  }

  _sq(r, c) {
    return String.fromCharCode(97 + c) + (8 - r);
  }

  _notation(piece, fr, fc, tr, tc, captured) {
    const sym = piece[1] === 'P' ? '' : piece[1];
    const cap = captured ? 'x' : '';
    const from = piece[1] === 'P' && captured ? String.fromCharCode(97 + fc) : '';
    return sym + from + cap + this._sq(tr, tc);
  }
}
