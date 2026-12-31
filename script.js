const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const progress = document.querySelector(".scroll-progress");
const header = document.querySelector(".site-header");
const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".desktop-nav");

function updateScrollUI(){
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + "%";
  header.classList.toggle("scrolled", window.scrollY > 30);
}
window.addEventListener("scroll", updateScrollUI, {passive:true});
updateScrollUI();

menuButton?.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
  menuButton.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
});
nav?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  nav.classList.remove("open");
  menuButton?.setAttribute("aria-expanded", "false");
}));

const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window && !reduceMotion) {
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if(entry.isIntersecting){
        entry.target.classList.add("is-visible");
        obs.unobserve(entry.target);
      }
    });
  }, {threshold:0.12, rootMargin:"0px 0px -35px 0px"});
  revealItems.forEach((item,index) => {
    item.style.transitionDelay = (index % 4) * 75 + "ms";
    observer.observe(item);
  });
} else {
  revealItems.forEach(item => item.classList.add("is-visible"));
}

const cursor = document.querySelector(".cursor");
const cursorRing = document.querySelector(".cursor-ring");
if (window.matchMedia("(hover:hover) and (pointer:fine)").matches && !reduceMotion) {
  let mouseX = innerWidth/2, mouseY = innerHeight/2, ringX = mouseX, ringY = mouseY;
  document.addEventListener("pointermove", event => {
    mouseX = event.clientX; mouseY = event.clientY;
    cursor.style.opacity = "1"; cursorRing.style.opacity = "1";
    cursor.style.left = mouseX + "px"; cursor.style.top = mouseY + "px";
  });
  function moveRing(){
    ringX += (mouseX-ringX)*.16; ringY += (mouseY-ringY)*.16;
    cursorRing.style.left = ringX + "px"; cursorRing.style.top = ringY + "px";
    requestAnimationFrame(moveRing);
  }
  moveRing();
  document.querySelectorAll("a,button,.tilt-card").forEach(el => {
    el.addEventListener("pointerenter", () => {cursorRing.style.width="52px";cursorRing.style.height="52px";cursorRing.style.background="#ffd44718";});
    el.addEventListener("pointerleave", () => {cursorRing.style.width="32px";cursorRing.style.height="32px";cursorRing.style.background="transparent";});
  });
}

const artStage = document.querySelector(".ferrofluid-stage");
if (artStage && window.matchMedia("(hover:hover) and (pointer:fine)").matches && !reduceMotion) {
  document.querySelector(".hero")?.addEventListener("pointermove", event => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX-bounds.left)/bounds.width-.5;
    const y = (event.clientY-bounds.top)/bounds.height-.5;
    artStage.style.transform = `translate(${x*18}px, calc(-46% + ${y*14}px)) rotateY(${x*5}deg) rotateX(${-y*5}deg)`;
  });
  document.querySelector(".hero")?.addEventListener("pointerleave", () => {
    artStage.style.transform = "translateY(-46%)";
  });
}


// Pointer-driven ferrofluid field in the Playground background.
// It is drawn only on its own canvas; foreground cards remain unobstructed.
const ferroCanvas = document.getElementById("hobby-ferrofluid");
const ferroCtx = ferroCanvas?.getContext("2d");
if (ferroCanvas && ferroCtx && !reduceMotion) {
  const section = ferroCanvas.closest(".playground");
  const pointer = {x:-1000,y:-1000,active:false};
  let w=0,h=0,dpr=1,raf=0,t=0;
  function sizeFerro(){
    const box=section.getBoundingClientRect();
    w=box.width;h=box.height;dpr=Math.min(devicePixelRatio||1,1.5);
    ferroCanvas.width=Math.round(w*dpr);ferroCanvas.height=Math.round(h*dpr);
    ferroCtx.setTransform(dpr,0,0,dpr,0,0);
  }
  sizeFerro();window.addEventListener("resize",sizeFerro,{passive:true});
  section.addEventListener("pointermove",e=>{const r=section.getBoundingClientRect();pointer.x=e.clientX-r.left;pointer.y=e.clientY-r.top;pointer.active=true;},{passive:true});
  section.addEventListener("pointerleave",()=>{pointer.active=false;},{passive:true});
  function drawFerro(){
    t+=.012;ferroCtx.clearRect(0,0,w,h);
    const cx=pointer.active?pointer.x:w*.72,cy=pointer.active?pointer.y:h*.55;
    const radius=Math.min(190,Math.max(115,w*.16));
    const glow=ferroCtx.createRadialGradient(cx,cy,4,cx,cy,radius*1.5);
    glow.addColorStop(0,"rgba(255,143,28,.18)");glow.addColorStop(.45,"rgba(255,111,22,.07)");glow.addColorStop(1,"rgba(255,111,22,0)");
    ferroCtx.fillStyle=glow;ferroCtx.fillRect(cx-radius*1.5,cy-radius*1.5,radius*3,radius*3);
    // Smooth magnetic surface with peaks that rise toward the pointer.
    ferroCtx.save();ferroCtx.translate(cx,cy);ferroCtx.rotate(-.12);
    const points=100,base=radius*.68;
    ferroCtx.beginPath();
    for(let i=0;i<=points;i++){
      const a=i/points*Math.PI*2;
      const field=Math.pow(Math.max(0,Math.cos(a*7-t*1.4)),10);
      const wave= Math.sin(a*3+t)*5;
      const reach=base+wave+field*(pointer.active?radius*.48:radius*.19);
      const x=Math.cos(a)*reach*1.12,y=Math.sin(a)*reach*.72;
      if(i===0)ferroCtx.moveTo(x,y);else ferroCtx.lineTo(x,y);
    }
    ferroCtx.closePath();
    const metal=ferroCtx.createRadialGradient(-radius*.25,-radius*.28,4,0,0,radius*1.35);
    metal.addColorStop(0,"#ffe58a");metal.addColorStop(.28,"#ffad32");metal.addColorStop(.62,"#e85c16");metal.addColorStop(1,"rgba(62,23,10,.88)");
    ferroCtx.fillStyle=metal;ferroCtx.shadowColor="#ff8b22";ferroCtx.shadowBlur=pointer.active?38:18;ferroCtx.fill();
    ferroCtx.lineWidth=1;ferroCtx.strokeStyle="rgba(255,220,119,.42)";ferroCtx.stroke();
    ferroCtx.restore();
    // Fine magnetic grains gently orbit the responsive surface.
    for(let i=0;i<42;i++){
      const a=i*2.399+t*(i%2?1:-.7),r=radius*(.86+(i%7)*.095);
      const x=cx+Math.cos(a)*r*1.18,y=cy+Math.sin(a)*r*.72;
      ferroCtx.fillStyle=i%4===0?"rgba(255,212,71,.65)":"rgba(255,139,42,.28)";
      ferroCtx.beginPath();ferroCtx.arc(x,y,i%5===0?1.5:.8,0,Math.PI*2);ferroCtx.fill();
    }
    raf=requestAnimationFrame(drawFerro);
  }
  drawFerro();
}

// Swarm cursor trail: small glowing motes chase the pointer with staggered easing.
const swarmCanvas=document.getElementById("swarm-cursor");
const swarmCtx=swarmCanvas?.getContext("2d");
if(swarmCanvas&&swarmCtx&&window.matchMedia("(hover:hover) and (pointer:fine)").matches&&!reduceMotion){
  const motes=Array.from({length:18},(_,i)=>({x:innerWidth/2,y:innerHeight/2,size:Math.max(1.1,3.2-i*.105),lag:.12+i*.012}));
  let mx=-100,my=-100,active=false,swarmFrame=0;
  function resizeSwarm(){const d=Math.min(devicePixelRatio||1,1.5);swarmCanvas.width=innerWidth*d;swarmCanvas.height=innerHeight*d;swarmCtx.setTransform(d,0,0,d,0,0);}
  resizeSwarm();window.addEventListener("resize",resizeSwarm,{passive:true});
  document.addEventListener("pointermove",e=>{mx=e.clientX;my=e.clientY;active=true;},{passive:true});
  document.addEventListener("pointerleave",()=>{active=false;},{passive:true});
  function drawSwarm(){
    swarmCtx.clearRect(0,0,innerWidth,innerHeight);
    if(active){
      motes.forEach((m,i)=>{
        const target=i===0?{x:mx,y:my}:motes[i-1];
        m.x+=(target.x-m.x)*m.lag;m.y+=(target.y-m.y)*m.lag;
        const pulse=.65+.35*Math.sin(swarmFrame*.12-i*.55);
        swarmCtx.beginPath();swarmCtx.arc(m.x,m.y,m.size*pulse,0,Math.PI*2);
        swarmCtx.fillStyle=i<4?"rgba(255,212,71,.8)":"rgba(255,126,35,.42)";swarmCtx.fill();
      });
    }
    swarmFrame++;requestAnimationFrame(drawSwarm);
  }
  drawSwarm();
}
\nconst canvas = document.getElementById("particle-field");
const ctx = canvas?.getContext("2d");
if(canvas && ctx && !reduceMotion){
  let width=0,height=0,particles=[];
  const pointer={x:-1000,y:-1000};
  function resize(){
    const rect=canvas.getBoundingClientRect();
    width=rect.width;height=rect.height;
    const dpr=Math.min(window.devicePixelRatio||1,2);
    canvas.width=width*dpr;canvas.height=height*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
    const count=Math.min(75,Math.floor(width/17));
    particles=Array.from({length:count},()=>({x:Math.random()*width,y:Math.random()*height,r:Math.random()*1.6+.4,vx:(Math.random()-.5)*.22,vy:(Math.random()-.5)*.22}));
  }
  window.addEventListener("resize",resize);resize();
  canvas.addEventListener("pointermove",e=>{const r=canvas.getBoundingClientRect();pointer.x=e.clientX-r.left;pointer.y=e.clientY-r.top;});
  canvas.addEventListener("pointerleave",()=>{pointer.x=-1000;pointer.y=-1000;});
  function draw(){
    ctx.clearRect(0,0,width,height);
    for(const p of particles){
      p.x+=p.vx;p.y+=p.vy;
      if(p.x<0||p.x>width)p.vx*=-1;if(p.y<0||p.y>height)p.vy*=-1;
      const dx=p.x-pointer.x,dy=p.y-pointer.y,dist=Math.hypot(dx,dy);
      if(dist<115){p.x+=dx/dist*.35;p.y+=dy/dist*.35;}
      ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fillStyle="rgba(255,212,71,.55)";ctx.fill();
    }
    requestAnimationFrame(draw);
  }
  draw();
}
