import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useDragControls } from 'framer-motion';
import { PuzzlePiece, LevelConfig, GameMode } from '../types';
import { PUZZLE_IMAGE_URL } from '../constants';
import { playSelectSound, playSnapSound } from '../utils/audioUtils';

interface PuzzleBoardProps {
  pieces: PuzzlePiece[];
  config: LevelConfig;
  gameMode: GameMode;
  onSwap: (id1: number, id2: number) => void;
  onPieceSnap?: (pieceId: number) => void;
  onComplete: () => void;
  isGameActive: boolean;
}

export const PuzzleBoard: React.FC<PuzzleBoardProps> = ({ 
  pieces, 
  config, 
  gameMode,
  onSwap, 
  onPieceSnap,
  isGameActive 
}) => {
  const { gridSize, showOutline } = config;
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [aspectRatio, setAspectRatio] = useState(16/9); // Default to 16:9
  const [imageError, setImageError] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const gridRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Load image to determine aspect ratio and check for errors
  useEffect(() => {
    if (!PUZZLE_IMAGE_URL) return; 
    
    const img = new Image();
    img.src = PUZZLE_IMAGE_URL;
    
    img.onload = () => {
      setImageError(false);
      if (img.naturalWidth && img.naturalHeight) {
        setAspectRatio(img.naturalWidth / img.naturalHeight);
      }
    };
    
    img.onerror = () => {
      console.warn("Failed to load puzzle image, falling back to numbered tiles.");
      setImageError(true);
    };
  }, []);

  // Calculate piece size percentage
  const pieceSize = 100 / gridSize;

  // --- CLASSIC MODE HANDLER ---
  const handlePieceClick = (clickedPiece: PuzzlePiece) => {
    if (!isGameActive || gameMode !== GameMode.CLASSIC) return;
    if (clickedPiece.isLocked) return;

    playSelectSound();

    if (selectedId === null) {
      setSelectedId(clickedPiece.id);
    } else {
      if (selectedId === clickedPiece.id) {
        setSelectedId(null);
      } else {
        onSwap(selectedId, clickedPiece.id);
        setSelectedId(null);
      }
    }
  };

  // --- JIGSAW MODE HANDLER ---
  const handleDragEnd = (event: any, info: any, piece: PuzzlePiece) => {
    if (piece.isLocked || gameMode !== GameMode.JIGSAW) return;
    
    // Find the correct grid slot element
    const targetSlot = gridRefs.current[piece.id];
    
    if (targetSlot) {
      const targetRect = targetSlot.getBoundingClientRect();
      // Use info.point.x/y which are viewport coordinates of pointer
      const dropX = info.point.x;
      const dropY = info.point.y;
      
      // Calculate center of target
      const targetCenterX = targetRect.left + targetRect.width / 2;
      const targetCenterY = targetRect.top + targetRect.height / 2;

      // Distance
      const dist = Math.hypot(dropX - targetCenterX, dropY - targetCenterY);
      
      // Threshold for snapping (e.g., 50px radius)
      if (dist < 50) {
        if (onPieceSnap) onPieceSnap(piece.id);
      }
    }
  };

  const renderPieceContent = (piece: PuzzlePiece, isTray = false) => {
    const originalRow = Math.floor(piece.id / gridSize);
    const originalCol = piece.id % gridSize;
    const bgX = (originalCol / (gridSize - 1)) * 100;
    const bgY = (originalRow / (gridSize - 1)) * 100;

    // Blank State Fallback (No URL or Image Load Failed)
    if (!PUZZLE_IMAGE_URL || imageError) {
      return (
        <div 
          className={`w-full h-full relative border-[0.5px] border-white/20 shadow-sm ${isTray ? 'rounded-sm' : ''} bg-gray-200 dark:bg-slate-600 flex items-center justify-center`}
        >
          {/* Show ID clearly when no image */}
          <span className="text-gray-500 dark:text-slate-300 font-bold text-lg select-none">
            {piece.id + 1}
          </span>

          {/* Highlight Overlay */}
          <AnimatePresence>
            {piece.isLocked && !isTray && (
              <motion.div 
                initial={{ opacity: 0.8, backgroundColor: '#4ade80' }} 
                animate={{ opacity: 0 }} 
                exit={{ opacity: 0 }}
                transition={{ duration: 0.8 }}
                className="absolute inset-0 pointer-events-none" 
              />
            )}
          </AnimatePresence>
        </div>
      );
    }

    return (
      <div 
        className={`w-full h-full relative border-[0.5px] border-white/20 shadow-sm ${isTray ? 'rounded-sm' : ''}`}
        style={{
          backgroundImage: `url(${PUZZLE_IMAGE_URL})`,
          // Force scale to grid size in both dimensions to ensure full coverage without relying on 'auto' height
          backgroundSize: `${gridSize * 100}% ${gridSize * 100}%`,
          backgroundPosition: `${bgX}% ${bgY}%`,
        }}
      >
        {/* Highlight Overlay */}
        <AnimatePresence>
          {piece.isLocked && !isTray && (
            <motion.div 
              initial={{ opacity: 0.8, backgroundColor: '#4ade80' }} 
              animate={{ opacity: 0 }} 
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8 }}
              className="absolute inset-0 pointer-events-none" 
            />
          )}
        </AnimatePresence>
      </div>
    );
  };

  // ------------------------------------
  // RENDER: CLASSIC MODE
  // ------------------------------------
  if (gameMode === GameMode.CLASSIC) {
    return (
      <div 
        className="relative w-full max-w-[600px] mx-auto bg-gray-200 dark:bg-slate-800 border-4 border-[#203DA5] dark:border-[#5c7cfa] rounded-sm shadow-2xl overflow-hidden"
        style={{ aspectRatio: aspectRatio }}
      >
        {showOutline && PUZZLE_IMAGE_URL && !imageError && (
          <div 
            className="absolute inset-0 opacity-20 pointer-events-none transition-opacity duration-500"
            style={{
              backgroundImage: `url(${PUZZLE_IMAGE_URL})`,
              backgroundSize: 'cover',
              filter: 'grayscale(100%)'
            }}
          />
        )}

        <div 
          className="w-full h-full grid"
          style={{
            gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
            gridTemplateRows: `repeat(${gridSize}, 1fr)`,
          }}
        >
          {Array.from({ length: gridSize * gridSize }).map((_, posIndex) => {
            const piece = pieces.find(p => p.currentPos === posIndex);
            if (!piece) return <div key={`empty-${posIndex}`} />;

            const isSelected = selectedId === piece.id;

            return (
              <motion.div
                layout
                key={piece.id}
                onClick={() => handlePieceClick(piece)}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ 
                  scale: isSelected ? 0.95 : (piece.isLocked ? 1 : 1), 
                  opacity: 1,
                  filter: piece.isLocked ? 'brightness(1.0) contrast(1.1)' : 'none',
                  zIndex: isSelected ? 20 : (piece.isLocked ? 0 : 10),
                  boxShadow: isSelected ? '0 0 15px #203DA5' : 'none',
                }}
                whileHover={{ scale: piece.isLocked ? 1 : 1.02, zIndex: 15 }}
                transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                className={`relative cursor-pointer overflow-hidden ${piece.isLocked ? 'z-0' : 'hover:brightness-110'}`}
              >
                {renderPieceContent(piece)}
                {isSelected && (
                  <div className="absolute inset-0 border-4 border-[#E31E24] animate-pulse pointer-events-none" />
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    );
  }

  // ------------------------------------
  // RENDER: JIGSAW MODE
  // ------------------------------------
  
  // Sort pieces: Locked ones stay in grid, unlocked ones go to tray
  const lockedPieces = pieces.filter(p => p.isLocked);
  const unlockedPieces = pieces.filter(p => !p.isLocked);

  return (
    <div className="flex flex-col h-full w-full max-w-[600px] mx-auto gap-4">
      
      {/* 1. DROP ZONE (BOARD) */}
      <div 
        className="relative w-full bg-gray-300 dark:bg-slate-800 border-4 border-[#203DA5] dark:border-[#5c7cfa] rounded-sm shadow-inner overflow-hidden"
        style={{ aspectRatio: aspectRatio }}
      >
        {/* Ghost Image Guide */}
        {PUZZLE_IMAGE_URL && !imageError && (
          <div 
            className="absolute inset-0 opacity-30 pointer-events-none grayscale"
            style={{
              backgroundImage: `url(${PUZZLE_IMAGE_URL})`,
              backgroundSize: 'cover',
            }}
          />
        )}
        
        {/* Grid Slots */}
        <div 
          className="w-full h-full grid"
          style={{
            gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
            gridTemplateRows: `repeat(${gridSize}, 1fr)`,
          }}
        >
          {Array.from({ length: gridSize * gridSize }).map((_, index) => {
            const piece = lockedPieces.find(p => p.id === index); // In Jigsaw, locked piece ID matches Slot ID
            return (
              <div 
                key={`slot-${index}`}
                ref={el => gridRefs.current[index] = el}
                className="relative border-[0.5px] border-black/10 dark:border-white/10"
              >
                {piece && (
                  <motion.div 
                    layoutId={`piece-${piece.id}`}
                    className="w-full h-full z-0"
                    initial={{ scale: 1.1, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                  >
                    {renderPieceContent(piece)}
                  </motion.div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. TRAY (SOURCE) */}
      <div className="flex-1 min-h-[120px] bg-white/50 dark:bg-slate-700/50 rounded-lg p-2 overflow-y-auto custom-scrollbar shadow-inner border border-gray-200 dark:border-slate-600">
        <div className="flex flex-wrap justify-center gap-2">
           <AnimatePresence>
             {unlockedPieces.map(piece => (
               <motion.div
                 key={piece.id}
                 layoutId={`piece-${piece.id}`}
                 drag={isGameActive}
                 dragSnapToOrigin={true}
                 dragMomentum={false}
                 dragElastic={0.1}
                 onDragStart={() => playSelectSound()}
                 onDragEnd={(e, info) => handleDragEnd(e, info, piece)}
                 whileDrag={{ scale: 1.1, zIndex: 100, boxShadow: "0px 10px 20px rgba(0,0,0,0.3)", cursor: 'grabbing' }}
                 whileHover={{ scale: 1.05, cursor: 'grab' }}
                 className="shrink-0 touch-none"
                 style={{ 
                   height: '80px', 
                   aspectRatio: aspectRatio
                 }}
               >
                 {renderPieceContent(piece, true)}
               </motion.div>
             ))}
           </AnimatePresence>
           {unlockedPieces.length === 0 && (
              <div className="flex items-center justify-center w-full h-full text-gray-400 text-sm italic">
                 All pieces placed!
              </div>
           )}
        </div>
      </div>
    </div>
  );
};