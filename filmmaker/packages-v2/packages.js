'use strict';
const one = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => [...root.querySelectorAll(selector)];
const page = document.documentElement;
const tabs = all('.otabs button');
const panels = all('.package');
const comparison = one('#comparison');
const viewer = one('#viewer');
const stage = one('.stage');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let current = 0;
const t = (en, ro) => page.lang === 'ro' ? ro : en;
const label = (selector, en, ro) => all(selector).forEach(el => el.setAttribute('aria-label', t(en, ro)));

function updateMenu() {
  const name = one('b', tabs[current]).innerHTML;
  one('.menu b').innerHTML = name + ' &nbsp; ' + one('.p', tabs[current]).innerHTML;
  one('.menu').setAttribute('aria-label', one('b [lang=' + page.lang + ']',tabs[current]).textContent + t(', all packages', ', toate pachetele'));
  one('.back').disabled = current === 0;
  one('.forward').disabled = current === tabs.length - 1;
  all('.choice').forEach((el, i) => el.setAttribute('aria-current', i === current));
}

function updatePick(gallery) {
  const pick = one('.picker > span[lang=' + page.lang + '] > select',gallery);
  if (pick) one('.selected',gallery).textContent = pick.selectedOptions[0].textContent;
}
function language(lang) {
  page.lang = lang;
  const message = t("Hi, I'm interested in one of your content packages.", "Bună, îți scriu în legătură cu un pachet de conținut.");
  for (const link of all('a[href^="https://wa.me/"]')) {
    link.search = '?text=' + encodeURIComponent(message);
  }
  document.title = t('Content packages', 'Pachete de conținut') + ' | Bogdan Pascal';
  for (const id of ['en', 'ro']) one('#l-' + id).setAttribute('aria-pressed', id === lang);
  label('.lang', 'Language', 'Limba');
  label('.otabs', 'Packages', 'Pachete');
  label('.back', 'Previous package', 'Pachetul anterior');
  label('.forward', 'Next package', 'Pachetul următor');
  label('.close', 'Close', 'Închide');
  label('select', 'Choose an example', 'Alege un exemplu');
  label('#comparison', 'Compare packages', 'Compară pachetele');
  label('#viewer', 'Video player', 'Player video');
  all('button.frame').forEach(frame => {
    const text = one('.caption [lang=' + lang + ']',frame).textContent;
    const pos = all('button.frame',frame.closest('.example')).indexOf(frame) + 1;
    const verb = frame.classList.contains('running') ? t('Pause','Pauză') : t('Play', 'Redă');
    frame.setAttribute('aria-label', verb + ' · ' + text + ' · ' + pos + (lang === 'en' ? ', ' + one('img', frame).alt : ''));
  });
  all('.previewSound').forEach(button => button.updateLabel());
  all('.gallery').forEach(updatePick);
  all('.catPause').forEach(button => button.updateLabel?.());
  updateMenu();
}
function updatePinned() {
  const y = one('.title',panels[current]).getBoundingClientRect().bottom;
  one('.menu').classList.toggle('pinned',y < one('.switch').getBoundingClientRect().bottom);
}
addEventListener('scroll',updatePinned,{passive:true});
addEventListener('resize',updatePinned);
const hashLanguage = () => location.hash === '#en' || location.hash === '#ro' ? location.hash.slice(1) : null;
language(hashLanguage() || (Intl.DateTimeFormat().resolvedOptions().timeZone === 'Europe/Bucharest' ? 'ro' : 'en'));
for (const id of ['en','ro']) one('#l-' + id).onclick = () => {
  language(id);
  history.replaceState(null, '', '#' + id);
};
addEventListener('hashchange', () => { if (hashLanguage()) language(hashLanguage()); });

function choose(index, focus = true) {
  if (!tabs[index]) return;
  if (comparison.open) comparison.close();
  current = index;
  tabs.forEach((tab, i) => {
    tab.setAttribute('aria-selected', i === index);
    tab.tabIndex = i === index ? 0 : -1;
    panels[i].hidden = i !== index;
  });
  updateMenu();
  one('#packages').scrollIntoView();
  updatePinned();
  if (focus) (tabs[index].offsetWidth ? tabs[index] : one('.menu')).focus({preventScroll:true});
}
tabs.forEach((tab, i) => {
  tab.onclick = () => choose(i);
  tab.onkeydown = e => {
    const index = {ArrowRight:(i+1)%tabs.length, ArrowLeft:(i+tabs.length-1)%tabs.length, Home:0, End:tabs.length-1}[e.key];
    if (index !== undefined) { e.preventDefault(); choose(index); }
  };
});
all('[data-to]').forEach(button => button.onclick = () => choose(Number(button.dataset.to)));
one('.back').onclick = () => choose(current - 1, current === 1);
one('.forward').onclick = () => choose(current + 1, current === tabs.length - 2);
all('.compare').forEach(b => b.onclick = () => comparison.showModal());
all('dialog').forEach(dialog => {
  one('.close',dialog).onclick = () => dialog.close();
  dialog.addEventListener('click', e => {
    if (e.target === dialog) {
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
    }
  });
});
all('a[href="#contact"],a[href="#packages"]').forEach(a => a.onclick = e => {
  e.preventDefault();
  const target = one(a.hash);
  target.tabIndex = -1;
  target.focus({preventScroll:true});
  target.scrollIntoView();
});

for (const gallery of all('.gallery')) {
  const examples = all('.example',gallery);
  const picks = all('select',gallery);
  picks.forEach(pick => pick.onchange = () => {
    picks.forEach(el => el.value = pick.value);
    updatePick(gallery);
    examples.forEach((el,i) => el.hidden = i !== Number(pick.value));
  });
  for (const film of all('button.frame:not(.clip)', gallery)) {
    film.onclick = () => view(film);
  }
}

// Short previews are silent and play only when visible. A tap pauses or resumes.
const previews = new Map();
const soundButtons = new Map();
const inView = new Set();
function syncClips() {
  previews.forEach((video,frame) => {
    if (!inView.has(frame) || document.hidden || viewer.open || comparison.open ||
        frame.dataset.paused === 'yes' || (motion.matches && !frame.dataset.paused)) {
      if (soundButtons.has(video) && !video.muted) {
        video.muted = true;
        soundButtons.get(video).updateLabel();
      }
      video.pause();
      return;
    }
    if (!video.src) video.src = frame.dataset.video || video.dataset.src;
    video.play().catch(() => {});
  });
}
const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting && entry.intersectionRatio >= .22) inView.add(entry.target);
    else inView.delete(entry.target);
  }
  syncClips();
}, {threshold:[0,.22]});
for (const frame of all('.clip, [data-sound-preview]')) {
  const video = document.createElement('video');
  video.muted = video.defaultMuted = video.loop = video.playsInline = true;
  video.preload = 'none';
  video.setAttribute('aria-hidden','true');
  video.poster = one('img',frame).src;
  one('.picture',frame).prepend(video);
  const state = playing => {
    frame.classList.toggle('running',playing);
    one('img',frame).hidden = playing || video.currentTime > 0;
    frame.setAttribute('aria-label',(playing ? t('Pause','Pauză') : t('Play','Redă')) + ' · ' + one('.caption',frame).innerText + ' · ' + (all('button.frame',frame.closest('.example')).indexOf(frame) + 1));
  };
  if (frame.hasAttribute('data-sound-preview')) {
    const wrapper = document.createElement('div');
    wrapper.className = 'previewCard';
    frame.before(wrapper);
    wrapper.append(frame);
    const sound = document.createElement('button');
    sound.type = 'button';
    sound.className = 'previewSound';
    sound.updateLabel = () => {
      sound.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 9h4l5-4v14l-5-4H3z"/>' +
        (video.muted ? '<path d="m16 9 5 6m0-6-5 6"/>' : '<path d="M16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>') + '</svg>';
      sound.setAttribute('aria-label', (video.muted ? t('Unmute', 'Pornește sunetul') : t('Mute', 'Oprește sunetul')) + ' · ' + one('.caption',frame).innerText);
    };
    sound.onclick = () => {
      const wasMuted = video.muted;
      for (const [other, button] of soundButtons) {
        other.muted = true;
        button.updateLabel();
      }
      video.muted = !wasMuted;
      frame.dataset.paused = 'no';
      syncClips();
      sound.updateLabel();
    };
    soundButtons.set(video, sound);
    sound.updateLabel();
    wrapper.append(sound);
    video.onplaying = () => {
      wrapper.classList.add('previewPlaying');
      one('img',frame).hidden = true;
    };
    video.onpause = () => wrapper.classList.remove('previewPlaying');
    previews.set(frame,video);
    observer.observe(frame);
    continue;
  }
  video.onplaying = () => state(true);
  video.onpause = () => state(false);
  frame.onclick = () => {
    frame.dataset.paused = video.paused ? 'no' : 'yes';
    syncClips();
  };
  previews.set(frame,video);
  observer.observe(frame);
}
motion.addEventListener('change',syncClips);
document.addEventListener('visibilitychange',syncClips);
for (const d of [viewer,comparison]) new MutationObserver(syncClips).observe(d,{attributes:true,attributeFilter:['open']});

// Load a single film on request. Closing the viewer releases its network connection.
const release = () => {
  const v = one('video', stage);
  if (v) { v.pause(); v.removeAttribute('src'); v.load(); }
  stage.replaceChildren();
};
function view(frame) {
  const src = t(frame.dataset.video, frame.dataset.videoRo || frame.dataset.video);
  if (!src) return;
  release();
  const poster = one('img',frame);
  one('.movieTitle',viewer).textContent = one('.caption',frame)?.innerText || 'Jaz Elite Hotel';
  viewer.showModal();
  const v = document.createElement('video');
  v.controls = v.playsInline = true;
  v.poster = poster.src;
  v.setAttribute('aria-label',one('.movieTitle',viewer).textContent);
  v.onerror = () => {
    if (!v.isConnected) return;
    const note = document.createElement('p');
    note.textContent = t('This video could not load. Please try again.', 'Videoul nu s-a încărcat. Încearcă din nou.');
    stage.replaceChildren(note);
  };
  v.src = src;
  stage.append(v);
  v.play().catch(() => {});
}

viewer.onclose = release;

for(const t of document.querySelectorAll('.say>span')){
  const full=t.textContent;let n=0;
  const cut=e=>{for(const k of [...e.childNodes]){if(k.nodeType===1){cut(k);continue}
    k.replaceWith(...[...k.data].map(ch=>{n++;if(ch===' ')return ch;const c=document.createElement('span');c.className='c';c.style.setProperty('--n',n);c.textContent=ch;return c}))}};
  cut(t);
  const show=document.createElement('span'),say=document.createElement('span');show.setAttribute('aria-hidden','true');show.append(...t.childNodes);say.className='vh';say.textContent=full;t.append(show,say);
}

for (const button of all('.catPause')) {
  const frame = button.closest('figure');
  const video = one('video', frame);
  button.updateLabel = () => button.setAttribute('aria-label',
    video.paused ? t('Play video','Redă clipul') : t('Pause video','Pauză'));
  function update() {
    button.classList.toggle('stopped', video.paused);
    button.updateLabel();
  }
  video.onplay = video.onpause = update;
  button.onclick = () => {
    frame.dataset.paused = video.paused ? 'no' : 'yes';
    syncClips();
  };
  update();
  previews.set(frame,video);
  observer.observe(frame);
}
if (new URLSearchParams(location.search).get('package') === 'catalogue') {
  choose(tabs.indexOf(one('#ot7')), false);
}
