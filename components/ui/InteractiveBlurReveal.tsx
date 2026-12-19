"use client";

import React, {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";

/* ------------------------------------------------------------------ *
 * WebGL Context Recovery Helper
 * ------------------------------------------------------------------ */
interface WebGLContextRecoveryHandlers {
  onLost?: (event: Event) => void;
  onRestored?: (event: Event) => void;
}

function attachWebGLContextRecovery(
  canvas: HTMLCanvasElement | null | undefined,
  handlers: WebGLContextRecoveryHandlers = {}
) {
  if (!canvas) return () => {};

  const { onLost, onRestored } = handlers;

  const handleLost = (event: Event) => {
    event.preventDefault();
    if (onLost) onLost(event);
  };

  const handleRestored = (event: Event) => {
    if (onRestored) onRestored(event);
  };

  canvas.addEventListener("webglcontextlost", handleLost, false);
  canvas.addEventListener("webglcontextrestored", handleRestored, false);

  return () => {
    canvas.removeEventListener("webglcontextlost", handleLost, false);
    canvas.removeEventListener("webglcontextrestored", handleRestored, false);
  };
}

/* ------------------------------------------------------------------ *
 * Suspended requestAnimationFrame (Auto-pause when tab hidden/offscreen)
 * ------------------------------------------------------------------ */
const DEFAULT_ROOT_MARGIN = "256px";

type RafRoot = Element | null | { current: Element | null } | (() => Element | null);

function resolveElement(root: RafRoot): Element | null {
  if (!root) return null;
  if (typeof root === "function") return root() ?? null;
  if (typeof root === "object" && "current" in root) return root.current ?? null;
  return root;
}

interface VisibilityGateOptions {
  root?: RafRoot;
  rootMargin?: string;
  threshold?: number;
  observeTab?: boolean;
  observeOffscreen?: boolean;
  onChange?: (active: boolean) => void;
}

function createVisibilityGate({
  root = null,
  rootMargin = DEFAULT_ROOT_MARGIN,
  threshold = 0,
  observeTab = true,
  observeOffscreen = true,
  onChange,
}: VisibilityGateOptions = {}) {
  let tabVisible = typeof document === "undefined" ? true : !document.hidden;
  let onscreen = true;
  let destroyed = false;
  let observer: IntersectionObserver | null = null;

  const isActive = () => {
    if (destroyed) return false;
    if (observeTab && !tabVisible) return false;
    if (observeOffscreen && resolveElement(root) && !onscreen) return false;
    return true;
  };

  let lastActive = isActive();

  const emit = () => {
    if (destroyed) return;
    const next = isActive();
    if (next === lastActive) return;
    lastActive = next;
    onChange?.(next);
  };

  const onVisibilityChange = () => {
    tabVisible = !document.hidden;
    emit();
  };

  if (observeTab && typeof document !== "undefined") {
    document.addEventListener("visibilitychange", onVisibilityChange);
  }

  const bindObserver = () => {
    if (!observeOffscreen || typeof IntersectionObserver === "undefined") return;
    const el = resolveElement(root);
    if (!el) return;

    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          onscreen = entry.isIntersecting;
        }
        emit();
      },
      { rootMargin, threshold }
    );
    observer.observe(el);
  };

  bindObserver();

  return {
    get isActive() {
      return isActive();
    },
    observe(nextRoot?: RafRoot) {
      if (destroyed) return;
      if (nextRoot != null) root = nextRoot;
      if (observer) {
        observer.disconnect();
        observer = null;
      }
      onscreen = true;
      bindObserver();
      emit();
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      if (observeTab && typeof document !== "undefined") {
        document.removeEventListener("visibilitychange", onVisibilityChange);
      }
      if (observer) {
        observer.disconnect();
        observer = null;
      }
    },
  };
}

interface SuspendedRafOptions {
  onFrame: (time: number) => void;
  root?: RafRoot;
  rootMargin?: string;
  threshold?: number;
  observeTab?: boolean;
  observeOffscreen?: boolean;
}

function createSuspendedRaf({
  onFrame,
  root = null,
  rootMargin = DEFAULT_ROOT_MARGIN,
  threshold = 0,
  observeTab = true,
  observeOffscreen = true,
}: SuspendedRafOptions) {
  let rafId: number | null = null;
  let running = false;
  let destroyed = false;

  const stopRaf = () => {
    if (rafId != null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  };

  const tick = (time: number) => {
    rafId = null;
    if (destroyed || !running || !gate.isActive) return;
    onFrame(time);
    if (!destroyed && running && gate.isActive) {
      rafId = requestAnimationFrame(tick);
    }
  };

  const sync = () => {
    if (destroyed) return;
    if (running && gate.isActive) {
      if (rafId == null) {
        rafId = requestAnimationFrame(tick);
      }
    } else {
      stopRaf();
    }
  };

  const gate = createVisibilityGate({
    root,
    rootMargin,
    threshold,
    observeTab,
    observeOffscreen,
    onChange: sync,
  });

  return {
    start() {
      if (destroyed) return;
      running = true;
      sync();
    },
    stop() {
      running = false;
      stopRaf();
    },
    get isRunning() {
      return running;
    },
    get isActive() {
      return gate.isActive;
    },
    observe(nextRoot?: RafRoot) {
      gate.observe(nextRoot);
      sync();
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      running = false;
      stopRaf();
      gate.destroy();
    },
  };
}

/* ------------------------------------------------------------------ *
 * Shaders & WebGL2 Pipeline Constants
 * ------------------------------------------------------------------ */
const FULLSCREEN_TRIANGLE = new Float32Array([
  -1, -1,
   1, -1,
  -1,  1,
  -1,  1,
   1, -1,
   1,  1,
]);

const DEFAULT_NOISE_TEXTURE =
  "https://cdn.21st.dev/assets/mirror/b0/b0c9e5f9939fe7fbfdf3b90b45e76d210540b6110efb988a9b15eda5930525c7.png";

const DEFAULT_BASE_IMAGE = "/images/og-image.jpg";

const VERTEX_SHADER = `#version 300 es
in vec2 a_position;
out vec2 v_uv;
void main() {
  v_uv = a_position * 0.5 + 0.5;
  v_uv.y = 1.0 - v_uv.y; // Flip Y for WebGL texture orientation
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

const MASK_FRAGMENT_SHADER = `#version 300 es
precision highp float;

in vec2 v_uv;
uniform sampler2D u_mask;
uniform vec2 u_pointer;
uniform float u_radius;
uniform float u_aspect;
uniform float u_fadeAlpha;
uniform bool u_active;

out vec4 fragColor;

void main() {
  vec4 prev = texture(u_mask, v_uv);
  float alpha = max(0.0, prev.r - u_fadeAlpha);
  
  if (u_active) {
    vec2 diff = v_uv - u_pointer;
    diff.x *= u_aspect;
    float dist = length(diff);
    float circle = smoothstep(u_radius, u_radius * 0.2, dist);
    alpha = max(alpha, circle);
  }
  
  fragColor = vec4(vec3(alpha), 1.0);
}
`;

const RENDER_FRAGMENT_SHADER = `#version 300 es
precision highp float;

in vec2 v_uv;
uniform sampler2D u_baseTexture;
uniform sampler2D u_noiseTexture;
uniform sampler2D u_maskTexture;
uniform vec2 u_resolution;
uniform float u_time;
uniform float u_blurRadius;
uniform float u_vignette;
uniform float u_grain;

out vec4 fragColor;

vec4 blurSample(sampler2D tex, vec2 uv, vec2 delta) {
  vec4 color = vec4(0.0);
  color += texture(tex, uv - delta * 3.0) * 0.0545;
  color += texture(tex, uv - delta * 2.0) * 0.1210;
  color += texture(tex, uv - delta * 1.0) * 0.1946;
  color += texture(tex, uv) * 0.2298;
  color += texture(tex, uv + delta * 1.0) * 0.1946;
  color += texture(tex, uv + delta * 2.0) * 0.1210;
  color += texture(tex, uv + delta * 3.0) * 0.0545;
  return color;
}

void main() {
  vec2 uv = v_uv;
  vec2 texel = 1.0 / u_resolution;
  
  float reveal = texture(u_maskTexture, uv).r;
  vec4 sharp = texture(u_baseTexture, uv);
  
  float blurAmt = u_blurRadius * (1.0 - reveal);
  vec4 blurH = blurSample(u_baseTexture, uv, vec2(texel.x * blurAmt, 0.0));
  vec4 blurV = blurSample(u_baseTexture, uv, vec2(0.0, texel.y * blurAmt));
  vec4 blurred = (blurH + blurV) * 0.5;
  
  vec4 finalCol = mix(blurred, sharp, reveal);
  
  // Film grain
  vec2 noiseUv = uv * 3.0 + vec2(u_time * 0.05);
  float noise = texture(u_noiseTexture, noiseUv).r;
  finalCol.rgb += (noise - 0.5) * u_grain;
  
  // Vignette
  vec2 vigUv = (uv - 0.5) * 2.0;
  float vig = 1.0 - dot(vigUv, vigUv) * (u_vignette * 0.4);
  finalCol.rgb *= clamp(vig, 0.0, 1.0);
  
  fragColor = vec4(finalCol.rgb, 1.0);
}
`;

/* ------------------------------------------------------------------ *
 * Component Props
 * ------------------------------------------------------------------ */
export interface InteractiveBlurRevealProps {
  className?: string;
  style?: CSSProperties;
  baseTextureSrc?: string;
  noiseTextureSrc?: string;
  mouseRadius?: number;
  blurStrength?: number;
  vignetteStrength?: number;
  grainOpacity?: number;
  fadeAlpha?: number;
  children?: React.ReactNode;
}

/* ------------------------------------------------------------------ *
 * Main InteractiveBlurReveal Component
 * ------------------------------------------------------------------ */
export default function InteractiveBlurReveal({
  className = "",
  style = {},
  baseTextureSrc = DEFAULT_BASE_IMAGE,
  noiseTextureSrc = DEFAULT_NOISE_TEXTURE,
  mouseRadius = 0.25,
  blurStrength = 14.0,
  vignetteStrength = 0.5,
  grainOpacity = 0.06,
  fadeAlpha = 0.015,
  children,
}: InteractiveBlurRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0.5,
    y: 0.5,
    active: false,
  });

  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl2", { alpha: false, antialias: false });
    if (!gl) return;

    // --- Shader Helper ---
    const createShader = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error("Shader compile error:", gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const createProgram = (vsSource: string, fsSource: string) => {
      const vs = createShader(gl.VERTEX_SHADER, vsSource);
      const fs = createShader(gl.FRAGMENT_SHADER, fsSource);
      if (!vs || !fs) return null;
      const prog = gl.createProgram();
      if (!prog) return null;
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        console.error("Program link error:", gl.getProgramInfoLog(prog));
        return null;
      }
      return prog;
    };

    const maskProg = createProgram(VERTEX_SHADER, MASK_FRAGMENT_SHADER);
    const renderProg = createProgram(VERTEX_SHADER, RENDER_FRAGMENT_SHADER);
    if (!maskProg || !renderProg) return;

    // --- Vertex Buffer ---
    const quadVao = gl.createVertexArray();
    const quadBuffer = gl.createBuffer();
    gl.bindVertexArray(quadVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, FULLSCREEN_TRIANGLE, gl.STATIC_DRAW);

    const posLoc = gl.getAttribLocation(renderProg, "a_position");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    // --- Textures ---
    const createTexture = () => {
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      return tex;
    };

    const baseTex = createTexture();
    const noiseTex = createTexture();

    // Load Base Image
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = baseTextureSrc;
    img.onload = () => {
      gl.bindTexture(gl.TEXTURE_2D, baseTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      setIsLoaded(true);
    };

    // Load Noise Texture
    const noiseImg = new Image();
    noiseImg.crossOrigin = "anonymous";
    noiseImg.src = noiseTextureSrc;
    noiseImg.onload = () => {
      gl.bindTexture(gl.TEXTURE_2D, noiseTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, noiseImg);
    };

    // --- Ping-Pong Mask Framebuffers ---
    let maskWidth = 512;
    let maskHeight = 512;

    const createMaskFB = () => {
      const tex = createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        maskWidth,
        maskHeight,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        null
      );

      const fb = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(
        gl.FRAMEBUFFER,
        gl.COLOR_ATTACHMENT0,
        gl.TEXTURE_2D,
        tex,
        0
      );
      return { fb, tex };
    };

    let maskA = createMaskFB();
    let maskB = createMaskFB();

    // --- Resizing ---
    const handleResize = () => {
      if (!canvas || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
    };

    handleResize();
    window.addEventListener("resize", handleResize);

    // --- Animation Loop ---
    let startTime = performance.now();

    const renderFrame = (time: number) => {
      const elapsed = (time - startTime) * 0.001;
      const width = canvas.width;
      const height = canvas.height;
      if (width === 0 || height === 0) return;

      const aspect = width / height;

      // 1. Pass 1: Render Mask Update to Ping-Pong Framebuffer (maskB)
      gl.bindFramebuffer(gl.FRAMEBUFFER, maskB.fb);
      gl.viewport(0, 0, maskWidth, maskHeight);

      gl.useProgram(maskProg);
      gl.bindVertexArray(quadVao);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, maskA.tex);
      gl.uniform1i(gl.getUniformLocation(maskProg, "u_mask"), 0);

      gl.uniform2f(
        gl.getUniformLocation(maskProg, "u_pointer"),
        pointerRef.current.x,
        pointerRef.current.y
      );
      gl.uniform1f(gl.getUniformLocation(maskProg, "u_radius"), mouseRadius);
      gl.uniform1f(gl.getUniformLocation(maskProg, "u_aspect"), aspect);
      gl.uniform1f(gl.getUniformLocation(maskProg, "u_fadeAlpha"), fadeAlpha);
      gl.uniform1i(
        gl.getUniformLocation(maskProg, "u_active"),
        pointerRef.current.active ? 1 : 0
      );

      gl.drawArrays(gl.TRIANGLES, 0, 6);

      // Swap ping-pong mask buffers
      const temp = maskA;
      maskA = maskB;
      maskB = temp;

      // 2. Pass 2: Main Render Pass to Screen
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, width, height);

      gl.useProgram(renderProg);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, baseTex);
      gl.uniform1i(gl.getUniformLocation(renderProg, "u_baseTexture"), 0);

      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, noiseTex);
      gl.uniform1i(gl.getUniformLocation(renderProg, "u_noiseTexture"), 1);

      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, maskA.tex);
      gl.uniform1i(gl.getUniformLocation(renderProg, "u_maskTexture"), 2);

      gl.uniform2f(
        gl.getUniformLocation(renderProg, "u_resolution"),
        width,
        height
      );
      gl.uniform1f(gl.getUniformLocation(renderProg, "u_time"), elapsed);
      gl.uniform1f(
        gl.getUniformLocation(renderProg, "u_blurRadius"),
        blurStrength
      );
      gl.uniform1f(
        gl.getUniformLocation(renderProg, "u_vignette"),
        vignetteStrength
      );
      gl.uniform1f(
        gl.getUniformLocation(renderProg, "u_grain"),
        grainOpacity
      );

      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    const suspendedRaf = createSuspendedRaf({
      root: containerRef,
      onFrame: renderFrame,
    });
    suspendedRaf.start();

    const cleanupRecovery = attachWebGLContextRecovery(canvas, {
      onRestored: () => {
        suspendedRaf.start();
      },
    });

    return () => {
      window.removeEventListener("resize", handleResize);
      suspendedRaf.destroy();
      cleanupRecovery();
      gl.deleteProgram(maskProg);
      gl.deleteProgram(renderProg);
    };
  }, [
    baseTextureSrc,
    noiseTextureSrc,
    mouseRadius,
    blurStrength,
    vignetteStrength,
    grainOpacity,
    fadeAlpha,
  ]);

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    pointerRef.current = { x, y, active: true };
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`relative overflow-hidden w-full h-full ${className}`}
      style={style}
    >
      <canvas
        ref={canvasRef}
        className={`absolute inset-0 w-full h-full transition-opacity duration-700 ${
          isLoaded ? "opacity-100" : "opacity-0"
        }`}
      />
      {children && <div className="relative z-10">{children}</div>}
    </div>
  );
}
