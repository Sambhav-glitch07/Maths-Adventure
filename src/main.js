
import * as THREE from 'three';
import './style.css';

// SCENE
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9aafaa);
scene.fog = new THREE.FogExp2(0x9aafaa, 0.012);

// CAMERA
const camera = new THREE.PerspectiveCamera(
  65,
  window.innerWidth / window.innerHeight,
  0.1,
  350
);

// RENDERER
const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance'
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

document.querySelector('#game').prepend(renderer.domElement);

// LIGHTING
scene.add(new THREE.HemisphereLight(0xc8e0d9, 0x263626, 2));

const sun = new THREE.DirectionalLight(0xffe2b3, 3);
sun.position.set(-35, 55, 25);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.left = -65;
sun.shadow.camera.right = 65;
sun.shadow.camera.top = 65;
sun.shadow.camera.bottom = -65;
scene.add(sun);

// TERRAIN
const groundGeometry = new THREE.PlaneGeometry(
  220, 220, 100, 100
);

const positions = groundGeometry.attributes.position;

for (let i = 0; i < positions.count; i++) {
  const x = positions.getX(i);
  const y = positions.getY(i);

  const hills =
    Math.sin(x * 0.035) * 1.6 +
    Math.cos(y * 0.045) * 1.3 +
    Math.sin((x + y) * 0.025) * 1.5;

  positions.setZ(i, hills);
}

groundGeometry.computeVertexNormals();

const ground = new THREE.Mesh(
  groundGeometry,
  new THREE.MeshStandardMaterial({
    color: 0x526c45,
    roughness: 1
  })
);

ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// PATH
const path = new THREE.Mesh(
  new THREE.PlaneGeometry(9, 150),
  new THREE.MeshStandardMaterial({
    color: 0x9a805e,
    roughness: 1
  })
);

path.rotation.x = -Math.PI / 2;
path.position.set(0, 0.12, -25);
scene.add(path);

// TREE MATERIALS
const trunkMaterial = new THREE.MeshStandardMaterial({
  color: 0x49352a,
  roughness: 1
});

const leafMaterials = [
  new THREE.MeshStandardMaterial({ color: 0x294d32 }),
  new THREE.MeshStandardMaterial({ color: 0x385d39 }),
  new THREE.MeshStandardMaterial({ color: 0x496c40 })
];

const trunkGeometry = new THREE.CylinderGeometry(
  0.28, 0.4, 5, 7
);

const leafGeometry = new THREE.ConeGeometry(2.5, 6, 7);

function createTree(x, z, scale = 1) {
  const tree = new THREE.Group();

  const trunk = new THREE.Mesh(
    trunkGeometry,
    trunkMaterial
  );

  trunk.position.y = 2.5;
  trunk.castShadow = true;
  tree.add(trunk);

  for (let i = 0; i < 3; i++) {
    const leaves = new THREE.Mesh(
      leafGeometry,
      leafMaterials[Math.floor(Math.random() * 3)]
    );

    leaves.position.y = 4.3 + i * 1.25;
    leaves.scale.setScalar(1 - i * 0.13);
    leaves.castShadow = true;
    tree.add(leaves);
  }

  tree.position.set(x, 0, z);
  tree.scale.setScalar(scale);
  scene.add(tree);
}

// FOREST
for (let i = 0; i < 170; i++) {
  const side = Math.random() > 0.5 ? 1 : -1;

  const x = side * (8 + Math.random() * 38);
  const z = 15 - Math.random() * 115;

  createTree(x, z, 0.7 + Math.random() * 0.7);
}

// ROCKS
const rockGeometry = new THREE.DodecahedronGeometry(1, 1);

const rockMaterial = new THREE.MeshStandardMaterial({
  color: 0x686b61,
  roughness: 1
});

for (let i = 0; i < 65; i++) {
  const rock = new THREE.Mesh(rockGeometry, rockMaterial);

  rock.position.set(
    (Math.random() - 0.5) * 90,
    0.5,
    -Math.random() * 110
  );

  rock.scale.set(
    0.6 + Math.random(),
    0.5 + Math.random(),
    0.6 + Math.random()
  );

  rock.rotation.set(
    Math.random(),
    Math.random(),
    Math.random()
  );

  rock.castShadow = true;
  scene.add(rock);
}

// PLAYER
const player = new THREE.Group();

const body = new THREE.Mesh(
  new THREE.CapsuleGeometry(0.48, 0.95, 4, 8),
  new THREE.MeshStandardMaterial({
    color: 0x806044,
    roughness: 0.8
  })
);

body.position.y = 1.05;
body.castShadow = true;
player.add(body);

const head = new THREE.Mesh(
  new THREE.SphereGeometry(0.36, 16, 16),
  new THREE.MeshStandardMaterial({
    color: 0xc99c75,
    roughness: 0.9
  })
);

head.position.y = 1.95;
head.castShadow = true;
player.add(head);

player.position.set(0, 0, 8);
scene.add(player);

// CONTROLS
const keys = {};

window.addEventListener('keydown', (e) => {
  keys[e.key.toLowerCase()] = true;
});

window.addEventListener('keyup', (e) => {
  keys[e.key.toLowerCase()] = false;
});

document.querySelectorAll('[data-key]').forEach(button => {
  const key = button.dataset.key;

  button.addEventListener('pointerdown', e => {
    e.preventDefault();
    keys[key] = true;
    button.setPointerCapture(e.pointerId);
  });

  const release = () => {
    keys[key] = false;
  };

  button.addEventListener('pointerup', release);
  button.addEventListener('pointercancel', release);
  button.addEventListener('lostpointercapture', release);
});

// START
let started = false;

document.querySelector('#start-button').addEventListener('click', () => {
  started = true;
  document.querySelector('#start-screen').style.display = 'none';
});

// CAMERA INITIAL POSITION
camera.position.set(0, 5, 15);
camera.lookAt(player.position);

// CLOCK
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.05);

  if (started) {
    const direction = new THREE.Vector3();

    if (keys.w || keys.arrowup) direction.z -= 1;
    if (keys.s || keys.arrowdown) direction.z += 1;
    if (keys.a || keys.arrowleft) direction.x -= 1;
    if (keys.d || keys.arrowright) direction.x += 1;

    if (direction.lengthSq() > 0) {
      direction.normalize();

      player.position.x += direction.x * 8 * delta;
      player.position.z += direction.z * 8 * delta;

      player.rotation.y = Math.atan2(
        direction.x,
        direction.z
      );
    }

    player.position.x = THREE.MathUtils.clamp(
      player.position.x, -45, 45
    );

    player.position.z = THREE.MathUtils.clamp(
      player.position.z, -100, 15
    );
  }

  const cameraTarget = new THREE.Vector3(
    player.position.x,
    player.position.y + 4,
    player.position.z + 8
  );

  camera.position.lerp(cameraTarget, 1 - Math.exp(-4 * delta));

  camera.lookAt(
    player.position.x,
    player.position.y + 1.5,
    player.position.z - 2
  );

  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
});

document.querySelector('#loading').style.display = 'none';

animate();
