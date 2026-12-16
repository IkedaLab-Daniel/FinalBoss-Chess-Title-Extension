// Marks the user blocks showing your username (badge.css draws the badge on them)
// and optionally adds 3000 to both players' ratings on the game screen.
(() => {
  const ATTR = "data-final-boss";
  const BOOST = 3000;
  // .board-layout-player is the strip above/below the board on every game page (online, bots, ...).
  const RATINGS = ".board-layout-player [class*=rating], .board-layout-player [data-user-block-part=rating]";
  // Only a bare rating such as "700", "(700)" or "700?" - never a clock or a "+8" change.
  const RATING_TEXT = /^(\s*\(?)(\d{3,4})(\??\)?\s*)$/;
  const boosted = new WeakMap(); // text node -> { real, shown }
  let settings = { username: "", enabled: true, boost: false };
  let queued = false;

  function updateRating(node) {
    const last = boosted.get(node);
    // If the text isn't what we wrote, Chess.com has put a new real rating there.
    const real = last && node.data === last.shown ? last.real : node.data;
    const shown = settings.boost ? real.replace(RATING_TEXT, (_, pre, n, post) => pre + (Number(n) + BOOST) + post) : real;
    boosted.set(node, { real, shown });
    if (node.data !== shown) node.data = shown;
  }

  function updateRatings() {
    for (const el of document.querySelectorAll(RATINGS)) {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) updateRating(walker.currentNode);
    }
  }

  function update() {
    queued = false;
    updateRatings();
    const me = settings.username.trim().toLowerCase();
    for (const block of document.querySelectorAll(".cc-user-block-component")) {
      const name = block.querySelector(".cc-user-username-component")?.textContent.trim().toLowerCase();
      block.toggleAttribute(ATTR, settings.enabled && me !== "" && name === me);
    }
  }

  // Chess.com swaps names in without a page load, so re-check on changes (max once per frame).
  new MutationObserver(() => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });

  chrome.storage.onChanged.addListener((changes) => {
    for (const key of Object.keys(settings)) {
      if (changes[key]) settings[key] = changes[key].newValue;
    }
    update();
  });

  chrome.storage.local.get(settings).then((saved) => {
    settings = saved;
    update();
  });
})();
