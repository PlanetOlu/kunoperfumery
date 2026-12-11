(() => {
  'use strict';
  const posts = window.KUNO_GALLERY;
  const dialog = document.querySelector('#viewer');
  const body = document.querySelector('#viewer-body');
  let trigger;
  const make = (tag, cls, content = '') => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (content) node.textContent = content;
    return node;
  };
  function makeControls(id) {
    const p = posts[id];
    const group = make('div','viewer-actions');
    const link = make('a','file-button',p.slides ? `Download all ${p.slides.length} slides` : 'Download full-size JPG');
    link.href = p.slides ? (p.zip || 'downloads/kuno-perfume-oil-tips.zip') : p.full;
    link.download = '';
    const button = make('button','copy-button','Copy caption');
    button.type = 'button';
    button.dataset.copy = id;
    group.append(link, button);
    return group;
  }
  async function copyPost(button) {
    const p = posts[button.dataset.copy];
    if (!p) return;
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(p.caption);
        copied = true;
      }
    } catch { /* use the browser selection fallback */ }
    if (!copied) {
      const field = make('textarea','copy-area');
      field.value = p.caption;
      field.readOnly = true;
      (dialog.open ? dialog : document.body).append(field);
      field.focus();
      field.select();
      try { copied = document.execCommand('copy'); } catch { /* selection fallback */ }
      field.remove();
      button.focus({preventScroll:true});
    }
    const label = button.textContent;
    if (!copied) {
      const pNode = button.closest('.art-card,.viewer-copy')?.querySelector('.caption-copy');
      if (pNode) {
        const range = document.createRange();
        range.selectNodeContents(pNode);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
      }
    }
    button.textContent = copied ? 'Copied' : 'Caption selected';
    setTimeout(() => { button.textContent = label; }, 2000);
  }
  function preview(id, source) {
    const p = posts[id];
    if (!p) return;
    const container = make('section','viewer-post');
    const img = make('img');
    img.src = p.full;
    img.alt = p.title;
    img.width = 1080;
    img.height = 1350;
    const panel = make('div','viewer-copy');
    panel.append(make('p','eyebrow',p.slides ? `${p.slides.length}-slide carousel` : 'Full-size artwork'),
      make('h2','',p.title),make('p','caption-copy',p.caption),makeControls(id));
    if (p.slides) {
      const heading = make('p','viewer-instruction','Choose a slide to preview it.');
      const list = make('ol','viewer-slides');
      const options = [];
      p.slides.forEach((s, j) => {
        const item = make('li');
        const choose = make('button','viewer-slide-option',s.title);
        choose.type = 'button';
        choose.setAttribute('aria-pressed',j === 0 ? 'true' : 'false');
        options.push(choose);
        choose.addEventListener('click',()=>{
          img.src = s.full;
          img.alt = `${p.title}: slide ${j+1} of ${p.slides.length}, ${s.title}`;
          options.forEach((opt,i)=>opt.setAttribute('aria-pressed',i === j ? 'true' : 'false'));
        });
        const link = make('a','', 'JPG');
        link.href = s.full;
        link.download = '';
        link.setAttribute('aria-label',`Download slide ${j+1}: ${s.title}`);
        item.append(choose, link);
        list.append(item);
      });
      panel.append(heading,list);
    }
    container.append(img,panel);
    body.replaceChildren(container);
    trigger = source;
    dialog.showModal();
    dialog.scrollTop = 0;
    dialog.querySelector('.close').focus({preventScroll:true});
  }
  document.addEventListener('click', event => {
    const copy = event.target.closest('button[data-copy]');
    if (copy) { void copyPost(copy); return; }
    const link = event.target.closest('a[data-preview]');
    if (link && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey && typeof dialog?.showModal === 'function') {
      event.preventDefault();
      preview(link.dataset.preview,link);
    }
  });
  const reveal = () => {
    if (!location.hash.startsWith('#post-')) return;
    const article = document.getElementById(location.hash.slice(1));
    if (article?.matches('.art-card')) {
      const details = article.querySelector('details');
      if (details) details.open = true;
    }
  };
  window.addEventListener('hashchange', reveal);
  reveal();
  dialog.addEventListener('click',e=>{
    if (e.target !== dialog) return;
    const r=dialog.getBoundingClientRect();
    if (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) dialog.close();
  });
  dialog.addEventListener('close',()=>{
    body.replaceChildren();
    trigger?.focus({preventScroll:true});
    trigger = undefined;
  });
})();
