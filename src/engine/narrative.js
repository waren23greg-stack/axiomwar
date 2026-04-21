// ============================================================
// AXIOMWAR — Narrative Engine
// Tiered prose for temporal events
// ============================================================

const MOVE_LINES = [
  'The timeline shifts. A new axiom is written.',
  'Causality holds — for now.',
  'The present rewrites itself.',
  'One move closer to the paradox threshold.',
  'Each piece carries the weight of possibility.',
  'The board remembers everything.',
  'History watches from the edges.',
];

const REWIND_LINES = [
  'The past is rewritten. But at what cost?',
  'Temporal threads fracture. Paradox deepens.',
  'You have unmade what was made. The universe groans.',
  'Memory shifts. Were those moves ever played?',
  'The board forgets — the Paradox Meter does not.',
  'Time folds backward. This power has a price.',
];

const PROPHESY_LINES = [
  'A future square is locked. Fate has marked its claim.',
  'You have written the future — now live in it.',
  'The destiny field expands. One square is forbidden.',
  'Prophecy set. None shall tread there uninvited.',
];

const CHECK_LINES = [
  'The king stands exposed! History holds its breath.',
  'Check — the axiom of survival demands action.',
  'Danger cascades across the temporal field.',
  'The king is threatened. The future narrows.',
];

const HIGH_PARADOX_LINES = [
  'WARNING: Paradox threshold approaching. Reality weakens.',
  'The timeline fractures. Continued rewinding may end all.',
  'Temporal instability detected. Handle with care.',
];

const CAPTURE_LINES = [
  piece => `The ${piece} is removed from the timeline.`,
  piece => `${piece} falls — erased from the present.`,
  piece => `A piece exits the axiom field. The ${piece} is gone.`,
];

export function narrateMove({ piece, captured, check, paradox, temporal }) {
  if (temporal) {
    const pool = REWIND_LINES;
    return pool[Math.floor(Math.random() * pool.length)];
  }
  if (check) {
    return CHECK_LINES[Math.floor(Math.random() * CHECK_LINES.length)];
  }
  if (captured) {
    const pieceName = pieceFullName(captured);
    const fn = CAPTURE_LINES[Math.floor(Math.random() * CAPTURE_LINES.length)];
    return fn(pieceName);
  }
  if (paradox >= 70) {
    return HIGH_PARADOX_LINES[Math.floor(Math.random() * HIGH_PARADOX_LINES.length)];
  }
  return MOVE_LINES[Math.floor(Math.random() * MOVE_LINES.length)];
}

export function narrateProphesy() {
  return PROPHESY_LINES[Math.floor(Math.random() * PROPHESY_LINES.length)];
}

export function narrateGameEnd(result) {
  if (!result) return '';
  if (result.reason === 'checkmate') {
    const winner = result.winner === 'w' ? 'White' : 'Black';
    return `${winner} achieves ultimate axiom dominance. Checkmate — the game is over.`;
  }
  if (result.reason === 'stalemate') {
    return 'The timeline reaches equilibrium. Stalemate — neither side can move. The paradox resolves in silence.';
  }
  if (result.reason === 'paradox') {
    return 'PARADOX OVERLOAD — Reality collapses. The temporal field cannot sustain further rewriting. Both sides lose.';
  }
  return 'The game ends.';
}

function pieceFullName(code) {
  const map = { K: 'King', Q: 'Queen', R: 'Rook', B: 'Bishop', N: 'Knight', P: 'Pawn' };
  return map[code[1]] || 'piece';
}
