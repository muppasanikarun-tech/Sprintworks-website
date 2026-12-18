(() => {
  'use strict';
  const base = window.SPRINTWORKS_FORMS_CONFIG || {};
  const isPreview = Boolean(window.SPRINTWORKS_STANDALONE_PREVIEW) || location.protocol === 'file:';
  const cfg = { endpoint:'/api/lead', brochureURL:'/assets/ASAP_Fintech_Edition_Brochure.pdf', privacyURL:'https://www.sprintworks.in/privacy-policy', turnstileSiteKey:'', ...base };
  if (location.protocol === 'file:' && !window.SPRINTWORKS_STANDALONE_PREVIEW) {
    cfg.brochureURL = document.body.dataset.page === 'asap' ? '../assets/ASAP_Fintech_Edition_Brochure.pdf' : 'assets/ASAP_Fintech_Edition_Brochure.pdf';
  }
  const intents = {
    enquiry: {title:'Tell us what you need',intro:'Share your question or plans. We’ll review them and reply by email with the most useful next step. No payment or commitment to enrol.',button:'Request a response',label:'general enquiry'},
    brochure: {title:'Get the full ASAP brochure',intro:'Access the complete six-module curriculum, practical deliverables, learning format and programme details. Share your contact details and audience, then download the PDF on the next screen after your request is received. No payment required.',button:'Unlock my brochure PDF',label:'brochure request'},
    apply: {title:'Check your fit for ASAP',intro:'Tell us about your experience and goals. We’ll review your profile, contact you about programme fit and share available batch, fee and enrolment details. This is not a payment or a confirmed seat.',button:'Request my programme fit review',label:'ASAP application'}
  };
  const esc = v => String(v).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function field(name, label, type='text', required=false, placeholder='', full=false, options=null, max=120) {
    const attr = required?' required':'';
    const cls = full?'sw-field full':'sw-field';
    const id='sw-'+name;
    const content=options
      ? '<select id="'+id+'" name="'+name+'"'+attr+'><option value="">Select an option</option>'+options.map(v=>'<option value="'+esc(v)+'">'+esc(v)+'</option>').join('')+'</select>'
      : type==='textarea'
      ? '<textarea id="'+id+'" name="'+name+'" maxlength="'+max+'" placeholder="'+esc(placeholder)+'"'+attr+'></textarea>'
      : '<input id="'+id+'" name="'+name+'" type="'+type+'" maxlength="'+max+'" placeholder="'+esc(placeholder)+'" autocomplete="'+({name:'name',email:'email',phone:'tel'}[name]||'off')+'"'+attr+'>';
    return '<div class="'+cls+'"><label for="'+id+'">'+esc(label)+(required?' *':'')+'</label>'+content+'</div>';
  }
  const dialog = document.createElement('dialog');
  dialog.className='sw-lead-dialog';dialog.setAttribute('aria-labelledby','sw-lead-title');
  dialog.innerHTML='<div class="sw-lead-head"><h2 id="sw-lead-title"></h2><button type="button" class="sw-lead-close" aria-label="Close form">×</button></div><div class="sw-lead-body"></div>';
  document.body.append(dialog);
  const body=dialog.querySelector('.sw-lead-body'),title=dialog.querySelector('#sw-lead-title');
  let currentTrigger=null, widgetId=null, generation=0, pending=false;
  function clearCaptcha(){if(widgetId!==null&&window.turnstile){try{window.turnstile.remove(widgetId)}catch{}}widgetId=null}
  function close(){if(pending)return;clearCaptcha();generation++;dialog.close()}
  dialog.querySelector('.sw-lead-close').addEventListener('click',close);
  dialog.addEventListener('cancel',e=>{if(pending){e.preventDefault();return;}clearCaptcha();generation++;});
  dialog.addEventListener('close',()=>{document.documentElement.style.overflow='';currentTrigger?.focus?.()});
  dialog.addEventListener('click',e=>{if(e.target.closest('[data-lead-done]')){close();return}if(e.target!==dialog||pending)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()});
  let captchaLoad=null;
  function loadCaptcha(){
    if(window.turnstile)return Promise.resolve(window.turnstile);
    if(captchaLoad)return captchaLoad;
    captchaLoad=new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.async=true;script.defer=true;script.onload=()=>window.turnstile?resolve(window.turnstile):reject(new Error('Verification failed'));script.onerror=reject;document.head.append(script)}).catch(err=>{captchaLoad=null;throw err});
    return captchaLoad;
  }
  function show(kind, trigger){
    if(!intents[kind]||pending)return;
    clearCaptcha();const token=++generation;currentTrigger=trigger;const context=trigger?.dataset?.context;const meta=kind==='enquiry'&&context==='career'?{...intents.enquiry,title:'Request career guidance',intro:'Tell us about your career direction and what you want to achieve. We’ll review your request and email you about arranging a short conversation on your goals, skills and suitable next steps. No obligation to enrol.',button:'Request my career conversation'}:kind==='enquiry'&&context==='collaboration'?{...intents.enquiry,title:'Discuss a collaboration',intro:'Share your organisation’s goals and the kind of learning or workshop support you’re exploring. We’ll review your plans and reply by email to discuss potential fit and next steps.',button:'Share my collaboration plans'}:intents[kind];title.textContent=meta.title;
    let fields=field('name','Full name','text',true,'Your name',false,null,100)+field('email','Email address','email',true,'name@example.com',false,null,150)+field('phone','Phone / WhatsApp','tel',true,'+91 98765 43210',false,null,24)+field('persona','I’m here as','select',true,'',false,['Student (school / intermediate)','College student / recent graduate','Parent / guardian','Early-career professional','Considering a career change','Working professional','NRI returnee / returning to India','School / college / institution','Organisation representative','Other']);
    if(kind==='apply'){
      fields+=field('role','Current role','text',true,'e.g. Business Development Manager',false,null,120)+field('industry','Industry','text',true,'e.g. Fintech / SaaS',false,null,100)+field('experience','Work experience','select',true,'',false,['0–1 years','1–3 years','3–5 years','5–10 years','10+ years','Other'])+field('message','What would you like to learn?','textarea',true,'Tell us about your goals',true,null,1200);
    }else if(kind==='enquiry'){
      fields+=field('interest','I’m interested in','select',true,'',false,['Career direction','Professional programmes','Institutional collaboration','Workshops or events','Other'])+field('message','Tell us what you’re exploring','textarea',false,'Your question or area of interest',true,null,1200);
    }else {
      fields+=field('role','Current role (optional)','text',false,'e.g. Product Manager',true,null,120);
    }
    body.innerHTML='<p>'+esc(meta.intro)+'</p>'+(isPreview?'<div class="sw-demo"><strong>Interactive preview:</strong> Try with sample details. Nothing is sent or stored.</div>':'')+
      '<form class="sw-form"><div class="sw-fields">'+fields+'</div><div class="sw-honeypot" aria-hidden="true"><label for="sw-website">Leave this field empty</label><input id="sw-website" name="website" tabindex="-1" autocomplete="off"></div><label class="sw-consent"><input name="consent" required type="checkbox"><span>I agree that SprintWorks may use these details to respond to my request. <a href="'+esc(cfg.privacyURL)+'" target="_blank" rel="noopener">Privacy policy</a>.</span></label><div class="sw-turnstile" '+(!cfg.turnstileSiteKey||isPreview?'hidden':'')+'></div><div class="sw-alert" role="alert" hidden></div><button type="submit">'+esc(meta.button)+'</button><p class="sw-form-note">'+(kind==='apply'?'Submitting an application does not confirm your seat or require payment.':'We only request details needed to respond to this enquiry.')+'</p></form><p class="sw-lead-footer">Prefer email? <a href="mailto:hello@sprintworks.in">hello@sprintworks.in</a></p>';
    const form=body.querySelector('form'),button=form.querySelector('button[type=submit]'),alert=form.querySelector('.sw-alert');
    if(kind==='enquiry'&&context==='career')form.elements.interest.value='Career direction';if(kind==='enquiry'&&context==='collaboration')form.elements.interest.value='Institutional collaboration';
    let captcha='';
    const showError=(msg)=>{alert.textContent=msg;alert.hidden=false};
    const resetCaptcha=()=>{captcha='';if(widgetId!==null&&window.turnstile)try{window.turnstile.reset(widgetId)}catch{}};
    if(cfg.turnstileSiteKey&&!isPreview){
      button.disabled=true;
      loadCaptcha().then(ts=>{if(token!==generation)return;widgetId=ts.render(form.querySelector('.sw-turnstile'),{sitekey:cfg.turnstileSiteKey,theme:'light',callback:v=>{captcha=v;button.disabled=false;alert.hidden=true},'expired-callback':()=>{captcha='';button.disabled=true;showError('Verification expired. Please complete it again.')},'error-callback':()=>{captcha='';button.disabled=true;showError('Verification could not load. Please try again or contact us by email.')}})}).catch(()=>{if(token===generation){showError('Verification could not load. Please try again or contact us by email.');button.disabled=true}});
    }
    form.addEventListener('submit',async e=>{
      e.preventDefault();if(pending||!form.reportValidity())return;
      alert.hidden=true;
      const data=Object.fromEntries(new FormData(form));
      // Match the existing Zoho /api/lead contract exactly; do not change the server.
      const phone=String(data.phone||'').replace(/[\s()-]/g,'');
      if(!/^\+?[0-9]{8,15}$/.test(phone)){showError('Enter a valid phone number with 8–15 digits and an optional country code.');return}
      if(data.website){showError('Please try again.');return}
      const interest=kind==='apply'?'ASAP Fintech Edition — Application':kind==='brochure'?'ASAP Fintech Edition — Brochure request':data.interest;
      const payload={name:String(data.name||'').trim(),email:String(data.email||'').trim(),phone,persona:data.persona,interest,consent:form.elements.consent.checked?'on':'',stage:data.experience||'',challenge:[data.role?'Current role: '+data.role:'',data.industry?'Industry: '+data.industry:'',data.message?'Message: '+data.message:''].filter(Boolean).join('\n'),contactPreference:'Email',returningFrom:'',website:data.website||'',landing_page:location.href||'',referrer:document.referrer||''};
      const params=new URLSearchParams(location.search||'');
      for(const key of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term'])payload[key]=params.get(key)||'';
      if(cfg.turnstileSiteKey&&!isPreview&&!captcha){showError('Please complete verification before submitting.');return}
      if(captcha)payload.captchaToken=captcha;
      pending=true;button.disabled=true;button.textContent='Submitting…';form.setAttribute('aria-busy','true');
      try{
        if(!isPreview){
          const response=await fetch(cfg.endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),credentials:'same-origin',signal:AbortSignal.timeout(60000)});
          let result={};try{result=await response.json()}catch{}
          if(!response.ok||result.ok!==true){throw new Error(result.message||'We could not receive your request. Please try again or use email.')}
        }
        clearCaptcha();
        const firstName=String(data.name||'').trim().split(/\s+/)[0].slice(0,40);
        title.textContent=kind==='apply'?'ASAP programme fit':kind==='brochure'?'ASAP brochure':'SprintWorks enquiry';
        const success=kind==='apply'
          ? {description:'Your request has been received. We’re glad you’re exploring ASAP.',steps:[['Profile review','Our team will review your experience and learning goals.'],['Next steps by email','We’ll share programme fit, available batches, fees and enrolment details.']],note:'No payment is due now. Your seat is not yet confirmed.'}
          : kind==='brochure'
          ? {description:'Your request has been received. Your ASAP brochure is ready to download.',steps:[],note:'Explore the curriculum, practical projects and programme details at your own pace.'}
          : {description:'Your request has been received. Thank you for reaching out to SprintWorks.',steps:[['Review your enquiry','We’ll look at your goals and the information you shared.'],['Next steps by email','Our team will contact you with the most relevant next step.']],note:'No meeting or enrolment is confirmed at this stage.'};
        body.innerHTML='<div class="sw-success" role="status" tabindex="-1"><div class="sw-success-icon" aria-hidden="true">✓</div><h3>'+esc(isPreview?'Preview completed — no email sent':firstName?'Thanks, '+firstName+'!':'Thank you!')+'</h3><p class="sw-success-description">'+esc(isPreview?'This is a preview. No details were submitted.':success.description)+'</p>'+
          (success.steps.length?'<div class="sw-success-next"><h4>What happens next?</h4><ol>'+success.steps.map(([heading,description])=>'<li><div><strong>'+esc(heading)+'</strong><p>'+esc(description)+'</p></div></li>').join('')+'</ol></div>':'')+
          '<p class="sw-success-note">'+esc(success.note)+'</p>'+
          (kind==='brochure'?'<a class="sw-lead-download" href="'+esc(cfg.brochureURL)+'" download="ASAP_Fintech_Edition_Brochure.pdf">Download the complete brochure <span aria-hidden="true">↓</span></a>':'')+
          '<button type="button" class="sw-success-done'+(kind==='brochure'?' secondary':'')+'" data-lead-done>Back to website</button></div><p class="sw-lead-footer sw-success-footer">Need help? <a href="mailto:hello@sprintworks.in">hello@sprintworks.in</a></p>';
        body.querySelector('.sw-success').focus();
      }catch(err){
        showError(err.name==='TimeoutError'?'The request timed out and its status is unknown. Please contact SprintWorks before retrying to avoid a duplicate enquiry.':err.message||'We could not receive your request. Please try again.');
        resetCaptcha();button.disabled=Boolean(cfg.turnstileSiteKey&&!isPreview);button.textContent=meta.button;form.removeAttribute('aria-busy');
      }finally{pending=false}
    });
    if(!dialog.open)dialog.showModal();document.documentElement.style.overflow='hidden';form.querySelector('input[name=name]')?.focus();
  }
  document.addEventListener('click',e=>{const trigger=e.target.closest('[data-lead]');if(!trigger)return;e.preventDefault();show(trigger.dataset.lead,trigger)});
})();
