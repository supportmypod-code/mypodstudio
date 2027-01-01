/* MyPod New Year header drop. Preview: ?ny=1  Off: ?nofx */
(function(){
var q=location.search,now=Date.now();
if(/[?&]nofx\b/.test(q))return;
if(!/[?&]ny=1\b/.test(q)&&(now<Date.parse("2026-12-31T00:00:00+05:30")||now>=Date.parse("2027-01-08T00:00:00+05:30")))return;
function car(c){return '<svg viewBox="0 0 80 80">'+
'<path d="M40 4 30 24h20z" fill="#ff4f9a"/><circle cx="40" cy="5" r="4" fill="#ffd51e"/>'+
'<path d="M14 50q4-24 18-26h16q14 2 18 26z" fill="'+c+'"/><rect x="8" y="44" width="64" height="22" rx="10" fill="'+c+'"/>'+
'<path d="M23 44q3-14 11-14h12q8 0 11 14z" fill="#dff3ff"/>'+
'<circle cx="33" cy="39" r="3" fill="#14063f"/><circle cx="47" cy="39" r="3" fill="#14063f"/>'+
'<path d="M31 52q9 10 18 0z" fill="#14063f"/>'+
'<rect x="15" y="64" width="13" height="11" rx="4" fill="#05021a"/><rect x="52" y="64" width="13" height="11" rx="4" fill="#05021a"/></svg>'}
function letters(w,start){return w.split("").map(function(l,i){return '<b style="--i:'+(i+start)+'">'+l+'</b>'}).join("")}
var css='.ny{position:relative;overflow:hidden;margin:0 -8px 14px;padding:22px 4px 20px;border-radius:24px;text-align:center;background:radial-gradient(120% 90% at 50% 0,#33149c,#14063f 70%);animation:nyDrop .8s cubic-bezier(.3,1.5,.5,1) both}'+
'.ny-h{display:block;color:#fff;font:800 14px/1 "Baloo 2",system-ui,sans-serif;letter-spacing:.5em;padding-left:.5em}'+
'.ny-big{display:flex;justify-content:center;gap:.28em;margin-top:6px;font:800 clamp(30px,10vw,62px)/1.05 "Baloo 2",system-ui,sans-serif;white-space:nowrap}'+
'.ny-big b{display:inline-block;color:#eef0ff;text-shadow:0 4px 0 #5b3df0;animation:nyIn .7s cubic-bezier(.3,1.7,.5,1) calc(.35s + var(--i)*.07s) both,nyWave 3.2s ease-in-out calc(1.8s + var(--i)*.11s) infinite}'+
'.ny-yr{display:block;position:relative;z-index:1;margin-top:8px;color:#ffd51e;font:800 clamp(38px,13vw,78px)/1 "Baloo 2",system-ui,sans-serif;letter-spacing:.04em}'+
'.ny-yr b{display:inline-block;text-shadow:0 4px 0 #ff4f9a;animation:nyIn .7s cubic-bezier(.3,1.7,.5,1) calc(.35s + var(--i)*.07s) both,nyHop 3.2s ease-in-out calc(1.8s + var(--i)*.11s) infinite}'+
'@keyframes nyHop{0%,24%,100%{translate:0 0}9%{translate:0 -9px}}'+
'.ny-c{position:absolute;bottom:8px;width:clamp(44px,13vw,80px);animation:nyDance .9s ease-in-out infinite alternate}.ny-c svg{display:block;width:100%}'+
'.ny-l{left:2px}.ny-r{right:2px;animation-delay:-.9s}'+
'.ny-big{position:relative;z-index:1}.ny{padding-bottom:58px}'+
'.ny-p{position:absolute;top:-14px;left:var(--x);width:6px;height:11px;border-radius:2px;background:var(--k);animation:nyFall var(--t) linear var(--w) infinite}'+
'.ny-s{position:absolute;width:5px;height:5px;border-radius:50%;animation:nyPop 2.4s ease-out var(--w) infinite}'+
'html.ny-on .v3fx{display:none!important}'+
'@keyframes nyDrop{from{transform:translateY(-110%)}}'+
'@keyframes nyIn{from{transform:translateY(-140px) rotate(-25deg);opacity:0}}'+
'@keyframes nyWave{0%,24%,100%{translate:0 0;color:#eef0ff}9%{translate:0 -9px;color:#ffd51e}}'+
'@keyframes nyDance{from{transform:rotate(-10deg)}to{transform:rotate(10deg) translateY(-8px)}}'+
'@keyframes nyFall{to{transform:translateY(260px) rotate(540deg)}}'+
'@keyframes nyPop{0%{box-shadow:0 0 0 0 currentColor;opacity:1}60%,100%{box-shadow:0 -24px 0 -2px,21px -12px 0 -2px,21px 12px 0 -2px,0 24px 0 -2px,-21px 12px 0 -2px,-21px -12px 0 -2px;opacity:0}}'+
'@media (prefers-reduced-motion:reduce){.ny,.ny *{animation:none!important}.ny-p,.ny-s{display:none}}';
function build(){
var h=document.querySelector("#home h1");if(!h||document.querySelector(".ny"))return;
var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
var f=document.createElement("link");f.rel="stylesheet";f.href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@800&display=swap";document.head.appendChild(f);
var k=["#ffd51e","#ff4f9a","#3ee0ff","#fff"],fx="";
for(var i=0;i<18;i++)fx+='<i class="ny-p" style="--x:'+(i*37%100)+'%;--k:'+k[i%4]+';--t:'+(3+i%4)+'s;--w:-'+(i*.43).toFixed(2)+'s"></i>';
[[14,22],[85,18],[25,70],[74,66]].forEach(function(p,i){fx+='<i class="ny-s" style="left:'+p[0]+'%;top:'+p[1]+'%;color:'+k[i]+';--w:'+i*.6+'s"></i>'});
var el=document.createElement("div");el.className="ny";el.setAttribute("role","img");el.setAttribute("aria-label","Happy New Year 2027");
el.innerHTML=fx+'<span class="ny-h">HAPPY</span><span class="ny-big"><span>'+letters("NEW",0)+'</span><span>'+letters("YEAR",3)+'</span></span><span class="ny-yr">'+letters("2027",7)+'</span><span class="ny-c ny-l">'+car("#ffd51e")+'</span><span class="ny-c ny-r">'+car("#ff4f6d")+'</span>';
h.before(el);h.style.display="none";document.documentElement.classList.add("ny-on");
}
document.readyState==="loading"?document.addEventListener("DOMContentLoaded",build):build();
})();
