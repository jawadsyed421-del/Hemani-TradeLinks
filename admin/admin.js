(() => {
  const $ = (id) => document.getElementById(id);
  let data = null;        // working copy of the catalog
  let savedJSON = "";     // last saved version, to detect changes
  const changed = new Set();

  /* ---------- small helpers ---------- */
  function el(tag, attrs = {}, kids = []) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "class") n.className = v;
      else if (k === "text") n.textContent = v;
      else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else if (v !== undefined && v !== null && v !== false) n.setAttribute(k, v === true ? "" : v);
    }
    for (const c of [].concat(kids)) if (c) n.append(c);
    return n;
  }
  const imgSrc = (v) => (/^https:\/\//.test(v) ? v : "/" + v);
  let toastTimer;
  function toast(msg, bad) {
    const t = $("toast");
    t.textContent = msg; t.classList.toggle("bad", !!bad); t.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), bad ? 4500 : 2200);
  }
  async function api(path, method = "GET", body) {
    let res;
    try {
      res = await fetch(path, {
        method, credentials: "same-origin",
        headers: body ? { "Content-Type": "application/json" } : {},
        body: body ? JSON.stringify(body) : undefined,
      });
    } catch (e) {
      throw new Error("Can't reach the admin server. Start it with: node server.js");
    }
    const out = await res.json().catch(() => null);
    if (!out) throw new Error("The admin server isn't running here. Start it with \"node server.js\", then open http://localhost:5500/admin");
    if (res.status === 401 && path !== "/api/login") { showLogin(); throw new Error("Please log in again."); }
    if (!res.ok) throw new Error(out.error || "Something went wrong.");
    return out;
  }
  const slug = (s) => (s || "item").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "item";
  const uniqueId = (base, taken) => { let id = slug(base), i = 2; while (taken.has(id)) id = `${slug(base)}-${i++}`; return id; };

  /* ---------- login ---------- */
  function showLogin() { $("appView").hidden = true; $("loginView").hidden = false; $("user").focus(); }
  async function showApp() {
    $("loginView").hidden = true; $("appView").hidden = false;
    const res = await fetch("/api/catalog", { cache: "no-store" });
    data = await res.json();
    savedJSON = JSON.stringify(data);
    changed.clear();
    fillSectionFilter(); renderList(); renderSections(); updateSaveBar();
  }
  $("loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    $("loginErr").hidden = true;
    try {
      await api("/api/login", "POST", { username: $("user").value.trim(), password: $("pass").value });
      $("pass").value = "";
      await showApp();
    } catch (err) { $("loginErr").textContent = err.message; $("loginErr").hidden = false; }
  });
  $("logoutBtn").addEventListener("click", async () => {
    if (isDirty() && !confirm("You have unsaved changes. Log out anyway?")) return;
    await api("/api/logout", "POST").catch(() => {});
    data = null; showLogin();
  });

  /* ---------- dirty tracking & save ---------- */
  const isDirty = () => data && JSON.stringify(data) !== savedJSON;
  function markChanged(id) { if (id) changed.add(id); updateSaveBar(); const c = document.querySelector(`[data-pid="${CSS.escape(id)}"]`); if (c) c.classList.add("changed"); }
  function updateSaveBar() {
    const d = isDirty();
    $("savebar").classList.toggle("dirty", d);
    $("dirtyMsg").textContent = d ? `Unsaved changes${changed.size ? ` in ${changed.size} item(s)` : ""}` : "All changes saved";
    $("saveBtn").disabled = !d; $("discardBtn").disabled = !d;
  }
  $("saveBtn").addEventListener("click", async () => {
    $("saveBtn").disabled = true;
    try {
      const out = await api("/api/catalog", "PUT", data);
      data.updatedAt = out.updatedAt;
      savedJSON = JSON.stringify(data); changed.clear();
      document.querySelectorAll(".prod.changed").forEach((n) => n.classList.remove("changed"));
      updateSaveBar(); toast("Saved. The shop now shows the new prices.");
    } catch (err) { toast(err.message, true); updateSaveBar(); }
  });
  $("discardBtn").addEventListener("click", () => {
    if (!confirm("Undo all changes since the last save?")) return;
    data = JSON.parse(savedJSON); changed.clear();
    fillSectionFilter(); renderList(); renderSections(); updateSaveBar();
  });
  window.addEventListener("beforeunload", (e) => { if (isDirty()) { e.preventDefault(); e.returnValue = ""; } });

  /* ---------- photo upload (resized in the browser first) ---------- */
  function pickPhoto() {
    return new Promise((resolve) => {
      const f = $("filePick"); f.value = "";
      f.onchange = () => resolve(f.files[0] || null);
      f.click();
    });
  }
  function resize(file, max = 900) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const s = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(img.src);
        resolve(c.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = () => reject(new Error("That file is not a photo."));
      img.src = URL.createObjectURL(file);
    });
  }
  async function uploadInto(obj, key, thumb, pid) {
    const file = await pickPhoto();
    if (!file) return;
    thumb.classList.add("busy");
    try {
      const dataUrl = await resize(file);
      const out = await api("/api/upload", "POST", { dataUrl });
      obj[key] = out.path;
      thumb.style.backgroundImage = `url("${imgSrc(out.path)}")`; thumb.textContent = "";
      markChanged(pid); toast("Photo uploaded. Press Save changes to keep it.");
    } catch (err) { toast(err.message, true); }
    thumb.classList.remove("busy");
  }
  function thumbFor(obj, key, pid) {
    const t = el("button", { class: "thumb", type: "button", title: "Upload / change photo", "aria-label": "Upload or change photo" });
    if (obj[key]) t.style.backgroundImage = `url("${imgSrc(obj[key])}")`; else t.textContent = "+ Photo";
    t.addEventListener("click", () => uploadInto(obj, key, t, pid));
    return t;
  }

  /* ---------- products tab ---------- */
  function fillSectionFilter() {
    const cur = $("secFilter").value;
    $("secFilter").replaceChildren(el("option", { value: "", text: "All sections" }), ...data.sections.map((s) => el("option", { value: s.id, text: s.name.en })));
    $("secFilter").value = data.sections.some((s) => s.id === cur) ? cur : "";
  }

  function input(obj, key, pid, attrs = {}) {
    const i = el("input", { type: "text", ...attrs });
    i.value = obj[key] ?? "";
    i.addEventListener("input", () => { obj[key] = i.value; markChanged(pid); });
    return i;
  }
  function unitSelect(o, pid) {
    const s = el("select", {}, Object.keys(UNITS).map((u) => el("option", { value: u, text: u })));
    if (!UNITS[o.unit]) s.append(el("option", { value: o.unit, text: o.unit }));
    s.value = o.unit;
    s.addEventListener("change", () => { o.unit = s.value; markChanged(pid); });
    return s;
  }

  function optionRow(p, o, idx, card) {
    const price = el("input", { type: "number", min: "0", step: "any", inputmode: "decimal", placeholder: "On WhatsApp" });
    price.value = o.price ?? "";
    price.classList.toggle("empty", o.price == null);
    price.addEventListener("input", () => {
      const v = price.value.trim();
      o.price = v === "" ? null : Math.max(0, Number(v));
      price.classList.toggle("empty", o.price == null);
      markChanged(p.id);
    });
    const step = el("input", { type: "number", min: "0.05", step: "0.05" });
    step.value = o.step;
    step.addEventListener("input", () => { const v = Number(step.value); if (v > 0) { o.step = v; markChanged(p.id); } });

    return el("div", { class: "opt-row" }, [
      thumbFor(o, "img", p.id),
      el("label", { class: "lbl" }, ["Size / type", input(o, "label", p.id, { placeholder: "e.g. 1 kg, Lux" })]),
      el("label", {}, ["Price", el("span", { class: "price-in" }, [price])]),
      el("label", {}, ["Per", unitSelect(o, p.id)]),
      el("label", {}, ["Step", step]),
      el("div", { class: "row-actions" }, [
        el("button", { class: "btn small ghost", type: "button", title: "Move up", text: "↑", disabled: idx === 0, onclick: () => { p.options.splice(idx - 1, 0, p.options.splice(idx, 1)[0]); markChanged(p.id); card.replaceWith(productCard(p)); } }),
        el("button", { class: "btn small ghost danger", type: "button", text: "Remove", disabled: p.options.length === 1,
          onclick: () => { if (confirm(`Remove "${o.label}" from ${p.name.en}?`)) { p.options.splice(idx, 1); markChanged(p.id); card.replaceWith(productCard(p)); } } }),
      ]),
    ]);
  }

  function productCard(p) {
    const card = el("article", { class: "prod" + (changed.has(p.id) ? " changed" : ""), "data-pid": p.id });
    const sec = el("select", {}, data.sections.map((s) => el("option", { value: s.id, text: s.name.en })));
    sec.value = p.cat;
    sec.addEventListener("change", () => { p.cat = sec.value; markChanged(p.id); });
    card.append(
      el("div", { class: "prod-top" }, [
        el("label", { class: "en" }, ["Name (English)", input(p.name, "en", p.id)]),
        el("label", {}, ["हिंदी", input(p.name, "hi", p.id)]),
        el("label", {}, ["ગુજરાતી", input(p.name, "gu", p.id)]),
        el("label", {}, ["Section", sec]),
        el("label", {}, ["Icon", input(p, "emoji", p.id, { maxlength: "4", title: "Shown when there is no photo" })]),
      ]),
      el("div", { class: "opts" }, p.options.map((o, i) => optionRow(p, o, i, card))),
      el("div", { class: "prod-foot" }, [
        el("button", { class: "btn small ghost", type: "button", text: "+ Add size / type",
          onclick: () => { const last = p.options[p.options.length - 1]; p.options.push({ label: "", price: null, unit: last.unit, step: last.step, img: "" }); markChanged(p.id); const n = productCard(p); card.replaceWith(n); n.querySelectorAll(".lbl input")[p.options.length - 1].focus(); } }),
        el("button", { class: "btn small ghost danger", type: "button", text: "Delete product",
          onclick: () => { if (confirm(`Delete "${p.name.en}" from the shop?`)) { data.products.splice(data.products.indexOf(p), 1); changed.add(p.id); updateSaveBar(); renderList(); } } }),
      ]),
    );
    return card;
  }

  function renderList() {
    const q = $("q").value.trim().toLowerCase();
    const f = $("secFilter").value;
    const noPrice = $("noPrice").checked;
    const match = (p) => (!f || p.cat === f) &&
      (!q || Object.values(p.name).some((n) => n.toLowerCase().includes(q)) || p.options.some((o) => o.label.toLowerCase().includes(q))) &&
      (!noPrice || p.options.some((o) => o.price == null));
    const out = [];
    for (const s of data.sections) {
      const items = data.products.filter((p) => p.cat === s.id && match(p));
      if (!items.length) continue;
      out.push(el("h2", { class: "sec-head" }, [s.name.en, el("span", { text: String(items.length) })]), ...items.map(productCard));
    }
    if (!out.length) out.push(el("p", { class: "hint", text: "No products match." }));
    $("list").replaceChildren(...out);
  }
  ["q", "secFilter", "noPrice"].forEach((id) => $(id).addEventListener("input", renderList));

  $("addProduct").addEventListener("click", () => {
    const name = prompt("New product name (English):");
    if (!name || !name.trim()) return;
    const cat = $("secFilter").value || data.sections[0].id;
    const p = { id: uniqueId(name, new Set(data.products.map((x) => x.id))), cat, emoji: "🛒",
      name: { en: name.trim(), hi: "", gu: "" }, options: [{ label: "1 piece", price: null, unit: "piece", step: 1, img: "" }] };
    data.products.push(p); changed.add(p.id);
    $("q").value = ""; $("noPrice").checked = false; $("secFilter").value = cat;
    renderList(); updateSaveBar();
    const c = document.querySelector(`[data-pid="${CSS.escape(p.id)}"]`);
    if (c) { c.scrollIntoView({ behavior: "smooth", block: "center" }); c.querySelectorAll(".prod-top input")[1].focus(); }
    toast("Added. Fill in Hindi/Gujarati names, price and photo, then Save.");
  });

  /* ---------- sections tab ---------- */
  function renderSections() {
    $("secList").replaceChildren(...data.sections.map((s, i) => {
      const count = data.products.filter((p) => p.cat === s.id).length;
      return el("div", { class: "sec-card" }, [
        thumbFor(s, "img", "section:" + s.id),
        el("div", { class: "fields" }, [
          input(s.name, "en", "section:" + s.id, { "aria-label": "English name", placeholder: "English" }),
          input(s.name, "hi", "section:" + s.id, { "aria-label": "Hindi name", placeholder: "हिंदी" }),
          input(s.name, "gu", "section:" + s.id, { "aria-label": "Gujarati name", placeholder: "ગુજરાતી" }),
          el("div", { class: "meta" }, [
            el("span", { text: `${count} product(s)` }),
            el("span", {}, [
              el("button", { class: "btn small ghost", type: "button", text: "↑", title: "Move up", disabled: i === 0,
                onclick: () => { data.sections.splice(i - 1, 0, data.sections.splice(i, 1)[0]); markChanged("sections"); renderSections(); fillSectionFilter(); renderList(); } }),
              " ",
              el("button", { class: "btn small ghost danger", type: "button", text: "Delete", disabled: count > 0, title: count ? "Move or delete its products first" : "",
                onclick: () => { if (confirm(`Delete section "${s.name.en}"?`)) { data.sections.splice(i, 1); markChanged("sections"); renderSections(); fillSectionFilter(); renderList(); } } }),
            ]),
          ]),
        ]),
      ]);
    }));
  }
  $("addSection").addEventListener("click", () => {
    const name = prompt("New section name (English):");
    if (!name || !name.trim()) return;
    data.sections.push({ id: uniqueId(name, new Set(data.sections.map((s) => s.id))), img: "", name: { en: name.trim(), hi: "", gu: "" } });
    markChanged("sections"); renderSections(); fillSectionFilter();
    toast("Section added. Add its photo and names, then Save.");
  });

  /* ---------- tabs ---------- */
  document.querySelectorAll(".tab").forEach((b) => b.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((x) => x.classList.toggle("on", x === b));
    $("tab-products").hidden = b.dataset.tab !== "products";
    $("tab-sections").hidden = b.dataset.tab !== "sections";
    if (b.dataset.tab === "products") { fillSectionFilter(); renderList(); }
  }));

  /* ---------- start ---------- */
  fetch("/api/me", { credentials: "same-origin" }).then((r) => r.json())
    .then((m) => (m.loggedIn ? showApp() : showLogin()))
    .catch(showLogin);
})();
