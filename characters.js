/**
 * HIBESTIE — Semi-Realistic Transparent Character Layer
 *
 * 1) Automatically uses transparent PNG cutouts in characters/*.png when present
 *    (works with realistic AI cutouts OR real cutout photos of Ponmani & Appu!).
 * 2) Falls back seamlessly to richly shaded, realistically proportioned painted SVG
 *    characters (natural adult/teen proportions, almond eyes with iris & lashes,
 *    sculpted lips, nose bridge, flowing hair strands, SMALL realistic tiffin box!).
 */

(function () {
  let uidCounter = 0;
  const uid = (p) => `${p}-${++uidCounter}`;

  const SKIN = {
    ponmani: {
      base: "#9E6A4E",
      light: "#BC8668",
      mid: "#8B583E",
      deep: "#663D2A",
      blush: "rgba(218, 108, 114, 0.25)",
      hair: "#17121E",
      hairMid: "#2E233F",
      hairShine: "#6A568C",
      lipTop: "#8A4348",
      lipBot: "#B46269",
      iris: "#2B1914"
    },
    appu: {
      base: "#F2CEB8",
      light: "#FCE5D7",
      mid: "#E2B298",
      deep: "#C48E76",
      blush: "rgba(232, 128, 146, 0.28)",
      hair: "#1E1728",
      hairMid: "#3B2E4E",
      hairShine: "#7B68A0",
      lipTop: "#B85B68",
      lipBot: "#DC7E8C",
      iris: "#33221C"
    }
  };

  const OUTFIT = {
    schoolBlue: { top: "#B7D6F5", bottom: "#24365E", shade: "#182542", trim: "#FFFFFF", type: "pinafore" },
    schoolPlum: { top: "#F2E9DF", bottom: "#5B294E", shade: "#3E1B36", trim: "#FFFFFF", type: "vest" },
    collegeCS: { top: "#6CB2E8", bottom: "#1E3254", shade: "#3F86BF", trim: "#E0F2FE", type: "kurti", lanyard: "#38BDF8" },
    collegeIT: { top: "#B494F0", bottom: "#2D2152", shade: "#8A66D6", trim: "#F5F3FF", type: "kurti", lanyard: "#C084FC" },
    homeCardigan: { top: "#A48CF2", bottom: "#2C244A", shade: "#755CC9", trim: "#F5F3FF", type: "cardigan" },
    workBlazer: { top: "#EAE1D7", bottom: "#2B3759", shade: "#C9BEB3", trim: "#93C5FD", type: "blazer" }
  };

  function realisticEye(cx, cy, s, p, dir = 1) {
    // Almond-shaped eye with crease, lashes, iris ring & double catchlight
    return `
      <g>
        <!-- Soft eyelid crease -->
        <path d="M${cx - 12 * s} ${cy - 6.5 * s} Q${cx} ${cy - 12.5 * s} ${cx + 12 * s} ${cy - 6.5 * s}" fill="none" stroke="${p.deep}" stroke-width="${1.2 * s}" opacity="0.55" stroke-linecap="round"/>
        <!-- Sclera -->
        <path d="M${cx - 11.5 * s} ${cy + 1 * s} Q${cx} ${cy - 9.5 * s} ${cx + 11.5 * s} ${cy + 1 * s} Q${cx} ${cy + 7.5 * s} ${cx - 11.5 * s} ${cy + 1 * s}Z" fill="#FAF7F5"/>
        <!-- Iris -->
        <circle cx="${cx + dir * 0.6 * s}" cy="${cy - 0.2 * s}" r="${5.8 * s}" fill="${p.iris}"/>
        <circle cx="${cx + dir * 0.6 * s}" cy="${cy - 0.2 * s}" r="${3.1 * s}" fill="#0B070F"/>
        <!-- Catchlights -->
        <circle cx="${cx - 1.8 * s}" cy="${cy - 2.6 * s}" r="${1.8 * s}" fill="#FFFFFF"/>
        <circle cx="${cx + 2.4 * s}" cy="${cy + 1.8 * s}" r="${0.95 * s}" fill="rgba(255,255,255,0.75)"/>
        <!-- Upper lash line -->
        <path d="M${cx - 12.5 * s} ${cy + 1.2 * s} Q${cx} ${cy - 10 * s} ${cx + 13 * s} ${cy + 0.5 * s}" fill="none" stroke="#130E1A" stroke-width="${2.3 * s}" stroke-linecap="round"/>
        <!-- Delicate lower lash shadow -->
        <path d="M${cx - 8 * s} ${cy + 4.8 * s} Q${cx} ${cy + 7.2 * s} ${cx + 8 * s} ${cy + 4.8 * s}" fill="none" stroke="${p.deep}" stroke-width="${0.9 * s}" opacity="0.45"/>
      </g>`;
  }

  function renderCompactTiffin(x, y) {
    // Small, realistically proportioned round 2-tier stainless steel tiffin box
    return `
      <g class="small-tiffin" transform="translate(${x}, ${y})">
        <path d="M-7 -8 Q0 -19 7 -8" fill="none" stroke="#CBD5E1" stroke-width="1.6"/>
        <rect x="-10" y="-8" width="20" height="20" rx="4" fill="url(#tiffinReal)" stroke="#475569" stroke-width="0.9"/>
        <line x1="-10" y1="2" x2="10" y2="2" stroke="#475569" stroke-width="0.9"/>
        <rect x="-11" y="-9.5" width="22" height="3" rx="1.5" fill="#E2E8F0"/>
      </g>`;
  }

  function buildRealisticSVG(who, sceneId) {
    const p = SKIN[who] || SKIN.ponmani;
    const isSchool = sceneId === "std6" || sceneId === "std7" || sceneId === "std8to10";
    const isCollege = sceneId === "college" || sceneId === "finale";
    const isWork = sceneId === "work" || sceneId === "std11to12";
    const key =
      who === "ponmani"
        ? sceneId === "std7"
          ? "schoolBlue"
          : isSchool
          ? "schoolBlue"
          : isCollege
          ? "collegeCS"
          : "homeCardigan"
        : sceneId === "std7"
        ? "schoolPlum"
        : isSchool
        ? "schoolBlue"
        : isCollege
        ? "collegeIT"
        : "workBlazer";

    const o = OUTFIT[key] || OUTFIT.collegeCS;
    const g = uid(who);
    const hasTiffin = (sceneId === "std8to10" && who === "ponmani") || (sceneId === "college" && who === "ponmani");
    const hasPhone = sceneId === "std11to12" || (sceneId === "work" && who === "ponmani");
    const rimColor = who === "ponmani" ? "#93C5FD" : "#E9D5FF";

    // Hair silhouettes (realistic layered waves for Ponmani; feathered chin/shoulder bob for Appu)
    const hairBack =
      who === "ponmani"
        ? isSchool
          ? `<path d="M88 68 C74 114 78 164 90 198 C108 208 168 208 186 198 C198 164 202 114 188 68 Z" fill="url(#${g}-hair)"/>
             <!-- Realistic thick braid draping gently -->
             <path d="M96 150 C88 182 86 218 96 254 C104 252 110 236 112 204 Z" fill="url(#${g}-hair)"/>
             <path d="M88 238 Q97 244 106 238 Q101 250 96 252 Z" fill="#7DD3FC"/>`
          : `<path d="M82 68 C60 112 58 178 68 248 C78 278 106 290 138 288 C170 290 198 278 208 248 C218 178 216 112 194 68 Z" fill="url(#${g}-hair)"/>
             <path d="M74 150 Q66 206 80 258" fill="none" stroke="${p.hairShine}" stroke-width="3" opacity="0.4" stroke-linecap="round"/>
             <path d="M202 150 Q210 206 196 258" fill="none" stroke="${p.hairShine}" stroke-width="3" opacity="0.34" stroke-linecap="round"/>`
        : `<path d="M86 68 C74 108 74 150 86 178 C104 186 172 186 190 178 C202 150 202 108 190 68 Z" fill="url(#${g}-hair)"/>
           <path d="M90 128 Q84 154 94 170" fill="none" stroke="${p.hairShine}" stroke-width="2.5" opacity="0.42" stroke-linecap="round"/>`;

    const hairFront =
      who === "ponmani"
        ? `<path d="M88 98 C86 50 114 32 138 32 C162 32 190 50 188 98 C180 70 162 56 138 54 C114 56 96 70 88 98 Z" fill="url(#${g}-hair)"/>
           <path d="M90 82 C104 60 122 52 138 54 C122 68 106 90 96 122 Z" fill="url(#${g}-hair)"/>
           <path d="M186 82 C172 60 154 52 138 54 C154 68 170 90 180 122 Z" fill="url(#${g}-hair)"/>
           <path d="M108 46 Q138 34 168 46" fill="none" stroke="${p.hairShine}" stroke-width="2.2" opacity="0.58" stroke-linecap="round"/>`
        : `<path d="M86 98 C84 48 112 32 138 32 C164 32 192 48 190 98 C182 72 168 58 144 56 L132 76 L122 58 C104 64 94 78 86 98 Z" fill="url(#${g}-hair)"/>
           <path d="M88 86 C82 118 82 150 94 172 C98 152 96 122 98 92 Z" fill="url(#${g}-hair)"/>
           <path d="M188 86 C194 118 194 150 182 172 C178 152 180 122 178 92 Z" fill="url(#${g}-hair)"/>
           <path d="M110 46 Q140 35 168 48" fill="none" stroke="${p.hairShine}" stroke-width="2.2" opacity="0.55" stroke-linecap="round"/>
           <rect x="166" y="72" width="14" height="4" rx="2" fill="#F9A8D4" transform="rotate(-14 173 74)"/>`;

    // Natural graceful shoulder/torso silhouette
    const torso =
      o.type === "blazer"
        ? `<path d="M84 206 C92 186 116 178 138 178 C160 178 184 186 192 206 L204 348 L72 348 Z" fill="url(#${g}-top)"/>
           <path d="M118 178 L158 178 L148 292 L128 292 Z" fill="#93C5FD"/>
           <path d="M114 178 L138 256 L104 226 Z" fill="${o.shade}"/>
           <path d="M162 178 L138 256 L172 226 Z" fill="${o.shade}"/>`
        : o.type === "kurti"
        ? `<path d="M88 206 C96 186 118 178 138 178 C158 178 180 186 188 206 L208 358 Q138 370 68 358 Z" fill="url(#${g}-top)"/>
           <path d="M126 178 Q138 196 150 178" fill="${p.mid}"/>
           <line x1="138" y1="194" x2="138" y2="232" stroke="${o.trim}" stroke-width="1.6" opacity="0.8"/>
           ${o.lanyard ? `<path d="M118 178 L138 242 L158 178" fill="none" stroke="${o.lanyard}" stroke-width="3"/><rect x="130" y="242" width="16" height="22" rx="3" fill="#F8FAFC" stroke="#94A3B8" stroke-width="1"/><rect x="133" y="246" width="10" height="8" rx="1" fill="${o.lanyard}" opacity="0.7"/>` : ""}`
        : o.type === "cardigan"
        ? `<path d="M84 206 C92 186 116 178 138 178 C160 178 184 186 192 206 L204 352 L72 352 Z" fill="url(#${g}-top)"/>
           <path d="M122 178 L154 178 L150 352 L126 352 Z" fill="#F5F3FF" opacity="0.9"/>`
        : `<path d="M88 204 C98 186 118 178 138 178 C158 178 178 186 188 204 L204 350 Q138 362 72 350 Z" fill="${o.bottom}"/>
           <path d="M90 202 C98 185 118 178 138 178 C158 178 178 185 186 202 L182 238 L94 238 Z" fill="${o.top}"/>
           <path d="M114 178 L138 200 L162 178" fill="${o.trim}" stroke="rgba(15,23,42,0.18)" stroke-width="1"/>
           ${o.type === "vest" ? `<path d="M96 192 L138 214 L180 192 L182 246 L94 246 Z" fill="${o.bottom}" opacity="0.92"/>` : ""}`;

    return `
      <svg viewBox="0 0 276 420" xmlns="http://www.w3.org/2000/svg" class="char-svg" aria-hidden="true">
        <defs>
          <linearGradient id="${g}-hair" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${p.hairMid}"/>
            <stop offset="45%" stop-color="${p.hair}"/>
            <stop offset="100%" stop-color="#0B0712"/>
          </linearGradient>
          <linearGradient id="${g}-skin" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="${p.light}"/>
            <stop offset="68%" stop-color="${p.base}"/>
            <stop offset="100%" stop-color="${p.mid}"/>
          </linearGradient>
          <linearGradient id="${g}-top" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${o.top}"/>
            <stop offset="100%" stop-color="${o.shade}"/>
          </linearGradient>
          <linearGradient id="tiffinReal" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#94A3B8"/>
            <stop offset="42%" stop-color="#F1F5F9"/>
            <stop offset="100%" stop-color="#64748B"/>
          </linearGradient>
          <filter id="${g}-rim" x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow dx="0" dy="0" stdDeviation="8" flood-color="${rimColor}" flood-opacity="0.28"/>
          </filter>
        </defs>

        <g class="char-breathe" filter="url(#${g}-rim)">
          <g class="char-hair-sway">${hairBack}</g>

          <!-- Realistic Arms & Hands -->
          <path d="M88 206 C68 242 64 282 78 320" fill="none" stroke="url(#${g}-top)" stroke-width="24" stroke-linecap="round"/>
          <path d="M188 206 C208 242 210 282 196 320" fill="none" stroke="url(#${g}-top)" stroke-width="24" stroke-linecap="round"/>
          <circle cx="78" cy="322" r="10.5" fill="url(#${g}-skin)"/>
          <circle cx="196" cy="322" r="10.5" fill="url(#${g}-skin)"/>

          ${torso}

          <!-- Sculpted Neck + Collarbone Shadow -->
          <path d="M123 150 L153 150 L155 186 Q138 198 121 186 Z" fill="${p.mid}"/>
          <path d="M123 154 Q138 164 153 154 L153 162 Q138 172 123 162 Z" fill="${p.deep}" opacity="0.28"/>

          <!-- Realistic Face -->
          <g class="char-head">
            <ellipse cx="95" cy="112" rx="7.5" ry="12" fill="${p.base}"/>
            <ellipse cx="181" cy="112" rx="7.5" ry="12" fill="${p.base}"/>
            <path d="M96 98 C96 46 180 46 180 98 C180 132 164 161 138 163 C112 161 96 132 96 98 Z" fill="url(#${g}-skin)"/>
            <!-- Soft nose-bridge highlight & chin light -->
            <ellipse cx="138" cy="118" rx="3.2" ry="10" fill="${p.light}" opacity="0.26"/>
            <ellipse cx="138" cy="150" rx="14" ry="6" fill="${p.light}" opacity="0.16"/>
            <!-- Blush -->
            <ellipse cx="110" cy="126" rx="13" ry="7" fill="${p.blush}"/>
            <ellipse cx="166" cy="126" rx="13" ry="7" fill="${p.blush}"/>
            <!-- Sculpted Eyebrows -->
            <path d="M104 93 Q116 86 128 92" fill="none" stroke="${p.hair}" stroke-width="2.6" stroke-linecap="round"/>
            <path d="M148 92 Q160 86 172 93" fill="none" stroke="${p.hair}" stroke-width="2.6" stroke-linecap="round"/>
            <g class="char-eyes">
              ${realisticEye(116, 108, 1.0, p, 1)}
              ${realisticEye(160, 108, 1.0, p, -1)}
            </g>
            <!-- Delicate Nose -->
            <path d="M136 122 Q138 128 142 126" fill="none" stroke="${p.deep}" stroke-width="1.5" opacity="0.65" stroke-linecap="round"/>
            <!-- Natural Expressive Lips -->
            <path d="M124 139 Q138 134 152 139 Q138 143 124 139 Z" fill="${p.lipTop}" opacity="0.9"/>
            <path d="M125 139 Q138 151 151 139 Q138 145 125 139 Z" fill="${p.lipBot}"/>
            ${hairFront}
          </g>

          ${hasTiffin ? renderCompactTiffin(78, 336) : ""}
          ${hasPhone ? `<g><rect x="172" y="274" width="18" height="30" rx="3.5" fill="#18182E" stroke="${rimColor}" stroke-width="1.2"/><rect x="174.5" y="277" width="13" height="22" rx="2" fill="${rimColor}"/><circle cx="181" cy="288" r="24" fill="${rimColor}" opacity="0.2"/></g>` : ""}
        </g>
      </svg>`;
  }

  function createCharacterElement(chConfig, sceneId) {
    const el = document.createElement("div");
    el.className = `char-rig char-${chConfig.who} pos-${chConfig.side || "left"}`;
    el.dataset.who = chConfig.who;
    el.setAttribute("role", "button");
    el.setAttribute("tabindex", "0");
    el.setAttribute("aria-label", `Interact with ${chConfig.who === "ponmani" ? "Ponmani" : "Appu"}`);
    if (chConfig.scale && chConfig.scale !== 1) {
      el.style.setProperty("--char-scale", String(chConfig.scale));
    }

    // Try transparent PNG cutout first; fall back cleanly to shaded semi-realistic SVG
    const img = document.createElement("img");
    img.src = chConfig.src || "";
    img.alt = chConfig.alt || chConfig.who;
    img.className = "char-cutout-img";
    img.draggable = false;

    const label = document.createElement("span");
    label.className = "char-nametag";
    label.textContent = chConfig.who === "ponmani" ? "Ponmani" : "Appu";

    img.addEventListener("error", () => {
      if (chConfig.fallbackSrc && !img.dataset.fellBack) {
        img.dataset.fellBack = "1";
        img.src = chConfig.fallbackSrc;
        return;
      }
      img.remove();
      const svgWrap = document.createElement("div");
      svgWrap.className = "char-svg-wrap";
      svgWrap.innerHTML = buildRealisticSVG(chConfig.who, sceneId);
      el.insertBefore(svgWrap, label);
    });

    el.appendChild(img);
    el.appendChild(label);
    return el;
  }

  window.BestieCharacters = { createCharacterElement };
})();
