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
  document.documentElement.classList.add("reveal-ready");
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

const artStage = document.querySelector(".art-stage");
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

if (!reduceMotion && window.matchMedia("(hover:hover) and (pointer:fine)").matches) {
  document.querySelectorAll(".tilt-card").forEach(card => {
    card.addEventListener("pointermove", event => {
      const r = card.getBoundingClientRect();
      const x = (event.clientX-r.left)/r.width-.5;
      const y = (event.clientY-r.top)/r.height-.5;
      const visual = card.querySelector(".project-visual");
      if(visual) visual.style.transform = `perspective(900px) rotateY(${x*3}deg) rotateX(${-y*3}deg)`;
    });
    card.addEventListener("pointerleave", () => {
      const visual = card.querySelector(".project-visual");
      if(visual) visual.style.transform = "";
    });
  });
}

const canvas = document.getElementById("particle-field");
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
