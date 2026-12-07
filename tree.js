// The twelve-tier crown and tapered helix follow the original MochiTree installation.
(() => {
  const frame = document.querySelector('.scene');
  const canvas = frame.querySelector('canvas');
  if (!window.THREE) return;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch {
    return; // The printed view remains available without WebGL.
  }
  const scene = new THREE.Scene();
  const tree = new THREE.Group();
  scene.add(tree);
  const camera = new THREE.OrthographicCamera(-5, 5, 5, -5, .1, 50);
  camera.position.set(0, 5.9, 18);
  camera.lookAt(0, 3.95, 0);
  renderer.setClearColor(0, 0);
  let seed = 1225;
  function random() {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const height = 7.15;
  const radius = 3.28;
  const tau = 2 * Math.PI;
  function spiral(h, phase = 0) {
    const r = radius * Math.pow(1 - h, .88);
    const a = h * 6.5 * tau + phase;
    return new THREE.Vector3(Math.sin(a) * r, .45 + h * height, Math.cos(a) * r);
  }
  // Short needles follow the whorls so the profile retains individual branches.
  const stems = [], colors = [];
  const root = new THREE.Color(), tip = new THREE.Color();
  for (let tier = 0; tier < 12; tier++) {
    const branches = 24 - tier;
    for (let branch = 0; branch < branches; branch++) {
      const a = branch * tau / branches + tier * 1.15;
      const h = tier / 12;
      const length = radius * Math.pow(1 - h, .86) * (.91 + .12 * random());
      for (let needle = 0; needle < 135; needle++) {
        const t = Math.sqrt(random());
        const offset = (random() - .5) * .44;
        const angle = a + offset;
        const r = length * t;
        const y = .53 + h * height + (1 - t) * .55 + .12 * Math.sin(Math.PI * t) + random() * .22;
        const x = Math.sin(angle) * r, z = Math.cos(angle) * r;
        const reach = (.10 + random() * .16) * (1 - h * .62);
        const direction = angle + offset * 4.5;
        stems.push(x, y, z, x + Math.sin(direction) * reach, y + .05 + random() * .11, z + Math.cos(direction) * reach);
        const light = .19 + .40 * t + .17 * random() + .07 * Math.cos(angle + .7);
        root.setHSL(.89 + random() * .06, .25, light * .59);
        tip.setHSL(.91 + random() * .06, .38, light);
        colors.push(root.r, root.g, root.b, tip.r, tip.g, tip.b);
      }
    }
  }
  const boughs = new THREE.BufferGeometry();
  boughs.setAttribute('position', new THREE.Float32BufferAttribute(stems, 3));
  boughs.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  tree.add(new THREE.LineSegments(boughs, new THREE.LineBasicMaterial({vertexColors: true})));

  const glowCanvas = document.createElement('canvas');
  glowCanvas.width = glowCanvas.height = 64;
  const ctx = glowCanvas.getContext('2d');
  const halo = ctx.createRadialGradient(32, 32, 0, 32, 32, 31);
  halo.addColorStop(0, '#fff'); halo.addColorStop(.13, '#fff8ed');
  halo.addColorStop(.32, 'rgba(255,222,189,.35)'); halo.addColorStop(1, 'rgba(255,174,170,0)');
  ctx.fillStyle = halo; ctx.fillRect(0, 0, 64, 64);
  const lampPositions = [];
  const wire = [];
  for (let i = 0; i <= 540; i++) {
    const p = spiral(.015 + i / 540 * .966, .8);
    wire.push(p);
    if (i % 2 === 0) lampPositions.push(p.x, p.y, p.z);
  }
  tree.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(wire), new THREE.LineBasicMaterial({color:0xe3a9ad})));
  const lights = new THREE.BufferGeometry();
  lights.setAttribute('position', new THREE.Float32BufferAttribute(lampPositions, 3));
  const lampMat = new THREE.PointsMaterial({map:new THREE.CanvasTexture(glowCanvas), color:0xffe3cb,
    size:8, sizeAttenuation:false, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending});
  tree.add(new THREE.Points(lights,lampMat));

  const pearl = new THREE.SphereGeometry(1, 12, 9);
  const beads = new THREE.InstancedMesh(pearl,new THREE.MeshStandardMaterial({roughness:.25,metalness:.25}),74);
  const dummy = new THREE.Object3D();
  const palette = [0xffc0da,0xcd5483,0xffdfb4,0xf2e4df];
  for (let i=0; i<beads.count; i++) {
    const h = .04 + i / beads.count * .86;
    dummy.position.copy(spiral(h, 1.7 + i * 2.4));
    dummy.scale.setScalar((.075 + random()*.075) * (1-h*.4));
    dummy.updateMatrix();
    beads.setMatrixAt(i,dummy.matrix);
    beads.setColorAt(i,new THREE.Color(palette[i%4]));
  }
  tree.add(beads);
  scene.add(new THREE.HemisphereLight(0xfff2e7,0xb85177,1.45));
  const key = new THREE.DirectionalLight(0xffe0bd,1.5);
  key.position.set(-4,8,7); scene.add(key);

  const star = new THREE.Shape();
  for (let i=0; i<10; i++) {
    const a = Math.PI/2 + i*Math.PI/5, r = i%2 ? .21 : .47;
    const x = Math.cos(a)*r, y = Math.sin(a)*r;
    if (i===0) star.moveTo(x,y); else star.lineTo(x,y);
  }
  star.closePath();
  const topper = new THREE.Mesh(new THREE.ExtrudeGeometry(star,{depth:.09,bevelThickness:.025,bevelSize:.025,bevelSegments:2}),
    new THREE.MeshStandardMaterial({color:0xffdda4,emissive:0x805134,metalness:.3,roughness:.28}));
  topper.position.y=7.77; tree.add(topper);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(2.43,2.54,.14,80),
    new THREE.MeshStandardMaterial({color:0x8c576d,metalness:.3,roughness:.45}));
  tree.add(base);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(2.47,.018,8,90),
    new THREE.MeshStandardMaterial({color:0xefbcaa}));
  rim.rotation.x=Math.PI/2; tree.add(rim);
  const stillMotion=matchMedia('(prefers-reduced-motion: reduce)');
  let ready=false, raf=0, last=0, time=0;
  function render() {
    tree.rotation.y=.12*Math.sin(time*.12);
    renderer.render(scene,camera);
  }
  function resize() {
    const w=frame.clientWidth, h=frame.clientHeight;
    if (!w || !h) return;
    const half=Math.max(4.65, 3.9*h/w);
    camera.top=half; camera.bottom=-half;
    camera.right=half*w/h; camera.left=-camera.right;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
    renderer.setSize(w,h,false);
    lampMat.size=Math.max(4, h/(2*half)*.14);
    if (ready) render();
  }
  function tick(now) {
    if (now-last >= 1000/24) {
      time+=Math.min((now-last)/1000,.08); last=now; render();
    }
    raf=requestAnimationFrame(tick);
  }
  function playback() {
    cancelAnimationFrame(raf);
    if (!ready || document.hidden) return;
    render();
    if (!stillMotion.matches) { last=performance.now(); raf=requestAnimationFrame(tick); }
  }
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault(); ready=false; cancelAnimationFrame(raf); frame.classList.remove('live');
  });
  new ResizeObserver(resize).observe(frame);
  document.addEventListener('visibilitychange',playback);
  stillMotion.addEventListener('change',playback);
  // World-space sizes keep each pose at the same proportions as its illustration.
  const poses = [
    { name: 'star',   position: [-.50, 5.13, 1.85], height: 1.08 },
    { name: 'gift',   position: [1.49, 3.56, 2.05], height: 1.15 },
    { name: 'bauble', position: [-1.90, 1.98, 2.63], height: 1.36 },
    { name: 'book',   position: [2.03, .87, 2.95], height: 1.55 }
  ];
  const loader = new THREE.TextureLoader();
  async function addPose({name, position, height}) {
    const map = await loader.loadAsync('./assets/sulong-' + name + '.webp');
    const doll = new THREE.Sprite(new THREE.SpriteMaterial({map, alphaTest: .12, transparent: true}));
    doll.scale.set(height * map.image.width / map.image.height, height, 1);
    doll.position.set(...position);
    tree.add(doll);
  }
  Promise.all(poses.map(addPose)).then(() => {
    ready = true;
    resize();
    playback();
    frame.classList.add('live');
  }).catch(() => {
    // If any illustration fails to load, show the complete static composition.
    frame.classList.remove('live');
  });
})();
