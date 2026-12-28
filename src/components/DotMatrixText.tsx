import React, { useMemo } from 'react';

// 5x7 crisp bitmap font for authentic LED dot-matrix displays
const GLYPHS: Record<string, string[]> = {
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['01110', '10000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  D: ['11100', '10010', '10001', '10001', '10001', '10010', '11100'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  G: ['01110', '10001', '10000', '10111', '10001', '10001', '01110'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['01110', '00100', '00100', '00100', '00100', '00100', '01110'],
  J: ['00111', '00010', '00010', '00010', '10010', '10010', '01100'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  W: ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
  X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
  '.': ['000', '000', '000', '000', '000', '010', '010'],
  '-': ['0000', '0000', '0000', '1111', '0000', '0000', '0000'],
  '?': ['01110', '10001', '00001', '00110', '00100', '00000', '00100'],
  ' ': ['00', '00', '00', '00', '00', '00', '00'],
  'v': ['00000', '00000', '10001', '10001', '10001', '01010', '00100'],
};

interface DotMatrixTextProps {
  text: string;
  dotSize?: number;
  gap?: number;
  color?: string;
  dimColor?: string;
  className?: string;
  glow?: boolean;
}

/**
 * Recessed SVG Dot-Matrix LED readout component for authentic hardware telemetry & pricing.
 */
export const DotMatrixText: React.FC<DotMatrixTextProps> = ({
  text,
  dotSize = 4,
  gap = 1.6,
  color = '#F5F0E6',
  dimColor = 'rgba(245, 240, 230, 0.08)',
  className = '',
  glow = true,
}) => {
  const grid = useMemo(() => {
    const chars = text.split('');
    const rows = 7;
    const matrix: boolean[][] = Array.from({ length: rows }, () => []);

    chars.forEach((ch, ci) => {
      const glyph = GLYPHS[ch] ?? GLYPHS[ch.toUpperCase()] ?? GLYPHS[' '];
      const w = glyph[0].length;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < w; c++) {
          matrix[r].push(glyph[r][c] === '1');
        }
        if (ci < chars.length - 1) {
          matrix[r].push(false); // 1-col spacing between characters
        }
      }
    });
    return matrix;
  }, [text]);

  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;
  const step = dotSize + gap;
  const width = Math.max(1, cols * step - gap);
  const height = rows * step - gap;
  const radius = dotSize * 0.44;
  const filterId = useMemo(
    () => `dm-glow-${text.replace(/[^a-zA-Z0-9]/g, '')}-${dotSize}`,
    [text, dotSize]
  );

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className={`block max-w-full h-auto ${className}`}
      role="img"
      aria-label={text}
    >
      {glow && (
        <defs>
          <filter id={filterId} x="-35%" y="-35%" width="170%" height="170%">
            <feGaussianBlur stdDeviation="1.4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
      )}
      <g>
        {grid.map((row, r) =>
          row.map((on, c) => (
            <circle
              key={`${r}-${c}`}
              cx={c * step + dotSize / 2}
              cy={r * step + dotSize / 2}
              r={radius}
              fill={on ? color : dimColor}
              filter={on && glow ? `url(#${filterId})` : undefined}
            />
          ))
        )}
      </g>
    </svg>
  );
};
