// Socle commun : on pose des attributs dans la page, ce fichier fait le reste. Voir docs/normes-sites.md.
(()=>{
const S=document.currentScript,$$=(s,r=document)=>[...r.querySelectorAll(s)],calme=matchMedia('(prefers-reduced-motion:reduce)').matches,borne=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const pose=(s,a,v='')=>$$(s).forEach(e=>e.hasAttribute(a)||e.setAttribute(a,v));
// Profil « artisan » : habille les maquettes existantes sans toucher à leur texte.
if(S.dataset.profil==='artisan'){
  pose('.enh h2,.duo h2,.ct h2,.zone h2','data-mots');
  pose('.h-plein>img','data-fond',10);pose('.h-cote .g>figure>img,.h-bande figure.lg>img,.prim figure>img','data-fond',5);
  pose('.duo figure','data-vrille');pose('.ct form','data-pose');
  // Chaque colonne bouge d'un bloc, au rythme de la liste : deux cartes superposées gardent leur écart.
  if(innerWidth>1000)$$('.car').forEach(u=>{const l=$$(':scope>li',u),X=[...new Set(l.map(e=>e.offsetLeft))].sort((a,b)=>a-b);if(X.length<2)return;u.setAttribute('data-flotte',0);l.forEach(e=>{e.setAttribute('data-suit','');e.style.setProperty('--rf',[0,46,18,60][X.indexOf(e.offsetLeft)%4])})});
  pose('.car figure,.h-cote .g>figure:not(:has(.glis))','data-incline');
}
if(calme)return;
document.documentElement.classList.add('relief');
$$('[data-mots]').forEach(h=>{let n=0;const w=document.createTreeWalker(h,4),T=[];while(w.nextNode())T.push(w.currentNode);
  T.forEach(t=>{const f=document.createDocumentFragment();t.textContent.split(/([ \n]+)/).forEach(m=>{if(!m.trim()){f.append(m);return}const a=document.createElement('span'),i=document.createElement('i');a.className='r-w';i.textContent=m;i.style.setProperty('--n',n++);a.append(i);f.append(a)});t.replaceWith(f)})});
$$('[data-fond],[data-flotte]').forEach(e=>e.style.setProperty('--rf',e.dataset.fond||e.dataset.flotte||8));
$$('[data-monte]').forEach(e=>e.dataset.monte&&e.style.setProperty('--rd',e.dataset.monte*.09+'s'));
const io=new IntersectionObserver(l=>l.forEach(e=>{if(e.isIntersecting){e.target.classList.add('vu');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
$$('[data-monte],[data-mots],[data-rideau]').forEach(e=>io.observe(e));
// Tout ce qui suit le défilement passe par une seule boucle, adoucie, qui s'arrête dès que rien ne bouge.
const L=$$('[data-fond],[data-flotte],[data-pose],[data-vrille],[data-scene]').map(e=>({e,v:null,scene:e.hasAttribute('data-scene'),centre:e.hasAttribute('data-fond')||e.hasAttribute('data-flotte')}));
let H=innerHeight,img=0;
const haut=e=>{let y=0;for(;e;e=e.offsetParent)y+=e.offsetTop;return y};
const mesure=()=>{H=innerHeight;for(const o of L){const b=o.e.hasAttribute('data-fond')?o.e.parentElement:o.e;o.y=haut(b);o.h=b.offsetHeight}va()};
const pas=()=>{img=0;let bouge=false;for(const o of L){const y=o.y-scrollY;if(o.v!==null&&(y>H*1.5||y+o.h<-H*.5)&&!o.scene)continue;
  const c=o.scene?borne(-y/Math.max(1,o.h-H)):o.centre?borne((y+o.h/2-H/2)/((H+o.h)/2),-1,1):borne((H-y)/(H*.62));
  if(o.v===null||o.scene)o.v=c;else{o.v+=(c-o.v)*.16;if(Math.abs(c-o.v)<.0006)o.v=c;else bouge=true}
  if(o.scene)o.e.dispatchEvent(new CustomEvent('scene',{detail:o.v}));else o.e.style.setProperty(o.centre?'--rp':'--rq',o.v.toFixed(4))}
  if(bouge)va()};
const va=()=>{img||=requestAnimationFrame(pas)};
addEventListener('scroll',va,{passive:true});addEventListener('resize',mesure);addEventListener('load',mesure);new ResizeObserver(mesure).observe(document.body);mesure();
if(matchMedia('(hover:hover) and (pointer:fine)').matches)$$('[data-incline]').forEach(e=>{e.addEventListener('pointermove',v=>{const r=e.getBoundingClientRect();e.style.setProperty('--ix',((v.clientX-r.left)/r.width*2-1).toFixed(3));e.style.setProperty('--iy',((v.clientY-r.top)/r.height*2-1).toFixed(3))});e.addEventListener('pointerleave',()=>{e.style.setProperty('--ix',0);e.style.setProperty('--iy',0)})});
})();
