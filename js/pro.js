/* pro.js - skills strip (always moving), service spotlight, project tilt, magnetic button. */
(function(){"use strict";var d=document,r=d.documentElement,fine=matchMedia("(hover:hover)").matches;r.classList.add("pro-js");
var lite=matchMedia("(hover: none), (max-width: 820px)").matches;
/* ---- skills strip: two bands, opposite directions, faster while you scroll, pause on hover ---- */
var bands=[].slice.call(d.querySelectorAll(".mq")).map(function(m,i){var t=m.querySelector(".mq-track");return{m:m,t:t,x:0,dir:i%2?1:-1,sp:i%2?70:95,hov:false,w:0}});
bands.forEach(function(b){b.m.addEventListener("pointerenter",function(){b.hov=true});b.m.addEventListener("pointerleave",function(){b.hov=false})});
function measure(){bands.forEach(function(b){b.w=b.t.scrollWidth/2;if(b.dir>0&&b.x===0)b.x=-b.w})}
addEventListener("load",measure);addEventListener("resize",measure);measure();
var last=performance.now(),sy=scrollY,v=0;
function tick(now){var dt=Math.min(now-last,50)/1000;last=now;var n=scrollY;v+=(Math.min(Math.abs(n-sy),80)/10-v)*.12;sy=n;
bands.forEach(function(b){if(!b.w)b.w=b.t.scrollWidth/2;if(!b.w)return;var k=b.hov?.15:1+v*1.6;b.x+=b.dir*b.sp*k*dt;if(b.x<=-b.w)b.x+=b.w;if(b.x>0)b.x-=b.w;b.t.style.transform="translate3d("+b.x.toFixed(2)+"px,0,0)"});requestAnimationFrame(tick)}
if(!lite)requestAnimationFrame(tick);
/* ---- reveal project images ---- */
if("IntersectionObserver"in window){var io=new IntersectionObserver(function(e){e.forEach(function(x){if(x.isIntersecting){x.target.classList.add("pro-in");io.unobserve(x.target)}})},{threshold:.18});d.querySelectorAll(".case").forEach(function(c){io.observe(c)})}else d.querySelectorAll(".case").forEach(function(c){c.classList.add("pro-in")});
if(!fine)return;
d.querySelectorAll(".sv").forEach(function(c){c.addEventListener("pointermove",function(e){var b=c.getBoundingClientRect();c.style.setProperty("--mx",e.clientX-b.left+"px");c.style.setProperty("--my",e.clientY-b.top+"px")})});
d.querySelectorAll(".case .media").forEach(function(m){m.addEventListener("pointermove",function(e){var b=m.getBoundingClientRect(),x=(e.clientX-b.left)/b.width-.5,y=(e.clientY-b.top)/b.height-.5;m.style.setProperty("--ry",x*8+"deg");m.style.setProperty("--rx",-y*8+"deg")});m.addEventListener("pointerleave",function(){m.style.setProperty("--ry","0deg");m.style.setProperty("--rx","0deg")})});
d.querySelectorAll(".btn.pri").forEach(function(b){b.addEventListener("pointermove",function(e){var k=b.getBoundingClientRect();b.style.transform="translate("+(e.clientX-k.left-k.width/2)*.18+"px,"+(e.clientY-k.top-k.height/2)*.28+"px)"});b.addEventListener("pointerleave",function(){b.style.transform=""})});
})();

/* services as a Figma file: pick a layer, the canvas redraws and the cursor clicks it */
(function(){var f=document.getElementById("fig");if(!f)return;
var ly=[].slice.call(f.querySelectorAll(".ly")),sc=[].slice.call(f.querySelectorAll(".fsc")),pp=[].slice.call(f.querySelectorAll(".pp")),lab=document.getElementById("fgLab"),cur=document.getElementById("fgCur"),art=f.querySelector(".fg-art"),cur_i=0,pause=0,vis=false;
sc.forEach(function(g){[].slice.call(g.children).forEach(function(c,i){c.style.setProperty("--i",i)})});
function at(el,dx,dy){var a=f.getBoundingClientRect(),b=el.getBoundingClientRect();cur.style.transform="translate("+(b.left-a.left+dx)+"px,"+(b.top-a.top+dy)+"px)"}
function pick(i,move){cur_i=i;ly.forEach(function(b,k){var on=k===i;b.classList.toggle("on",on);b.setAttribute("aria-selected",on)});
pp.forEach(function(p,k){p.classList.toggle("on",k===i)});sc.forEach(function(g){g.classList.remove("on")});void f.offsetWidth;sc[i].classList.add("on");
var t=ly[i].querySelector("b");lab.textContent=(t?t.textContent:"")+" / 400 × 250";
if(move&&cur.offsetParent!==null){at(ly[i],ly[i].offsetWidth-34,ly[i].offsetHeight/2-4);setTimeout(function(){at(art,art.offsetWidth-24,art.offsetHeight-24)},900)}}
ly.forEach(function(b,i){b.addEventListener("click",function(){pause=Date.now()+9000;pick(i,true)});b.addEventListener("mouseenter",function(){pause=Date.now()+9000;pick(i,false)});b.addEventListener("focus",function(){pause=Date.now()+9000;pick(i,false)})});
if("IntersectionObserver"in window)new IntersectionObserver(function(e){vis=e[0].isIntersecting}).observe(f);else vis=true;
setTimeout(function(){pick(0,true)},300);
setInterval(function(){if(vis&&Date.now()>pause)pick((cur_i+1)%ly.length,true)},4300);
})();

/* hero background drawings follow the pointer (and drift with scroll) at different depths */
(function(){var h=document.querySelector(".hero"),g=h&&h.querySelector(".fgbg");if(!g)return;
var items=[].slice.call(g.querySelectorAll(".fd,.sel")),depth=items.map(function(_,i){return(i%3+1)*7*(i%2?-1:1)}),px=0,py=0,sy=0,busy=false;
function paint(){busy=false;items.forEach(function(el,i){el.style.transform="translate3d("+(px*depth[i]).toFixed(1)+"px,"+(py*depth[i]+sy*(i%2?.05:-.05)).toFixed(1)+"px,0)"})}
function ask(){if(!busy){busy=true;requestAnimationFrame(paint)}}
h.addEventListener("pointermove",function(e){var r=h.getBoundingClientRect();px=(e.clientX-r.left)/r.width-.5;py=(e.clientY-r.top)/r.height-.5;ask()});
h.addEventListener("pointerleave",function(){px=py=0;ask()});
addEventListener("scroll",function(){if(scrollY<innerHeight*1.5){sy=scrollY;ask()}},{passive:true});
})();
