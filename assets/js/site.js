(function(){
  // mobile menu
  var mb=document.querySelector('.menu-btn'),nav=document.getElementById('site-nav');
  if(mb&&nav){mb.addEventListener('click',function(){var o=nav.classList.toggle('open');mb.setAttribute('aria-expanded',o)});}
  // placeholder Give / Apply links (the secure SGO platform will handle these)
  var toast=document.querySelector('.toast'),tt;
  function say(html){if(!toast)return;toast.innerHTML=html;toast.hidden=false;clearTimeout(tt);tt=setTimeout(function(){toast.hidden=true},6000);}
  document.addEventListener('click',function(e){var a=e.target.closest('[data-placeholder]');if(!a)return;e.preventDefault();
    var c=document.querySelector('.askus').getAttribute('data-contact');
    say(a.getAttribute('data-placeholder')==='inquire'?'Thank you for your interest'+(a.getAttribute('data-state-name')?' in '+a.getAttribute('data-state-name').replace(/[^A-Za-z ]/g,''):'')+'! Please <a href="'+c+'">contact us</a> and we\u2019ll help you get started.':a.getAttribute('data-placeholder')==='give'?'Thank you for wanting to give! To make a gift, please <a href="'+c+'">contact us</a> and we\u2019ll help you get started.':'Thank you for your interest! To start a scholarship application, please <a href="'+c+'">contact us</a> and we\u2019ll help your family.');});
  // Ask us: keyword search over FAQ content
  var box=document.querySelector('.askus');if(!box)return;
  var fab=box.querySelector('.askus-fab'),panel=box.querySelector('.askus-panel'),form=box.querySelector('.askus-form'),inp=box.querySelector('#askus-q'),res=box.querySelector('.askus-results');
  var faqBase=box.getAttribute('data-faq'),contact=box.getAttribute('data-contact'),root=faqBase.replace(/faq\/$/,'');
  function open(o){panel.hidden=!o;fab.setAttribute('aria-expanded',o);if(o)inp.focus();else fab.focus();}
  fab.addEventListener('click',function(){open(panel.hidden)});
  box.querySelector('.askus-close').addEventListener('click',function(){open(false)});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!panel.hidden)open(false)});
  var stop='a an and are as at be but by can do does for from how i if in is it its me my of on or our so that the this to us we what when where which who why will with you your yours'.split(' ');
  var syn={payroll:'payroll',paycheck:'payroll',employer:'payroll',hr:'payroll',itemize:'itemize',itemizing:'itemize',deduction:'deduction',whitelabel:'white',partner:'white',consultant:'white',accreditation:'white',monthly:'recurring',month:'recurring',repeat:'recurring',future:'scheduled',later:'scheduled',date:'scheduled',schedule:'scheduled',tax:'credit',deduction:'credit','1700':'credit',wife:'spouse',husband:'spouse',married:'spouse',kid:'child',kids:'children',son:'child',daughter:'child',student:'child',apply:'application',applying:'application',income:'income',snap:'snap',tanf:'tanf',receipt:'receipt',receipts:'receipt',acknowledgment:'receipt',donate:'give',donation:'give',gift:'give',gifts:'give',giving:'give',states:'state',idaho:'state',approved:'list',listed:'list',school:'school',schools:'school'};
  function toks(s){return s.toLowerCase().replace(/[^a-z0-9 ]+/g,' ').split(/\s+/).filter(function(w){return w&&stop.indexOf(w)<0}).map(function(w){w=syn[w]||w;return w.length>4?w.replace(/(ing|ed|es|s)$/,''):w})}
  var idx=(window.SDG_FAQ||[]).map(function(f){return{f:f,q:toks(f.q),a:toks(f.a)}});
  function search(q){var t=toks(q);if(!t.length)return[];return idx.map(function(d){var s=0;t.forEach(function(w){if(d.q.indexOf(w)>=0)s+=3;if(d.a.indexOf(w)>=0)s+=1});return{d:d,s:s}}).filter(function(x){return x.s>=3}).sort(function(a,b){return b.s-a.s}).slice(0,3)}
  form.addEventListener('submit',function(e){e.preventDefault();var q=inp.value.trim();if(!q)return;var hits=search(q);res.innerHTML='';
    if(!hits.length){res.innerHTML='<p>Sorry, we couldn\u2019t find an answer to that in our FAQ. Please <a href="'+contact+'">contact us</a> and we\u2019ll help.</p>';return}
    hits.forEach(function(h){var d=document.createElement('div');d.className='hit';var s=document.createElement('strong');s.textContent=h.d.f.q;var p=document.createElement('p');p.style.margin='0 0 .3rem';p.textContent=h.d.f.a;var a=document.createElement('a');a.href=faqBase+'#'+h.d.f.id;a.textContent='See in FAQ';d.appendChild(s);d.appendChild(p);d.appendChild(a);res.appendChild(d)});
    var m=document.createElement('p');m.className='small';m.innerHTML='Not what you needed? <a href="'+contact+'">Contact us</a>.';res.appendChild(m);});
  // open FAQ item from hash
  if(location.hash&&/^#q\d+$/.test(location.hash)){var el=document.querySelector(location.hash);if(el&&el.tagName==='DETAILS')el.open=true}
  // Lead forms (contact / partner / payroll): post to the SDG SGO lead service, which creates a lead in the CRM.
  // If the service can't be reached, fall back to the visitor's email app so nothing is lost.
  var ENDPOINT='https://sdgsgo-lead.annasis.workers.dev';
  document.querySelectorAll('.lead-form').forEach(function(cf){
    cf.addEventListener('submit',function(e){e.preventDefault();
      var f=cf.elements,err=cf.querySelector('.form-error'),ok=cf.querySelector('.form-ok'),btn=cf.querySelector('button[type=submit]');
      var g=function(n){return f[n]?f[n].value.trim():''};
      ok.hidden=true;
      var need=[];if(!g('name'))need.push('your name');if(!/^\S+@\S+\.\S+$/.test(g('email')))need.push('a valid email');
      if(f.message&&f.message.required&&!g('message'))need.push('a message');if(f.organization&&f.organization.required&&!g('organization'))need.push('your organization');
      if(need.length){err.textContent='Please add '+need.join(', ')+'.';err.hidden=false;return}
      err.hidden=true;
      var data={form:cf.getAttribute('data-form'),name:g('name'),email:g('email'),phone:g('phone'),organization:g('organization'),partnerType:g('partnerType'),role:g('role'),topic:g('topic'),message:g('message'),website:g('website'),pageUrl:location.href.split('#')[0],submittedAt:new Date().toISOString()};
      if(window.SDG_TEST_FORM)data.test=true;
      btn.disabled=true;var label=btn.textContent;btn.textContent='Sending\u2026';
      var ctl=window.AbortController?new AbortController():null,tm=setTimeout(function(){ctl&&ctl.abort()},12000);
      fetch(ENDPOINT,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify(data),signal:ctl?ctl.signal:undefined})
        .then(function(r){return r.json().then(function(j){return{r:r,j:j}})})
        .then(function(x){if(!x.r.ok||!x.j.ok)throw new Error('send failed');
          ok.textContent='Thank you! We received your message and will reply by email.';ok.hidden=false;cf.reset();})
        .catch(function(){
          var body=(data.message||'')+'\n\n'+data.name+'\n'+data.email+(data.organization?'\n'+data.organization:'');
          err.innerHTML='We couldn\u2019t send that automatically, so your email app is opening instead. You can also write to <a href="mailto:'+cf.getAttribute('data-to')+'">'+cf.getAttribute('data-to')+'</a>.';err.hidden=false;
          location.href='mailto:'+cf.getAttribute('data-to')+'?subject='+encodeURIComponent('Website '+data.form+' form')+'&body='+encodeURIComponent(body);})
        .then(function(){clearTimeout(tm);btn.disabled=false;btn.textContent=label});
    });
  });
})();
