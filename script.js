document.querySelectorAll('.split').forEach(el=>{
  const words=el.textContent.trim().split(/\s+/);
  el.setAttribute('aria-label',words.join(' '));
  el.innerHTML=words.map((w,i)=>`<span class="w" aria-hidden="true" style="--i:${i}">${w}</span>`).join(' ');
});
(() => {
  const dialog=document.getElementById('gallery-viewer');
  if(!(dialog instanceof HTMLDialogElement))return;
  const viewerImage=dialog.querySelector('[data-gallery-image]');
  const count=dialog.querySelector('[data-gallery-count]');
  const previous=dialog.querySelector('[data-gallery-previous]');
  const next=dialog.querySelector('[data-gallery-next]');
  const close=dialog.querySelector('.gallery-viewer__close');
  let gallery=[];
  let activeIndex=0;
  function showImage(index){
    activeIndex=(index+gallery.length)%gallery.length;
    const thumbnail=gallery[activeIndex].querySelector('img');
    viewerImage.src=thumbnail.currentSrc||thumbnail.src;
    viewerImage.alt=thumbnail.alt;
    count.textContent=`${activeIndex+1} / ${gallery.length}`;
  }
  document.querySelectorAll('.project-gallery a').forEach(link=>{
    link.addEventListener('click',event=>{
      event.preventDefault();
      const container=link.closest('.project-gallery');
      gallery=Array.from(container.querySelectorAll('a')).filter(item=>item.querySelector('img'));
      activeIndex=gallery.indexOf(link);
      showImage(activeIndex);
      dialog.showModal();
    });
  });
  previous.addEventListener('click',()=>showImage(activeIndex-1));
  next.addEventListener('click',()=>showImage(activeIndex+1));
  close.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{
    if(event.target===dialog)dialog.close();
  });
  dialog.addEventListener('keydown',event=>{
    if(event.key==='ArrowLeft'){event.preventDefault();showImage(activeIndex-1)}
    if(event.key==='ArrowRight'){event.preventDefault();showImage(activeIndex+1)}
  });
})();
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.2,rootMargin:'0px 0px -8% 0px'});
document.querySelectorAll('.split,.fade').forEach(el=>io.observe(el));

(() => {
  const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const rnd=(a,b)=>a+Math.random()*(b-a);
  const palette=['#22d3ee','#4f46e5','#a78bfa'];
  function startNetwork(cv,lineOpacity){
    if(!cv)return;
    const ctx=cv.getContext('2d');if(!ctx)return;
    let W,H,dpr,nodes=[],run=true;
    function size(){
      dpr=Math.min(devicePixelRatio||1,2);
      W=cv.clientWidth;H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
      const n=Math.max(22,Math.min(70,Math.round(W*H/16000)));
      nodes=Array.from({length:n},()=>({x:rnd(0,W),y:rnd(0,H),vx:rnd(-.25,.25),vy:rnd(-.25,.25),r:rnd(1.5,3.5),color:palette[Math.floor(rnd(0,palette.length))]}));
    }
    function draw(){
      ctx.clearRect(0,0,W,H);
      const L=Math.min(170,Math.max(110,W/6));
      for(let i=0;i<nodes.length;i++){
        const a=nodes[i];
        for(let j=i+1;j<nodes.length;j++){
          const b=nodes[j],d=Math.hypot(a.x-b.x,a.y-b.y);
          if(d<L){ctx.globalAlpha=(1-d/L)*lineOpacity;ctx.strokeStyle=a.color;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}
        }
      }
      for(const a of nodes){ctx.globalAlpha=.8;ctx.fillStyle=a.color;ctx.beginPath();ctx.arc(a.x,a.y,a.r,0,6.283);ctx.fill()}
      ctx.globalAlpha=1;
    }
    function step(){
      if(run){
        for(const a of nodes){a.x+=a.vx;a.y+=a.vy;if(a.x<-10||a.x>W+10)a.vx*=-1;if(a.y<-10||a.y>H+10)a.vy*=-1}
        draw();
      }
      requestAnimationFrame(step);
    }
    size();draw();
    new ResizeObserver(()=>{size();draw()}).observe(cv);
    new IntersectionObserver(e=>{run=e[0].isIntersecting&&!reduce}).observe(cv);
    if(!reduce)requestAnimationFrame(step);
  }
  startNetwork(document.getElementById('net'),.35);
  startNetwork(document.getElementById('hero-net'),.12);
})();
