// Three.js imports (module versions loaded from CDN)
// Use an ESM CDN that rewrites internal imports so the browser can load example modules
import * as THREE from 'https://esm.sh/three@0.152.2';
import { OrbitControls } from 'https://esm.sh/three@0.152.2/examples/jsm/controls/OrbitControls';

// -----------------------------
// Scene setup
// -----------------------------
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x20232a);

// -----------------------------
// Camera
// Perspective camera: fov, aspect, near, far
// Positioned so the whole surface is visible.
// -----------------------------
const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.01, 100);
camera.position.set(3, 3, 3);
camera.lookAt(0, 0, 0);

// -----------------------------
// Renderer
// -----------------------------
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
document.body.appendChild(renderer.domElement);

// -----------------------------
// Grid plane centered at origin
// GridHelper lies on the XZ plane by default — we use X (horizontal) and Z (depth)
// We map the mathematical variables as: x -> X, y -> Z, z -> Y (vertical)
// That way the function z = f(x,y) appears vertically along Y.
// -----------------------------
const grid = new THREE.GridHelper(4, 20, 0x444444, 0x888888);
scene.add(grid);

// -----------------------------
// Axis helper
// Shows X (red), Y (green), Z (blue)
// -----------------------------
const axes = new THREE.AxesHelper(1.5);
scene.add(axes);

// -----------------------------
// Lighting
// Ambient for base illumination and a directional light for shading
// -----------------------------
const ambient = new THREE.AmbientLight(0xffffff, 0.45);
scene.add(ambient);
const directional = new THREE.DirectionalLight(0xffffff, 0.8);
directional.position.set(5, 5, 5);
scene.add(directional);

// -----------------------------
// Function calculation and vertex generation
// We sample x and y in [-1,1] step 0.1, compute z = x^2 - y^2
// For each (x,y) we push a vertex at (x, z, y) so Y is vertical.
// -----------------------------
const min = -1;
const max = 1;
const step = 0.1;
const nx = Math.round((max - min) / step) + 1; // 21
const ny = nx;

const positions = [];
const colors = [];
const indices = [];

// Color helper: map z to a color gradient
function zToColor(z) {
	// expected z range is roughly [-1,1], but clamp to be safe
	const t = Math.max(0, Math.min(1, (z + 1) / 2));
	const c = new THREE.Color();
	c.setHSL(0.6 * (1 - t), 0.6, 0.5);
	return c;
}

for (let iy = 0; iy < ny; iy++) {
	const y = min + iy * step;
	for (let ix = 0; ix < nx; ix++) {
		const x = min + ix * step;
		const z = x * x - y * y; // z = f(x,y)
		// push vertex (X, Y, Z) = (x, z, y)
		positions.push(x, z, y);
		const col = zToColor(z);
		colors.push(col.r, col.g, col.b);
	}
}

// Create indices for a grid of triangles
for (let iy = 0; iy < ny - 1; iy++) {
	for (let ix = 0; ix < nx - 1; ix++) {
		const a = ix + iy * nx;
		const b = (ix + 1) + iy * nx;
		const c = ix + (iy + 1) * nx;
		const d = (ix + 1) + (iy + 1) * nx;
		// two triangles: (a,c,b) and (b,c,d)
		indices.push(a, c, b);
		indices.push(b, c, d);
	}
}

// -----------------------------
// Build BufferGeometry and mesh
// -----------------------------
const geometry = new THREE.BufferGeometry();
geometry.setIndex(indices);
geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
geometry.computeVertexNormals();

const material = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, metalness: 0.1, roughness: 0.8 });
const surface = new THREE.Mesh(geometry, material);
scene.add(surface);

// -----------------------------
// Controls (OrbitControls)
// Allow rotating and zooming with the mouse
// -----------------------------
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;

// -----------------------------
// Resize handling
// -----------------------------
window.addEventListener('resize', onWindowResize);
function onWindowResize() {
	camera.aspect = window.innerWidth / window.innerHeight;
	camera.updateProjectionMatrix();
	renderer.setSize(window.innerWidth, window.innerHeight);
}

// -----------------------------
// Animation loop
// -----------------------------
function animate() {
	requestAnimationFrame(animate);
	controls.update();
	renderer.render(scene, camera);
}
animate();

// Debug info
console.log('Ready: grapher (z = x^2 - y^2) — sampled from -1 to 1 by 0.1');
