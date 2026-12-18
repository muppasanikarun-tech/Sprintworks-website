(function(){
 const menu=document.getElementById('menu'),nav=document.getElementById('nav'),dropdown=document.getElementById('programme-dropdown');
 function shut(){nav?.classList.remove('open');menu?.setAttribute('aria-expanded','false');if(dropdown)dropdown.open=false}
 menu?.addEventListener('click',()=>{const opened=nav?.classList.toggle('open');menu.setAttribute('aria-expanded',String(!!opened));if(!opened&&dropdown)dropdown.open=false});
 nav?.addEventListener('click',e=>{if(e.target.closest('a'))shut()});
 document.addEventListener('click',e=>{if(dropdown&&!dropdown.contains(e.target))dropdown.open=false});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&(dropdown?.open||nav?.classList.contains('open'))){const was=dropdown?.open;shut();(was?dropdown.querySelector('summary'):menu)?.focus()}});
 // Explicitly scroll rather than navigating an about:srcdoc iframe or blank preview.
 document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||a.hasAttribute('data-lead')||a.hasAttribute('data-route'))return;const id=a.getAttribute('href').slice(1),target=document.getElementById(id);if(!target)return;e.preventDefault();shut();target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});if(!window.SPRINTWORKS_STANDALONE_PREVIEW&&location.protocol!=='about:'){try{history.pushState(null,'','#'+id)}catch{}}});
 // Reveal is progressive enhancement, never hide entire sections if script fails or preview is embedded.
 document.documentElement.classList.remove('js');document.querySelectorAll('.reveal').forEach(el=>el.classList.add('shown'));
})();
