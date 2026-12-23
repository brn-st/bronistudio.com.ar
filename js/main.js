(()=>{const h=document.querySelector('.hdr'),b=h.querySelector('.burger'),
t=o=>{document.documentElement.classList.toggle('lock',o);h.classList.toggle('open',o);b.setAttribute('aria-expanded',o);b.setAttribute('aria-label',o?'Cerrar menú':'Abrir menú')};
b.onclick=()=>t(!h.classList.contains('open'));
h.querySelectorAll('.nav a').forEach(a=>a.onclick=()=>t(!1));
addEventListener('keydown',e=>e.key==='Escape'&&t(!1));
matchMedia('(min-width:900px)').onchange=()=>t(!1)})();

{const k=document.querySelector('.rtrack');k&&document.querySelectorAll('.rn').forEach(x=>x.onclick=()=>{const d=+x.dataset.d,e=k.scrollWidth-k.clientWidth;
k.scrollTo({left:d>0&&k.scrollLeft>=e-5?0:d<0&&k.scrollLeft<=5?e:k.scrollLeft+d*(k.firstElementChild.offsetWidth+20),behavior:'smooth'})})}
