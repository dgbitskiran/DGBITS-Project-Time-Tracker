import React, { useEffect, useState } from 'react';

// A bright and celebratory color palette
const CONFETTI_COLORS = ['#fde047', '#f97316', '#ec4899', '#8b5cf6', '#3b82f6', '#22c55e', '#ffffff'];
const NUM_OF_CONFETTI = 50;

interface ConfettiPieceProps {
  style: React.CSSProperties;
}

const ConfettiPiece: React.FC<ConfettiPieceProps> = ({ style }) => (
  <div className="absolute w-2 h-3 rounded-sm" style={style}></div>
);


const Confetti: React.FC = () => {
  const [pieces, setPieces] = useState<React.CSSProperties[]>([]);

  useEffect(() => {
    // Generate styles for each confetti piece on mount
    const newPieces = Array.from({ length: NUM_OF_CONFETTI }).map(() => ({
      backgroundColor: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      left: `${Math.random() * 100}%`,
      // Start just above the view
      top: `${Math.random() * -80}px`, 
      transform: `rotate(${Math.random() * 360}deg)`,
      // Each piece has a randomized animation duration and delay for a more natural effect
      animation: `fall ${2.5 + Math.random() * 2}s ${Math.random() * 1.5}s linear forwards`,
      opacity: 0,
    }));
    setPieces(newPieces);
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-20">
      {pieces.map((style, index) => (
        <ConfettiPiece key={index} style={style} />
      ))}
    </div>
  );
};

export default Confetti;