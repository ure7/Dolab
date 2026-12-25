import {
  Color, DirectionalLight, Group, HemisphereLight, LatheGeometry, Mesh,
  MeshStandardMaterial, OrthographicCamera, Scene, SphereGeometry, Vector2, WebGLRenderer,
} from "three";

// An original fixed-pose display dummy. Units are arbitrary design coordinates.
// No body measurements, uploaded images, clothing sizes or simulated fabric.
export function createDisplay(canvas: HTMLCanvasElement, top: string, pants: string, shoes: string) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: "low-power" });
  renderer.setSize(480, 640, false);
  const scene = new Scene();
  scene.background = new Color("#e6ded2");
  const camera = new OrthographicCamera(-78, 78, 104, -104, 1, 600);
  camera.position.set(0, 111, 330);
  camera.lookAt(0, 95, 0);
  const light = new DirectionalLight(0xfff6ed, 2.1);
  light.position.set(80, 170, 120);
  const rim = new DirectionalLight(0xfffaff, 1.35);
  rim.position.set(-80, 95, -75);
  const body = new Group();
  scene.add(body, light, rim, new HemisphereLight(0xffffff, 0xc9af98, 1.65));

  const dummy = new MeshStandardMaterial({ color: "#9a8f82" });
  const jersey = new MeshStandardMaterial({ color: top });
  const twill = new MeshStandardMaterial({ color: pants });
  const upper = new MeshStandardMaterial({ color: shoes });
  const rubber = new MeshStandardMaterial({ color: "#f1eee8" });
  const base = new MeshStandardMaterial({ color: "#827567" });
  const ball = new SphereGeometry(1, 24, 16);
  function oval(material: MeshStandardMaterial, x: number, y: number, z: number,
    width: number, height: number, depth: number, tilt = 0) {
    const part = new Mesh(ball, material);
    part.scale.set(width, height, depth);
    part.position.set(x, y, z);
    part.rotation.z = tilt;
    body.add(part);
  }
  // Revolve a radius/height profile, then flatten it front-to-back.
  function shape(material: MeshStandardMaterial, x: number, y: number, depth: number,
    profile: [number, number][], tilt = 0) {
    const geometry = new LatheGeometry(profile.map(([r, h]) => new Vector2(r, h)), 32);
    const part = new Mesh(geometry, material);
    part.scale.z = depth;
    part.position.set(x, y, 0);
    part.rotation.z = tilt;
    body.add(part);
  }

  shape(base, 0, 0, 0.87, [[0,0],[33,0],[33,2],[32,3],[0,3]]);
  oval(dummy, 0, 176, 1, 10.7, 14, 11);
  shape(dummy, 0, 151, 1, [[0,0],[6,0],[6,16],[0,16]]);
  shape(twill, 0, 89, 0.6, [[0,0],[14,1],[18,5],[18,14],[0,14]]);
  for (const sign of [-1, 1]) {
    const x = 12 * sign;
    oval(rubber, x, 5, 5, 6.7, 2.1, 14);
    oval(upper, x, 8, 5, 6.4, 3.9, 13.6);
    oval(upper, x, 10, -1, 6.3, 5, 7);
    shape(twill, x, 12, 1.19, [[0,0],[7,0],[7.3,2],[7,4],[7.8,32],
      [7.6,38],[8.5,45],[10,72],[10,85],[0,85]], sign * 0.043);
    oval(dummy, sign * 31, 116, 0, 4.4, 22, 4.9, sign * 0.14);
    oval(dummy, sign * 34, 92, 1, 3.2, 7, 4.2, sign * 0.1);
    shape(jersey, sign * 29, 129, 1.15, [[0,0],[8,0],[8,1],[7.8,2],
      [8,16],[7,21],[5,24],[0,25]], sign * 0.36);
  }
  shape(jersey, 0, 98, 0.66, [[0,0],[20,0],[20,1],[19.6,2],[18.4,17],
    [19,28],[22,43],[22,51],[20,55],[10,60],[7,60],[7,61],[0,61]]);

  function draw(degrees: number) {
    body.rotation.y = degrees * Math.PI / 180;
    renderer.render(scene, camera);
  }
  function dispose() {
    const geometry = new Set(body.children.map(part => (part as Mesh).geometry));
    geometry.forEach(g => g.dispose());
    for (const material of [dummy, jersey, twill, upper, rubber, base]) material.dispose();
    renderer.dispose();
  }
  return { draw, dispose };
}
