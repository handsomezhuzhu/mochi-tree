// The camera, seven ornament tiers and tapered helix use MochiTree's original dimensions.
// Project the scene onto a 2D canvas so the same gestures also work without WebGL.
(async () => {
  const frame = document.querySelector('.scene');
  const canvas = frame.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx || !window.THREE) return;
  const tau = 2 * Math.PI;
  const clamp = THREE.MathUtils.clamp;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const camera = new THREE.PerspectiveCamera(36, 1, .1, 60);
  const ray = new THREE.Raycaster(), dragPlane = new THREE.Plane();
  const pointer = new THREE.Vector2(), aim = new THREE.Vector3(0, 3.96, 0);
  let seed = 1225;
  function random() {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  async function loadPose(name) {
    const img = new Image();
    img.src = './assets/sulong-' + name + '.webp';
    await img.decode();
    const thumb = document.createElement('canvas');
    thumb.width = 64; thumb.height = 64;
    const surface = thumb.getContext('2d');
    surface.drawImage(img, 0, 0, 64, 64);
    return {img, alpha: surface.getImageData(0, 0, 64, 64).data};
  }
  let poses;
  try { poses = await Promise.all(['star','gift','bauble','book'].map(loadPose)); }
  catch { return; }

  const objects = [], dolls = [];
  function add(type, x, y, z, properties = {}) {
    const o = {type, position:new THREE.Vector3(x,y,z), ...properties};
    objects.push(o);
    return o;
  }
  const tiers = [
    [.080,15,1.24], [.205,13,1.18], [.335,11,1.12], [.465,9,1.06],
    [.595,7,1.00], [.720,5,.94], [.835,4,.88]
  ];
  for (const [tier,[h,count,size]] of tiers.entries()) {
    const radius = 3.28 * (1-h)**.88 * .98 + .16;
    for (let k=0; k<count; k++) {
      const a = (k + (tier % 2)*.5) * tau/count;
      const doll = add('doll', Math.sin(a)*radius, .5+h*7.15+Math.sin(dolls.length*2.41)*.045,
        Math.cos(a)*radius, {size:size*.85, pose:poses[(tier+k)%4], velocity:new THREE.Vector3(),
          pulse:0, pulseSpeed:0, waveAt:Infinity});
      doll.home=doll.position.clone();
      dolls.push(doll);
    }
  }

  // Original twelve-whorl crown with drooping outer boughs and frosted tips.
  const dustColors = ['#a76483','#c78aa7','#f3accf','#ffe0eb','#f8d9af','#f8e7ed'];
  for (let i=0; i<5800; i++) {
    const layer = random()**.8 * 12, tier = Math.floor(layer), frac = layer-tier;
    const h = clamp((tier+frac**.72)/12, .005, .995);
    const a=random()*tau, ratio=random()**.44;
    const lobes = .80+.24*Math.cos(a*Math.max(5,Math.round(13-h*7))+tier*1.15);
    const r = 3.28*(1-h)**.86*lobes*(1.08-.30*frac)*(i%19 ? ratio : 1.05);
    const droop = -(ratio**1.85)*.22*(1-h*.55)+ratio**4*.06;
    add('dust', Math.cos(a)*r,.18+h*7.15+droop,Math.sin(a)*r,
      {color:dustColors[Math.floor(random()*dustColors.length)],size:.009+random()*.024});
  }
  // Paint each pine spray once. Its two world-space endpoints turn with the tree.
  function pineSpray(shadow, needle, frost) {
    const tile = document.createElement('canvas');
    tile.width = 184; tile.height = 70;
    const brush = tile.getContext('2d');
    brush.lineCap = 'round';
    function spine(t) { return 42 - 12*t - 5*Math.sin(t*Math.PI); }
    brush.strokeStyle = shadow; brush.lineWidth = 2.5;
    brush.beginPath(); brush.moveTo(2,spine(0)); brush.quadraticCurveTo(88,25,181,spine(1)); brush.stroke();
    for (let j=0; j<58; j++) {
      const t=j/58, x=3+t*162, y=spine(t);
      for (const side of [-1,1]) {
        const length=(12+19*Math.sin(Math.PI*t))*(.78+.35*random());
        const reach=length*(.60+random()*.6), endY=y+side*length*.81;
        brush.lineWidth=2+random()*1.5; brush.strokeStyle=j%4===0?shadow:needle;
        brush.beginPath(); brush.moveTo(x,y); brush.quadraticCurveTo(x+reach*.7,y+side*length*.2,x+reach,endY); brush.stroke();
        if (j%3===0) {
          brush.strokeStyle=frost; brush.lineWidth=1.25;
          brush.beginPath();brush.moveTo(x+reach*.80,y+(endY-y)*.67);brush.lineTo(x+reach,endY);brush.stroke();
        }
      }
    }
    return tile;
  }
  const sprays = [
    pineSpray('#314c4c','#5d8079','#c1c8b5'),
    pineSpray('#354a50','#688681','#cbd1c4'),
    pineSpray('#514658','#897787','#e9c5d5')
  ];
  for (let tier=0;tier<15;tier++) {
    const h=(tier+.24)/15, radius=3.28*(1-h)**.86;
    const count=26-tier, length=.38+radius*.34;
    for (let arm=0; arm<count; arm++) {
      const angle=tau*arm/count+tier*1.15+random()*.10;
      for (const spread of [-.18,.18]) {
        const tipRadius=radius*(.90+random()*.12), baseRadius=tipRadius-length;
        const y=.22+h*7.15+random()*.18, baseY=y+.18+length*.14;
        const tip=new THREE.Vector3(Math.sin(angle+spread)*tipRadius,y,Math.cos(angle+spread)*tipRadius);
        const start=new THREE.Vector3(Math.sin(angle)*baseRadius,baseY,Math.cos(angle)*baseRadius);
        const mid=start.clone().lerp(tip,.5);
        add('pine',mid.x,mid.y,mid.z,{start,tip,spray:sprays[(tier+arm)%5===0?2:arm%2],size:length});
      }
    }
  }
  function helix(h,phase,multiplier=1) {
    const a=h*6.5*tau+phase, r=3.28*(1-h)**.88*multiplier;
    return new THREE.Vector3(Math.sin(a)*r,.18+h*7.15,Math.cos(a)*r);
  }
  const ribbons = ['#f4bdcc','#d08bab','#e7ca9d'];
  for (let strand=0; strand<3; strand++) {
    let previous=helix(0,strand*tau/3,1.025);
    for (let i=1; i<=228; i++) {
      const p=helix(.95*i/228,strand*tau/3,1.025);
      const end=add('wire',p.x,p.y,p.z,{previous,color:ribbons[strand]});
      previous=end.position;
    }
  }
  const lights=['#ffe8ba','#ffd8e7','#fff3e3'];
  for (let i=0; i<320; i++) {
    const p=helix(i/320*.94, i%3*tau/3, 1.03);
    add('light',p.x,p.y,p.z,{size:.04+random()*.035,phase:random()*tau,color:lights[i%3]});
  }
  const jewelColors=['#e8b1c8','#eabe96','#f5e2e6','#cd789d'];
  for (let i=0; i<156; i++) {
    const p=helix(.035+.90*random(),random()*tau);
    add('jewel',p.x,p.y,p.z,{size:.045+random()*.055,color:jewelColors[i%4],diamond:i%3===0});
  }
  for(let i=0;i<64;i++) add('spine',0,.15+i*.105,0,{size:.05+.18*(1-i/64)});
  const star=add('star',0,.18+7.15+.38,0);
  const glow=document.createElement('canvas');
  glow.width=glow.height=64;
  const gc=glow.getContext('2d'), gradient=gc.createRadialGradient(32,32,0,32,32,32);
  gradient.addColorStop(0,'#fff5d9'); gradient.addColorStop(.12,'#ffeecf');
  gradient.addColorStop(.35,'rgba(255,205,170,.28)'); gradient.addColorStop(1,'rgba(250,177,190,0)');
  gc.fillStyle=gradient;gc.fillRect(0,0,64,64);

  function snowCrystal() {
    const tile=document.createElement('canvas');
    tile.width=tile.height=72;
    const brush=tile.getContext('2d');
    brush.translate(36,36);
    brush.lineCap=brush.lineJoin='round';
    brush.beginPath();
    for(let arm=0;arm<6;arm++) {
      const angle=tau*arm/6, sin=Math.sin(angle), cos=Math.cos(angle);
      brush.moveTo(0,0);brush.lineTo(31*sin,-31*cos);
      for(const [joint,tip,reach] of [[12,20,11],[22,28,7]]) {
        brush.moveTo(tip*sin-reach*cos,-tip*cos-reach*sin);
        brush.lineTo(joint*sin,-joint*cos);
        brush.lineTo(tip*sin+reach*cos,-tip*cos+reach*sin);
      }
    }
    brush.lineWidth=6.5;brush.strokeStyle='rgba(192,181,222,.43)';brush.stroke();
    brush.lineWidth=3.8;brush.strokeStyle='#fff8ff';brush.stroke();
    return tile;
  }
  const crystal=snowCrystal();
  function snowCluster() {
    const tile=document.createElement('canvas');
    tile.width=tile.height=88;
    const brush=tile.getContext('2d');
    for(const [x,y,size,angle,alpha] of [[61,29,42,.26,.80],[65,60,32,-.16,.70],[32,46,60,0,1]]) {
      brush.save();brush.translate(x,y);brush.rotate(angle);brush.globalAlpha=alpha;
      brush.drawImage(crystal,-size/2,-size/2,size,size);
      brush.restore();
    }
    return tile;
  }
  const cluster=snowCluster();
  const snow=Array.from({length:230},(_,i)=>{
    const near=i%3===0;
    const grouped=i%12===0;
    return {
      near, x:random(), y:random(), phase:random()*tau,
      tile:grouped ? cluster : crystal,
      size:grouped ? 27+random()*12 : near ? 16+random()*12 : 8+random()*7,
      speed:near ? 26+random()*18 : 12+random()*13,
      wind:5+random()*10,
      spin:(random()-.5)*1.05,
      opacity:near ? .58+random()*.27 : .36+random()*.26
    };
  });
  const sparks=[], maxSparks=360;
  const goldSparks=['#fff3cc','#ffc97e','#ffe1ad'];
  const pinkSparks=['#fff1e8','#ffacda','#ffd2e2'];
  function burst(source, count, speed, colors) {
    if(reduced.matches) return;
    const overflow=sparks.length+count-maxSparks;
    if(overflow>0) sparks.splice(0,overflow);
    for(let i=0;i<count;i++) {
      const angle=random()*tau, spread=speed*(.45+random()*.55);
      const dx=Math.cos(angle), dy=Math.sin(angle), offset=.045+random()*.17;
      const position=source.position.clone();
      position.x+=dx*offset;
      position.y+=dy*offset;
      sparks.push({
        type:'spark', position,
        velocity:new THREE.Vector3(dx*spread,dy*spread+.55,(random()-.5)*spread),
        size:.040+random()*.060, age:0, life:.78+random()*.72,
        color:colors[i%colors.length], shine:i%3===0
      });
    }
  }
  function updateSparks(dt) {
    for(let i=sparks.length-1;i>=0;i--) {
      const spark=sparks[i];
      spark.age+=dt;
      if(spark.age>=spark.life) {
        sparks.splice(i,1);
        continue;
      }
      spark.velocity.y-=1.8*dt;
      spark.position.addScaledVector(spark.velocity,dt);
    }
  }

  let width=1,height=1,focal=1,distance=14,zoom=1,yaw=.14,pitch=.08,spin=0;
  let dragged=null, wave=-10, time=0, last=0, raf=0, coastAfter=0;
  const screen=new THREE.Vector3(), buckets=Array.from({length:96},()=>[]);
  function paintSnow(near) {
    if(reduced.matches) return;
    const count=Math.min(snow.length,60+Math.ceil(width/7));
    const gutter=32, wrapWidth=width+2*gutter, wrapHeight=height+2*gutter;
    for(let i=0;i<count;i++) {
      const flake=snow[i];
      if(flake.near!==near) continue;
      const drift=(near?21:12)*Math.sin(time*.72+flake.phase);
      const x=(flake.x*wrapWidth+time*flake.wind+drift+wrapWidth)%wrapWidth-gutter;
      const y=(flake.y*wrapHeight+time*flake.speed)%wrapHeight-gutter;
      const {size}=flake;
      ctx.save();ctx.translate(x,y);ctx.rotate(flake.phase+time*flake.spin);
      ctx.globalAlpha=flake.opacity;
      ctx.drawImage(flake.tile,-size/2,-size/2,size,size);
      ctx.restore();
    }
  }
  function project(position, out) {
    screen.copy(position).applyMatrix4(camera.matrixWorldInverse);
    out.depth=-screen.z;
    out.unit=focal/out.depth;
    out.x=width*.5+screen.x*out.unit;
    out.y=height*.5-screen.y*out.unit;
  }
  function updateCamera() {
    const r=distance/zoom;
    camera.position.set(Math.sin(yaw)*Math.cos(pitch)*r,aim.y+Math.sin(pitch)*r,Math.cos(yaw)*Math.cos(pitch)*r);
    camera.lookAt(aim);
    camera.updateMatrixWorld();
  }
  function resize() {
    width=canvas.clientWidth; height=canvas.clientHeight;
    if(!width || !height) return;
    const dpr=Math.min(devicePixelRatio || 1,2);
    canvas.width=Math.round(width*dpr); canvas.height=Math.round(height*dpr);
    ctx.setTransform(canvas.width/width,0,0,canvas.height/height,0,0);
    focal=height/(2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2)));
    distance=Math.max(15.0, 8.5*focal/width+.7);
    camera.aspect=width/height; camera.updateProjectionMatrix();
    render();
  }
  const ground={}, edge={}, twigTip={}, floorCenter=new THREE.Vector3(0,-.08,0);
  function floor() {
    project(floorCenter,ground);
    const r=ground.unit*3.4;
    ctx.save(); ctx.translate(ground.x,ground.y);
    ctx.scale(1,Math.max(.10,Math.abs(Math.sin(pitch))+.07));
    const shade=ctx.createRadialGradient(0,0,0,0,0,r*1.35);
    shade.addColorStop(0,'rgba(255,186,212,.22)'); shade.addColorStop(.6,'rgba(217,144,170,.10)'); shade.addColorStop(1,'rgba(217,144,170,0)');
    ctx.fillStyle=shade;ctx.fillRect(-r*1.35,-r*1.35,r*2.7,r*2.7);
    for(const radius of [1.78,1.14]) {
      ctx.beginPath();ctx.arc(0,0,ground.unit*radius,0,tau);ctx.fillStyle='#402a3d';ctx.fill();
      ctx.lineWidth=1.7; ctx.strokeStyle='#b79195';ctx.stroke();
    }
    ctx.restore();
  }
  function paint(o) {
    const {x,y,unit}=o, size=o.size*unit;
    switch(o.type) {
      case 'pine': {
        project(o.start,edge); project(o.tip,twigTip);
        const dx=twigTip.x-edge.x,dy=twigTip.y-edge.y;
        const length=Math.max(size*.35,Math.hypot(dx,dy));
        const breadth=size*.36;
        ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(dy,dx));
        ctx.drawImage(o.spray,-length*.5,-breadth*.5,length,breadth);ctx.restore();break;
      }
      case 'dust':
        ctx.fillStyle=o.color;ctx.fillRect(x,y,Math.max(.55,size),Math.max(.55,size));break;
      case 'wire':
        project(o.previous,edge);ctx.strokeStyle=o.color;ctx.lineWidth=Math.max(.5,unit*.014);
        ctx.beginPath();ctx.moveTo(edge.x,edge.y);ctx.lineTo(x,y);ctx.stroke();break;
      case 'spine':
        ctx.fillStyle='#cd9e9a';ctx.fillRect(x-size*.4,y,size*.8,unit*.12);break;
      case 'light': {
        const r=size*(1+.15*Math.sin((reduced.matches?0:time)*1.8+o.phase));
        ctx.drawImage(glow,x-r*2,y-r*2,r*4,r*4);
        ctx.fillStyle=o.color;ctx.fillRect(x-r*.22,y-r*.22,r*.44,r*.44);break;
      }
      case 'jewel':
        ctx.fillStyle=o.color;ctx.beginPath();
        if(o.diamond) {ctx.moveTo(x,y-size*1.3);ctx.lineTo(x+size*.8,y);ctx.lineTo(x,y+size*1.3);ctx.lineTo(x-size*.8,y);}
        else ctx.arc(x,y,size,0,tau);
        ctx.fill();ctx.fillStyle='#fff0e8';ctx.fillRect(x-size*.44,y-size*.55,size*.44,size*.32);break;
      case 'doll': {
        const h=size*(1-o.pulse), w=size*(1+o.pulse)*o.pose.img.width/o.pose.img.height;
        o.left=x-w/2;o.top=y-h/2;o.w=w;o.h=h;
        ctx.drawImage(o.pose.img,o.left,o.top,w,h);break;
      }
      case 'spark': {
        const alpha=ctx.globalAlpha, remaining=1-o.age/o.life;
        const r=clamp(size,.9,6)*(.55+.45*remaining);
        ctx.globalAlpha=alpha*Math.min(1,remaining*1.45);
        ctx.fillStyle=o.color;
        ctx.beginPath();
        if(o.shine) {
          ctx.drawImage(glow,x-4*r,y-4*r,8*r,8*r);
          ctx.moveTo(x,y-r*1.65);ctx.lineTo(x+r*.7,y);
          ctx.lineTo(x,y+r*1.65);ctx.lineTo(x-r*.7,y);
        }else ctx.arc(x,y,r*.72,0,tau);
        ctx.fill();ctx.globalAlpha=alpha;break;
      }
      case 'star': {
        const waveAge=time-wave;
        const r=unit*.49, halo=r*(5+Math.max(0,1-waveAge)*3);
        ctx.drawImage(glow,x-halo/2,y-halo/2,halo,halo);
        ctx.drawImage(glow,x-2*r,y-.18*r,4*r,.36*r);
        if(!reduced.matches && waveAge<.9) {
          const alpha=ctx.globalAlpha, progress=waveAge/.9;
          const radius=r*(1.2+5.4*progress);
          ctx.globalAlpha=alpha*Math.sin(progress*Math.PI)*.70;
          ctx.strokeStyle='#ffd99b';ctx.lineWidth=Math.max(1.2,unit*.023);
          ctx.beginPath();ctx.ellipse(x,y,radius,radius*.64,-.14,0,tau);ctx.stroke();
          ctx.globalAlpha=alpha;
        }
        ctx.strokeStyle='#f3cea6';ctx.lineWidth=Math.max(.8,unit*.015);
        for(const angle of [.65,-.65]) {
          ctx.beginPath();ctx.ellipse(x,y,r*1.12,r*(.28+.13*Math.sin((reduced.matches?0:time)*.8)),angle,0,tau);ctx.stroke();
        }
        const verts=[[0,-1.03],[.19,-.18],[.78,0],[.2,.15],[0,1.04],[-.16,.16],[-.78,0],[-.16,-.18]];
        for(let i=0;i<8;i++){
          const a=verts[i],b=verts[(i+1)%8];ctx.fillStyle=i%2?'#fff6d7':'#e9b878';
          ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+a[0]*r,y+a[1]*r);ctx.lineTo(x+b[0]*r,y+b[1]*r);ctx.fill();
        }
      }
    }
  }
  function render() {
    updateCamera();
    ctx.clearRect(0,0,width,height);paintSnow(false);floor();
    const centerDepth=distance/zoom;
    for(const bin of buckets) bin.length=0;
    for(const collection of [objects,sparks]) {
      for(const o of collection) {
        project(o.position,o);
        const bucket=clamp(Math.floor((centerDepth-o.depth+5)*9),0,buckets.length-1);
        buckets[bucket].push(o);
      }
    }
    for(const bin of buckets) {
      // Dim the far side just enough to read the depth between the staggered tiers.
      if(!bin.length) continue;
      ctx.globalAlpha=clamp(.80+(centerDepth-bin[0].depth)*.10,.40,1);
      for(const o of bin) paint(o);
    }
    ctx.globalAlpha=1;
    paintSnow(true);
  }

  const pointers=new Map(), delta=new THREE.Vector3(), dragOffset=new THREE.Vector3();
  let moved=false, pressed=null, pinchDistance=0;
  function local(e) {
    const box=canvas.getBoundingClientRect();
    return {x:e.clientX-box.left,y:e.clientY-box.top};
  }
  function hit(p) {
    let best=null;
    for(const o of dolls) {
      const u=(p.x-o.left)/o.w, v=(p.y-o.top)/o.h;
      if(u<0||u>=1||v<0||v>=1 || (best && o.depth>=best.depth)) continue;
      if(o.pose.alpha[(Math.floor(v*64)*64+Math.floor(u*64))*4+3]>48) best=o;
    }
    if(best) return best;
    return Math.hypot(p.x-star.x,p.y-star.y)<Math.max(13,star.unit*.65) ? star : null;
  }
  function setRay(p) {
    pointer.set(2*p.x/width-1,1-2*p.y/height);
    ray.setFromCamera(pointer,camera);
  }
  function impulse(o) {
    if(reduced.matches) {o.pulse=.12;return;}
    o.velocity.y+=2.4;o.pulseSpeed+=2;
  }
  function waveFromStar() {
    wave=time;
    burst(star,72,4.6,goldSparks);
    for(const o of dolls) o.waveAt=time+(7.2-o.home.y)*.085;
  }
  function releaseDoll() {
    dragged=null;
    if(reduced.matches) for(const o of dolls) o.position.copy(o.home);
  }
  function spread() {
    const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y);
  }
  function changeZoom(factor) {zoom=clamp(zoom*factor,.72,1.85);render();}
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0 || pointers.size>=2) return;
    const p=local(e);
    pointers.set(e.pointerId,{...p,startX:p.x,startY:p.y});
    canvas.setPointerCapture(e.pointerId);
    canvas.classList.add('dragging');spin=0;
    if(pointers.size===2) {
      releaseDoll();pressed=null;moved=true;pinchDistance=spread();return;
    }
    pressed=hit(p);moved=false;
    if(pressed?.type==='doll'){
      dragged=pressed;dragged.velocity.set(0,0,0);
      dragPlane.setFromNormalAndCoplanarPoint(camera.getWorldDirection(delta),dragged.position);
      setRay(p);ray.ray.intersectPlane(dragPlane,delta);
      dragOffset.copy(dragged.position).sub(delta);
    }
  });
  canvas.addEventListener('pointermove',e=>{
    const p=local(e), old=pointers.get(e.pointerId);
    if(!old){if(!pointers.size)canvas.classList.toggle('over',Boolean(hit(p)));return;}
    const dx=p.x-old.x,dy=p.y-old.y;
    old.x=p.x;old.y=p.y;
    if(pointers.size===2){
      const next=spread();
      if(pinchDistance>2 && next>2) changeZoom(next/pinchDistance);
      pinchDistance=next;return;
    }
    if(Math.hypot(p.x-old.startX,p.y-old.startY)>4) moved=true;
    if(!moved) return;
    if(dragged){
      setRay(p);
      if(ray.ray.intersectPlane(dragPlane,delta)){
        delta.add(dragOffset).sub(dragged.home).clampLength(0,2.25);
        dragged.position.copy(dragged.home).add(delta);
      }
    }else{
      yaw-=dx*.0065;pitch=clamp(pitch+dy*.004,-.16,.50);
      spin=clamp(-dx*.12,-1.8,1.8);
    }
    render();
  });
  function finish(e,cancelled) {
    if(!pointers.has(e.pointerId))return;
    pointers.delete(e.pointerId);
    if(!cancelled && !moved && pressed===star) waveFromStar();
    if(!cancelled && dragged) {
      impulse(dragged);
      burst(dragged,26,2.6,pinkSparks);
    }
    releaseDoll();pressed=null;coastAfter=time+2;
    if(cancelled || reduced.matches) spin=0;
    if(pointers.size) {
      const remaining=pointers.values().next().value;
      remaining.startX=remaining.x;remaining.startY=remaining.y;moved=true;
    }else canvas.classList.remove('dragging');
    schedule();
  }
  canvas.addEventListener('pointerup',e=>finish(e,false));
  canvas.addEventListener('pointercancel',e=>finish(e,true));
  canvas.addEventListener('lostpointercapture',e=>finish(e,true));
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();
    const pixels=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?height:1);
    changeZoom(Math.exp(-pixels*.0013));
  },{passive:false});
  function reset() {
    yaw=.14;pitch=.08;zoom=1;spin=0;coastAfter=time+2;
    render();
  }
  document.querySelector('#reset').addEventListener('click',reset);
  canvas.addEventListener('keydown',e=>{
    switch(e.key) {
      case 'ArrowLeft':yaw+=.16;break;
      case 'ArrowRight':yaw-=.16;break;
      case 'ArrowUp':pitch=clamp(pitch+.07,-.16,.50);break;
      case 'ArrowDown':pitch=clamp(pitch-.07,-.16,.50);break;
      case '+': case '=':changeZoom(1.12);break;
      case '-':changeZoom(1/1.12);break;
      case 'Enter':case ' ':waveFromStar();schedule();break;
      case 'Home':reset();break;
      default:return;
    }
    e.preventDefault();coastAfter=time+2;render();
  });
  function tick(now) {
    raf=0;
    if(document.hidden)return;
    const elapsed=(now-last)/1000;
    if(elapsed<1/32){schedule();return;}
    const dt=Math.min(elapsed,.045);last=now;time+=dt;
    if(!reduced.matches&&!pointers.size){
      yaw+=dt*(spin+(time > coastAfter ? .075 : 0));spin*=Math.exp(-dt*6);
    }
    updateSparks(dt);
    let active=false;
    for(const o of dolls){
      if(time>=o.waveAt){
        o.waveAt=Infinity;
        impulse(o);
        burst(o,3,1.55,goldSparks);
      }
      if(o===dragged)continue;
      if(reduced.matches) o.pulse=Math.max(0,o.pulse-dt*.65);
      else{
        delta.subVectors(o.home,o.position);
        o.velocity.addScaledVector(delta,dt*130).multiplyScalar(Math.exp(-dt*9));
        o.position.addScaledVector(o.velocity,dt);
        o.pulseSpeed=(o.pulseSpeed-o.pulse*155*dt)*Math.exp(-10*dt);
        o.pulse=clamp(o.pulse+o.pulseSpeed*dt,-.22,.26);
      }
      active ||= o.waveAt!==Infinity || Math.abs(o.pulse)>.001;
    }
    render();
    if(!reduced.matches || active || time-wave<1)schedule();
  }
  function schedule(){if(!raf&&!document.hidden)raf=requestAnimationFrame(tick);}
  function resume(){cancelAnimationFrame(raf);raf=0;last=performance.now();schedule();}
  document.addEventListener('visibilitychange',resume);
  reduced.addEventListener('change',()=>{
    if(reduced.matches) sparks.length=0;
    resume();
  });
  new ResizeObserver(resize).observe(frame);
  frame.classList.add('live');document.querySelector('footer').hidden=false;
  resize();resume();
})();
