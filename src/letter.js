// Two deliberate clicks: bring the sealed envelope forward, then break the seal.
// Web Animations are user-triggered; they also run when decorative CSS motion is reduced.
export function createLetterInteraction({ envelope, preview, dialog, flow, page }) {
  const centered = preview.querySelector('.centered-envelope');
  const seal = preview.querySelector('#unseal');
  const paper = centered.querySelector('.envelope-paper');
  const flap = centered.querySelector('.envelope-flap');
  const showAll = dialog.querySelector('#show-letter-text');
  const events = new AbortController();
  const animations = new Set();
  const characters = [];
  const characterGroups = [];
  const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('vi', { granularity: 'grapheme' }) : null;
  let generation = 0, typingFrame = 0, typingTimer = 0, instant = false;

  function prepareText() {
    for (const card of dialog.querySelectorAll('.letter-paper')) {
      const group = [];
      for (const block of card.querySelectorAll('.letter-to, h2, .wishes p, .letter-closing, .letter-signature, .letter-bottom')) {
        block.normalize();
        const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
        const nodes = [];
        while (walker.nextNode()) nodes.push(walker.currentNode);
        for (const node of nodes) {
          const segments = segmenter ? Array.from(segmenter.segment(node.textContent), part => part.segment) : Array.from(node.textContent);
          const fragment = document.createDocumentFragment();
          for (const text of segments) {
            const span = document.createElement('span');
            span.className = 'letter-char';
            span.textContent = text;
            characters.push(span);
            group.push(span);
            fragment.append(span);
          }
          node.replaceWith(fragment);
        }
      }
      characterGroups.push(group);
    }
  }
  prepareText();

  function animate(element, frames, options) {
    const animation = element.animate(frames, { ...options, duration: instant ? 0 : options.duration, delay: instant ? 0 : (options.delay || 0), fill: 'both' });
    animations.add(animation);
    animation.finished.then(() => animations.delete(animation), () => animations.delete(animation));
    return animation;
  }

  function finishText() {
    clearTimeout(typingTimer);
    cancelAnimationFrame(typingFrame);
    for (const char of characters) char.classList.add('is-visible');
    dialog.dataset.text = 'complete';
    showAll.hidden = true;
  }

  function typeText() {
    if (instant) { finishText(); return; }
    const token = generation;
    const shown = characterGroups.map(() => 0);
    let start;
    dialog.dataset.text = 'revealing';
    function tick(time) {
      if (token !== generation || !dialog.open) return;
      start ??= time;
      characterGroups.forEach((group, index) => {
        const duration = Math.min(12000, Math.max(3500, group.length * 14));
        const count = Math.min(group.length, Math.floor((time - start) / duration * group.length));
        while (shown[index] < count) group[shown[index]++].classList.add('is-visible');
      });
      if (characterGroups.every((group, index) => shown[index] === group.length)) finishText();
      else typingFrame = requestAnimationFrame(tick);
    }
    typingFrame = requestAnimationFrame(tick);
  }

  function clear() {
    generation++;
    clearTimeout(typingTimer);
    cancelAnimationFrame(typingFrame);
    for (const animation of animations) animation.cancel();
    animations.clear();
    // Completed animations with fill:both remain attached to their elements.
    for (const element of [centered, paper, flap, seal, dialog, ...dialog.querySelectorAll('.letter-paper')]) {
      for (const animation of element.getAnimations()) animation.cancel();
    }
    preview.dataset.step = 'sealed';
    seal.disabled = true;
    showAll.hidden = false;
    dialog.dataset.text = 'waiting';
    envelope.style.visibility = '';
    page.classList.remove('letter-open');
    for (const char of characters) char.classList.remove('is-visible');
  }

  function closeToCake() {
    clear();
    if (['envelope', 'opening', 'letter'].includes(flow.stage)) {
      flow.send('close');
      envelope.focus({ preventScroll: true });
    }
  }

  function open() {
    const from = envelope.getBoundingClientRect();
    if (!flow.send('open')) return;
    clear();
    instant = false;
    const token = generation;
    envelope.style.visibility = 'hidden';
    page.classList.add('letter-open');
    preview.showModal();
    const to = centered.getBoundingClientRect();
    const x = from.x + from.width / 2 - to.x - to.width / 2;
    const y = from.y + from.height / 2 - to.y - to.height / 2;
    const scale = from.width / to.width;
    preview.dataset.step = 'arriving';
    const arrival = animate(centered, [
      { transform: `translate(${x}px,${y}px) scale(${scale}) rotate(-5deg)` },
      { transform: 'translate(0,0) scale(1) rotate(0)' },
    ], { duration: 1300, easing: 'cubic-bezier(.22,.75,.25,1)' });
    arrival.finished.then(() => {
      if (token !== generation || flow.stage !== 'envelope' || !preview.open) return;
      preview.dataset.step = 'sealed';
      seal.disabled = false;
      seal.focus({ preventScroll: true });
    }, () => {});
  }

  function unseal() {
    if (seal.disabled || !flow.send('unseal')) return;
    const token = generation;
    seal.disabled = true;
    preview.dataset.step = 'opening';
    animate(seal, [{ opacity: 1, transform: 'translate(-50%,-50%) scale(1)' }, { opacity: 0, transform: 'translate(-50%,-75%) scale(1.35)' }], { duration: 400, easing: 'ease-out' });
    const opening = animate(flap, [{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(178deg)' }], { duration: 800, easing: 'ease-in-out' });
    opening.finished.then(() => {
      if (token !== generation || flow.stage !== 'opening' || !preview.open) return;
      extractPaper(token);
    }, () => {});
  }

  function extractPaper(token) {
    preview.dataset.step = 'extracting';
    animate(centered, [{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(90px)', opacity: 0.15 }], { delay: 700, duration: 950, easing: 'ease-in' });
    const extraction = animate(paper, [
      { transform: 'translateY(0) rotate(0)' },
      { transform: 'translateY(-118%) rotate(-2deg)' },
    ], { duration: 1650, easing: 'cubic-bezier(.25,.6,.2,1)' });
    extraction.finished.then(() => {
      if (token !== generation || flow.stage !== 'opening' || !preview.open) return;
      const from = paper.getBoundingClientRect();
      if (!flow.send('unfold')) return;
      preview.close();
      dialog.showModal();
      dialog.querySelector('.letters-spread').scrollLeft = 0;
      for (const card of dialog.querySelectorAll('.letter-paper')) card.scrollTop = 0;
      showAll.hidden = false;
      for (const card of dialog.querySelectorAll('.letter-paper')) {
        const to = card.getBoundingClientRect();
        animate(card, [
          { opacity: 0.25, transform: `translate(${from.x + from.width / 2 - to.x - to.width / 2}px,${from.y + from.height / 2 - to.y - to.height / 2}px) scale(.5)` },
          { opacity: 1, transform: 'translate(0,0) scale(1)' },
        ], { duration: 800, easing: 'cubic-bezier(.2,.75,.25,1)' });
      }
      if (instant) finishText();
      else typingTimer = setTimeout(typeText, 800);
    }, () => {});
  }

  envelope.addEventListener('click', open, { signal: events.signal });
  seal.addEventListener('click', unseal, { signal: events.signal });
  showAll.addEventListener('click', finishText, { signal: events.signal });
  preview.querySelector('#close-envelope').addEventListener('click', () => preview.close(), { signal: events.signal });
  dialog.querySelector('#close-letter').addEventListener('click', () => dialog.close(), { signal: events.signal });
  for (const modal of [preview, dialog]) modal.addEventListener('click', event => { if (event.target === modal) modal.close(); }, { signal: events.signal });
  preview.addEventListener('close', () => { if (['envelope', 'opening'].includes(flow.stage)) closeToCake(); }, { signal: events.signal });
  dialog.addEventListener('close', () => { if (flow.stage === 'letter') closeToCake(); }, { signal: events.signal });

  return {
    reset() { clear(); if (preview.open) preview.close(); if (dialog.open) dialog.close(); },
    finishMotion() { instant = true; for (const animation of animations) animation.finish(); if (dialog.open) finishText(); },
    dispose() { clear(); events.abort(); },
  };
}
