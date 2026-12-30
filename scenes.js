/**
 * HIBESTIE — Live Dark-Theme Animated Parallax Scenery Builders (Pure SVG + CSS)
 * Every background sits transparently inside the dark cinema night sky with
 * zero boxy rectangular images.
 */

(function () {
  function moonAndClouds(moonX = "26%", moonColor = "#FCE6BC") {
    return `
      <!-- Crescent moon matching the reference image mood -->
      <svg class="world-crescent" style="left:${moonX};" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <radialGradient id="moonHalo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="${moonColor}" stop-opacity="0.48"/>
            <stop offset="55%" stop-color="${moonColor}" stop-opacity="0.14"/>
            <stop offset="100%" stop-color="${moonColor}" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <circle cx="60" cy="60" r="56" fill="url(#moonHalo)"/>
        <path d="M68 24 A34 34 0 1 0 92 78 A27 27 0 1 1 68 24 Z" fill="${moonColor}"/>
      </svg>
      <div class="world-cloud c1"></div>
      <div class="world-cloud c2"></div>
      <div class="world-cloud c3"></div>
    `;
  }

  function renderWorld(sceneId) {
    switch (sceneId) {
      case "intro":
        return `
          <div class="world-layer world-intro">
            ${moonAndClouds("74%", "#C4B5FD")}
            <div class="horizon-glow glow-violet"></div>
          </div>`;

      case "std6":
        return `
          <div class="world-layer world-classroom">
            ${moonAndClouds("80%", "#93C5FD")}
            <!-- Dark silhouette arched school window & wooden bench -->
            <svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMax slice" class="world-svg">
              <defs>
                <linearGradient id="beam6" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#93C5FD" stop-opacity="0.22"/>
                  <stop offset="100%" stop-color="#93C5FD" stop-opacity="0"/>
                </linearGradient>
              </defs>
              <!-- Window light beam -->
              <polygon points="760,0 1080,0 920,700 320,700" fill="url(#beam6)"/>
              <!-- Distant trees -->
              <circle cx="160" cy="540" r="140" fill="#131633"/>
              <circle cx="1050" cy="520" r="170" fill="#15183A"/>
              <!-- Arched veranda silhouettes -->
              <path d="M0 700 L0 160 L1200 160 L1200 700 L1110 700 L1110 380 Q990 250 870 380 L870 700 L750 700 L750 380 Q600 230 450 380 L450 700 L330 700 L330 380 Q210 250 90 380 L90 700 Z" fill="rgba(12,13,34,0.68)"/>
              <!-- Bench silhouette floor -->
              <rect x="0" y="610" width="1200" height="90" fill="#0D0F26"/>
            </svg>
            <div class="horizon-glow glow-blue"></div>
          </div>`;

      case "std7":
        return `
          <div class="world-layer world-split">
            <div class="split-divider"></div>
            <svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMax slice" class="world-svg">
              <!-- Glowing arc connecting both schools -->
              <path class="flight-arc" d="M260 360 Q600 110 940 360" fill="none" stroke="rgba(196,181,253,0.45)" stroke-width="2.5" stroke-dasharray="10 12"/>
              <g class="flying-plane">
                <path d="M-20 4 L20 -6 L-2 14 L-5 4 Z" fill="#FFFFFF" opacity="0.92"/>
              </g>
              <!-- Two school silhouettes on left & right -->
              <rect x="0" y="540" width="380" height="160" fill="#0D1029"/>
              <polygon points="80,540 190,460 300,540" fill="#171A3D"/>
              <rect x="820" y="520" width="380" height="180" fill="#140D2C"/>
              <polygon points="900,520 1010,440 1120,520" fill="#231445"/>
            </svg>
            <div class="horizon-glow glow-violet"></div>
          </div>`;

      case "std8to10":
        return `
          <div class="world-layer world-reunion">
            ${moonAndClouds("22%", "#FDE68A")}
            <svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMax slice" class="world-svg">
              <circle cx="240" cy="490" r="170" fill="#1A173B"/>
              <circle cx="960" cy="470" r="190" fill="#1D163E"/>
              <!-- Corridor floor perspective -->
              <polygon points="0,700 1200,700 940,540 260,540" fill="#12122F"/>
              <line x1="600" y1="540" x2="600" y2="700" stroke="rgba(253,230,138,0.12)" stroke-width="3"/>
              <!-- Subtle fairy lanterns -->
              <path d="M0 160 Q600 260 1200 160" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="1.5"/>
              <circle cx="260" cy="204" r="6" fill="#FDE68A" class="lamp-pulse"/>
              <circle cx="480" cy="230" r="6" fill="#C4B5FD" class="lamp-pulse"/>
              <circle cx="720" cy="230" r="6" fill="#93C5FD" class="lamp-pulse"/>
              <circle cx="940" cy="204" r="6" fill="#FBCFE8" class="lamp-pulse"/>
            </svg>
            <div class="horizon-glow glow-peach"></div>
          </div>`;

      case "std11to12":
        return `
          <div class="world-layer world-cities">
            ${moonAndClouds("50%", "#E9D5FF")}
            <svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMax slice" class="world-svg">
              <!-- Glowing chat stream across the city night -->
              <path class="signal-path" d="M250 410 C430 220 770 220 950 410" fill="none" stroke="url(#chatGrad)" stroke-width="3.2" stroke-dasharray="6 10"/>
              <defs>
                <linearGradient id="chatGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stop-color="#60A5FA"/>
                  <stop offset="50%" stop-color="#FDE68A"/>
                  <stop offset="100%" stop-color="#E879F9"/>
                </linearGradient>
              </defs>
              <!-- Left city silhouette -->
              <path d="M0 700 L0 490 L80 490 L80 430 L150 430 L150 510 L220 510 L220 390 L310 390 L310 530 L400 530 L400 700 Z" fill="#0B0D22"/>
              <!-- Right city silhouette -->
              <path d="M800 700 L800 520 L880 520 L880 400 L970 400 L970 470 L1060 470 L1060 360 L1140 360 L1140 500 L1200 500 L1200 700 Z" fill="#100C28"/>
              <!-- Glowing city windows -->
              <g fill="#FDE68A" opacity="0.58">
                <rect x="98" y="452" width="10" height="14"/>
                <rect x="242" y="420" width="12" height="16"/>
                <rect x="268" y="456" width="12" height="16"/>
                <rect x="904" y="424" width="12" height="16"/>
                <rect x="1084" y="392" width="12" height="16"/>
                <rect x="1084" y="428" width="12" height="16"/>
              </g>
            </svg>
            <div class="horizon-glow glow-indigo"></div>
          </div>`;

      case "college":
        return `
          <div class="world-layer world-college">
            ${moonAndClouds("18%", "#BAE6FD")}
            <!-- Live swaying giant tree shadow over campus lunch mat -->
            <svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMax slice" class="world-svg">
              <!-- Campus arches far behind -->
              <path d="M120 560 L120 420 L1080 420 L1080 560 Z" fill="rgba(19, 25, 56, 0.72)"/>
              <g fill="#0A0E24">
                <rect x="210" y="460" width="76" height="100" rx="38"/>
                <rect x="350" y="460" width="76" height="100" rx="38"/>
                <rect x="770" y="460" width="76" height="100" rx="38"/>
                <rect x="910" y="460" width="76" height="100" rx="38"/>
              </g>
              <!-- Giant Tree Trunk & Swaying Canopy -->
              <path d="M560 560 Q570 360 540 200 L660 200 Q630 360 640 560 Z" fill="#141129"/>
              <g class="tree-sway">
                <ellipse cx="600" cy="140" rx="460" ry="185" fill="#161D42" opacity="0.9"/>
                <ellipse cx="360" cy="170" rx="220" ry="120" fill="#1C2654" opacity="0.82"/>
                <ellipse cx="850" cy="165" rx="230" ry="125" fill="#231D4E" opacity="0.84"/>
              </g>
              <!-- Cool tree shadow & woven picnic mat -->
              <rect x="0" y="560" width="1200" height="140" fill="#0B0F26"/>
              <ellipse cx="600" cy="610" rx="400" ry="44" fill="rgba(56, 189, 248, 0.1)"/>
              <polygon points="330,636 870,636 780,590 420,590" fill="rgba(167,139,250,0.22)" stroke="rgba(196,181,253,0.34)" stroke-width="2"/>
            </svg>
            <!-- Department floating subtle signifiers -->
            <div class="dept-whisper left-dept">BSc CS</div>
            <div class="dept-whisper right-dept">BSc IT</div>
            <div class="horizon-glow glow-teal"></div>
          </div>`;

      case "work":
        return `
          <div class="world-layer world-work">
            ${moonAndClouds("76%", "#FDBA74")}
            <svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMax slice" class="world-svg">
              <path class="signal-path" d="M270 430 Q600 180 930 410" fill="none" stroke="rgba(253,186,116,0.52)" stroke-width="3" stroke-dasharray="8 10"/>
              <!-- Cozy Home porch silhouette (left) -->
              <rect x="0" y="500" width="380" height="200" fill="#120E28"/>
              <polygon points="0,500 220,380 410,500" fill="#1E143B"/>
              <circle cx="290" cy="488" r="24" fill="#FDE68A" opacity="0.28"/>
              <!-- New State High-rise Skyline (right) -->
              <path d="M760 700 L760 470 L840 470 L840 340 L940 340 L940 410 L1020 410 L1020 290 L1130 290 L1130 450 L1200 450 L1200 700 Z" fill="#0F0C24"/>
              <g fill="#FDBA74" opacity="0.52">
                <rect x="866" y="366" width="12" height="16"/>
                <rect x="896" y="402" width="12" height="16"/>
                <rect x="1048" y="324" width="12" height="16"/>
                <rect x="1080" y="362" width="12" height="16"/>
                <rect x="1048" y="404" width="12" height="16"/>
              </g>
            </svg>
            <div class="horizon-glow glow-dusk"></div>
          </div>`;

      case "finale":
      default:
        return `
          <div class="world-layer world-finale">
            ${moonAndClouds("50%", "#FDE68A")}
            <!-- Fairy light arc + glowing birthday cake center silhouette -->
            <svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMax slice" class="world-svg">
              <path d="M-20 120 Q600 290 1220 120" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="2"/>
              <g class="fairy-row">
                <circle cx="160" cy="170" r="7" fill="#FDE68A"/>
                <circle cx="320" cy="200" r="6" fill="#C4B5FD"/>
                <circle cx="480" cy="214" r="7" fill="#93C5FD"/>
                <circle cx="600" cy="218" r="8" fill="#FBCFE8"/>
                <circle cx="720" cy="214" r="7" fill="#93C5FD"/>
                <circle cx="880" cy="200" r="6" fill="#C4B5FD"/>
                <circle cx="1040" cy="170" r="7" fill="#FDE68A"/>
              </g>
              <rect x="0" y="610" width="1200" height="90" fill="rgba(12,10,28,0.82)"/>
            </svg>
            <!-- Interactive Floating Cake & Gifts -->
            <div class="finale-props" aria-hidden="true">
              <span class="prop-item prop-gift-l">🎁</span>
              <span class="prop-item prop-cake" id="finaleCake" title="Tap the cake!">🎂</span>
              <span class="prop-item prop-gift-r">🎁</span>
            </div>
            <div class="horizon-glow glow-celebrate"></div>
          </div>`;
    }
  }

  window.BestieScenes = { renderWorld };
})();
