(() => {
  const isAdmin = new URLSearchParams(window.location.search).get("admin") === "1";
  const storageKey = "schedule-page-draft";

  const els = {
    heroImg: document.getElementById("schedule-hero-image"),
    title: document.getElementById("schedule-title"),
    subtitle: document.getElementById("schedule-subtitle"),
    section1Title: document.getElementById("schedule-section1-title"),
    section1Body: document.getElementById("schedule-section1-body"),
    section3Title: document.getElementById("schedule-section3-title"),
    section3Body: document.getElementById("schedule-section3-body"),
    section3Cta: document.getElementById("schedule-section3-cta"),
    spotlightsContainer: document.querySelector("#two.spotlights"),
    bar: document.getElementById("edit-bar"),
    toggle: document.getElementById("edit-toggle"),
    save: document.getElementById("edit-save"),
    cancel: document.getElementById("edit-cancel"),
    status: document.getElementById("edit-status"),
    fileInput: document.getElementById("edit-file-input")
  };

  const deepClone = (obj) => JSON.parse(JSON.stringify(obj));

  const readSpotlightsFromDOM = () => {
    if (!els.spotlightsContainer) return [];
    const sections = Array.from(els.spotlightsContainer.querySelectorAll(":scope > section"));
    return sections.map((section) => {
      const img = section.querySelector("img");
      const title = section.querySelector("h3");
      const body = section.querySelector("p");
      const btn = section.querySelector(".actions a");
      return {
        image: img?.getAttribute("src") || "",
        title: title?.textContent?.trim() || "",
        body: body?.textContent?.trim() || "",
        linkHref: btn?.getAttribute("href") || "#",
        linkText: btn?.textContent?.trim() || "Learn more"
      };
    });
  };

  const collectStateFromDOM = () => ({
    banner: {
      image: els.heroImg?.getAttribute("src") || "",
      title: els.title?.textContent?.trim() || "",
      subtitle: els.subtitle?.textContent?.trim() || ""
    },
    overview: {
      title: els.section1Title?.textContent?.trim() || "",
      body: els.section1Body?.textContent?.trim() || ""
    },
    spotlights: readSpotlightsFromDOM(),
    closing: {
      title: els.section3Title?.textContent?.trim() || "",
      body: els.section3Body?.textContent?.trim() || "",
      ctaText: els.section3Cta?.textContent?.trim() || "",
      ctaHref: els.section3Cta?.getAttribute("href") || "#"
    }
  });

  const loadDraft = () => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  };

  const persistDraft = (data) => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(data));
    } catch (e) {
      console.warn("저장 실패 (localStorage)", e);
    }
  };

  let liveState = loadDraft() || collectStateFromDOM();
  let draftState = deepClone(liveState);
  let editing = false;

  const setText = (el, text) => {
    if (el) el.textContent = text || "";
  };

  const pickImageFile = (onLoad) => {
    if (!els.fileInput) return;
    els.fileInput.value = "";
    els.fileInput.onchange = () => {
      const file = els.fileInput.files && els.fileInput.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result;
        if (typeof result === "string") onLoad(result);
      };
      reader.readAsDataURL(file);
    };
    els.fileInput.click();
  };

  const makeSpotlightCard = (item, idx, editingMode) => {
    const section = document.createElement("section");
    section.dataset.spotlightIndex = idx;
    section.className = "spotlight-card";

    const imgWrap = document.createElement("span");
    imgWrap.className = "image";
    const img = document.createElement("img");
    img.src = item.image || "";
    img.alt = item.title || "";
    img.dataset.position = "center center";
    if (editingMode) {
      img.style.cursor = "pointer";
      img.onclick = () =>
        pickImageFile((src) => {
          draftState.spotlights[idx].image = src;
          render(true);
        });
    }
    imgWrap.appendChild(img);
    section.appendChild(imgWrap);

    const content = document.createElement("div");
    content.className = "content";
    const inner = document.createElement("div");
    inner.className = "inner";

    const header = document.createElement("header");
    header.className = "major";
    const h3 = document.createElement("h3");
    h3.textContent = item.title || "";
    h3.contentEditable = editingMode ? "true" : "false";
    if (editingMode) h3.oninput = () => (draftState.spotlights[idx].title = h3.textContent.trim());
    header.appendChild(h3);
    inner.appendChild(header);

    const p = document.createElement("p");
    p.textContent = item.body || "";
    p.contentEditable = editingMode ? "true" : "false";
    if (editingMode) p.oninput = () => (draftState.spotlights[idx].body = p.textContent.trim());
    inner.appendChild(p);

    const actions = document.createElement("ul");
    actions.className = "actions";
    const li = document.createElement("li");
    const btn = document.createElement("a");
    btn.className = "button";
    btn.href = item.linkHref || "#";
    btn.textContent = item.linkText || "Learn more";
    if (editingMode) {
      btn.style.pointerEvents = "none";
      btn.onclick = (e) => {
        e.preventDefault();
        const text = window.prompt("버튼 문구", draftState.spotlights[idx].linkText || btn.textContent);
        if (text !== null) draftState.spotlights[idx].linkText = text;
        const href = window.prompt("버튼 링크", draftState.spotlights[idx].linkHref || btn.href);
        if (href !== null) draftState.spotlights[idx].linkHref = href;
        render(true);
      };
    }
    li.appendChild(btn);
    actions.appendChild(li);
    inner.appendChild(actions);

    content.appendChild(inner);
    section.appendChild(content);

    if (editingMode) {
      const controls = document.createElement("div");
      controls.className = "edit-spotlight-controls";

      const imgBtn = document.createElement("button");
      imgBtn.type = "button";
      imgBtn.textContent = "이미지";
      imgBtn.onclick = () =>
        pickImageFile((src) => {
          draftState.spotlights[idx].image = src;
          render(true);
        });

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.textContent = "삭제";
      delBtn.onclick = () => {
        draftState.spotlights.splice(idx, 1);
        render(true);
      };

      controls.appendChild(imgBtn);
      controls.appendChild(delBtn);
      section.appendChild(controls);
    }

    return section;
  };

  const renderSpotlights = (editingMode) => {
    if (!els.spotlightsContainer) return;
    els.spotlightsContainer.innerHTML = "";
    draftState.spotlights.forEach((item, idx) => {
      els.spotlightsContainer.appendChild(makeSpotlightCard(item, idx, editingMode));
    });
    if (editingMode) {
      const addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.className = "add-card";
      addBtn.textContent = "+ 카드 추가";
      addBtn.onclick = () => {
        draftState.spotlights.push({
          image: "images/pic08.jpg",
          title: "새 카드",
          body: "설명을 입력하세요.",
          linkHref: "#",
          linkText: "Learn more"
        });
        render(true);
      };
      els.spotlightsContainer.appendChild(addBtn);
    }
  };

  const renderBanner = (editingMode) => {
    if (els.heroImg) {
      els.heroImg.src = draftState.banner.image || els.heroImg.src;
      if (editingMode) {
        els.heroImg.style.cursor = "pointer";
        els.heroImg.onclick = () =>
          pickImageFile((src) => {
            draftState.banner.image = src;
            render(true);
          });
      } else {
        els.heroImg.onclick = null;
      }
    }
    if (els.title) {
      els.title.textContent = draftState.banner.title || "";
      els.title.contentEditable = editingMode ? "true" : "false";
      if (editingMode) els.title.oninput = () => (draftState.banner.title = els.title.textContent.trim());
    }
    if (els.subtitle) {
      els.subtitle.textContent = draftState.banner.subtitle || "";
      els.subtitle.contentEditable = editingMode ? "true" : "false";
      if (editingMode) els.subtitle.oninput = () => (draftState.banner.subtitle = els.subtitle.textContent.trim());
    }
  };

  const renderSectionOne = (editingMode) => {
    if (els.section1Title) {
      els.section1Title.textContent = draftState.overview.title || "";
      els.section1Title.contentEditable = editingMode ? "true" : "false";
      if (editingMode) els.section1Title.oninput = () => (draftState.overview.title = els.section1Title.textContent.trim());
    }
    if (els.section1Body) {
      els.section1Body.textContent = draftState.overview.body || "";
      els.section1Body.contentEditable = editingMode ? "true" : "false";
      if (editingMode) els.section1Body.oninput = () => (draftState.overview.body = els.section1Body.textContent.trim());
    }
  };

  const renderSectionThree = (editingMode) => {
    if (els.section3Title) {
      setText(els.section3Title, draftState.closing.title);
      els.section3Title.contentEditable = editingMode ? "true" : "false";
      if (editingMode) els.section3Title.oninput = () => (draftState.closing.title = els.section3Title.textContent.trim());
    }
    if (els.section3Body) {
      setText(els.section3Body, draftState.closing.body);
      els.section3Body.contentEditable = editingMode ? "true" : "false";
      if (editingMode) els.section3Body.oninput = () => (draftState.closing.body = els.section3Body.textContent.trim());
    }
    if (els.section3Cta) {
      els.section3Cta.textContent = draftState.closing.ctaText || "Learn more";
      els.section3Cta.href = draftState.closing.ctaHref || "#";
      els.section3Cta.contentEditable = editingMode ? "true" : "false";
      if (editingMode) {
        els.section3Cta.onclick = (e) => {
          e.preventDefault();
          const text = window.prompt("버튼 문구", draftState.closing.ctaText || "");
          if (text !== null) draftState.closing.ctaText = text;
          const href = window.prompt("버튼 링크", draftState.closing.ctaHref || "#");
          if (href !== null) draftState.closing.ctaHref = href;
          render(true);
        };
      } else {
        els.section3Cta.onclick = null;
      }
    }
  };

  const render = (editingMode) => {
    renderBanner(editingMode);
    renderSectionOne(editingMode);
    renderSpotlights(editingMode);
    renderSectionThree(editingMode);
    document.body.classList.toggle("editing", editingMode);
  };

  const updateButtons = () => {
    if (!els.bar) return;
    els.bar.style.display = isAdmin ? "flex" : "none";
    if (els.toggle) els.toggle.textContent = editing ? "편집 중" : "편집";
    if (els.save) els.save.style.display = editing ? "inline-block" : "none";
    if (els.cancel) els.cancel.style.display = editing ? "inline-block" : "none";
  };

  if (els.status) els.status.textContent = isAdmin ? "관리자" : "사용자";

  render(false);
  updateButtons();

  if (!isAdmin || !els.bar) return;

  const startEdit = () => {
    draftState = deepClone(liveState);
    editing = true;
    render(true);
    updateButtons();
  };

  const saveEdit = () => {
    liveState = deepClone(draftState);
    persistDraft(liveState);
    console.info("저장된 데이터 (백엔드 연동 전):", liveState);
    editing = false;
    render(false);
    updateButtons();
    window.alert("로컬에 저장되었습니다. (백엔드 연결 전)");
  };

  const cancelEdit = () => {
    draftState = deepClone(liveState);
    editing = false;
    render(false);
    updateButtons();
  };

  if (els.toggle) els.toggle.addEventListener("click", startEdit);
  if (els.save) els.save.addEventListener("click", saveEdit);
  if (els.cancel) els.cancel.addEventListener("click", cancelEdit);
})();
