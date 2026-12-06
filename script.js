var views=["menu","about","contact","jeu"];
function show(){
 var h=(location.hash||"#menu").slice(1);if(views.indexOf(h)<0)h="menu";
 views.forEach(function(v){document.getElementById("v-"+v).classList.toggle("on",v===h)});
 document.querySelectorAll("nav a").forEach(function(a){a.setAttribute("aria-current",a.getAttribute("href")==="#"+h)});
 if(h!=="jeu")stop();if(h==="menu"&&window.fit)fit();if(h==="jeu"&&window.sizeG)sizeG();
}
addEventListener("hashchange",show);show();

/* Carrousel : 3 pages en paysage, 4 en portrait (les pages cachées par le CSS sont ignorées) */
var cur=0;
var tr=document.getElementById("tr"),dots=document.getElementById("dots"),car=document.getElementById("car");
function pages(){return [].filter.call(tr.children,function(s){return getComputedStyle(s).display!=="none"})}
function build(n){dots.innerHTML="";for(var i=0;i<n;i++){(function(i){var b=document.createElement("button");b.setAttribute("aria-label","Page "+(i+1));b.onclick=function(){go(i)};dots.appendChild(b)})(i)}}
function go(i){var p=pages(),n=p.length;if(!n)return;if(dots.children.length!==n)build(n);
 cur=(i+n)%n;tr.style.transform="translateX(-"+cur*100+"%)";fit();
 [].forEach.call(dots.children,function(d,k){d.setAttribute("aria-current",k===cur)});
 document.getElementById("cap").textContent=(cur+1)+" / "+n+" – "+p[cur].dataset.cap}
document.getElementById("pv").onclick=function(){go(cur-1)};
document.getElementById("nx").onclick=function(){go(cur+1)};
var sx=null;
var doigts=0,pince=false;
car.addEventListener("pointerdown",function(e){doigts++;if(doigts>1)pince=true;sx=e.clientX});
car.addEventListener("pointercancel",function(){doigts=Math.max(0,doigts-1);sx=null});
var lb=document.getElementById("lb");
car.addEventListener("pointerup",function(e){doigts=Math.max(0,doigts-1);var zoom=window.visualViewport&&visualViewport.scale>1.05;if(pince||zoom){if(!doigts)pince=false;sx=null;return}if(sx!==null&&Math.abs(e.clientX-sx)>40)go(cur+(e.clientX<sx?1:-1));else if(sx!==null&&e.target.tagName==="IMG"){var w=document.createElement("div");w.className="lbw";[].forEach.call(e.target.parentNode.children,function(n){w.appendChild(n.cloneNode(true))});w.querySelector("img").removeAttribute("loading");lb.replaceChild(w,lb.firstChild);lb.hidden=false;lb.scrollTop=0;lb.scrollLeft=0}sx=null});
lb.onclick=function(){lb.hidden=true};
addEventListener("keydown",function(e){if(e.key==="Escape")lb.hidden=true});
/* La hauteur du carrousel suit la page affichée */
function fit(){if(!tr)return;var p=pages()[cur];if(p&&p.clientHeight)car.style.height=(p.clientHeight+6)+"px"}
[].forEach.call(tr.querySelectorAll("img"),function(m){m.addEventListener("load",fit)});
var wasPortrait=matchMedia("(orientation:portrait)").matches;
addEventListener("resize",function(){var pt=matchMedia("(orientation:portrait)").matches;if(pt!==wasPortrait){wasPortrait=pt;go(0)}else fit()});
go(0);
try{screen.orientation.lock("portrait").catch(function(){})}catch(e){}

/* Contact */
document.getElementById("send").onclick=function(){
 var n=document.getElementById("n").value.trim(),e=document.getElementById("e").value.trim(),m=document.getElementById("m").value.trim(),o=document.getElementById("ok");
 o.style.display="block";
 if(!n||!e||!m||e.indexOf("@")<1){o.textContent="Remplis ton nom, un email valide et ton message.";return}
 o.textContent="Merci "+n+" ! Ton message est bien noté, on te répond vite.";
 ["n","e","m"].forEach(function(i){document.getElementById(i).value=""});
};

/* Jeux Waffle&Co */
var CONFIG={leaderboardUrl:null}; /* plus tard : adresse de l’API du classement avec lots */
var $=function(i){return document.getElementById(i)},cv=$("g"),cx=cv.getContext("2d"),W=360,H=540;
var GM=null,S={},run=false,raf=0,last=0,paused=false,mute=false,pname="",AC=null;
try{pname=localStorage.getItem("wc_name")||""}catch(e){}$("pn").value=pname;
var EM=["","🍓","🍌","🍬","🥞","🧇","🍦","🧁","🍰","🍩","🏆","👑"],PAL=["#fff","#ffb3c7","#fff3a0","#ffc2f0","#ffd9a0","#ffe28a","#c8f0ff","#e6c8ff","#ffb3b3","#ffcf9e","#ffe066","#ffd23f"],IN=["🍫","🍓","🍌","🍯","🍦","🍬"];
function resumeAudio(){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==="suspended")AC.resume()}catch(e){}}
function beep(f,d,ty){if(mute)return;try{resumeAudio();var o=AC.createOscillator(),g=AC.createGain();o.type=ty||"sine";o.frequency.value=f;g.gain.value=.06;o.connect(g);g.connect(AC.destination);o.start();g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+d);o.stop(AC.currentTime+d)}catch(e){}}
var calme=false;try{mute=localStorage.getItem("wc_mute")==="1";var c0=localStorage.getItem("wc_calme");calme=c0!==null?c0==="1":matchMedia("(prefers-reduced-motion: reduce)").matches}catch(e){}
function majReglages(){$("mu").textContent=mute?"🔇":"🔊";$("calme").textContent=calme?"🍃":"✨";$("calme").setAttribute("aria-label","Animations : "+(calme?"réduites":"activées"))}
$("mu").onclick=function(){mute=!mute;try{localStorage.setItem("wc_mute",mute?"1":"0")}catch(e){}majReglages()};
$("calme").onclick=function(){calme=!calme;try{localStorage.setItem("wc_calme",calme?"1":"0")}catch(e){}majReglages()};
majReglages();
function loadLB(id){try{return JSON.parse(localStorage.getItem("wc_lb_"+id)||"[]")}catch(e){return[]}}
function saveScore(id,n,s){var e={g:id,n:n,s:s,d:new Date().toISOString().slice(0,10)},a=loadLB(id);a.push(e);a.sort(function(x,y){return y.s-x.s});a=a.slice(0,10);
 try{localStorage.setItem("wc_lb_"+id,JSON.stringify(a))}catch(x){}
 if(CONFIG.leaderboardUrl){try{fetch(CONFIG.leaderboardUrl,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(e)}).catch(function(){})}catch(x){}}}
function showOv(t,d,b,nm){$("ot").textContent=t;$("od").innerHTML=d;$("go").textContent=b;$("pn").style.display=nm?"block":"none";$("sh").hidden=!(!nm&&!paused&&(GM.partage||navigator.share))||FLMODE.type==="finale";$("dj").hidden=!GM.modes||paused;$("bq").hidden=!(GM.id==="flap"&&!paused&&FLMODE.type!=="finale");if(GM.id==="flap")$("bq").textContent="👕 Boutique · 🧇 "+garde.g;if(GM.modes)$("dj").textContent=GM.modes();
 var o=$("top5");o.innerHTML="";loadLB(lbid()).slice(0,5).forEach(function(e){var l=document.createElement("li");l.textContent=e.n+" – "+e.s;o.appendChild(l)});$("ov").style.display="flex"}
function sizeG(){if(!GM||!cv)return;var v=$("v-jeu"),g=$("gw"),t=g.getBoundingClientRect().top+scrollY,aw=v.clientWidth-8,ah=Math.max(280,innerHeight-t-14),s=Math.min(aw/W,ah/H);if(!(s>0))return;
 var d=Math.min(2,devicePixelRatio||1);cv.style.width=W*s+"px";cv.style.height=H*s+"px";cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0);paint()}
addEventListener("resize",sizeG);
function ui(){$("sc").textContent=S.score;
 if(S.lives!=null)$("cb").textContent="❤".repeat(Math.max(0,S.lives));
 else if(GM&&GM.id==="flap"&&S.st){$("cb").textContent="🍓 "+S.st.fr+" · "+flPhase(S.st.pas)+(FLMODE.type==="ami"?" · vs "+FLMODE.s:"")}
 else $("cb").textContent=""}
function newO(){S.cl=1+Math.floor(Math.random()*6);var k=S.n<5?2:3;S.o=IN.slice().sort(function(){return Math.random()-.5}).slice(0,k);S.got=[];S.tmax=Math.max(3,8-S.n*.3);S.tm=S.tmax}
function lose(){S.lives--;beep(120,.3,"sawtooth");if(S.lives<=0)S.dead=1;else newO();ui()}
function addT(){var e=[];S.g.forEach(function(v,i){if(!v)e.push(i)});if(e.length)S.g[e[Math.floor(Math.random()*e.length)]]=Math.random()<.9?1:2}
function slide(l){var a=l.filter(Boolean),r=[],sc=0;for(var i=0;i<a.length;i++){if(a[i]===a[i+1]){r.push(a[i]+1);sc+=Math.pow(2,a[i]+1);i++}else r.push(a[i])}while(r.length<4)r.push(0);return[r,sc]}
function can(){var g=S.g;for(var i=0;i<16;i++){if(!g[i])return 1;if(i%4<3&&g[i]===g[i+1])return 1;if(i<12&&g[i]===g[i+4])return 1}return 0}
function mv4(d){var g=S.g,n=g.slice(),ch=0,tot=0;
 for(var k=0;k<4;k++){var ix=[0,1,2,3].map(function(j){return d<2?k*4+j:j*4+k});if(d%2)ix.reverse();var r=slide(ix.map(function(i){return g[i]}));ix.forEach(function(i,j){if(n[i]!==r[0][j])ch=1;n[i]=r[0][j]});tot+=r[1]}
 if(ch){S.g=n;S.score+=tot;addT();beep(300+tot*8,.1);ui();if(!can())S.dead=1}}
var C4=["#ff6fb5","#ffd23f","#5ad1f0","#b57bff"];
function T(s,x,y,f){cx.font=f;cx.fillText(s,x,y)}
/* Images des jeux (dessins Gemini découpés dans assets/jeux/, chargées à la première visite de l'onglet Jeu) */
var SP={},SPN=["fraise","banane","bonbon","chocolat","miel","crepe","bubble-waffle","tobble","bubble-cup","pot-glace","brioche","couronne","cornet",
 "g-vanille","g-fraise","g-chocolat","g-pistache","g-framboise","g-citron","g-cafe","m-neutre","m-haut","m-bas","m-joie","m-peur","m-triste",
 "fond-ciel","fond-comptoir","fond-gourmand","med-bronze","med-argent","med-or","med-platine","couche-ciel","couche-nuages","couche-montagnes","a-casquette","a-bonnet","a-toque","a-couronne","a-fete","a-bandeau","a-ovni","a-casque","a-soleil","a-coeur","a-masque","a-etoiles","a-echarpe","a-cape-rouge","a-noeud","a-cape-etoiles"];
for(var k=1;k<=6;k++)SPN.push("client-"+k,"client-"+k+"-x");
function charger(){if(SP.ok)return;SP.ok=1;SPN.forEach(function(n){var i=new Image();i.onload=function(){if(GM&&!run)paint()};i.src="assets/jeux/"+n+".webp";SP[n]=i})}
function pr(n){var i=SP[n];return i&&i.complete&&i.naturalWidth?i:null}
function img(n,x,y,w,h){var i=pr(n);if(i)cx.drawImage(i,x,y,w,h)}
function imgC(n,x,y,t){var i=pr(n);if(!i)return;var k=t/Math.max(i.naturalWidth,i.naturalHeight),w=i.naturalWidth*k,h=i.naturalHeight*k;cx.drawImage(i,x-w/2,y-h/2,w,h)}
function rr(x,y,w,h,r){cx.beginPath();if(cx.roundRect)cx.roundRect(x,y,w,h,r);else cx.rect(x,y,w,h)}
function bulle(x,y,w,h){cx.fillStyle="rgba(255,255,255,.92)";cx.strokeStyle="#000";cx.lineWidth=3;rr(x,y,w,h,14);cx.fill();cx.stroke()}
function paint(){cx.clearRect(0,0,W,H);if(!GM)return;if(GM.fond)img(GM.fond,0,0,W,H);GM.drw()}
function choco(x,y,w,h){if(h<4)return;cx.save();rr(x,y,w,h,8);cx.clip();cx.fillStyle="#5c2a12";cx.fillRect(x-1,y-1,w+2,h+2);
 var sq=16,gp=3,xx,yy;for(yy=y+5;yy+sq<y+h-3;yy+=sq+gp)for(xx=x+5;xx+sq<=x+w-4;xx+=sq+gp){
  cx.fillStyle="#7a3c1c";rr(xx,yy,sq,sq,3);cx.fill();cx.fillStyle="rgba(255,210,160,.22)";rr(xx+2,yy+2,7,6,2);cx.fill();
  cx.strokeStyle="#3a1608";cx.lineWidth=1.2;rr(xx,yy,sq,sq,3);cx.stroke()}
 cx.restore();cx.strokeStyle="#000";cx.lineWidth=3;rr(x,y,w,h,8);cx.stroke()}
function chocoBande(x,y,w){cx.fillStyle="#ffc21a";cx.strokeStyle="#000";cx.lineWidth=2;rr(x-3,y,w+6,10,4);cx.fill();cx.stroke();cx.fillStyle="#c738a4";rr(x+8,y+3,w-16,4,2);cx.fill()}
var GOUTS=["g-fraise","g-vanille","g-chocolat","g-pistache","g-framboise","g-citron","g-cafe"];
var T48=["","fraise","banane","bonbon","chocolat","miel","crepe","bubble-waffle","tobble","bubble-cup","pot-glace","brioche","couronne"];
var ING={"🍫":"chocolat","🍓":"fraise","🍌":"banane","🍯":"miel","🍦":"pot-glace","🍬":"bonbon"};
/* ---- Waffle Flap : moteur déterministe (version 3) ----
   Pas de calcul fixe (120 par seconde) et parcours tiré d'une graine : une même partie donne exactement
   le même résultat sur tous les écrans. Uniquement additions/multiplications (pas de sinus) pour que
   le serveur du classement retrouve le même score. flRejouer() refait une partie à partir de la graine et des sauts.
   Score = tablettes passées + 2 par fraise. La difficulté dépend des tablettes passées (st.pas), avec un plafond à 80. */
var FL={V:3,PAS:1/120,G:900,SAUT:-320,VMAX:520,X:90,HW:14,HH:13,LARG:60,BAS:H-14,R:20,BONUS:2,MONTEE:230,DESCENTE:170};
function rng(seed){var a=seed>>>0;return function(){a=(a+0x6D2B79F5)>>>0;var t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
/* courbe de difficulté : points (tablettes passées, valeur), interpolation linéaire, plafond après le dernier point */
function flLin(pts,n){if(n<=pts[0][0])return pts[0][1];for(var i=1;i<pts.length;i++)if(n<=pts[i][0]){var a=pts[i-1],b=pts[i];return a[1]+(b[1]-a[1])*(n-a[0])/(b[0]-a[0])}return pts[pts.length-1][1]}
var DIF={vit:[[0,140],[10,170],[30,220],[50,220],[80,235]],trou:[[0,155],[10,140],[30,115],[50,108],[80,100]],esp:[[0,210],[30,210],[50,200],[79,185],[80,180]]};
function flVit(n){return flLin(DIF.vit,n)}
function flEcart(n){return flLin(DIF.trou,n)}
function flEsp(n){return flLin(DIF.esp,n)}
function flMobile(n){/* [probabilité, amplitude px, cycle en pas de calcul] */
 if(n<20)return[0,0,240];if(n<30)return[.2,25,240];if(n<50)return[.4,40,240];if(n<80)return[.6+.15*(n-50)/30,50,216];return[.8,55,204]}
function flDecal(p,t){if(!p.A)return 0;var k=(p.ph+t)%p.per,m=p.per/2,u=k<m?k/m:2-k/m;return p.A*(2*u-1)}
function flTablette(st,x){var n=st.pas,g=flEcart(n),v=flVit(n),e=flEsp(n),mb=flMobile(n),A=0,ph=0;
 if(mb[0]>0&&st.r()<mb[0]){A=mb[1];ph=Math.floor(st.r()*mb[2])}
 var p={x:x,g:g,A:A,ph:ph,per:mb[2],ok:false};
 /* instant où la tablette arrivera sur la gaufre, et décalage du trou à cet instant (mouvement compris) */
 p.tp=st.t+Math.round((x-FL.X)/(v*FL.PAS));var dp=flDecal(p,p.tp);
 /* montée possible : entre la sortie d'une tablette et l'entrée de la suivante (tau), plus la marge dans le trou, avec 20 % de sécurité */
 var tau=Math.max(0,(e-FL.LARG-2*FL.HW)/v),monte=.8*(FL.MONTEE*tau+(g-2*FL.HH)),mn=70+g/2+A,mx=H-70-g/2-A,cand=mn+st.r()*(mx-mn);
 /* garde-fous : on borne le centre du trou AU PASSAGE par rapport au trou précédent (montée selon la vitesse, descente 170) */
 var cp=Math.max(st.cy-monte,Math.min(st.cy+FL.DESCENTE,cand+dp)),c0=cp-dp;
 if(c0<mn){c0=mn;cp=c0+dp}if(c0>mx){c0=mx;cp=c0+dp}
 p.c0=c0;p.h=c0-g/2;p.b=c0+g/2;p.cp=cp;st.cy=cp;st.p.push(p);
 if(!A&&n>=3&&st.r()<.3)st.f.push({x:x,y:c0+(st.r()*2-1)*(g/2-26),pris:false})}
function flNouv(seed){var st={v:FL.V,seed:seed>>>0,r:rng(seed),t:0,y:H*.45,vy:0,p:[],f:[],pas:0,fr:0,score:0,mort:false,cy:H*.45,ev:[]};flTablette(st,W+40);return st}
function flPas(st,saut){var d=FL.PAS;st.ev=[];if(saut)st.vy=FL.SAUT;st.vy=Math.min(FL.VMAX,st.vy+FL.G*d);st.y+=st.vy*d;if(st.y<FL.HH){st.y=FL.HH;st.vy=0}
 var v=flVit(st.pas);
 st.p.forEach(function(p){p.x-=v*d;if(p.A){var c=p.c0+flDecal(p,st.t);p.h=c-p.g/2;p.b=c+p.g/2}});
 st.f.forEach(function(f){f.x-=v*d});
 var der=st.p[st.p.length-1],e=flEsp(st.pas);if(der.x<W-e)flTablette(st,der.x+e);
 st.p=st.p.filter(function(p){return p.x>-FL.LARG});
 st.p.forEach(function(p){if(!p.ok&&p.x+FL.LARG/2<FL.X-FL.HW){p.ok=true;st.pas++;st.score++;st.ev.push("p")}
  if(Math.abs(p.x-FL.X)<FL.LARG/2+FL.HW&&(st.y-FL.HH<p.h||st.y+FL.HH>p.b))st.mort=true});
 st.f.forEach(function(f){var dx=f.x-FL.X,dy=f.y-st.y;if(!f.pris&&dx*dx+dy*dy<FL.R*FL.R){f.pris=true;st.fr++;st.score+=FL.BONUS;st.ev.push("f")}});
 st.f=st.f.filter(function(f){return !f.pris&&f.x>-30});
 if(st.y+FL.HH>FL.BAS)st.mort=true;st.t++;return st.ev.length}
function flRejouer(seed,taps){var st=flNouv(seed),k=0,fin=(taps.length?taps[taps.length-1]:0)+2400;
 while(!st.mort&&st.t<=fin){var s=k<taps.length&&taps[k]===st.t;if(s)k++;flPas(st,s)}return st.score}
function flPhase(n){return n<10?"Échauffement":n<30?"Normal":n<50?"Difficile":n<80?"Très dur":"Extrême"}
function flEncTaps(taps){var s="",p=0,i=0;for(;i<taps.length;i++){s+=(i?".":"")+(taps[i]-p).toString(36);p=taps[i]}return s}
function flDecTaps(s){if(!s)return[];var t=[],p=0,a=s.split("."),i=0,d;for(;i<a.length&&i<4000;i++){d=parseInt(a[i],36);if(!(d>=0))return[];p+=d;t.push(p)}return t}
function flFantome(seed,taps){var st=flNouv(seed),k=0,ys=[st.y],fin=(taps.length?taps[taps.length-1]:0)+2400,lim=120*180;
 while(!st.mort&&st.t<=fin&&ys.length<lim){var s=k<taps.length&&taps[k]===st.t;if(s)k++;flPas(st,s);ys.push(st.y)}return ys}
/* Modes : libre (parcours au hasard), jour (même parcours pour tous aujourd'hui), ami (parcours d'un lien partagé) */
function dateJour(){try{return new Date().toLocaleDateString("fr-CA",{timeZone:"Europe/Paris"})}catch(e){return new Date().toISOString().slice(0,10)}}
function graineTexte(t){var h=2166136261;for(var i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
var FLMODE={type:"libre"},dtReel=0;
var ETOILES=[];for(var e=0;e<40;e++)ETOILES.push([Math.random()*W,Math.random()*H*.55,1+Math.random()*2]);
var PALIERS=[[10,"Bronze !","🥉","med-bronze"],[25,"Argent !","🥈","med-argent"],[50,"Or !","🥇","med-or"],[100,"Platine !","💎","med-platine"]];
function medaille(s){for(var i=PALIERS.length-1;i>=0;i--)if(s>=PALIERS[i][0])return PALIERS[i];return null}
/* Image de story du score (1080x1920) : score, mascotte, médaille, adresse et réseaux sociaux */
function iconeInsta(g,x,y,t){var r=g.createRadialGradient(x+t*.3,y+t*1.07,0,x+t*.3,y+t*1.07,t*1.3);r.addColorStop(0,"#fdf497");r.addColorStop(.05,"#fdf497");r.addColorStop(.45,"#fd5949");r.addColorStop(.6,"#d6249f");r.addColorStop(.9,"#285aeb");
 g.fillStyle=r;g.strokeStyle="#000";g.lineWidth=5;g.beginPath();if(g.roundRect)g.roundRect(x,y,t,t,t*.26);else g.rect(x,y,t,t);g.fill();g.stroke();
 g.strokeStyle="#fff";g.lineWidth=t*.08;g.beginPath();if(g.roundRect)g.roundRect(x+t*.2,y+t*.2,t*.6,t*.6,t*.17);else g.rect(x+t*.2,y+t*.2,t*.6,t*.6);g.stroke();
 g.beginPath();g.arc(x+t*.5,y+t*.5,t*.14,0,6.3);g.stroke();g.fillStyle="#fff";g.beginPath();g.arc(x+t*.69,y+t*.31,t*.045,0,6.3);g.fill()}
function iconeTiktok(g,x,y,t){g.fillStyle="#111";g.strokeStyle="#000";g.lineWidth=5;g.beginPath();if(g.roundRect)g.roundRect(x,y,t,t,t*.26);else g.rect(x,y,t,t);g.fill();g.stroke();
 var n=new Path2D("M13.5 2.5h3.2c.2 2.3 1.8 4 4.1 4.2v3.2c-1.6 0-3-.5-4.1-1.3v6.9a6.1 6.1 0 1 1-6.1-6.1h.3v3.3h-.3a2.8 2.8 0 1 0 2.9 2.8z"),k=t*.62/24;
 [["#25f4ee",-1.6],["#fe2c55",1.6],["#fff",0]].forEach(function(c){g.save();g.translate(x+t*.19+c[1],y+t*.19+c[1]*.6);g.scale(k,k);g.fillStyle=c[0];g.fill(n);g.restore()})}
function imageFlap(){var c=document.createElement("canvas");c.width=1080;c.height=1920;var g=c.getContext("2d"),f=pr("fond-ciel"),sc=S.score,m=medaille(sc);
 g.fillStyle="#ffe6f5";g.fillRect(0,0,1080,1920);if(f){var k=1920/f.naturalHeight,w=f.naturalWidth*k;g.drawImage(f,(1080-w)/2,0,w,1920)}
 g.fillStyle="rgba(255,255,255,.88)";g.strokeStyle="#000";g.lineWidth=10;g.beginPath();if(g.roundRect)g.roundRect(110,300,860,1130,60);else g.rect(110,300,860,1130);g.fill();g.stroke();
 g.textAlign="center";g.textBaseline="middle";g.lineJoin="round";
 function txt(t,x,y,taille,coul,cont,al){g.textAlign=al||"center";g.font="400 "+taille+"px 'Lilita One',sans-serif";if(cont){g.strokeStyle="#000";g.lineWidth=taille/6;g.strokeText(t,x,y)}g.fillStyle=coul;g.fillText(t,x,y)}
 txt("WAFFLE FLAP",540,420,110,"#fff",1);dessinMascotte(g,m?"m-joie":"m-neutre",540,730,400);
 txt(String(sc),540,1040,230,"#ffc21a",1);txt("points",540,1195,70,"#2a1024");if(m){var md=pr(m[3]);if(md){var km=170/md.naturalHeight;g.drawImage(md,780,1085,md.naturalWidth*km,170)}}txt("Bats-moi si tu peux !",540,1325,64,"#c738a4");
 /* bandeau réseaux sociaux */
 g.fillStyle="rgba(255,255,255,.92)";g.strokeStyle="#000";g.lineWidth=8;g.beginPath();if(g.roundRect)g.roundRect(150,1490,780,330,44);else g.rect(150,1490,780,330);g.fill();g.stroke();
 txt("Suis Waffle&Co !",540,1550,52,"#c738a4");
 iconeInsta(g,250,1600,86);txt("@waffleandco38",360,1645,58,"#2a1024",0,"left");
 iconeTiktok(g,250,1705,86);txt("@waffle.n.co",360,1750,58,"#2a1024",0,"left");
 txt("Waffle&Co · 104 cours Jean Jaurès · Grenoble",540,1870,40,"#fff",1);
 return c}
function partageFlap(){var c=imageFlap(),sc=S.score,lien=location.origin+location.pathname,taps=S.partie&&S.partie.taps||S.taps;
  if(FLMODE.type!=="finale"){lien+="?defi="+(S.partie?S.partie.seed:S.st.seed)+"&s="+sc+"&n="+encodeURIComponent(pname||"");
   var enc=taps&&taps.length?flEncTaps(taps):"";if(enc&&enc.length<1800)lien+="&t="+enc}
  lien+="#jeu";
  var msg="J’ai fait "+sc+" points à Waffle Flap chez Waffle&Co ! Bats-moi sur le même parcours : "+lien+"\nInstagram @waffleandco38 · TikTok @waffle.n.co";
 c.toBlob(function(b){if(!b)return;var file;try{file=new File([b],"waffle-flap-"+sc+".png",{type:"image/png"})}catch(e){}
  if(file&&navigator.canShare&&navigator.canShare({files:[file]})){navigator.share({files:[file],text:msg}).catch(function(){})}
  else{var a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="waffle-flap-"+sc+".png";document.body.appendChild(a);a.click();a.remove();
   try{navigator.clipboard.writeText(msg)}catch(e){}alert("Image enregistrée ! Le lien du défi est copié : colle-le avec l’image dans ta story, et identifie @waffleandco38.")}},"image/png")}
/* ---- Boutique de tenues : gaufrettes gagnées en jouant, accessoires décoratifs (aucun effet sur le jeu) ---- */
var TENUES=[
 {id:"a-bandeau",n:"Bandeau",e:"tete",p:40,f:.9,oy:.55},{id:"a-casquette",n:"Casquette",e:"tete",p:60,f:1.05},{id:"a-fete",n:"Chapeau de fête",e:"tete",p:80,f:.55},
 {id:"a-bonnet",n:"Bonnet de ski",e:"tete",p:120,f:.8,oy:.7},{id:"a-toque",n:"Toque de chef",e:"tete",p:150,f:.8},{id:"a-casque",n:"Casque de ski",e:"tete",p:200,f:.9,oy:.62},
 {id:"a-couronne",n:"Couronne",e:"tete",p:600,f:.8},{id:"a-ovni",n:"Soucoupe Ovni",e:"tete",code:true,f:1},
 {id:"a-soleil",n:"Lunettes de soleil",e:"yeux",p:50,f:1},{id:"a-coeur",n:"Lunettes cœur",e:"yeux",p:70,f:1},{id:"a-etoiles",n:"Lunettes étoiles",e:"yeux",p:90,f:1.05},{id:"a-masque",n:"Masque de ski",e:"yeux",p:120,f:.95},
 {id:"a-noeud",n:"Nœud papillon",e:"cou",p:40,f:.7},{id:"a-echarpe",n:"Écharpe",e:"cou",p:80,f:1},{id:"a-cape-rouge",n:"Cape de héros",e:"cou",p:250,f:1,dos:1},{id:"a-cape-etoiles",n:"Cape étoilée",e:"cou",p:400,f:1,dos:1}];
var TENUE={};TENUES.forEach(function(t){TENUE[t.id]=t});
var EMPL=[["tete","Tête"],["yeux","Yeux"],["cou","Cou / dos"]];
/* points d'attache sur chaque pose de la mascotte : [x, y, taille, rotation] en fraction de l'image */
var ANCRES={"m-neutre":{t:[.62,.07,.55,.12],y:[.77,.42,.42,.1],c:[.7,.64,.4,.1],d:[.4,.3,.8,0]},
 "m-haut":{t:[.76,.14,.48,.5],y:[.83,.58,.36,.35],c:[.78,.78,.36,.35],d:[.55,.4,.7,.3]},
 "m-bas":{t:[.9,.07,.45,.75],y:[.93,.48,.34,.55],c:[.86,.78,.34,.55],d:[.7,.35,.65,.5]},
 "m-joie":{t:[.56,.06,.55,0],y:[.7,.43,.5,0],c:[.64,.68,.42,0],d:[.38,.35,.8,0]},
 "m-peur":{t:[.56,.05,.55,0],y:[.73,.42,.5,0],c:[.62,.72,.42,0],d:[.38,.35,.8,0]},
 "m-triste":{t:[.62,.05,.58,.1],y:[.8,.4,.45,.1],c:[.7,.66,.42,.1],d:[.4,.3,.8,0]}};
var garde={g:0,a:[],p:{tete:null,yeux:null,cou:null},codes:[]};
try{var g0=JSON.parse(localStorage.getItem("wc_garde")||"null");if(g0&&typeof g0.g==="number"){garde.g=g0.g;garde.a=g0.a||[];garde.p=g0.p||garde.p;garde.codes=g0.codes||[]}}catch(e){}
function sauverGarde(){try{localStorage.setItem("wc_garde",JSON.stringify(garde))}catch(e){}}
function gagner(n){n=Math.max(0,Math.floor(n||0));if(n){garde.g+=n;sauverGarde()}return n}
function dessinMascotte(g,pose,x,y,taille,nu){var im=pr(pose);if(!im)return;var k=taille/Math.max(im.naturalWidth,im.naturalHeight),w=im.naturalWidth*k,h=im.naturalHeight*k,x0=x-w/2,y0=y-h/2,A=ANCRES[pose]||ANCRES["m-neutre"],P=nu?{}:garde.p;
 function acc(id,a,mode){var t=pr(id),it=TENUE[id];if(!t||!a||!it)return;var ww=w*a[2]*(it.f||1),hh=t.naturalHeight*ww/t.naturalWidth;g.save();g.translate(x0+a[0]*w,y0+a[1]*h);if(a[3])g.rotate(a[3]);
  if(mode==="tete")g.drawImage(t,-ww/2,-hh*(it.oy||.72),ww,hh);else if(mode==="dos")g.drawImage(t,-ww*.85,-hh*.12,ww,hh);else if(mode==="cou")g.drawImage(t,-ww/2,-hh*.35,ww,hh);else g.drawImage(t,-ww/2,-hh/2,ww,hh);g.restore()}
 var cou=P.cou&&TENUE[P.cou];if(cou&&cou.dos)acc(P.cou,A.d,"dos");
 g.drawImage(im,x0,y0,w,h);
 if(cou&&!cou.dos)acc(P.cou,A.c,"cou");if(P.yeux)acc(P.yeux,A.y,"yeux");if(P.tete)acc(P.tete,A.t,"tete")}
function mascotteURL(pose,taille){var c=document.createElement("canvas"),z=Math.round(taille*1.5);c.width=z;c.height=z;dessinMascotte(c.getContext("2d"),pose,z/2,z/2+taille*.05,taille);try{return c.toDataURL("image/png")}catch(e){return"assets/jeux/"+pose+".webp"}}
var shopOnglet="tete";
function boutique(){var b=$("shop");$("hub").hidden=true;$("stage").hidden=true;b.hidden=false;charger();
 var h='<div class="shop-top"><button class="mini" id="shbk" type="button" aria-label="Retour à Waffle Flap">←</button><b>Boutique</b><span class="solde">🧇 '+garde.g+'</span></div>'+
  '<canvas id="shprev" width="260" height="260" aria-label="Ta mascotte"></canvas>'+
  '<div class="shtabs">'+EMPL.map(function(e){return'<button type="button" data-o="'+e[0]+'"'+(e[0]===shopOnglet?' aria-current="true"':'')+'>'+e[1]+'</button>'}).join("")+'</div><div class="shgrid">';
 TENUES.filter(function(t){return t.e===shopOnglet}).forEach(function(t){var a=garde.a.indexOf(t.id)>=0,porte=garde.p[t.e]===t.id,lib=porte?"Enlever":a?"Porter":t.code?"Code boutique":"Acheter "+t.p+" 🧇";
  h+='<div class="shitem'+(porte?" on":"")+'"><img src="assets/jeux/'+t.id+'.webp" alt=""><b>'+t.n+'</b><button type="button" data-t="'+t.id+'"'+(!a&&!t.code&&garde.g<t.p?" disabled":"")+(t.code&&!a?" disabled":"")+'>'+lib+'</button></div>'});
 h+='</div><div class="shcode"><input id="shc" maxlength="20" placeholder="Code donné en boutique" autocomplete="off" aria-label="Code donné en boutique"><button class="btn" id="shcv" type="button">Valider</button></div><p class="shmsg" id="shmsg" role="status"></p>'+
  '<p class="small">Les gaufrettes 🧇 se gagnent en jouant. Les tenues sont seulement décoratives et restent sur ce téléphone.</p>';
 b.innerHTML=h;
 function apercu(){var c=$("shprev");if(!c)return;var g=c.getContext("2d");g.clearRect(0,0,260,260);dessinMascotte(g,"m-neutre",130,138,190)}
 apercu();SPN.forEach(function(n){var i=SP[n];if(i&&!i.complete)i.addEventListener("load",apercu,{once:true})});
 $("shbk").onclick=function(){b.hidden=true;if(GM){$("stage").hidden=false;sizeG();paint();showOv(GM.n,GM.intro?GM.intro():GM.d,"Jouer",true)}else{$("hub").hidden=false;hub()}};
 [].forEach.call(b.querySelectorAll(".shtabs button"),function(x){x.onclick=function(){shopOnglet=x.dataset.o;boutique()}});
 [].forEach.call(b.querySelectorAll(".shgrid button"),function(x){x.onclick=function(){var t=TENUE[x.dataset.t],a=garde.a.indexOf(t.id)>=0;
  if(garde.p[t.e]===t.id)garde.p[t.e]=null;else if(a)garde.p[t.e]=t.id;else if(!t.code&&garde.g>=t.p){garde.g-=t.p;garde.a.push(t.id);garde.p[t.e]=t.id;beep(880,.12)}
  sauverGarde();boutique()}});
 $("shcv").onclick=function(){var v=($("shc").value||"").trim().toUpperCase(),ok=typeof CODE_COMPTOIR==="string"&&v&&v===CODE_COMPTOIR.trim().toUpperCase(),m=$("shmsg");
  if(!ok){m.textContent="Ce code ne marche pas. Demande-le au comptoir de Waffle&Co !";return}
  if(garde.a.indexOf("a-ovni")<0)garde.a.push("a-ovni");garde.p.tete="a-ovni";sauverGarde();shopOnglet="tete";boutique();$("shmsg").textContent="Bravo ! La Soucoupe Ovni est débloquée 🛸";beep(1320,.2)}}
var GAMES=[
{id:"stack",n:"Empile ta glace",ic:"g-fraise",fond:"fond-ciel",d:"Touche l’écran pour poser chaque boule pile sur la précédente. Plus tu es précis, plus la pile reste large !",
 init:function(){S={score:0,bl:[{x:80,w:200}],mx:0,mw:200,dir:1,sp:150,cam:0}},
 upd:function(dt){S.mx+=S.dir*S.sp*dt;if(S.mx<0){S.mx=0;S.dir=1}if(S.mx+S.mw>W){S.mx=W-S.mw;S.dir=-1}S.cam+=(Math.max(0,S.bl.length-8)*30-S.cam)*Math.min(1,dt*6)},
 dn:function(){var t=S.bl[S.bl.length-1],l=Math.max(t.x,S.mx),o=Math.min(t.x+t.w,S.mx+S.mw)-l;if(o<=0){S.dead=1;beep(150,.4,"sawtooth");return}
  if(Math.abs(S.mx-t.x)<6){l=t.x;o=t.w}S.bl.push({x:l,w:o});S.mw=o;S.score++;S.sp=Math.min(380,150+S.score*9);S.mx=S.dir>0?0:W-o;ui();beep(500+S.score*15,.1)},
 drw:function(){var m=S.cam;img("cornet",80,H-58+m,200,257);
  S.bl.forEach(function(b,i){img(GOUTS[i%7],b.x-4,H-90-i*30+m,b.w+8,42)});
  var n=S.bl.length;img(GOUTS[n%7],S.mx-4,H-90-n*30+m,S.mw+8,42)}},
{id:"m2048",n:"Waffle 2048",gaufrettes:function(s){return s/20},ic:"bubble-waffle",fond:"fond-gourmand",d:"Glisse le doigt pour fusionner deux gourmandises identiques. Arriveras-tu jusqu’à l’Ovni Waffle, puis à la couronne 👑 ?",
 init:function(){S={score:0,g:new Array(16).fill(0),dx:0,dy:0};addT();addT()},upd:function(){},
 dn:function(x,y){S.dx=x;S.dy=y},up:function(x,y){var a=x-S.dx,b=y-S.dy;if(Math.max(Math.abs(a),Math.abs(b))<20)return;mv4(Math.abs(a)>Math.abs(b)?(a<0?0:1):(b<0?2:3))},
 key:function(k){var d=["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].indexOf(k);if(d>=0)mv4(d)},
 drw:function(){var X=(W-344)/2+3,Y=110;cx.textAlign="center";cx.textBaseline="middle";bulle(28,40,W-56,42);cx.fillStyle="#2a1024";T("Glisse pour fusionner 2 identiques",W/2,62,"800 16px Nunito,sans-serif");
  cx.lineWidth=3;cx.strokeStyle="#000";
  S.g.forEach(function(v,i){var x=X+(i%4)*86,y=Y+(i>>2)*86;cx.fillStyle=v?PAL[Math.min(v,11)]:"rgba(255,255,255,.7)";rr(x,y,80,80,14);cx.fill();cx.stroke();if(v)imgC(T48[Math.min(v,12)],x+40,y+40,66)})}},
{id:"flap",n:"Waffle Flap",ic:"m-haut",fond:null,d:"Touche l’écran pour faire voler la petite gaufre entre les tablettes de chocolat. Attrape les fraises : +2 points ! Plus tu avances, plus ça va vite.",
 intro:function(){if(FLMODE.type==="finale")return"<b>🏆 Finale Waffle&Co</b><br>Parcours secret, le même pour tous les finalistes.<br>Chaque joueur tape son pseudo puis touche Jouer.";
  if(FLMODE.type==="ami")return"<b>"+(FLMODE.n||"Ton ami")+"</b> a fait <b>"+FLMODE.s+"</b> points sur ce parcours."+(FLMODE.taps&&FLMODE.taps.length?" Sa gaufre joue avec toi.":"")+"<br>À toi de le battre !";
  if(FLMODE.type==="jour")return"Défi du jour : le même parcours pour tout le monde aujourd’hui ("+dateJour()+").";return this.d},
 modes:function(){return FLMODE.type==="finale"?"Nouveau parcours secret":FLMODE.type==="libre"?"Défi du jour":"Partie normale"},
 lbId:function(){return FLMODE.type==="finale"?"flap-finale-"+FLMODE.seed:FLMODE.type==="jour"?"flap-jour-"+dateJour():FLMODE.type==="ami"?"flap-ami-"+FLMODE.seed:"flap"},
 init:function(){var g=FLMODE.type==="finale"?FLMODE.seed:FLMODE.type==="jour"?graineTexte("waffle-"+dateJour()):FLMODE.type==="ami"?FLMODE.seed:(Math.random()*4294967296)>>>0;
  S={score:0,st:flNouv(g),pret:true,acc:0,sauts:0,taps:[],fx:[],conf:[],miettes:[],choc:0,anim:0,bob:0,sq:0,ban:null,compte:0,reel:0,pauses:0,palier:0,ghost:null,ghostNom:null};
  if(FLMODE.type==="ami"&&FLMODE.taps&&FLMODE.taps.length){S.ghost=flFantome(g,FLMODE.taps);S.ghostNom=FLMODE.n||"Ami"}},
 pause:function(){S.pauses++},
 reprise:function(){if(!S.pret&&S.choc<=0)S.compte=3},
 upd:function(dt){S.anim+=dt;S.sq=Math.max(0,S.sq-dt*7);
  S.fx.forEach(function(f){f.t-=dt;f.y-=40*dt});S.fx=S.fx.filter(function(f){return f.t>0});
  S.conf.forEach(function(c){c.t-=dt;c.vy+=500*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.a+=c.va*dt});S.conf=S.conf.filter(function(c){return c.t>0});
  S.miettes.forEach(function(m){m.t-=dt;m.vy+=600*dt;m.x+=m.vx*dt;m.y+=m.vy*dt});S.miettes=S.miettes.filter(function(m){return m.t>0});
  if(S.ban){S.ban.t-=dt;if(S.ban.t<=0)S.ban=null}
  var st=S.st;S.dec=(S.dec||0)+(S.pret?35:S.choc>0?0:flVit(st.pas))*dt;if(S.pret){S.bob+=dt;return}
  if(S.compte>0){S.compte-=dt;return}
  if(S.choc>0){var k=S.choc>.45?.35:1;S.choc-=dt;st.vy=Math.min(FL.VMAX,st.vy+FL.G*dt*k);st.y=Math.min(H-20,st.y+st.vy*dt*k);if(S.choc<=0)S.dead=1;return}
  S.reel+=dtReel;S.acc+=dt;
  while(S.acc>=FL.PAS){S.acc-=FL.PAS;var s=S.sauts>0;if(s){S.taps.push(st.t);S.sauts--}
   if(flPas(st,s)){st.ev.forEach(function(e){if(e==="p"){beep(700,.08);S.fx.push({x:FL.X+30,y:st.y-34,t:.8,txt:"+1",c:"#ffc21a"})}
     else{beep(1100,.12);S.fx.push({x:FL.X+30,y:st.y-34,t:.9,txt:"+2 🍓",c:"#ff5f8f"})}});
    S.score=st.score;ui();var m=medaille(S.score);
    if(m&&m[0]>S.palier){S.palier=m[0];S.ban={txt:m[1],med:m[3],t:1.8};beep(880,.12);setTimeout(function(){beep(1320,.18)},120);
     if(!calme)for(var i=0;i<25;i++)S.conf.push({x:W/2,y:112,vx:(Math.random()-.5)*420,vy:-150-Math.random()*250,a:0,va:(Math.random()-.5)*12,c:C4[i%4],t:1.6})}}
   if(st.mort){S.choc=.8;st.vy=-220;beep(150,.4,"sawtooth");if(!calme){try{if(navigator.vibrate)navigator.vibrate(60)}catch(e){}}
    S.partie={v:FL.V,mode:FLMODE.type,seed:st.seed,taps:S.taps.slice(),score:st.score,ticks:st.t,reel:Math.round(S.reel*1000)/1000,pauses:S.pauses};break}}},
 dn:function(){if(S.choc>0||S.compte>0)return;if(S.pret){S.pret=false;S.st.y=H*.45;S.st.vy=0;S.acc=0}S.sauts=1;S.sq=1;beep(400,.05);
  if(!calme)for(var i=0;i<5;i++)S.miettes.push({x:FL.X-12,y:S.st.y+6,vx:-60-Math.random()*90,vy:-40+Math.random()*80,t:.5,r:2+Math.random()*2.5})},
 key:function(k){if(k===" "||k==="Spacebar"||k==="ArrowUp")this.dn()},
 fin:function(score,rec,ancien){var m=medaille(score),best=Math.max(score,ancien?ancien.s:0),fr=S.st?S.st.fr:0,sec=Math.round(S.reel||0),gagne=FLMODE.type==="ami"&&score>FLMODE.s,nom=FLMODE.n||"ton ami",vs="";
  if(FLMODE.type==="ami")vs=gagne?"<small>Tu as battu "+nom+" ("+FLMODE.s+") !</small>":score===FLMODE.s?"<small>Égalité avec "+nom+" !</small>":"<small>Encore "+(FLMODE.s-score)+" pour battre "+nom+"</small>";
  return{t:gagne?(rec?"Record et victoire !":"Tu as gagné !"):rec?"Nouveau record !":"Perdu !",d:'<img class="ovm" src="'+mascotteURL(rec||gagne?"m-joie":"m-triste",120)+'" alt=""><span class="ovs">'+score+'</span>'+
   (m?'<span class="ovmed"><img class="ovmd" src="assets/jeux/'+m[3]+'.webp" alt="">Médaille '+m[1].replace(" !","").toLowerCase()+"</span>":'<small>Médaille de bronze à 10 points</small>')+
   '<small>'+flPhase(S.st?S.st.pas:0)+" · 🍓 "+fr+" · "+sec+" s</small>"+vs+
   '<small>Ton record : '+best+"</small>"}},
 partage:function(){partageFlap()},
 drw:function(){var st=S.st,sh=S.choc>0&&!calme?Math.sin(S.anim*55)*10*Math.min(1,S.choc):0;cx.save();cx.translate(sh,0);
  /* décor en profondeur : ciel fixe, nuages lents, montagnes plus rapides (répétés à l'infini) */
  if(pr("couche-ciel"))img("couche-ciel",-10,0,W+20,H);else img("fond-ciel",-10,0,W+20,H);
  function bande(n,vit,y,h){var im=pr(n);if(!im)return;var w=im.naturalWidth*h/im.naturalHeight,o=-(((S.dec||0)*vit)%w)-10;for(var x=o;x<W+10;x+=w)cx.drawImage(im,x,y,w+1,h)}
  bande("couche-nuages",.12,0,H*.5);bande("couche-montagnes",.4,H*.4,H*.6);
  var a1=Math.max(0,Math.min(1,(st.pas-15)/10)),a2=Math.max(0,Math.min(1,(st.pas-35)/10));
  if(a1>0){cx.fillStyle="rgba(255,120,60,"+(.22*a1*(1-a2))+")";cx.fillRect(-10,0,W+20,H)}
  if(a2>0){cx.fillStyle="rgba(25,20,90,"+(.45*a2)+")";cx.fillRect(-10,0,W+20,H);cx.fillStyle="#fff";
   ETOILES.forEach(function(e){cx.globalAlpha=a2*(.35+.65*Math.abs(((S.anim*e[2])%2)-1));cx.fillRect(e[0],e[1],2,2)});cx.globalAlpha=1}
  st.p.forEach(function(p){choco(p.x-FL.LARG/2,-10,FL.LARG,p.h+10);choco(p.x-FL.LARG/2,p.b,FL.LARG,H-p.b+10);chocoBande(p.x-FL.LARG/2,p.h-8,FL.LARG);chocoBande(p.x-FL.LARG/2,p.b-2,FL.LARG)});
  st.f.forEach(function(f){imgC("fraise",f.x,f.y+Math.sin(S.anim*5+f.x*.05)*2,30)});
  S.miettes.forEach(function(m){cx.globalAlpha=m.t*2;cx.fillStyle="#d9a25b";cx.beginPath();cx.arc(m.x,m.y,m.r,0,6.3);cx.fill()});cx.globalAlpha=1;
  if(S.ghost&&S.ghost.length){var gi=Math.min(st.t,S.ghost.length-1),gY=S.ghost[gi],gMort=st.t>=S.ghost.length-1;
   cx.save();cx.globalAlpha=gMort?.12:.38;cx.translate(FL.X,gY);dessinMascotte(cx,"m-neutre",0,0,50,true);cx.restore();
   if(S.ghostNom&&!gMort){cx.save();cx.globalAlpha=.75;cx.font="800 12px Nunito,sans-serif";cx.textAlign="center";cx.textBaseline="middle";cx.lineJoin="round";cx.strokeStyle="#000";cx.lineWidth=3;cx.strokeText(S.ghostNom,FL.X,gY-30);cx.fillStyle="#fff";cx.fillText(S.ghostNom,FL.X,gY-30);cx.restore()}}
  var f=S.choc>0?"m-peur":(S.pret||st.vy<0)?((S.anim*10|0)%2?"m-haut":"m-bas"):"m-bas",a=S.pret?0:Math.max(-.45,Math.min(1,st.vy/600));
  var gy=S.pret?H*.45+Math.sin(S.bob*4)*8:st.y,q=S.sq*.18;
  cx.save();cx.translate(FL.X,gy);cx.rotate(a);cx.scale(1+q,1-q);dessinMascotte(cx,f,0,0,54);cx.restore();
  cx.textAlign="center";cx.textBaseline="middle";cx.lineJoin="round";
  S.fx.forEach(function(e){cx.globalAlpha=Math.min(1,e.t*2);cx.font="400 26px 'Lilita One',sans-serif";cx.strokeStyle="#000";cx.lineWidth=5;cx.strokeText(e.txt,e.x,e.y);cx.fillStyle=e.c;cx.fillText(e.txt,e.x,e.y)});cx.globalAlpha=1;
  S.conf.forEach(function(c){cx.save();cx.translate(c.x,c.y);cx.rotate(c.a);cx.globalAlpha=.6*Math.min(1,c.t);cx.fillStyle=c.c;cx.fillRect(-4,-6,8,12);cx.restore()});cx.globalAlpha=1;
  if(S.ban){/* bannière de palier discrète : petite, en haut sous le score, semi-transparente, qui s'efface */
   var k=Math.min(1,(1.8-S.ban.t)*6),al=.55*Math.min(1,S.ban.t/.5);cx.save();cx.globalAlpha=al;cx.translate(W/2,112);cx.scale(k*.7,k*.7);
   bulle(-120,-34,240,68);imgC(S.ban.med,-78,0,58);cx.fillStyle="#2a1024";T(S.ban.txt,22,2,"400 30px 'Lilita One',sans-serif");cx.restore();cx.globalAlpha=1}
  if(S.pret){bulle(W/2-125,H*.64,250,48);cx.fillStyle="#2a1024";T("Touche pour décoller !",W/2,H*.64+24,"800 18px Nunito,sans-serif")}
  else{cx.font="400 48px 'Lilita One',sans-serif";cx.strokeStyle="#000";cx.lineWidth=7;cx.strokeText(st.score,W/2,62);cx.fillStyle="#fff";cx.fillText(st.score,W/2,62)}
  if(S.compte>0){var n=Math.ceil(S.compte);cx.font="400 96px 'Lilita One',sans-serif";cx.strokeStyle="#000";cx.lineWidth=10;cx.strokeText(n,W/2,H/2);cx.fillStyle="#ffc21a";cx.fillText(n,W/2,H/2)}
  cx.restore()}},
{id:"order",n:"Commande express",gaufrettes:function(s){return s/5},ic:"client-2",fond:"fond-comptoir",d:"Un client arrive ! Touche vite les bons ingrédients avant la fin du temps. Une erreur = une vie en moins.",
 init:function(){S={score:0,lives:3,n:0};newO()},upd:function(dt){S.tm-=dt;if(S.tm<=0)lose()},
 dn:function(x,y){var c=Math.floor((x-30)/100),r=Math.floor((y-300)/110);if(c<0||c>2||r<0||r>1||(x-30)%100>90||(y-300)%110>95)return;var g=IN[r*3+c];
  if(S.o.indexOf(g)>=0&&S.got.indexOf(g)<0){S.got.push(g);beep(600+S.got.length*100,.08);if(S.got.length===S.o.length){S.score+=10+Math.ceil(S.tm*2);S.n++;newO();ui();beep(900,.2)}}else lose()},
 drw:function(){cx.textAlign="center";cx.textBaseline="middle";var f=Math.max(0,S.tm/S.tmax);
  imgC("client-"+(S.cl||1)+(f<.4?"-x":""),W/2,72,128);
  bulle(40,140,W-80,80);cx.fillStyle="#2a1024";T("Je voudrais…",W/2,157,"800 16px Nunito,sans-serif");
  S.o.forEach(function(g,i){cx.globalAlpha=S.got.indexOf(g)>=0?.25:1;imgC(ING[g],W/2+(i-(S.o.length-1)/2)*62,193,46)});cx.globalAlpha=1;
  cx.lineWidth=3;cx.strokeStyle="#000";cx.fillStyle=f>.4?"#5ad1f0":"#ff5a5a";if(f>0){rr(30,234,(W-60)*f,14,7);cx.fill()}rr(30,234,W-60,14,7);cx.stroke();
  IN.forEach(function(g,i){var x=30+(i%3)*100,y=300+(i>2?1:0)*110;cx.fillStyle="#fff";rr(x,y,90,95,14);cx.fill();cx.stroke();imgC(ING[g],x+45,y+48,70)})}}
];
function hub(){var h=$("hub");h.innerHTML="";$("shop").hidden=true;GAMES.forEach(function(g,i){var b=document.createElement("button"),s=loadLB(g.id)[0];b.className="gc";b.type="button";
 b.innerHTML="<img alt=\"\" loading=\"lazy\"><b></b><small></small>";b.children[0].src="assets/jeux/"+g.ic+".webp";b.children[1].textContent=g.n;b.children[2].textContent=s?"Record : "+s.s:"Pas encore joué";if(g.id==="flap"){b.classList.add("hot");b.insertAdjacentHTML("afterbegin",'<span class="flamme" aria-label="Tendance">🔥 HOT</span>');b.children[3].textContent=(s?"Record : "+s.s+" · ":"")+"🧇 "+garde.g+" · tenues"}
 b.onclick=function(){pick(g)};h.appendChild(b)});}
function pick(g){GM=g;paused=false;run=false;$("hub").hidden=true;$("stage").hidden=false;g.init();ui();sizeG();showOv(g.n,g.intro?g.intro():g.d,"Jouer",true)}
function lbid(){return GM.lbId?GM.lbId():GM.id}
function begin(){if(paused&&GM&&GM.reprise)GM.reprise();run=true;paused=false;$("ov").style.display="none";last=performance.now();raf=requestAnimationFrame(loop)}
function loop(t){if(!run)return;dtReel=Math.max(0,(t-last)/1000);var dt=Math.min(.04,dtReel);last=t;GM.upd(dt);if(S.dead){over();return}paint();raf=requestAnimationFrame(loop)}
function start(){var n=$("pn").value.trim().slice(0,12);if(n){pname=n;try{localStorage.setItem("wc_name",n)}catch(e){}}GM.init();ui();begin();beep(600,.1)}
function over(){run=false;paint();var b=loadLB(lbid())[0],rec=S.score>0&&(!b||S.score>b.s);if(S.score>0)saveScore(lbid(),pname||"Invité",S.score);beep(200,.5,"triangle");
 var gg=gagner(GM.gaufrettes?GM.gaufrettes(S.score):S.score),gtx=gg?"<small>+"+gg+" 🧇 gaufrettes · total "+garde.g+"</small>":"";
 if(GM.fin){var r=GM.fin(S.score,rec,b);showOv(r.t,r.d+gtx,"Rejouer",false);return}
 showOv("Perdu !","Score : <b>"+S.score+"</b>"+(GM.medaille?GM.medaille(S.score):"")+(rec?"<br>🎉 Nouveau record !":"")+gtx,"Rejouer",false)}
function pauseG(){if(!run)return;run=false;cancelAnimationFrame(raf);paused=true;if(GM.pause)GM.pause();showOv("Pause","Score : <b>"+S.score+"</b>","Reprendre",false)}
function stop(){pauseG()}
document.addEventListener("visibilitychange",function(){if(document.hidden)pauseG()});
$("go").onclick=function(){if(paused)begin();else start()};
$("bq").onclick=function(){boutique()};
$("dj").onclick=function(){if(FLMODE.type==="finale"){if(!confirm("Tirer un NOUVEAU parcours secret ? (à faire seulement pour une nouvelle finale)"))return;FLMODE={type:"finale",seed:graineSecrete()};try{sessionStorage.setItem("wc_finale",FLMODE.seed)}catch(e){}paused=false;GM.init();ui();showOv(GM.n,GM.intro(),"Jouer",true);return}
 FLMODE=FLMODE.type==="libre"?{type:"jour"}:{type:"libre"};paused=false;start()};
$("bk").onclick=function(){FLMODE={type:"libre"};run=false;cancelAnimationFrame(raf);paused=false;GM=null;$("stage").hidden=true;$("hub").hidden=false;hub()};
$("sh").onclick=function(){if(GM.partage){GM.partage();return}try{navigator.share({title:GM.n,text:"J’ai fait "+S.score+" points à « "+GM.n+" » chez Waffle&Co ! Viens battre mon score.",url:location.href.split("#")[0]})}catch(e){}};
function cp(e){var r=cv.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]}
cv.addEventListener("pointerdown",function(e){resumeAudio();if(run&&GM.dn){var p=cp(e);GM.dn(p[0],p[1])}});
cv.addEventListener("pointerup",function(e){if(run&&GM.up){var p=cp(e);GM.up(p[0],p[1])}});
addEventListener("keydown",function(e){var k=e.key;if(location.hash==="#jeu"&&run&&GM.key){if(e.repeat)return;e.preventDefault();resumeAudio();GM.key(k)}
 if(!location.hash||location.hash==="#menu"){if(k==="ArrowLeft")go(cur-1);if(k==="ArrowRight")go(cur+1)}});
hub();
function jeuVu(){if(location.hash==="#jeu")charger()}addEventListener("hashchange",jeuVu);jeuVu();
function graineSecrete(){try{var u=new Uint32Array(1);crypto.getRandomValues(u);return u[0]>>>0}catch(e){return(Math.random()*4294967296)>>>0}}
/* Mode Finale (finale en boutique) : ouvert uniquement par l'adresse ?finale, jamais par un bouton.
   Graine secrète tirée sur place, gardée pendant la session (un rechargement ne change pas le parcours). */
(function(){try{var q=new URLSearchParams(location.search);if(!q.has("finale"))return;var sd=null;try{sd=sessionStorage.getItem("wc_finale")}catch(e){}
 if(!sd){sd=graineSecrete();try{sessionStorage.setItem("wc_finale",sd)}catch(e){}}FLMODE={type:"finale",seed:(+sd)>>>0};
 if(location.hash!=="#jeu")location.hash="#jeu";charger();setTimeout(function(){var g=GAMES.filter(function(x){return x.id==="flap"})[0];$("hub").hidden=true;pick(g)},80)}catch(e){}})();
(function(){try{var q=new URLSearchParams(location.search),d=q.get("defi");if(!d||q.has("finale"))return;
 var seed=(+d)>>>0,taps=flDecTaps(q.get("t")||""),s=Math.max(0,parseInt(q.get("s"),10)||0);
 if(taps.length){var v=flRejouer(seed,taps);if(v>=0)s=v}
 FLMODE={type:"ami",seed:seed,s:s,n:(q.get("n")||"").slice(0,12),taps:taps};
 if(location.hash!=="#jeu")location.hash="#jeu";charger();setTimeout(function(){var g=GAMES.filter(function(x){return x.id==="flap"})[0];$("hub").hidden=true;pick(g)},80)}catch(e){}})();
