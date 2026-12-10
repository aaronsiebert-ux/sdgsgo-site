(function(){
  // mobile menu
  var mb=document.querySelector('.menu-btn'),nav=document.getElementById('site-nav');
  if(mb&&nav){mb.addEventListener('click',function(){var o=nav.classList.toggle('open');mb.setAttribute('aria-expanded',o)});}
  // placeholder Give / Apply links (the secure SGO platform will handle these)
  var toast=document.querySelector('.toast'),tt;
  function say(html){if(!toast)return;toast.innerHTML=html;toast.hidden=false;clearTimeout(tt);tt=setTimeout(function(){toast.hidden=true},6000);}
  document.addEventListener('click',function(e){var a=e.target.closest('[data-placeholder]');if(!a)return;e.preventDefault();
    var c=document.querySelector('.askus').getAttribute('data-contact');
    say(a.getAttribute('data-placeholder')==='give'?'Our secure giving form isn\u2019t open yet. Please check back soon, or <a href="'+c+'">contact us</a>.':'Our scholarship application isn\u2019t open yet. Please check back soon, or <a href="'+c+'">contact us</a>.');});
  // Ask us: keyword search over FAQ content
  var box=document.querySelector('.askus');if(!box)return;
  var fab=box.querySelector('.askus-fab'),panel=box.querySelector('.askus-panel'),form=box.querySelector('.askus-form'),inp=box.querySelector('#askus-q'),res=box.querySelector('.askus-results');
  var faqBase=box.getAttribute('data-faq'),contact=box.getAttribute('data-contact'),root=faqBase.replace(/faq\/$/,'');
  function open(o){panel.hidden=!o;fab.setAttribute('aria-expanded',o);if(o)inp.focus();else fab.focus();}
  fab.addEventListener('click',function(){open(panel.hidden)});
  box.querySelector('.askus-close').addEventListener('click',function(){open(false)});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!panel.hidden)open(false)});
  var stop='a an and are as at be but by can do does for from how i if in is it its me my of on or our so that the this to us we what when where which who why will with you your yours'.split(' ');
  var syn={monthly:'recurring',month:'recurring',repeat:'recurring',future:'scheduled',later:'scheduled',date:'scheduled',schedule:'scheduled',tax:'credit',deduction:'credit','1700':'credit',wife:'spouse',husband:'spouse',married:'spouse',kid:'child',kids:'children',son:'child',daughter:'child',student:'child',apply:'application',applying:'application',income:'income',snap:'snap',tanf:'tanf',receipt:'receipt',receipts:'receipt',acknowledgment:'receipt',donate:'give',donation:'give',gift:'give',gifts:'give',giving:'give',states:'state',idaho:'state',approved:'list',listed:'list',school:'school',schools:'school'};
  function toks(s){return s.toLowerCase().replace(/[^a-z0-9 ]+/g,' ').split(/\s+/).filter(function(w){return w&&stop.indexOf(w)<0}).map(function(w){w=syn[w]||w;return w.length>4?w.replace(/(ing|ed|es|s)$/,''):w})}
  var idx=(window.SDG_FAQ||[]).map(function(f){return{f:f,q:toks(f.q),a:toks(f.a)}});
  function search(q){var t=toks(q);if(!t.length)return[];return idx.map(function(d){var s=0;t.forEach(function(w){if(d.q.indexOf(w)>=0)s+=3;if(d.a.indexOf(w)>=0)s+=1});return{d:d,s:s}}).filter(function(x){return x.s>=3}).sort(function(a,b){return b.s-a.s}).slice(0,3)}
  form.addEventListener('submit',function(e){e.preventDefault();var q=inp.value.trim();if(!q)return;var hits=search(q);res.innerHTML='';
    if(!hits.length){res.innerHTML='<p>Sorry, we couldn\u2019t find an answer to that in our FAQ. Please <a href="'+contact+'">contact us</a> and we\u2019ll help.</p>';return}
    hits.forEach(function(h){var d=document.createElement('div');d.className='hit';var s=document.createElement('strong');s.textContent=h.d.f.q;var p=document.createElement('p');p.style.margin='0 0 .3rem';p.textContent=h.d.f.a;var a=document.createElement('a');a.href=faqBase+'#'+h.d.f.id;a.textContent='See in FAQ';d.appendChild(s);d.appendChild(p);d.appendChild(a);res.appendChild(d)});
    var m=document.createElement('p');m.className='small';m.innerHTML='Not what you needed? <a href="'+contact+'">Contact us</a>.';res.appendChild(m);});
  // open FAQ item from hash
  if(location.hash&&/^#q\d+$/.test(location.hash)){var el=document.querySelector(location.hash);if(el&&el.tagName==='DETAILS')el.open=true}
  // contact form -> mailto
  var cf=document.querySelector('.contact-form');
  if(cf){cf.addEventListener('submit',function(e){e.preventDefault();var err=cf.querySelector('.form-error'),n=cf.elements.name.value.trim(),em=cf.elements.email.value.trim(),m=cf.elements.message.value.trim(),tp=cf.elements.topic.value;
    if(!n||!em||!m||!/^\S+@\S+\.\S+$/.test(em)){err.textContent='Please fill in your name, a valid email and a message.';err.hidden=false;return}
    err.hidden=true;location.href='mailto:'+cf.getAttribute('data-to')+'?subject='+encodeURIComponent('Website question: '+tp)+'&body='+encodeURIComponent(m+'\n\n'+n+'\n'+em);});}
})();
