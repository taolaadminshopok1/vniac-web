import React from 'react';
import { DotMatrixText } from './DotMatrixText';

interface WebGLFallbackProps {
  variant: 'sentinel' | 'combat' | 'native';
  label: string;
  readout: string;
}

/**
 * Checks once whether WebGL is supported and available in the current browser context.
 */
export function isWebGLAvailable(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

/**
 * React ErrorBoundary around Three.js Canvas instances to catch WebGL crashes cleanly.
 */
export class WebGLErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(): void {
    // Gracefully show tactile SVG hardware schematic instead of crashing
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

/**
 * Tactile 2D hardware schematic fallback shown only when WebGL is disabled or unavailable.
 */
export const WebGLFallback: React.FC<WebGLFallbackProps> = ({
  variant,
  label,
  readout,
}) => {
  const accent =
    variant === 'native' ? '#3B82F6' : variant === 'combat' ? '#DC2626' : '#EF4444';

  return (
    <div className="w-full h-full flex items-center justify-center p-6 pointer-events-none">
      <div className="relative w-full max-w-md aspect-[16/10] rounded-2xl border border-white/15 bg-[#0A0A0C]/90 shadow-2xl p-6 flex flex-col justify-between overflow-hidden">
        <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.2em] text-[#F5F0E6]/60 uppercase">
          <span>{label}</span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#DC2626] redstone-led" />
            SCHEMATIC
          </span>
        </div>

        <div className="my-4 flex-1 rounded-lg border border-white/10 bg-[#050507] flex flex-col items-center justify-center gap-3">
          <DotMatrixText text={readout} dotSize={4.5} gap={1.8} color={accent} />
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#F5F0E6]/50">
            WebGL Preview Fallback Active
          </span>
        </div>

        <div className="grid grid-cols-5 gap-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="h-2 rounded-sm bg-white/10 border border-white/10"
            />
          ))}
        </div>
      </div>
    </div>
  );
};
