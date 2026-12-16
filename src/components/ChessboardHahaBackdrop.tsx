import React from 'react';

interface ChessboardBackdropProps {
  backdropRef: React.RefObject<HTMLDivElement | null>;
}

export const ChessboardBackdrop: React.FC<ChessboardBackdropProps> = ({ backdropRef }) => {
  return (
    <div
      ref={backdropRef}
      aria-hidden="true"
      data-testid="chessboard-backdrop"
      className="chessboard-grid pointer-events-none absolute -top-[288px] -bottom-[288px] inset-x-0 z-0 will-change-transform"
    />
  );
};
