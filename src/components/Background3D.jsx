import { useEffect, useRef } from 'react';

const VERTEX_SHADER = `
  attribute vec3 aPosition;
  attribute float aSize;
  attribute float aSeed;

  uniform float uTime;
  uniform float uTravel;
  uniform float uDepth;
  uniform vec2 uMouse;
  uniform float uSpeed;
  uniform float uPixelRatio;
  uniform float uClock;
  uniform float uAspect;
  uniform vec3 uClick0;
  uniform vec3 uClick1;
  uniform vec3 uClick2;
  uniform vec3 uClick3;

  varying float vAlpha;
  varying float vSeed;
  varying float vSize;

  vec4 projectPoint(vec3 mv) {
    float near = 0.1;
    float far = 200.0;
    float f = 1.7320508; // 1.0 / tan(30 deg) -> 60 deg FOV
    float nf = 1.0 / (near - far);
    return vec4(
      mv.x * (f / max(0.25, uAspect)),
      mv.y * f,
      mv.z * (far + near) * nf + (2.0 * far * near) * nf,
      -mv.z
    );
  }

  vec2 applyClickWave(vec2 ndc, vec3 clk, float depthZ) {
    float age = uClock - clk.z;
    if (age <= 0.0 || age >= 4.0) return vec2(0.0);
    vec2 d = ndc - clk.xy;
    d.x *= uAspect;
    float dist = length(d);
    float reach = 0.15 + age * 0.55;
    float fall = exp(-dist * dist / (reach * reach * 0.35));
    float env = age * exp(-age * 2.2) * 6.0;
    vec2 dir = dist > 0.0001 ? d / dist : vec2(0.0, 1.0);
    dir.x /= max(0.25, uAspect);
    return dir * fall * env * 0.22 * depthZ;
  }

  void main() {
    vec3 p = aPosition;

    // Idle organic drift
    p.x += sin(uTime * (0.12 + aSeed * 0.2) + aSeed * 31.0) * (0.4 + aSeed * 0.6);
    p.y += cos(uTime * (0.10 + aSeed * 0.18) + aSeed * 17.0) * (0.4 + aSeed * 0.6);

    // Forward travel along Z wrapped smoothly into [-uDepth, 6.0]
    float totalSpan = uDepth + 6.0;
    float z = mod(p.z + uTravel + uTime * 0.25 + uDepth, totalSpan);
    if (z < 0.0) z += totalSpan;
    z -= uDepth;
    p.z = z;

    // Depth-based cursor parallax (near stars react more)
    float nearFactor = clamp((z + uDepth) / totalSpan, 0.0, 1.0);
    p.xy += uMouse * nearFactor * nearFactor * 1.6;

    // Camera positioned at (0, 0, 6)
    vec3 mv = vec3(p.x, p.y, p.z - 6.0);
    vec4 clip0 = projectPoint(mv);
    vec2 ndc = clip0.xy / max(0.001, clip0.w);
    float camDist = -mv.z;

    mv.xy += applyClickWave(ndc, uClick0, camDist);
    mv.xy += applyClickWave(ndc, uClick1, camDist);
    mv.xy += applyClickWave(ndc, uClick2, camDist);
    mv.xy += applyClickWave(ndc, uClick3, camDist);

    gl_Position = projectPoint(mv);

    float pulse = 0.75 + 0.25 * sin(uTime * (0.6 + aSeed) + aSeed * 50.0);
    gl_PointSize = clamp(
      aSize * uPixelRatio * (1.0 + uSpeed * 0.6) * (60.0 / max(0.6, camDist)) * (0.8 + nearFactor * nearFactor * 1.8),
      1.0,
      96.0
    );

    float fadeFar = smoothstep(-uDepth, -uDepth + 14.0, z);
    float fadeNear = 1.0 - smoothstep(2.0, 5.5, z);
    vAlpha = fadeFar * fadeNear * pulse * (0.35 + aSeed * 0.65) * (0.55 + nearFactor * 0.75);
    vSeed = aSeed;
    vSize = aSize;
  }
`;

const FRAGMENT_SHADER = `
  precision mediump float;
  varying float vAlpha;
  varying float vSeed;
  varying float vSize;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    float core = exp(-d * d * 60.0);
    float halo = exp(-d * d * 7.0) * (0.35 + vSize * 0.04);
    float a = (core + halo) * vAlpha;
    if (a < 0.003) discard;
    vec3 col = mix(vec3(0.75, 0.03, 0.08), vec3(1.0, 0.32, 0.30), core * (0.4 + vSeed * 0.6));
    gl_FragColor = vec4(col * a, a);
  }
`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export default function Background3D() {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    const isMobileOrCoarse = window.matchMedia(
      '(max-width: 768px), (pointer: coarse)'
    ).matches;
    const dpr = Math.min(
      window.devicePixelRatio || 1,
      isMobileOrCoarse ? 1.5 : 2
    );
    const count = isMobileOrCoarse ? 900 : 2200;
    const depth = 70;

    // Generate identical 3D cylindrical depth tunnel distribution
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const seeds = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const radius = Math.pow(Math.random(), 0.7) * 26;
      const angle = Math.random() * Math.PI * 2;
      positions[i * 3] =
        Math.cos(angle) * radius * 1.4 + (Math.random() - 0.5) * 4;
      positions[i * 3 + 1] =
        Math.sin(angle) * radius * 0.9 + (Math.random() - 0.5) * 4;
      positions[i * 3 + 2] = -Math.random() * depth;
      sizes[i] =
        Math.random() < 0.06
          ? 7 + Math.random() * 11
          : 1.1 + Math.random() * 3.4;
      seeds[i] = Math.random();
    }

    const mouse = { x: 0, y: 0, curX: 0, curY: 0 };
    const clickWaves = [
      [0, 0, -99],
      [0, 0, -99],
      [0, 0, -99],
      [0, 0, -99],
    ];
    let clickIdx = 0;
    const startTime = performance.now();

    const onPointerMove = (e) => {
      mouse.x = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      mouse.y = -((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
    };

    const onPointerDown = (e) => {
      const target = e.target;
      if (
        !target ||
        !(target instanceof Element) ||
        target.closest(
          'a,button,input,textarea,select,label,video,img,nav,[role="button"],[role="tab"],[data-no-ripple],.glass-panel-card,.glass-panel-static,.glass-chip,.glass-red,.liquid-btn'
        )
      ) {
        return;
      }

      const ndcX = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ndcY = -((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
      clickWaves[clickIdx % 4] = [
        ndcX,
        ndcY,
        (performance.now() - startTime) / 1000,
      ];
      clickIdx++;

      if (reducedMotion) return;
      const ripple = document.createElement('span');
      ripple.className = 'pf-ripple';
      ripple.style.left = `${e.clientX}px`;
      ripple.style.top = `${e.clientY}px`;
      container.appendChild(ripple);
      ripple.addEventListener('animationend', () => ripple.remove(), {
        once: true,
      });
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });

    // Primary path: Standard pure-JS WebGL1 shader matching 3D particle tunnel
    const gl = canvas.getContext('webgl', {
      antialias: false,
      alpha: true,
      powerPreference: 'high-performance',
    });

    if (gl) {
      const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);

      if (vs && fs) {
        const program = gl.createProgram();
        gl.attachShader(program, vs);
        gl.attachShader(program, fs);
        gl.linkProgram(program);

        if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
          gl.useProgram(program);

          const posBuf = gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
          gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);
          const aPosLoc = gl.getAttribLocation(program, 'aPosition');
          gl.enableVertexAttribArray(aPosLoc);
          gl.vertexAttribPointer(aPosLoc, 3, gl.FLOAT, false, 0, 0);

          const sizeBuf = gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER, sizeBuf);
          gl.bufferData(gl.ARRAY_BUFFER, sizes, gl.STATIC_DRAW);
          const aSizeLoc = gl.getAttribLocation(program, 'aSize');
          gl.enableVertexAttribArray(aSizeLoc);
          gl.vertexAttribPointer(aSizeLoc, 1, gl.FLOAT, false, 0, 0);

          const seedBuf = gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER, seedBuf);
          gl.bufferData(gl.ARRAY_BUFFER, seeds, gl.STATIC_DRAW);
          const aSeedLoc = gl.getAttribLocation(program, 'aSeed');
          gl.enableVertexAttribArray(aSeedLoc);
          gl.vertexAttribPointer(aSeedLoc, 1, gl.FLOAT, false, 0, 0);

          const uTime = gl.getUniformLocation(program, 'uTime');
          const uTravel = gl.getUniformLocation(program, 'uTravel');
          const uDepth = gl.getUniformLocation(program, 'uDepth');
          const uMouse = gl.getUniformLocation(program, 'uMouse');
          const uSpeed = gl.getUniformLocation(program, 'uSpeed');
          const uPixelRatio = gl.getUniformLocation(program, 'uPixelRatio');
          const uClock = gl.getUniformLocation(program, 'uClock');
          const uAspect = gl.getUniformLocation(program, 'uAspect');
          const uClick0 = gl.getUniformLocation(program, 'uClick0');
          const uClick1 = gl.getUniformLocation(program, 'uClick1');
          const uClick2 = gl.getUniformLocation(program, 'uClick2');
          const uClick3 = gl.getUniformLocation(program, 'uClick3');

          gl.enable(gl.BLEND);
          gl.blendFunc(gl.ONE, gl.ONE);
          gl.disable(gl.DEPTH_TEST);
          gl.clearColor(0, 0, 0, 0);

          let aspect = window.innerWidth / Math.max(1, window.innerHeight);
          const resize = () => {
            const w = window.innerWidth;
            const h = window.innerHeight;
            canvas.width = Math.round(w * dpr);
            canvas.height = Math.round(h * dpr);
            gl.viewport(0, 0, canvas.width, canvas.height);
            aspect = w / Math.max(1, h);
          };
          resize();
          window.addEventListener('resize', resize, { passive: true });

          let travel = 0;
          let targetTravel = 0;
          let lastScrollY = window.scrollY;
          let speed = 0;
          let prevTime = startTime;
          let rafId = 0;

          const render = (now) => {
            rafId = window.requestAnimationFrame(render);
            const dt = Math.min((now - prevTime) / 1000, 0.05);
            prevTime = now;

            const curY = window.scrollY;
            const deltaY = curY - lastScrollY;
            lastScrollY = curY;
            targetTravel += deltaY * 0.02;

            const prevTravel = travel;
            travel += (targetTravel - travel) * (1 - Math.exp(-6 * dt));
            const instSpeed = Math.min(
              Math.abs(travel - prevTravel) / Math.max(dt, 0.001) / 25,
              1
            );
            speed += (instSpeed - speed) * (1 - Math.exp(-8 * dt));

            mouse.curX += (mouse.x - mouse.curX) * (1 - Math.exp(-3 * dt));
            mouse.curY += (mouse.y - mouse.curY) * (1 - Math.exp(-3 * dt));

            const clock = (now - startTime) / 1000;
            gl.clear(gl.COLOR_BUFFER_BIT);
            gl.uniform1f(uTime, reducedMotion ? 0 : clock);
            gl.uniform1f(uTravel, travel);
            gl.uniform1f(uDepth, depth);
            gl.uniform2f(uMouse, mouse.curX, mouse.curY);
            gl.uniform1f(uSpeed, speed);
            gl.uniform1f(uPixelRatio, dpr);
            gl.uniform1f(uClock, clock);
            gl.uniform1f(uAspect, aspect);
            gl.uniform3fv(uClick0, clickWaves[0]);
            gl.uniform3fv(uClick1, clickWaves[1]);
            gl.uniform3fv(uClick2, clickWaves[2]);
            gl.uniform3fv(uClick3, clickWaves[3]);

            gl.drawArrays(gl.POINTS, 0, count);
          };

          rafId = window.requestAnimationFrame(render);

          return () => {
            window.cancelAnimationFrame(rafId);
            window.removeEventListener('resize', resize);
            window.removeEventListener('pointermove', onPointerMove);
            window.removeEventListener('pointerdown', onPointerDown);
            gl.deleteBuffer(posBuf);
            gl.deleteBuffer(sizeBuf);
            gl.deleteBuffer(seedBuf);
            gl.deleteProgram(program);
            gl.deleteShader(vs);
            gl.deleteShader(fs);
          };
        }
      }
    }

    // Fallback path: Canvas 2D with accurate 60-deg perspective projection
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return () => {
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerdown', onPointerDown);
      };
    }

    const tanHalfFov = Math.tan((30 * Math.PI) / 180);
    let width = window.innerWidth;
    let height = window.innerHeight;
    const resize2d = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    };
    resize2d();
    window.addEventListener('resize', resize2d, { passive: true });

    let travel = 0;
    let targetTravel = 0;
    let lastScrollY = window.scrollY;
    let speed = 0;
    let prevTime = startTime;
    let rafId = 0;

    const render2d = (now) => {
      const dt = Math.min((now - prevTime) / 1000, 0.05);
      prevTime = now;

      const curY = window.scrollY;
      targetTravel += (curY - lastScrollY) * 0.02;
      lastScrollY = curY;

      const prevTravel = travel;
      travel += (targetTravel - travel) * (1 - Math.exp(-6 * dt));
      const instSpeed = Math.min(
        Math.abs(travel - prevTravel) / Math.max(dt, 0.001) / 25,
        1
      );
      speed += (instSpeed - speed) * (1 - Math.exp(-8 * dt));

      mouse.curX += (mouse.x - mouse.curX) * (1 - Math.exp(-3 * dt));
      mouse.curY += (mouse.y - mouse.curY) * (1 - Math.exp(-3 * dt));

      const elapsed = reducedMotion ? 0 : (now - startTime) / 1000;
      const aspect = width / Math.max(1, height);
      const totalSpan = depth + 6;
      const halfW = width * 0.5;
      const halfH = height * 0.5;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'lighter';

      for (let i = 0; i < count; i++) {
        const seed = seeds[i];
        let z =
          positions[i * 3 + 2] + travel + elapsed * 0.25;
        z = ((((z + depth) % totalSpan) + totalSpan) % totalSpan) - depth;
        const camDist = 6 - z;
        if (camDist <= 0.4) continue;

        const nearFactor = Math.max(0, Math.min(1, (z + depth) / totalSpan));
        const px =
          positions[i * 3] +
          Math.sin(elapsed * (0.12 + seed * 0.2) + seed * 31) *
            (0.4 + seed * 0.6) +
          mouse.curX * nearFactor * nearFactor * 1.6;
        const py =
          positions[i * 3 + 1] +
          Math.cos(elapsed * (0.1 + seed * 0.18) + seed * 17) *
            (0.4 + seed * 0.6) +
          mouse.curY * nearFactor * nearFactor * 1.6;

        const ndcX = px / (camDist * tanHalfFov * aspect);
        const ndcY = py / (camDist * tanHalfFov);
        const sx = halfW + ndcX * halfW;
        const sy = halfH - ndcY * halfH;

        if (sx < -30 || sx > width + 30 || sy < -30 || sy > height + 30) {
          continue;
        }

        const fadeFar = Math.min(1, Math.max(0, (z + depth) / 14));
        const fadeNear = 1 - Math.min(1, Math.max(0, (z - 2) / 3.5));
        const pulse =
          0.75 + 0.25 * Math.sin(elapsed * (0.6 + seed) + seed * 50);
        const alpha =
          fadeFar *
          fadeNear *
          pulse *
          (0.35 + seed * 0.65) *
          (0.55 + nearFactor * 0.75);

        if (alpha < 0.02) continue;

        const radiusPx = Math.max(
          0.8,
          sizes[i] *
            0.35 *
            (1 + speed * 0.6) *
            (60 / camDist) *
            (0.8 + nearFactor * nearFactor * 1.8) *
            0.18
        );

        ctx.fillStyle = `rgba(255, ${Math.round(40 + seed * 42)}, ${Math.round(
          48 + seed * 32
        )}, ${Math.min(0.85, alpha * 0.75)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, radiusPx, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(render2d);
      }
    };

    rafId = window.requestAnimationFrame(render2d);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize2d);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#050507]"
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full block"
      />
    </div>
  );
}
