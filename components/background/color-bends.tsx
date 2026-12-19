"use client";

import { useEffect, useRef } from "react";

type Props = { color: string; colorTwo: string; animate: boolean; intensity: number };

const VERT = `
attribute vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }
`;

const FRAG = `
precision mediump float;
uniform vec2 uRes;
uniform float uTime;
uniform vec3 uC1;
uniform vec3 uC2;
uniform vec2 uMouse;

float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / min(uRes.x, uRes.y);
  uv += (uMouse - 0.5) * vec2(-0.06, 0.06);
  float a = -0.55;
  vec2 p = mat2(cos(a), -sin(a), sin(a), cos(a)) * uv;

  vec3 col = vec3(0.0);
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float k = fi / 3.0;
    float off = (fi - 1.5) * 0.46;
    float y = off
      + 0.24 * sin(p.x * 1.5 + uTime * 0.32 + fi * 1.9)
      + 0.07 * sin(p.x * 3.3 - uTime * 0.21 + fi * 0.7);
    float d = abs(p.y - y);
    float core = exp(-d * d * 1400.0);
    float glow = exp(-d * d * 90.0) * 0.38;
    float halo = exp(-d * 7.0) * 0.1;
    float pulse = 0.7 + 0.3 * sin(uTime * 0.5 + fi * 2.3);
    col += mix(uC1, uC2, k) * (core * 0.9 + glow + halo) * pulse;
  }

  float grain = (hash(gl_FragCoord.xy + fract(uTime * 7.0) * 100.0) - 0.5) * 0.08;
  col = max(col + grain * min(1.0, length(col) * 3.0), 0.0);
  float alpha = clamp(max(max(col.r, col.g), col.b), 0.0, 1.0);
  gl_FragColor = vec4(min(col, vec3(1.0)), alpha);
}
`;

function hexToVec(hex: string): [number, number, number] {
  const n = parseInt(hex, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export function ColorBends({ color, colorTwo, animate, intensity }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas?.getContext("webgl", { premultipliedAlpha: true, antialias: false, alpha: true });
    if (!canvas || !gl) return;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const u = (n: string) => gl.getUniformLocation(prog, n);
    const uRes = u("uRes"), uTime = u("uTime"), uMouse = u("uMouse");
    gl.uniform3fv(u("uC1"), hexToVec(color));
    gl.uniform3fv(u("uC2"), hexToVec(colorTwo));

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const moving = animate && !reduced;
    const SCALE = 0.5;
    let raf = 0, t = 8, last = performance.now();
    const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };

    const render = () => {
      gl.uniform1f(uTime, t);
      gl.uniform2f(uMouse, mouse.x, mouse.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const resize = () => {
      canvas.width = Math.max(1, Math.round(window.innerWidth * SCALE));
      canvas.height = Math.max(1, Math.round(window.innerHeight * SCALE));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      render();
    };
    const loop = (now: number) => {
      t += Math.min(0.05, (now - last) / 1000);
      last = now;
      mouse.x += (mouse.tx - mouse.x) * 0.04;
      mouse.y += (mouse.ty - mouse.y) * 0.04;
      render();
      raf = requestAnimationFrame(loop);
    };
    const onMove = (e: PointerEvent) => {
      mouse.tx = e.clientX / window.innerWidth;
      mouse.ty = e.clientY / window.innerHeight;
    };
    const onVis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    };

    resize();
    window.addEventListener("resize", resize);
    if (moving) {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("visibilitychange", onVis);
      raf = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [color, colorTwo, animate]);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 h-full w-full transition-opacity duration-500"
      style={{ opacity: intensity / 100 }}
    />
  );
}
