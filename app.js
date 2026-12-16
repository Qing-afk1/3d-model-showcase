/* 资产数据 + 视窗控制。无框架，直接操作 model-viewer 的公开属性。 */

const ASSETS = [
  {
    no: "01",
    name: "紫电短刀",
    en: "PLASMA BLADE",
    type: "武器 · 单体",
    src: "assets/blade.glb",
    orbit: "20deg 58deg 104%",
    fov: "32deg",
    badge: "GLB · DRACO · PBR",
    stats: [
      ["三角面", "59 999", "60 k"],
      ["贴图", "2048² × 4", "PBR"],
      ["文件", "1.63 MB", "GLB"],
      ["处理", "原始 200 万面塌陷至 6 万；PCA 摆正长轴；4K 贴图重采样至 2K；单位归一到米"]
    ]
  },
  {
    no: "02",
    name: "2B · 白裙",
    en: "CHARACTER 2B",
    type: "角色 · 全身姿态",
    src: "assets/girl-2b.glb",
    orbit: "8deg 80deg 100%",
    fov: "32deg",
    badge: "GLB · 220 K TRIS",
    stats: [
      ["三角面", "220 000", "200 万 → 22 万"],
      ["贴图", "2048² × 3", "PBR"],
      ["文件", "2.80 MB", "GLB"],
      ["处理", "单网格 199 万面按目标面数等比塌陷，UV 与材质槽保留，贴图统一降采样"]
    ]
  },
  {
    no: "03",
    name: "校服 · 设定稿",
    en: "CHARACTER STUDY",
    type: "概念 · 待导出",
    poster: "renders/concept-student.png",
    badge: "CONCEPT · 模型未归档",
    stats: [
      ["状态", "概念稿", "仅预览帧"],
      ["来源", "AI 生成", "全身姿态"],
      ["文件", "—", "待补 GLB"],
      ["处理", "该模型尚未从生成端导出，此位预留交互槽，源文件补齐后直接替换"]
    ]
  },
  {
    no: "04",
    name: "头像研习",
    en: "HEAD STUDY",
    type: "头部 · 半身像",
    src: "assets/bust.glb",
    orbit: "16deg 76deg 100%",
    fov: "30deg",
    badge: "GLB · 200 K TRIS",
    stats: [
      ["三角面", "200 000", "200 万 → 20 万"],
      ["贴图", "2048² × 3", "PBR"],
      ["文件", "1.11 MB", "GLB"],
      ["处理", "以面部曲率为优先的塌陷，眼周与鼻翼未做额外简化"]
    ]
  },
  {
    no: "05",
    name: "小乔 · 金瞳复原",
    en: "XIAO QIAO",
    type: "角色 · 贴图复原",
    src: "assets/xiaoqiao.glb",
    orbit: "0deg 82deg 100%",
    fov: "32deg",
    badge: "GLB · 240 K TRIS",
    stats: [
      ["三角面", "240 000", "199 万 → 24 万"],
      ["贴图", "2048² × 3", "PBR"],
      ["文件", "1.83 MB", "GLB · Draco"],
      ["处理", "脸部照参考插画三维重投影：金瞳、笑容、暖肤；脸部法线与粗糙度重制；全身塌陷至 24 万面"]
    ]
  }
];

let current = 0;

function boot() {
  const list = document.getElementById("list");
  const spec = document.getElementById("spec");
  const viewer = document.getElementById("viewer");
  const badge = document.getElementById("badge");
  const loadbar = document.getElementById("loadbar");
  const resetBtn = document.getElementById("reset");
  const spinBtn = document.getElementById("spin");
  const stage = document.querySelector(".stage");

  let posterEl = null;

  function ensurePoster() {
    if (posterEl) return posterEl;
    posterEl = document.createElement("img");
    posterEl.alt = "概念设定稿";
    posterEl.style.cssText =
      "position:absolute;inset:0;width:100%;height:100%;object-fit:contain;padding:6% 10%;display:none;z-index:1;";
    stage.insertBefore(posterEl, loadbar);
    return posterEl;
  }

  function buildList() {
    ASSETS.forEach((a, i) => {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.className = "asset";
      btn.type = "button";
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", i === 0 ? "true" : "false");
      btn.innerHTML =
        '<span class="no">' + a.no + "</span>" +
        '<span class="body">' +
        '<span class="name">' + a.name + "</span>" +
        '<span class="meta">' + a.type + "　<b>" + a.stats[0][1] + "</b></span>" +
        "</span>";
      btn.addEventListener("click", () => select(i));
      li.appendChild(btn);
      list.appendChild(li);
    });
  }

  function buildSpec(a) {
    spec.innerHTML = a.stats
      .map(([k, v, unit], i) => {
        const isNote = i === a.stats.length - 1;
        return (
          '<div class="cell' + (isNote ? " note" : "") + '">' +
          '<div class="k">' + k + "</div>" +
          '<div class="v">' + v + (unit ? "<em>" + unit + "</em>" : "") + "</div>" +
          "</div>"
        );
      })
      .join("");
  }

  function select(i) {
    current = i;
    const a = ASSETS[i];

    if (history.replaceState) history.replaceState(null, "", "#" + i);

    [...list.querySelectorAll(".asset")].forEach((el, idx) =>
      el.setAttribute("aria-selected", idx === i ? "true" : "false")
    );

    badge.textContent = a.badge;
    buildSpec(a);

    const poster = ensurePoster();

    if (a.poster) {
      viewer.style.display = "none";
      poster.style.display = "block";
      poster.src = a.poster;
      loadbar.style.opacity = "0";
      return;
    }

    poster.style.display = "none";
    viewer.style.display = "";
    loadbar.style.opacity = "1";
    loadbar.style.width = "0%";
    viewer.classList.remove("ready");

    viewer.cameraOrbit = a.orbit;
    viewer.fieldOfView = a.fov;
    viewer.src = a.src;
  }

  viewer.addEventListener("progress", (e) => {
    const p = e.detail.totalProgress || 0;
    loadbar.style.width = Math.max(4, p * 100) + "%";
  });

  viewer.addEventListener("load", () => {
    loadbar.style.width = "100%";
    window.setTimeout(() => (loadbar.style.opacity = "0"), 320);
    viewer.classList.add("ready");
  });

  viewer.addEventListener("error", (e) => {
    console.error("model-viewer error", e.detail);
    badge.textContent = "加载失败 · 见控制台";
  });

  resetBtn.addEventListener("click", () => {
    const a = ASSETS[current];
    if (a.poster) return;
    viewer.cameraOrbit = a.orbit;
    viewer.fieldOfView = a.fov;
  });

  spinBtn.addEventListener("click", () => {
    const on = spinBtn.getAttribute("aria-pressed") === "true";
    spinBtn.setAttribute("aria-pressed", on ? "false" : "true");
    viewer.toggleAttribute("auto-rotate", !on);
    viewer.setAttribute("auto-rotate-delay", "0");
    spinBtn.setAttribute("aria-pressed", String(!on));
  });

  buildList();
  const start = parseInt((location.hash || "#0").slice(1), 10);
  select(Number.isFinite(start) && start >= 0 && start < ASSETS.length ? start : 0);
}

if (customElements.get("model-viewer")) {
  boot();
} else {
  customElements.whenDefined("model-viewer").then(boot);
}