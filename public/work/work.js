const workIndex = document.querySelector("[data-work-index]");

if (workIndex) {
  const cards = Array.from(workIndex.querySelectorAll("[data-project-card]"));
  const groups = Array.from(workIndex.querySelectorAll("[data-work-group]"));
  const categoryFilter = workIndex.querySelector("[data-filter-category]");
  const serviceFilter = workIndex.querySelector("[data-filter-service]");
  const clearButton = workIndex.querySelector("[data-clear-filters]");
  const shuffleButton = workIndex.querySelector("[data-shuffle-order]");
  const status = workIndex.querySelector("[data-work-status]");
  let shuffleSeed = 0;

  const hash = (value) => {
    let result = 2166136261;
    for (const character of String(value)) {
      result ^= character.charCodeAt(0);
      result = Math.imul(result, 16777619);
    }
    return result >>> 0;
  };

  const tokens = (value) => (value || "").split(/\s+/).filter(Boolean);

  const preview = document.createElement("div");
  preview.className = "rw-work-preview";
  preview.setAttribute("aria-hidden", "true");
  preview.innerHTML = '<img alt=""><span>VIEW PROJECT <b aria-hidden="true">↗</b></span>';
  document.body.appendChild(preview);
  const previewImage = preview.querySelector("img");
  const finePointer = window.matchMedia?.("(hover: hover) and (pointer: fine)").matches;
  const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  let activeCard = null;
  let frameId = 0;
  let lastFrame = 0;
  let previousX = 0;
  let tilt = 0;
  const target = { x: 0, y: 0 };
  const current = { x: 0, y: 0 };

  const frame = (time) => {
    if (!activeCard || !finePointer || reduceMotion) {
      frameId = 0;
      return;
    }
    const delta = lastFrame ? Math.min((time - lastFrame) / 1000, 0.05) : 0.016;
    lastFrame = time;
    const ease = Math.min(1, delta * 7);
    current.x += (target.x - current.x) * ease;
    current.y += (target.y - current.y) * ease;
    const velocity = (target.x - previousX) / Math.max(delta, 0.01);
    tilt = Math.max(-12, Math.min(12, velocity * 0.012));
    previousX = target.x;
    const left = Math.max(16, Math.min(window.innerWidth - 316, current.x + 40));
    const top = Math.max(16, Math.min(window.innerHeight - 396, current.y - 190));
    preview.style.transform = "translate3d(" + left + "px," + top + "px,0) rotate(" + tilt + "deg)";
    frameId = window.requestAnimationFrame(frame);
  };

  const showPreview = (card, event, keyboard = false) => {
    if (!card) return;
    activeCard = card;
    cards.forEach((item) => item.classList.toggle("is-active", item === card));
    workIndex.classList.add("has-active");
    previewImage.src = card.dataset.previewImage || "";
    previewImage.alt = card.dataset.previewAlt || "";
    preview.classList.toggle("is-keyboard", keyboard);
    preview.classList.add("is-visible");
    if (keyboard) {
      preview.style.transform = "";
      return;
    }
    if (!finePointer || !event || event.pointerType === "touch") return;
    target.x = event.clientX;
    target.y = event.clientY;
    if (reduceMotion) {
      const left = Math.max(16, Math.min(window.innerWidth - 316, target.x + 40));
      const top = Math.max(16, Math.min(window.innerHeight - 396, target.y - 190));
      preview.style.transform = "translate3d(" + left + "px," + top + "px,0)";
      return;
    }
    if (!frameId) {
      lastFrame = 0;
      previousX = target.x;
      current.x = target.x;
      current.y = target.y;
      frameId = window.requestAnimationFrame(frame);
    }
  };

  const hidePreview = (card) => {
    if (card && activeCard !== card) return;
    if (card && !card.hidden && card.contains(document.activeElement)) {
      showPreview(card, null, true);
      return;
    }
    activeCard = null;
    cards.forEach((item) => item.classList.remove("is-active"));
    workIndex.classList.remove("has-active");
    preview.classList.remove("is-visible", "is-keyboard");
    if (frameId) window.cancelAnimationFrame(frameId);
    frameId = 0;
    lastFrame = 0;
    tilt = 0;
  };

  if (finePointer) {
    cards.forEach((card) => {
      card.addEventListener("pointerenter", (event) => showPreview(card, event));
      card.addEventListener("pointermove", (event) => {
        if (activeCard !== card || event.pointerType === "touch") return;
        target.x = event.clientX;
        target.y = event.clientY;
        if (!frameId && !reduceMotion) frameId = window.requestAnimationFrame(frame);
      });
      card.addEventListener("pointerleave", () => hidePreview(card));
    });
  }

  cards.forEach((card) => {
    const link = card.querySelector("a[href]");
    link?.addEventListener("click", () => {
      if (!reduceMotion && preview.classList.contains("is-visible")) {
        previewImage.style.viewTransitionName = "rw-project-cover";
      }
    });
    link?.addEventListener("focus", () => showPreview(card, null, true));
    link?.addEventListener("blur", () => hidePreview(card));
  });

  const updateResults = () => {
    const category = categoryFilter?.value || "";
    const service = serviceFilter?.value || "";
    let visibleCount = 0;

    cards.forEach((card) => {
      const categoryMatch = !category || tokens(card.dataset.categories).includes(category);
      const serviceMatch = !service || tokens(card.dataset.services).includes(service);
      card.hidden = !(categoryMatch && serviceMatch);
      if (!card.hidden) visibleCount += 1;
    });

    groups.forEach((group) => {
      group.hidden = !Array.from(group.querySelectorAll("[data-project-card]")).some((card) => !card.hidden);
    });

    if (status) status.textContent = visibleCount + (visibleCount === 1 ? " project shown" : " projects shown");
    if (clearButton) clearButton.hidden = !(category || service);
    if (activeCard?.hidden) hidePreview(activeCard);
  };

  categoryFilter?.addEventListener("change", updateResults);
  serviceFilter?.addEventListener("change", updateResults);

  clearButton?.addEventListener("click", () => {
    if (categoryFilter) categoryFilter.value = "";
    if (serviceFilter) serviceFilter.value = "";
    updateResults();
  });

  shuffleButton?.addEventListener("click", () => {
    shuffleSeed += 1;
    groups.forEach((group) => {
      const grid = group.querySelector("[data-work-grid]");
      if (!grid) return;
      const ordered = Array.from(grid.children).sort((left, right) => {
        const leftScore = hash(shuffleSeed + ":" + left.dataset.projectId);
        const rightScore = hash(shuffleSeed + ":" + right.dataset.projectId);
        return leftScore - rightScore || left.dataset.projectId.localeCompare(right.dataset.projectId);
      });
      ordered.forEach((card) => grid.appendChild(card));
    });
  });

  updateResults();
}
