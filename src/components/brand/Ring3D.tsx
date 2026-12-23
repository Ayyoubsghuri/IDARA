import { useEffect, useRef, useState } from "react";
import {
  AmbientLight,
  Color,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  HemisphereLight,
  InstancedMesh,
  Matrix4,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
  Shape,
  Vector3,
  WebGLRenderer,
} from "three";
import { BrandMark } from "./Brand";

/** What the agent is doing: it sets how fast the ring turns and how big it is. It always stays a closed circle. */
export type RingMode = "idle" | "thinking" | "working" | "writing";

const TURN = 190; // plates in the ring
const BIG = 1.24; // while the agent works: as large as the pane allows, without being cut
const SIDES = 6; // quarter turns of the square section around the ring: must be whole to close it

/** Square plate with rounded corners. */
function plate(size: number, thick: number) {
  const s = size / 2;
  const r = size * 0.1;
  const sh = new Shape();
  sh.moveTo(-s + r, -s);
  sh.lineTo(s - r, -s);
  sh.quadraticCurveTo(s, -s, s, -s + r);
  sh.lineTo(s, s - r);
  sh.quadraticCurveTo(s, s, s - r, s);
  sh.lineTo(-s + r, s);
  sh.quadraticCurveTo(-s, s, -s, s - r);
  sh.lineTo(-s, -s + r);
  sh.quadraticCurveTo(-s, -s, -s + r, -s);
  const g = new ExtrudeGeometry(sh, { depth: thick * 0.5, bevelEnabled: true, bevelThickness: thick * 0.25, bevelSize: thick * 0.25, bevelSegments: 1, curveSegments: 4 });
  g.translate(0, 0, -thick * 0.25);
  return g;
}

export function Ring3D({ mode, className }: { mode: RingMode; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const modeRef = useRef<RingMode>(mode);
  modeRef.current = mode;
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let gl: WebGLRenderer;
    try {
      gl = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
    } catch {
      setFailed(true);
      return;
    }
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    gl.setPixelRatio(Math.min(1.75, window.devicePixelRatio || 1));
    gl.domElement.style.cssText = "display:block;width:100%;height:100%";
    el.appendChild(gl.domElement);

    const scene = new Scene();
    const camera = new PerspectiveCamera(30, 1, 0.1, 50);
    scene.add(new AmbientLight("#fff4ea", 0.5), new HemisphereLight("#ffffff", "#6b574b", 1.15));
    const key = new DirectionalLight("#fff8f2", 2.2);
    key.position.set(-2.5, 3, 5);
    const rim = new DirectionalLight("#ffd9c4", 0.9);
    rim.position.set(4, -2, 2);
    scene.add(key, rim);

    const geometry = plate(0.5, 0.029);
    const material = new MeshStandardMaterial({ color: "#ffffff", roughness: 0.62, metalness: 0.02 });
    const mesh = new InstancedMesh(geometry, material, TURN);
    mesh.frustumCulled = false;
    const group = new Group();
    group.add(mesh);
    scene.add(group);

    const grey = new Color("#b8a89e");
    const hot = new Color().setRGB(1.5, 0.17, 0.012); // over-bright, so that it stays vivid in the shade
    const c = new Color();
    const m = new Matrix4();
    const [R, U, V, T] = [new Vector3(), new Vector3(), new Vector3(), new Vector3()];
    const Z = new Vector3(0, 0, 1);

    // Everything eases towards its target, so a change of mode flows into the next.
    const s = { speed: 0.22, zoom: 1, spin: 0, sweep: 0, tx: 0, ty: 0 };
    const pointer = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      pointer.x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      pointer.y = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const place = () => {
      for (let i = 0; i < TURN; i++) {
        const turn = i / TURN;
        const a = turn * Math.PI * 2;
        const phi = (a * SIDES) / 4;
        R.set(Math.cos(a), Math.sin(a), 0);
        T.set(-Math.sin(a), Math.cos(a), 0);
        U.copy(R).multiplyScalar(Math.cos(phi)).addScaledVector(Z, Math.sin(phi));
        V.copy(R).multiplyScalar(-Math.sin(phi)).addScaledVector(Z, Math.cos(phi));
        m.makeBasis(U, V, T);
        m.setPosition(R);
        mesh.setMatrixAt(i, m);
        // The orange arc: a sharp front, fading behind it.
        const u = (((turn - s.sweep) % 1) + 1) % 1;
        const arc = u < 0.6 ? Math.pow(1 - u / 0.6, 0.6) : 0;
        c.copy(grey).lerp(hot, arc);
        mesh.setColorAt(i, c);
      }
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    };

    let size = { w: 0, h: 0 };
    const resize = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h || (w === size.w && h === size.h)) return;
      size = { w, h };
      gl.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(() => {
      resize();
      if (still) frame(performance.now(), true);
    });

    let last = performance.now();
    let raf = 0;
    let t = 0;
    const frame = (now: number, once = false) => {
      if (!once) raf = requestAnimationFrame(frame);
      // 30 pictures a second is enough, and leaves the graphics card to the AI model.
      if (!once && now - last < 31) return;
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (document.hidden || !size.w) return;
      t += dt;
      const md = modeRef.current;
      // Thinking: bursts and hesitations, as someone who works something out.
      const muse = 0.5 + 0.5 * Math.sin(t * 0.9) * Math.sin(t * 0.37 + 1) + 0.35 * Math.sin(t * 2.3);
      const goal =
        md === "thinking" ? { speed: 1.9 + 1.3 * Math.max(0, muse), zoom: BIG }
        : md === "working" ? { speed: 3.3, zoom: BIG }
        : md === "writing" ? { speed: 1.6, zoom: BIG }
        : { speed: 0.22, zoom: 1 };
      const ease = (k: number) => 1 - Math.exp(-dt * k);
      s.speed += (goal.speed - s.speed) * ease(2.5);
      s.zoom += (goal.zoom - s.zoom) * ease(1.2);
      s.spin -= s.speed * dt * 0.55;
      s.sweep -= s.speed * dt * 0.14 + dt * 0.03;
      s.tx += (pointer.y * 0.16 - s.tx) * ease(3);
      s.ty += (pointer.x * 0.2 - s.ty) * ease(3);
      group.rotation.set(s.tx + 0.05 * Math.sin(t * 0.5), s.ty + 0.06 * Math.cos(t * 0.4), s.spin);
      // Keep the ring inside narrow panes too.
      const fit = Math.max(1, 1 / Math.min(1.15, camera.aspect));
      camera.position.set(0, 0, (6.6 * fit) / s.zoom);
      place();
      gl.render(scene, camera);
    };
    ro.observe(el);
    resize();
    if (still) frame(performance.now(), true);
    else raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      geometry.dispose();
      material.dispose();
      mesh.dispose();
      gl.dispose();
      gl.forceContextLoss();
      gl.domElement.remove();
    };
  }, []);

  if (failed)
    return (
      <div className={className}>
        <div className="flex h-full items-center justify-center">
          <BrandMark className={`h-56 w-56 ${mode === "idle" ? "ring-slow" : "ring-fast"}`} />
        </div>
      </div>
    );
  return <div ref={box} className={className} aria-hidden="true" />;
}

export default Ring3D;
