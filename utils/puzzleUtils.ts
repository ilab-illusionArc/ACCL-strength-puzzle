import { PuzzlePiece } from '../types';

export const generatePieces = (gridSize: number): PuzzlePiece[] => {
  const totalPieces = gridSize * gridSize;
  const pieces: PuzzlePiece[] = [];

  for (let i = 0; i < totalPieces; i++) {
    pieces.push({
      id: i,
      currentPos: i,
      isLocked: false,
      rotation: 0,
    });
  }
  return pieces;
};

// Fisher-Yates shuffle but ensures solvable puzzle for grid-swap?
// Actually for free swap (any to any), any shuffle is solvable.
// We just need to make sure we don't shuffle ALREADY correct pieces if we want to be strict,
// but for initial gen, just shuffle positions.
export const shufflePieces = (pieces: PuzzlePiece[]): PuzzlePiece[] => {
  const shuffled = [...pieces];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    // Swap currentPos values, not the pieces themselves in the array,
    // to maintain array index = currentPos mapping if we used that.
    // Actually, simpler: Shuffle the array, then assign currentPos based on new index.
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  
  // Update currentPos to match their new visual slots
  return shuffled.map((p, index) => ({
    ...p,
    currentPos: index,
    isLocked: p.id === index // Auto-lock if it randomly lands correctly? Maybe too easy. Let's force false.
  })).map(p => ({ ...p, isLocked: false }));
};

export const isSolved = (pieces: PuzzlePiece[]): boolean => {
  return pieces.every(p => p.id === p.currentPos);
};
