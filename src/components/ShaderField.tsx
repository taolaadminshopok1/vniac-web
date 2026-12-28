import React, { useEffect, useRef } from 'react';

interface ShaderFieldProps {
  className?: string;
  intensity?: number;
}

const VERT_SRC = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

// Atmospheric Obsidian + subtle tactical Crimson light-field shader (single full-screen quad, zero 3D primitives)
const FRAG_SRC = `
precision mediump float;
uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_mouse;
uniform float u_boost;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = rot * p * 2.02;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res.xy;
  vec2 aspect = vec2(u_res.x / max(u_res.y, 1.0), 1.0);
  vec2 p = (uv - 0.5) * aspect;
  vec2 m = (u_mouse - 0.5) * aspect;

  float t = u_time * 0.14;
  float field = fbm(p * 2.1 + vec2(t, -t * 0.6));
  float field2 = fbm(p * 3.4 - vec2(t * 0.5, field * 1.1));

  // Subtle architectural light sweep focused on right hero core
  float distCore = length(p - vec2(0.32, 0.04) - m * 0.18);
  float coreGlow = exp(-distCore * 2.1) * (0.28 + u_boost * 0.24);

  // Diagonal architectural louver light bands
  float diag = sin((p.x * 0.72 + p.y * 0.68) * 14.0 + u_time * 0.22);
  float louver = smoothstep(-0.2, 0.85, diag) * 0.055;

  // Crisp subtle tactical grid hairline
  vec2 g = abs(fract((uv * aspect) * 12.0 - 0.5) - 0.5) / (0.015);
  float gridLine = 1.0 - min(min(g.x, g.y), 1.0);

  vec3 baseObsidian = vec3(0.035, 0.035, 0.043); // #09090B
  vec3 carbon = vec3(0.085, 0.085, 0.102);       // subtle elevated sheen
  vec3 crimson = vec3(0.86, 0.15, 0.15);         // #DC2626

  vec3 col = mix(baseObsidian, carbon, field2 * 0.55 + louver);
  col += crimson * coreGlow * (0.55 + field * 0.65);
  col += vec3(1.0) * gridLine * 0.025 * (0.3 + coreGlow * 2.2);

  // Vignette grounding
  float vig = smoothstep(1.35, 0.28, length(p));
  col *= (0.68 + 0.32 * vig);

  gl_FragColor = vec4(col, 1.0);
}
`;

function compileShader(gl: WebGLRenderingContext, type: number, src: string) {
  const sh = gl.createShader(type);
  if (!sh) return null;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

/**
 * Zero-dependency WebGL GLSL atmospheric light-field background canvas.
 * Falls back cleanly to a pure CSS gradient if WebGL is unavailable.
 */
export const ShaderField: React.FC<ShaderFieldProps> = ({
  className = '',
  intensity = 0,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const boostRef = useRef(intensity);
  const mouseRef = useRef<[number, number]>([0.65, 0.5]);

  useEffect(() => {
    boostRef.current = intensity;
  }, [intensity]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const gl = canvas.getContext('webgl', {
      antialias: false,
      alpha: false,
      powerPreference: 'low-power',
    });
    if (!gl) return;

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) return;
    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );
    const posLoc = gl.getAttribLocation(prog, 'a_pos');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
    gl.useProgram(prog);

    const resLoc = gl.getUniformLocation(prog, 'u_res');
    const timeLoc = gl.getUniformLocation(prog, 'u_time');
    const mouseLoc = gl.getUniformLocation(prog, 'u_mouse');
    const boostLoc = gl.getUniformLocation(prog, 'u_boost');

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.floor(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
    };
    resize();

    const onPointer = (e: PointerEvent) => {
      mouseRef.current = [
        e.clientX / Math.max(1, window.innerWidth),
        1 - e.clientY / Math.max(1, window.innerHeight),
      ];
    };
    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('resize', resize);

    let raf = 0;
    const start = performance.now();
    let curBoost = boostRef.current;

    const draw = () => {
      resize();
      const elapsed = reduced ? 0 : (performance.now() - start) / 1000;
      curBoost += (boostRef.current - curBoost) * 0.08;
      gl.uniform2f(resLoc, canvas.width, canvas.height);
      gl.uniform1f(timeLoc, elapsed);
      gl.uniform2f(mouseLoc, mouseRef.current[0], mouseRef.current[1]);
      gl.uniform1f(boostLoc, curBoost);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (!reduced) raf = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('resize', resize);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none block w-full h-full ${className}`}
      style={{
        background:
          'radial-gradient(ellipse 65% 60% at 72% 46%, rgba(220,38,38,0.22) 0%, #09090B 68%)',
      }}
    />
  );
};
