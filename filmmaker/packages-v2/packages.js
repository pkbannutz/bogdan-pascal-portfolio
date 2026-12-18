'use strict';
const one = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => [...root.querySelectorAll(selector)];
const page = document.documentElement;
const tabs = all('.otabs button');
const panels = all('.package');
const comparison = one('#comparison');
const viewer = one('#viewer');
const stage = one('.stage');
const compact = matchMedia('(max-width:920px)');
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
  document.title = t('Content packages', 'Pachete de conținut') + ' | Bogdan Pascal';
  for (const id of ['en', 'ro']) one('#l-' + id).setAttribute('aria-pressed', id === lang);
  label('.lang', 'Language', 'Limba');
  label('.otabs', 'Packages', 'Pachete');
  label('.back', 'Previous package', 'Pachetul anterior');
  label('.forward', 'Next package', 'Pachetul următor');
  label('.close', 'Close', 'Închide');
  label('.prev', 'Previous item', 'Înapoi');
  label('.next', 'Next item', 'Înainte');
  label('select', 'Choose an example', 'Alege un exemplu');
  label('#comparison', 'Compare packages', 'Compară pachetele');
  label('#viewer', 'Gallery', 'Galerie');
  all('.frame').forEach(frame => {
    const text = one('.caption [lang=' + lang + ']',frame).textContent;
    const pos = [...frame.parentNode.children].indexOf(frame) + 1;
    const verb = frame.classList.contains('running') ? t('Pause','Pauză') : frame.dataset.video ? t('Play', 'Redă') : t('Enlarge', 'Mărește');
    frame.setAttribute('aria-label', verb + ' · ' + text + ' · ' + pos + (lang === 'en' ? ', ' + one('img', frame).alt : ''));
  });
  all('.gallery').forEach(updatePick);
  updateMenu();
}
function updatePinned() {
  const y = one('.title',panels[current]).getBoundingClientRect().bottom;
  one('.menu').classList.toggle('pinned',y < one('.switch').offsetHeight);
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

// Keep touch scrolling native. The count is the range of complete frames on screen.
let assetIndex = 0;
for (const gallery of all('.gallery')) {
  const examples = all('.example',gallery);
  const picks = all('select',gallery);
  picks.forEach(pick => pick.onchange = () => {
    picks.forEach(el => el.value = pick.value);
    updatePick(gallery);
    examples.forEach((el,i) => el.hidden = i !== Number(pick.value));
    one('.track',examples[Number(pick.value)]).scrollLeft = 0;
  });
  for (const example of examples) {
    const track = one('.track',example);
    const frames = all('.frame',track);
    if (one('.wide',track) || frames.length > 5) {
      const strip = document.createElement('div');
      strip.className = 'strip';
      frames.forEach((frame,i) => {
        const thumb = document.createElement('button');
        const img = one('img',frame).cloneNode();
        img.alt = '';
        thumb.append(img);
        frame.id = 'asset-' + (++assetIndex);
        thumb.setAttribute('aria-labelledby',frame.id);
        if (frame.dataset.video) thumb.append(one('svg',frame).cloneNode(true));
        thumb.onclick = () => view(frames,i);
        strip.append(thumb);
      });
      example.append(strip);
    }
    const prev = one('.prev',example), next = one('.next',example);
    function refresh() {
      if (!track.clientWidth) return;
      const left = track.scrollLeft, right = left + track.clientWidth;
      if (compact.matches) {
        const index = Math.max(0, Math.min(frames.length - 1, Math.round(left / track.clientWidth)));
        track.style.setProperty('--active-height', (frames[index].offsetHeight + 1) + 'px');
      } else track.style.removeProperty('--active-height');
      const visible = frames.filter(f => f.offsetLeft >= left - 2 && f.offsetLeft + f.offsetWidth <= right + 2);
      prev.disabled = left < 2;
      next.disabled = right >= track.scrollWidth - 2;
      one('.progress', example).style.setProperty('--part', Math.min(100, right * 100 / track.scrollWidth) + '%');
      if (!visible.length) return;
      const start = frames.indexOf(visible[0])+1, end = frames.indexOf(visible.at(-1))+1;
      one('.count', example).textContent = (start === end ? start : start + '…' + end) + ' / ' + frames.length;
    }
    function step(dir) {
      const x = track.scrollLeft;
      const targets = frames.map(f => f.offsetLeft);
      const left = dir > 0 ? targets.find(n => n > x + 2) : targets.reverse().find(n => n < x - 2);
      track.scrollTo({left:left ?? (dir > 0 ? track.scrollWidth : 0),behavior:motion.matches ? 'instant' : 'smooth'});
    }
    prev.onclick = () => step(-1);
    next.onclick = () => step(1);
    track.addEventListener('scroll',refresh,{passive:true});
    const resize = new ResizeObserver(refresh);
    resize.observe(track);
    frames.forEach(frame => resize.observe(frame));
    frames.forEach((frame,index) => {
      if (!frame.classList.contains('clip')) frame.onclick = () => view(frames,index);
    });
  }
}

// Short previews are silent and play only when visible. A tap pauses or resumes.
const previews = new Map();
const inView = new Set();
function syncClips() {
  previews.forEach((video,frame) => {
    if (!inView.has(frame) || document.hidden || viewer.open || comparison.open ||
        frame.dataset.paused === 'yes' || (motion.matches && !frame.dataset.paused)) {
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
for (const frame of all('.clip')) {
  const video = document.createElement('video');
  video.muted = video.defaultMuted = video.loop = video.playsInline = true;
  video.preload = 'none';
  video.setAttribute('aria-hidden','true');
  video.poster = one('img',frame).src;
  one('.picture',frame).prepend(video);
  const state = playing => {
    frame.classList.toggle('running',playing);
    one('img',frame).hidden = playing || video.currentTime > 0;
    frame.setAttribute('aria-label',(playing ? t('Pause','Pauză') : t('Play','Redă')) + ' · ' + one('.caption',frame).innerText + ' · ' + ([...frame.parentNode.children].indexOf(frame) + 1));
  };
  video.onplaying = () => state(true);
  video.onpause = () => state(false);
  frame.onclick = () => {
    frame.dataset.paused = video.paused ? 'no' : 'yes';
    syncClips();
  };
  previews.set(frame,video);
  observer.observe(frame);
}
for (const video of all('.sc video')) {
  video.dataset.src = video.getAttribute('src');
  video.removeAttribute('src');
  video.muted = true;
  previews.set(video,video);
  observer.observe(video);
}
motion.addEventListener('change',syncClips);
document.addEventListener('visibilitychange',syncClips);
for (const d of [viewer,comparison]) new MutationObserver(syncClips).observe(d,{attributes:true,attributeFilter:['open']});

// Load a single film on request. Closing the viewer releases its network connection.
let group = [], position = 0;
const release = () => {
  const v = one('video', stage);
  if (v) { v.pause(); v.removeAttribute('src'); v.load(); }
  stage.replaceChildren();
};
function view(items,index) {
  release();
  group = items;
  position = (index + items.length) % items.length;
  const frame = group[position];
  const src = t(frame.dataset.video, frame.dataset.videoRo || frame.dataset.video);
  const poster = one('img',frame) || one('.hero img');
  one('.movieTitle',viewer).textContent = one('.caption',frame)?.innerText || 'Jaz Elite Hotel';
  one('.controls',viewer).hidden = group.length === 1;
  one('.count',viewer).textContent = (position+1) + ' / ' + group.length;
  if (!viewer.open) viewer.showModal();
  if (src) {
    const v = document.createElement('video');
    v.controls = v.playsInline = true;
    if (frame.classList.contains('clip')) v.loop = v.muted = true;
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
  } else {
    const img = new Image();
    img.alt = poster.alt;
    img.src = poster.src;
    stage.append(img);
  }
}
one('.showreel').onclick = e => view([e.currentTarget],0);
one('.prev',viewer).onclick = () => view(group,position-1);
one('.next',viewer).onclick = () => view(group,position+1);
viewer.onkeydown = e => {
  if (group.length < 2 || e.target.tagName === 'VIDEO') return;
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault();
    view(group,position+(e.key === 'ArrowRight' ? 1 : -1));
  }
};
viewer.onclose = release;
let touch;
stage.addEventListener('touchstart',e => { touch = e.touches[0]; },{passive:true});
stage.addEventListener('touchend',e => {
  if (!touch || group.length < 2 || e.target.tagName === 'VIDEO') return;
  const dx = e.changedTouches[0].clientX - touch.clientX;
  if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(e.changedTouches[0].clientY - touch.clientY)) view(group,position+(dx<0?1:-1));
},{passive:true});
