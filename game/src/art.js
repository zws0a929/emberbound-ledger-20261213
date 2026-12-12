// Original SVG figures for the lantern-keeper and the tower's
// inhabitants. Each shape is a handful of paths tinted by the enemy's
// hue; nothing here is traced from any existing game.

function eyes(x1, x2, y, r, color) {
  return (
    '<circle cx="' + x1 + '" cy="' + y + '" r="' + r + '" fill="' + color + '"/>' +
    '<circle cx="' + x2 + '" cy="' + y + '" r="' + r + '" fill="' + color + '"/>'
  );
}

const SHAPES = {
  keeper(hue) {
    return (
      '<path d="M100 26 L138 150 L128 196 L72 196 L62 150 Z" fill="#2e1a3a"/>' +
      '<path d="M100 26 L138 150 L128 196 L100 196 Z" fill="#3d2450"/>' +
      '<path d="M62 150 L138 150 L134 172 L66 172 Z" fill="' + hue + '"/>' +
      '<circle cx="100" cy="58" r="27" fill="#f0d0a8"/>' +
      '<path d="M66 58 Q100 8 134 58 L124 40 Q100 22 76 40 Z" fill="#1d1028"/>' +
      eyes(90, 110, 58, 3.4, "#2b1503") +
      '<path d="M92 72 Q100 77 108 72" stroke="#8a5a3a" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<path d="M132 108 L158 128" stroke="#f0d0a8" stroke-width="11" stroke-linecap="round"/>' +
      '<rect x="146" y="122" width="30" height="40" rx="5" fill="#3a2a18" stroke="#c98a4b" stroke-width="3"/>' +
      '<circle cx="161" cy="142" r="11" fill="#ffd98a"/>' +
      '<circle cx="161" cy="142" r="19" fill="#ff9a3c" opacity="0.35"/>' +
      '<rect x="42" y="112" width="34" height="44" rx="3" fill="#7a2430" transform="rotate(-9 59 134)"/>' +
      '<rect x="48" y="118" width="22" height="32" fill="#f3ddae" transform="rotate(-9 59 134)"/>'
    );
  },
  moth(hue) {
    return (
      '<ellipse cx="52" cy="86" rx="46" ry="30" fill="' + hue + '" opacity="0.75" transform="rotate(-24 52 86)"/>' +
      '<ellipse cx="148" cy="86" rx="46" ry="30" fill="' + hue + '" opacity="0.75" transform="rotate(24 148 86)"/>' +
      '<ellipse cx="58" cy="128" rx="36" ry="22" fill="' + hue + '" opacity="0.5" transform="rotate(20 58 128)"/>' +
      '<ellipse cx="142" cy="128" rx="36" ry="22" fill="' + hue + '" opacity="0.5" transform="rotate(-20 142 128)"/>' +
      '<ellipse cx="100" cy="116" rx="26" ry="52" fill="#4a2c18"/>' +
      '<circle cx="100" cy="62" r="24" fill="#5d3a1e"/>' +
      '<path d="M86 44 Q64 14 46 18 M114 44 Q136 14 154 18" stroke="#2b1503" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      eyes(90, 110, 60, 6, "#ffd98a") +
      '<circle cx="52" cy="86" r="9" fill="#2b1503" opacity="0.55"/><circle cx="148" cy="86" r="9" fill="#2b1503" opacity="0.55"/>'
    );
  },
  imp(hue) {
    return (
      '<path d="M100 190 Q58 190 56 128 Q54 74 100 66 Q146 74 144 128 Q142 190 100 190Z" fill="#33253f"/>' +
      '<path d="M72 78 L52 34 L92 62 Z" fill="' + hue + '"/>' +
      '<path d="M128 78 L148 34 L108 62 Z" fill="' + hue + '"/>' +
      eyes(84, 116, 112, 7, "#ffd98a") +
      '<path d="M78 142 Q100 160 122 142 L114 152 L106 142 L98 154 L90 142 L84 152Z" fill="#f3e6cf"/>' +
      '<path d="M58 150 Q30 164 26 190 M142 150 Q170 164 174 190" stroke="#33253f" stroke-width="13" fill="none" stroke-linecap="round"/>'
    );
  },
  golem(hue) {
    return (
      '<rect x="48" y="84" width="104" height="104" rx="8" fill="' + hue + '"/>' +
      '<rect x="58" y="96" width="84" height="80" fill="#f3ddae"/>' +
      '<path d="M66 112 H134 M66 128 H134 M66 144 H118 M66 160 H128" stroke="#8a6a4a" stroke-width="4"/>' +
      '<rect x="66" y="34" width="68" height="56" rx="7" fill="#5d6b45"/>' +
      eyes(86, 114, 60, 6, "#ffd98a") +
      '<path d="M84 78 H116" stroke="#2b1503" stroke-width="5" stroke-linecap="round"/>' +
      '<rect x="14" y="96" width="34" height="86" rx="12" fill="#5d6b45"/>' +
      '<rect x="152" y="96" width="34" height="86" rx="12" fill="#5d6b45"/>' +
      '<rect x="62" y="188" width="30" height="14" fill="#46523a"/><rect x="108" y="188" width="30" height="14" fill="#46523a"/>'
    );
  },
  wraith(hue) {
    return (
      '<path d="M100 22 Q152 44 148 118 L138 196 L118 168 L100 198 L82 168 L62 196 L52 118 Q48 44 100 22Z" fill="' + hue + '" opacity="0.88"/>' +
      '<path d="M100 22 Q152 44 148 118 L140 160 Q120 84 84 44 Q92 28 100 22Z" fill="#ffffff" opacity="0.16"/>' +
      '<ellipse cx="82" cy="82" rx="9" ry="14" fill="#0e1a2c"/><ellipse cx="118" cy="82" rx="9" ry="14" fill="#0e1a2c"/>' +
      '<ellipse cx="100" cy="122" rx="11" ry="17" fill="#0e1a2c"/>' +
      '<path d="M56 128 Q26 140 20 168 M144 128 Q174 140 180 168" stroke="' + hue + '" stroke-width="12" fill="none" stroke-linecap="round"/>'
    );
  },
  bell(hue) {
    return (
      '<path d="M100 30 Q146 30 148 104 L162 152 L38 152 L52 104 Q54 30 100 30Z" fill="' + hue + '"/>' +
      '<path d="M100 30 Q146 30 148 104 L156 132 Q118 60 84 34 Q92 30 100 30Z" fill="#ffffff" opacity="0.22"/>' +
      '<rect x="34" y="148" width="132" height="16" rx="7" fill="#8a6a1e"/>' +
      '<circle cx="100" cy="182" r="17" fill="#6e5212"/>' +
      eyes(84, 116, 96, 6, "#2b1503") +
      '<path d="M84 122 Q100 112 116 122" stroke="#2b1503" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<rect x="90" y="12" width="20" height="22" rx="5" fill="#8a6a1e"/>'
    );
  },
  thorn(hue) {
    return (
      '<path d="M100 196 Q70 150 78 96 Q84 52 100 40 Q116 52 122 96 Q130 150 100 196Z" fill="' + hue + '"/>' +
      '<path d="M80 120 Q40 108 26 66 Q62 76 82 100Z" fill="#3a6b45"/>' +
      '<path d="M120 120 Q160 108 174 66 Q138 76 118 100Z" fill="#3a6b45"/>' +
      '<path d="M86 84 L64 58 M114 84 L136 58 M100 66 L100 34" stroke="#2e5238" stroke-width="7" stroke-linecap="round"/>' +
      '<circle cx="100" cy="46" r="21" fill="#c2456e"/>' +
      '<circle cx="100" cy="46" r="10" fill="#e88ab0"/>' +
      eyes(92, 108, 104, 5, "#ffd98a") +
      '<path d="M88 128 Q100 136 112 128" stroke="#17301e" stroke-width="4" fill="none" stroke-linecap="round"/>'
    );
  },
  knight(hue) {
    return (
      '<path d="M58 196 L64 104 Q66 66 100 62 Q134 66 136 104 L142 196Z" fill="#4a3436"/>' +
      '<path d="M64 104 Q66 66 100 62 L100 196 L58 196Z" fill="#5d4245"/>' +
      '<rect x="70" y="18" width="60" height="58" rx="16" fill="#6e4a3a"/>' +
      '<path d="M100 18 Q122 2 146 10 Q124 22 112 34Z" fill="' + hue + '"/>' +
      '<rect x="78" y="44" width="44" height="9" rx="4" fill="#1c0d10"/>' +
      '<circle cx="90" cy="48" r="3.4" fill="#ffb35c"/><circle cx="110" cy="48" r="3.4" fill="#ffb35c"/>' +
      '<circle cx="100" cy="128" r="24" fill="#2b1503"/><circle cx="100" cy="128" r="15" fill="' + hue + '"/><circle cx="100" cy="128" r="7" fill="#ffd98a"/>' +
      '<path d="M140 110 L176 62" stroke="#c9c9d4" stroke-width="9" stroke-linecap="round"/>' +
      '<path d="M132 122 L148 104" stroke="#8a5a2b" stroke-width="8" stroke-linecap="round"/>'
    );
  },
  mirror(hue) {
    return (
      '<ellipse cx="100" cy="104" rx="56" ry="82" fill="#241633"/>' +
      '<ellipse cx="100" cy="104" rx="46" ry="72" fill="' + hue + '" opacity="0.75"/>' +
      '<path d="M72 52 Q58 104 74 156 Q60 104 72 52Z" fill="#ffffff" opacity="0.35"/>' +
      eyes(84, 116, 88, 6, "#1d1028") +
      '<path d="M84 126 Q100 116 116 126" stroke="#1d1028" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<path d="M52 150 Q22 162 18 190 M148 150 Q178 162 182 190" stroke="#241633" stroke-width="12" fill="none" stroke-linecap="round"/>' +
      '<rect x="88" y="184" width="24" height="16" fill="#8a5a2b"/>'
    );
  },
  widow(hue) {
    return (
      '<path d="M100 30 Q150 60 156 196 L44 196 Q50 60 100 30Z" fill="#24101e"/>' +
      '<path d="M100 30 Q150 60 156 196 L124 196 Q120 84 88 44 Q94 34 100 30Z" fill="' + hue + '" opacity="0.55"/>' +
      '<circle cx="100" cy="66" r="25" fill="#e8d8c8"/>' +
      '<path d="M70 58 Q100 20 130 58 L122 40 Q100 28 78 40Z" fill="#160a12"/>' +
      eyes(90, 110, 66, 3.6, "#5a1030") +
      '<path d="M92 82 Q100 78 108 82" stroke="#a63a5a" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<path d="M54 132 Q26 150 22 184 M146 132 Q174 150 178 184" stroke="#24101e" stroke-width="13" fill="none" stroke-linecap="round"/>' +
      '<circle cx="100" cy="120" r="9" fill="#ffd98a"/>'
    );
  },
  auditor(hue) {
    return (
      '<rect x="56" y="92" width="88" height="104" rx="10" fill="#232c44"/>' +
      '<path d="M86 92 L100 150 L114 92 L104 92 L100 104 L96 92Z" fill="#f3e6cf"/>' +
      '<path d="M97 104 L103 104 L106 140 L100 152 L94 140Z" fill="' + hue + '"/>' +
      '<circle cx="100" cy="58" r="30" fill="#d8c8a8"/>' +
      '<rect x="64" y="22" width="72" height="16" rx="6" fill="#161e33"/>' +
      '<rect x="76" y="-2" width="48" height="28" rx="5" fill="#232c44"/>' +
      '<circle cx="86" cy="58" r="11" fill="none" stroke="#c9a13c" stroke-width="3.4"/>' +
      '<circle cx="114" cy="58" r="11" fill="none" stroke="#c9a13c" stroke-width="3.4"/>' +
      eyes(86, 114, 58, 3.2, "#161e33") +
      '<path d="M88 80 H112" stroke="#6e5212" stroke-width="4" stroke-linecap="round"/>' +
      '<rect x="140" y="116" width="40" height="52" rx="4" fill="#7a2430" transform="rotate(8 160 142)"/>'
    );
  },
  keeperBoss(hue) {
    return (
      '<path d="M100 18 Q164 52 172 198 L28 198 Q36 52 100 18Z" fill="#2a0f18"/>' +
      '<path d="M100 18 Q164 52 172 198 L136 198 Q130 76 82 36 Q92 24 100 18Z" fill="' + hue + '" opacity="0.5"/>' +
      '<circle cx="100" cy="62" r="29" fill="#e8d0b0"/>' +
      '<path d="M64 52 L78 16 L94 44 L106 12 L120 44 L136 16 L140 56 Q100 34 64 52Z" fill="#c9a13c"/>' +
      eyes(89, 111, 62, 4, "#7a1010") +
      '<path d="M86 84 Q100 76 114 84" stroke="#7a2430" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<rect x="58" y="118" width="84" height="58" rx="5" fill="#5d1420"/>' +
      '<rect x="66" y="126" width="68" height="42" fill="#f3ddae"/>' +
      '<path d="M74 138 H126 M74 150 H118 M74 162 H108" stroke="#8a3a2b" stroke-width="4"/>' +
      '<path d="M150 108 L182 66" stroke="#e8d0b0" stroke-width="12" stroke-linecap="round"/>' +
      '<circle cx="186" cy="58" r="13" fill="#ff9a3c"/><circle cx="186" cy="58" r="22" fill="#ff9a3c" opacity="0.35"/>'
    );
  },
};

export function figureSvg(shape, hue, size) {
  const draw = shape === "keeper-boss" ? SHAPES.keeperBoss : SHAPES[shape] || SHAPES.imp;
  const w = size || 200;
  return (
    '<svg class="figure" width="' + w + '" height="' + Math.round(w * 1.02) +
    '" viewBox="0 0 200 204" aria-hidden="true">' + draw(hue) + "</svg>"
  );
}

export function playerFigure(size) {
  return figureSvg("keeper", "#c98a2b", size || 196);
}

export function enemyFigure(enemy, size) {
  const shape = enemy.boss ? "keeper-boss" : enemy.shape;
  return figureSvg(shape, enemy.hue, size || (enemy.boss ? 250 : enemy.elite ? 224 : 192));
}
