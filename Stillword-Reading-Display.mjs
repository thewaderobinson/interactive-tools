// Keep token indices from the reader, including punctuation-only tokens. Bookmarks
// refer to these indices regardless of how many words fit on screen.
const segmenter = typeof Intl.Segmenter === 'function'
  ? new Intl.Segmenter(undefined, {granularity: 'grapheme'}) : null;
const lexical = /[\p{L}\p{N}]/u;

export function focusParts(token) {
  // The fifth letter is the furthest possible pivot. Stop counting once
  // enough letters have been seen to choose it, even for a very long token.
  const units = segmenter ? segmenter.segment(token) : token;
  const letters = [];
  let first = '', offset = 0;
  for (const unit of units) {
    const glyph = typeof unit === 'string' ? unit : unit.segment;
    if (!first) first = glyph;
    if (lexical.test(glyph)) letters.push({glyph, offset});
    if (letters.length === 13) break;
    offset += glyph.length;
  }
  const chosen = letters[Math.floor((letters.length - 1) / 3)] ?? {glyph:first, offset:0};
  return [token.slice(0, chosen.offset), chosen.glyph, token.slice(chosen.offset + chosen.glyph.length)];
}

const titleAbbreviation = /^[\p{Ps}\p{Pi}"']*(?:mr|mrs|ms|dr|prof|rev|st|sr|jr)\.$/iu;
const initial = /^[\p{Ps}\p{Pi}"']*\p{Lu}\.$/u;
const properName = /^[\p{Ps}\p{Pi}"']*\p{Lu}/u;

export function punctuationHold(token, next) {
  if (next && (titleAbbreviation.test(token) || initial.test(token) && properName.test(next))) return 0;
  if (/[.!?…。！？][\p{Pe}\p{Pf}"'’]*$/u.test(token)) return .65;
  if (/[,;:—，；：][\p{Pe}\p{Pf}"'’]*$/u.test(token)) return .28;
  return 0;
}

// Each word keeps its element, type size and spacing as it passes through focus.
// The track only moves far enough to put the next focus letter on the guide.
export function createReadingDisplay(stage, seek, pause) {
  const windowEl = stage.querySelector('#readingWindow');
  const track = stage.querySelector('#wordTrack');
  const mounted = new Map();
  let lastWords, lastLayout, lastPos = -1;

  track.addEventListener('pointerdown', event => {
    if (event.button === 0 && event.target.closest('button[data-pos]')) pause();
  });
  track.addEventListener('click', event => {
    const button = event.target.closest('button[data-pos]');
    if (button && Number(button.dataset.pos) !== lastPos) seek(Number(button.dataset.pos));
  });

  function makeToken(text, index) {
    const [prefix, letter, suffix] = focusParts(text);
    const button = document.createElement('button');
    const baseline = document.createElement('span');
    const pivot = document.createElement('span');
    button.type = 'button';
    button.className = 'track-word';
    button.dataset.pos = index;
    button.setAttribute('aria-label', text);
    baseline.className = 'baseline';
    pivot.className = 'pivot';
    pivot.textContent = letter;
    button.append(baseline, prefix, pivot, suffix);
    return {button, baseline, pivot};
  }

  function reachFromAnchor({button, pivot}) {
    const box = button.getBoundingClientRect();
    const glyph = pivot.getBoundingClientRect();
    const anchor = glyph.left + glyph.width / 2;
    return Math.max(1, anchor - box.left, box.right - anchor);
  }

  // Long compounds can otherwise run off the right edge because their normal
  // focus letter is near the start. Moving their anchor nearer the middle
  // lets them use both halves of the line at a more legible size.
  function centerLongToken({button, pivot}) {
    const text = button.textContent;
    const middle = Math.floor(text.length / 2);
    let start, glyph;
    if (segmenter) {
      const part = segmenter.segment(text).containing(middle);
      start = part.index;
      glyph = part.segment;
    } else {
      start = middle;
      if (start && /[\uDC00-\uDFFF]/.test(text[start])) start--;
      glyph = String.fromCodePoint(text.codePointAt(start));
    }
    pivot.previousSibling.textContent = text.slice(0, start);
    pivot.textContent = glyph;
    pivot.nextSibling.textContent = text.slice(start + glyph.length);
  }

  function draw(words, pos, showNeighbors) {
    if (!words.length || stage.clientWidth < 5) return;
    stage.dataset.neighbors = String(showNeighbors);
    const viewport = windowEl.getBoundingClientRect();
    const fontSize = parseFloat(getComputedStyle(windowEl).fontSize);
    const layout = [viewport.width, fontSize, showNeighbors].join('|');
    if (words !== lastWords || layout !== lastLayout) {
      track.replaceChildren();
      mounted.clear();
      lastWords = words;
      lastLayout = layout;
      lastPos = -1;
    }
    if (pos === lastPos) return;

    const old = mounted.get(lastPos);
    old?.button.removeAttribute('aria-current');
    const gap = parseFloat(getComputedStyle(track).columnGap);
    // Even a run of zero-width characters cannot fit more tokens than this.
    const radius = showNeighbors ? Math.ceil(viewport.width / (2 * gap)) + 1 : 0;
    const first = Math.max(0, pos - radius);
    const last = Math.min(words.length - 1, pos + radius);
    for (const [index, token] of mounted) {
      if (index < first || index > last) {
        token.button.remove();
        mounted.delete(index);
      }
    }

    const added = [];
    let following = null;
    for (let i = last; i >= first; i--) {
      let token = mounted.get(i);
      if (!token) {
        token = makeToken(words[i], i);
        mounted.set(i, token);
        track.insertBefore(token.button, following);
        added.push(token);
      }
      following = token.button;
    }

    // Only unusually wide tokens need fitting. Measure once on entry, using
    // exactly the same space budget whether the token is central or peripheral.
    const half = viewport.width / 2;
    const reserve = showNeighbors ? Math.min(fontSize * 2, viewport.width * .13) : 0;
    const room = Math.max(1, half - reserve - 2);
    const reaches = added.map(reachFromAnchor);
    const wide = added.filter((token, i) => reaches[i] > room / .82);
    for (const token of wide) centerLongToken(token);
    const wideReach = new Map(wide.map(token => [token, reachFromAnchor(token)]));
    const wideRoom = Math.max(1, half - (showNeighbors ? Math.min(fontSize * 1.4, viewport.width * .08) : 0) - 2);
    added.forEach((token, i) => {
      const scale = wideReach.has(token) ? wideRoom / wideReach.get(token) : room / reaches[i];
      if (scale < 1) token.button.style.fontSize = fontSize * scale + 'px';
    });

    const active = mounted.get(pos);
    active.button.setAttribute('aria-current', 'true');
    const bounds = track.getBoundingClientRect();
    const glyph = active.pivot.getBoundingClientRect();
    const anchor = glyph.left + glyph.width / 2;
    const y = active.baseline.getBoundingClientRect().top - bounds.top;
    // The translation from the previous frame cancels in relative coordinates.
    // Read visibility before moving the strip to avoid a second layout pass.
    const placements = Array.from(mounted.values(), ({button}) => {
      const rect = button.getBoundingClientRect();
      return {button, visible: rect.right > anchor - half + 1 && rect.left < anchor + half - 1};
    });
    track.style.transform = 'translate(' + (bounds.left - anchor) + 'px,' + (-y) + 'px)';
    for (const {button, visible} of placements) {
      button.inert = !visible;
      button.tabIndex = visible && button !== active.button ? 0 : -1;
    }
    lastPos = pos;
  }
  return {draw, invalidate(){lastLayout = null;}};
}
