/* One theme preference for all public portfolio pages. */
(function(){
  'use strict';
  const root=document.documentElement;
  const key='bp-filmmaker-theme-v2';
  let theme='light';
  try{const saved=localStorage.getItem(key);if(saved==='light'||saved==='dark')theme=saved}catch(e){}
  function apply(value){
    theme=value;root.dataset.theme=value;root.classList.toggle('dark',value==='dark');
    root.style.colorScheme=value;
    document.querySelectorAll('[data-theme-toggle]').forEach(button=>{
      button.textContent=value==='light'?'Dark':'Light';
      button.setAttribute('aria-label','Switch to '+(value==='light'?'dark':'light')+' theme');
    });
    const meta=document.querySelector('meta[name="theme-color"]');
    if(meta)meta.content=value==='light'?'#f7f7ef':'#0c0e0d';
  }
  window.bpSiteTheme=true;
  apply(theme);
  document.addEventListener('click',event=>{
    const button=event.target.closest('[data-theme-toggle]');
    if(!button)return;
    apply(theme==='light'?'dark':'light');
    try{localStorage.setItem(key,theme)}catch(e){}
  });
  document.addEventListener('DOMContentLoaded',()=>{
    apply(theme);
    if(root.dataset.siteArea==='athlete'){
      const links=Array.from(document.querySelectorAll('.navlinks a[href^="#"]'));
      const sections=links.map(link=>({link,section:document.getElementById(link.hash.slice(1))})).filter(item=>item.section);
      let ticking=false;
      function update(){
        ticking=false;
        const line=(document.querySelector('.nav')?.getBoundingClientRect().bottom||72)+Math.min(140,innerHeight*.18);
        let selected=null;
        if(scrollY>20){
          for(const item of sections){
            const r=item.section.getBoundingClientRect();
            if(r.top<=line&&r.bottom>line){selected=item;break}
          }
          if(!selected&&innerHeight+scrollY>=document.documentElement.scrollHeight-4)selected=sections.find(item=>item.link.hash==='#contact');
        }
        links.forEach(link=>{if(selected?.link===link)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')});
      }
      function schedule(){if(!ticking){ticking=true;requestAnimationFrame(update)}}
      addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);addEventListener('hashchange',schedule);schedule();
    }
  });
  addEventListener('storage',event=>{if(event.key===key)apply(event.newValue==='dark'?'dark':'light')});
  addEventListener('pageshow',()=>{try{const saved=localStorage.getItem(key);if(saved==='light'||saved==='dark')apply(saved)}catch(e){}});
})();
