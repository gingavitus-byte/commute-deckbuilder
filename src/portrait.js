// Procedural 1980s Golden-Era Bodybuilding Street Brawler Cartoon SVG Generator
// Bold-outline Saturday Morning Cartoon style across both male & female hyper-muscular Heirs.

const SKIN_PALETTES = [
  { base: '#f4be96', shade: '#d48d62', hi: '#ffe0c4' },
  { base: '#e59e72', shade: '#bf744a', hi: '#f7c19e' },
  { base: '#c97d50', shade: '#9c5630', hi: '#e39e74' },
  { base: '#9e5d3a', shade: '#733e22', hi: '#bc7954' },
  { base: '#704129', shade: '#4d2917', hi: '#8f5a3e' },
];

const HAIR_COLORS = [
  { id: 'blonde', base: '#f6cb45', shade: '#c48f1d', hi: '#fff0a3' },
  { id: 'platinum', base: '#fae89b', shade: '#c9ae53', hi: '#fffad1' },
  { id: 'auburn', base: '#cc4b26', shade: '#8d2a13', hi: '#f07c51' },
  { id: 'brunette', base: '#5e3420', shade: '#381c10', hi: '#8a5438' },
  { id: 'jet', base: '#2a1f38', shade: '#140d1e', hi: '#4c3b63' },
];

const NEON_ACCENTS = [
  { id: 'hot_pink', base: '#ff3ea5', shade: '#b51b6f', hi: '#ff9ad0' },
  { id: 'cyan', base: '#3ec5e8', shade: '#167d9c', hi: '#adf0ff' },
  { id: 'lime', base: '#b8f72c', shade: '#6fa810', hi: '#e6ffa3' },
  { id: 'orange', base: '#ff8c24', shade: '#bd5208', hi: '#ffc987' },
  { id: 'yellow', base: '#ffd93b', shade: '#c49612', hi: '#fff2a6' },
];

const TOP_COLORS = {
  fishnet: [{ base: '#1a1426', shade: '#0d0914', trim: '#ff3ea5' }],
  stringer: [
    { base: '#f5cc38', shade: '#c29213', trim: '#1a1228' },
    { base: '#2c82e6', shade: '#19529e', trim: '#fff6d6' },
  ],
  cutoff: [
    { base: '#d93434', shade: '#8c1922', trim: '#ffe885' },
    { base: '#2c82e6', shade: '#19529e', trim: '#3ec5e8' },
    { base: '#e88b3a', shade: '#a65014', trim: '#1c1229' },
  ],
  leotard: [
    { base: '#e6369b', shade: '#991863', trim: '#3ec5e8' },
    { base: '#2cc3e8', shade: '#167999', trim: '#ffd93b' },
    { base: '#9e34e6', shade: '#5e1894', trim: '#b8f72c' },
  ],
};

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function rollBrawlerLook(gender = 'male', options = {}) {
  const skin = pick(SKIN_PALETTES);
  const hairPool = gender === 'female'
    ? ['perm', 'side_pony', 'mullet']
    : ['mullet', 'perm', 'flat_top'];
  const hairStyle = options.hairStyle || pick(hairPool);
  const hairColor = hairStyle === 'mullet' && Math.random() < 0.6
    ? HAIR_COLORS[0] // Iconic feathered blonde mullet!
    : pick(HAIR_COLORS);

  const headgear = options.headgear || pick(['sweatband', 'bandana']);
  const mustache = gender === 'male' ? Math.random() < 0.72 : false;

  const topPool = gender === 'female'
    ? ['leotard', 'fishnet', 'cutoff', 'stringer']
    : ['fishnet', 'stringer', 'cutoff', 'leotard'];
  const topStyle = options.topStyle || pick(topPool);
  const topPalette = pick(TOP_COLORS[topStyle]);

  const bottomStyle = topStyle === 'leotard'
    ? 'leotard_cut'
    : pick(['dolphin_red', 'dolphin_black']);

  const accent = typeof options.accentIndex === 'number'
    ? NEON_ACCENTS[options.accentIndex % NEON_ACCENTS.length]
    : pick(NEON_ACCENTS);

  return {
    gender,
    skin,
    hairStyle,
    hairColor,
    headgear,
    mustache,
    topStyle,
    topPalette,
    bottomStyle,
    accent,
  };
}

function renderHairBack(look) {
  const { hairStyle, hairColor } = look;
  const ink = '#130b1e';
  if (hairStyle === 'mullet') {
    // Glorious feathered 80s mullet flowing behind neck and shoulders
    return `
      <path d="M35 28 C25 38 22 52 24 62 L35 56 L38 62 L46 54 L74 54 L82 62 L85 56 L96 62 C98 52 95 38 85 28 Z"
        fill="${hairColor.shade}" stroke="${ink}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M30 44 L25 56 M36 48 L33 58 M90 44 L95 56 M84 48 L87 58"
        stroke="${ink}" stroke-width="1.6" stroke-linecap="round"/>
    `;
  }
  if (hairStyle === 'perm') {
    // Huge 80s crimped/permed hair halo
    return `
      <path d="M32 46 C20 40 20 22 32 16 C36 6 50 4 60 7 C70 4 84 6 88 16 C100 22 100 40 88 46 C94 55 86 64 76 60 L44 60 C34 64 26 55 32 46 Z"
        fill="${hairColor.base}" stroke="${ink}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M28 28 Q32 24 29 20 M92 28 Q88 24 91 20 M31 40 Q36 37 32 33 M89 40 Q84 37 88 33"
        fill="none" stroke="${hairColor.shade}" stroke-width="2" stroke-linecap="round"/>
    `;
  }
  if (hairStyle === 'side_pony') {
    // High-volume 80s aerobics side-crimped burst
    return `
      <path d="M74 14 C88 8 103 16 102 30 C104 38 97 46 88 44 C82 38 78 28 74 14 Z"
        fill="${hairColor.base}" stroke="${ink}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M84 18 Q94 22 90 29 Q97 34 91 40" fill="none" stroke="${hairColor.hi}" stroke-width="2" stroke-linecap="round"/>
      <path d="M36 26 C34 12 48 6 60 8 C72 6 84 13 83 28 L80 46 L40 46 Z"
        fill="${hairColor.shade}" stroke="${ink}" stroke-width="2.5"/>
    `;
  }
  // flat_top
  return `
    <path d="M38 30 L36 13 L45 10 L75 10 L84 13 L82 30 Z"
      fill="${hairColor.base}" stroke="${ink}" stroke-width="2.6" stroke-linejoin="round"/>
  `;
}

function renderHairFrontAndHeadgear(look) {
  const { hairStyle, hairColor, headgear, accent } = look;
  const ink = '#130b1e';
  let frontHair = '';

  if (hairStyle === 'mullet') {
    frontHair = `
      <path d="M39 24 C40 12 51 8 60 9 C69 8 80 12 81 24 C74 18 66 17 60 19 C54 17 46 18 39 24 Z"
        fill="${hairColor.base}" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M46 13 C54 11 66 11 74 13" fill="none" stroke="${hairColor.hi}" stroke-width="2" stroke-linecap="round"/>
    `;
  } else if (hairStyle === 'perm') {
    frontHair = `
      <path d="M39 25 C43 16 53 14 60 17 C67 14 77 16 81 25 C76 20 68 20 60 22 C52 20 44 20 39 25 Z"
        fill="${hairColor.base}" stroke="${ink}" stroke-width="2.3"/>
      <path d="M44 12 C52 9 68 9 76 12" fill="none" stroke="${hairColor.hi}" stroke-width="2" stroke-linecap="round"/>
    `;
  } else if (hairStyle === 'side_pony') {
    frontHair = `
      <path d="M40 24 C44 14 58 11 76 17 C80 19 81 23 81 25 C71 19 52 19 40 24 Z"
        fill="${hairColor.base}" stroke="${ink}" stroke-width="2.3"/>
      <circle cx="80" cy="17" r="4.5" fill="${accent.base}" stroke="${ink}" stroke-width="2"/>
    `;
  } else {
    frontHair = `
      <path d="M40 22 L40 13 L80 13 L80 22 C70 19 50 19 40 22 Z"
        fill="${hairColor.base}" stroke="${ink}" stroke-width="2.3"/>
      <path d="M44 14 H76" stroke="${hairColor.hi}" stroke-width="2" stroke-linecap="round"/>
    `;
  }

  let gear = '';
  if (headgear === 'sweatband') {
    // Classic white 80s terrycloth sweatband with neon stripe
    gear = `
      <path d="M39 22 Q60 17 81 22 L81 29 Q60 24 39 29 Z"
        fill="#fffaf0" stroke="${ink}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M40 25.5 Q60 21 80 25.5" fill="none" stroke="${accent.base}" stroke-width="2.3"/>
    `;
  } else if (headgear === 'bandana') {
    // Bright neon bandana with dramatic fluttering 80s cartoon tails!
    gear = `
      <path d="M80 23 L96 19 L93 26 L101 30 L81 28 Z"
        fill="${accent.shade}" stroke="${ink}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M39 21 Q60 16 81 21 L81 28 Q60 23 39 28 Z"
        fill="${accent.base}" stroke="${ink}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M44 22 Q60 19 76 22" fill="none" stroke="${accent.hi}" stroke-width="1.6" stroke-linecap="round"/>
    `;
  }

  return frontHair + gear;
}

function renderTop(look, uid) {
  const { topStyle, topPalette, accent } = look;
  const ink = '#130b1e';

  if (topStyle === 'fishnet') {
    // Black fishnet crop top with real crisp diagonal mesh over carved pecs!
    const patId = `fishnet_${uid}`;
    return `
      <defs>
        <pattern id="${patId}" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <path d="M0 0 H7 M0 0 V7" stroke="#140c1f" stroke-width="1.45" fill="none"/>
        </pattern>
      </defs>
      <path d="M35 58 L46 53 L54 62 H66 L74 53 L85 58 L81 84 H39 Z"
        fill="rgba(20, 12, 31, 0.24)" stroke="${ink}" stroke-width="2.3" stroke-linejoin="round"/>
      <path d="M35 58 L46 53 L54 62 H66 L74 53 L85 58 L81 84 H39 Z"
        fill="url(#${patId})" stroke="${ink}" stroke-width="2.2"/>
      <path d="M39 84 H81" stroke="${topPalette.trim}" stroke-width="2.5"/>
    `;
  }

  if (topStyle === 'stringer') {
    // Classic golden-era yellow/blue bodybuilding Y-neck stringer singlet!
    return `
      <path d="M44 53 L48 53 L55 71 L60 74 L65 71 L72 53 L76 53 L80 68 L79 96 H41 L40 68 Z"
        fill="${topPalette.base}" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M44 53 L55 71 L60 74 L65 71 L76 53" fill="none" stroke="${topPalette.trim}" stroke-width="2"/>
      <path d="M45 78 H75 M46 84 H74" stroke="${topPalette.shade}" stroke-width="1.8" opacity="0.7"/>
      <polygon points="60,76 63,82 57,82" fill="${topPalette.trim}"/>
    `;
  }

  if (topStyle === 'cutoff') {
    // Cropped cut-off gym tank showing rock-hard abs underneath
    return `
      <path d="M36 56 L47 52 C52 59 68 59 73 52 L84 56 L81 83 L39 83 Z"
        fill="${topPalette.base}" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M42 68 H78" stroke="${topPalette.trim}" stroke-width="3.2"/>
      <path d="M43 73 H77" stroke="${ink}" stroke-width="1.5"/>
    `;
  }

  // Neon 80s aerobics-brawler leotard!
  return `
    <path d="M41 53 L48 52 C53 60 67 60 72 52 L79 53 L81 95 L60 112 L39 95 Z"
      fill="${topPalette.base}" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M41 66 L80 79 L80 86 L40 73 Z" fill="${topPalette.trim}" stroke="${ink}" stroke-width="1.6"/>
    <path d="M42 60 L79 72" stroke="${accent.hi}" stroke-width="2"/>
  `;
}

function renderBottoms(look) {
  const { bottomStyle, topPalette } = look;
  const ink = '#130b1e';

  if (bottomStyle === 'leotard_cut') {
    return `
      <path d="M39 95 L81 95 L79 104 L60 113 L41 104 Z"
        fill="${topPalette.shade}" stroke="${ink}" stroke-width="2.2" stroke-linejoin="round"/>
    `;
  }

  const fill = bottomStyle === 'dolphin_red' ? '#cf2934' : '#1b1526';
  const shade = bottomStyle === 'dolphin_red' ? '#8c1520' : '#0f0a17';

  // Iconic 80s red/black dolphin shorts with curved crisp white trim!
  return `
    <path d="M39 95 H81 L85 117 C77 120 67 119 60 113 C53 119 43 120 35 117 Z"
      fill="${fill}" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M60 97 V113" stroke="${shade}" stroke-width="2"/>
    <path d="M36 116 C43 119 52 117 59 111 M84 116 C77 119 68 117 61 111 M41 96 C39 104 38 110 36 116 M79 96 C81 104 82 110 84 116"
      fill="none" stroke="#ffffff" stroke-width="2.3" stroke-linecap="round"/>
  `;
}

function renderCosmeticBack(equippedIds) {
  const ink = '#130b1e';
  let out = '';

  if (equippedIds.includes('bosphorus_corsair_coat')) {
    // Ornate crimson & antique-gold Bosphorus Corsair Coat billowing dramatically behind shoulders!
    out += `
      <path d="M26 54 C14 78 10 116 14 146 L42 138 L78 138 L106 146 C110 116 106 78 94 54 Z"
        fill="#7f1b24" stroke="${ink}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M26 54 C18 82 16 114 19 142" fill="none" stroke="#f2cc72" stroke-width="2.4"/>
      <path d="M94 54 C102 82 104 114 101 142" fill="none" stroke="#f2cc72" stroke-width="2.4"/>
    `;
  } else if (equippedIds.includes('coastal_storm_cape')) {
    // Billowing ocean-blue & gold Coastal Storm-Cape!
    out += `
      <path d="M28 54 C16 80 12 114 18 144 L60 134 L102 144 C108 114 104 80 92 54 Z"
        fill="#1e5e8c" stroke="${ink}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M21 138 Q60 128 99 138" fill="none" stroke="#3ec5e8" stroke-width="2.6"/>
    `;
  }

  return out;
}

function renderCosmeticTorso(equippedIds) {
  const ink = '#130b1e';
  let out = '';

  if (equippedIds.includes('bosphorus_corsair_coat')) {
    // Gold-trimmed Corsair Coat lapels & bronze shoulder epaulets draped over their gym tank!
    out += `
      <path d="M32 54 L46 51 L49 92 L34 94 Z" fill="#a8202c" stroke="${ink}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M88 54 L74 51 L71 92 L86 94 Z" fill="#a8202c" stroke="${ink}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M45 52 L48 91 M75 52 L72 91" stroke="#f2cc72" stroke-width="2.5" stroke-linecap="round"/>
      <rect x="28" y="51" width="16" height="6" rx="2.5" fill="#e5b84b" stroke="${ink}" stroke-width="1.8"/>
      <rect x="76" y="51" width="16" height="6" rx="2.5" fill="#e5b84b" stroke="${ink}" stroke-width="1.8"/>
    `;
  }

  if (equippedIds.includes('valley_brawler_belt')) {
    // Gleaming Championship Gold Valley Brawler's Belt!
    out += `
      <rect x="37" y="89" width="46" height="11" rx="2.5" fill="#1c1228" stroke="${ink}" stroke-width="2.3"/>
      <polygon points="60,86 73,94.5 60,103 47,94.5" fill="#ffd93b" stroke="${ink}" stroke-width="2.2"/>
      <circle cx="60" cy="94.5" r="3" fill="#3ec5e8" stroke="${ink}" stroke-width="1.4"/>
    `;
  }

  return out;
}

function renderCosmeticHead(equippedIds) {
  const ink = '#130b1e';
  let out = '';

  if (equippedIds.includes('suburban_king_sweatband')) {
    // Jeweled Antique-Gold Suburban King's Crown-Sweatband!
    out += `
      <path d="M39 20 L44 10 L52 17 L60 7 L68 17 L76 10 L81 20 L81 26 Q60 22 39 26 Z"
        fill="#f2cc72" stroke="${ink}" stroke-width="2.2" stroke-linejoin="round"/>
      <circle cx="60" cy="18" r="2.6" fill="#3ec5e8" stroke="${ink}" stroke-width="1.3"/>
    `;
  }

  if (equippedIds.includes('hinterland_shades_hat')) {
    // Nambour: Retro 80s Neon Wraparound Sun-Shades + Wide-Brim Australian Bush Cane Hat!
    out += `
      <ellipse cx="60" cy="20" rx="34" ry="6.5" fill="#c99b3b" stroke="${ink}" stroke-width="2.4"/>
      <path d="M40 19 C41 8 51 5 60 6 C69 5 79 8 80 19 Q60 23 40 19 Z"
        fill="#d9ad4c" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M41 18 Q60 21 79 18" fill="none" stroke="#c93636" stroke-width="3"/>
      <!-- Retro 80s Neon Wraparound Shades -->
      <path d="M42 32 H78 L75 40 H62 L60 36 L58 40 H45 Z"
        fill="#130b1e" stroke="#ff3ea5" stroke-width="2.1" stroke-linejoin="round"/>
      <path d="M46 34 H55 M65 34 H74" stroke="#3ec5e8" stroke-width="2" stroke-linecap="round"/>
    `;
  }

  if (equippedIds.includes('neon_oni_mask')) {
    // Shinjuku: Glowing Cyber-Oni Mask worn over the brawler's face/headband!
    out += `
      <!-- Glowing Neon Oni Horns -->
      <path d="M44 24 L34 9 L50 18 Z" fill="#ff3ea5" stroke="${ink}" stroke-width="2.1" stroke-linejoin="round"/>
      <path d="M76 24 L86 9 L70 18 Z" fill="#ff3ea5" stroke="${ink}" stroke-width="2.1" stroke-linejoin="round"/>
      <!-- Cyber-Oni Faceplate -->
      <path d="M41 26 C41 19 79 19 79 26 L77 45 C72 52 48 52 43 45 Z"
        fill="#1c1530" stroke="#3ec5e8" stroke-width="2.2" stroke-linejoin="round"/>
      <!-- Fierce Glowing Cyan Eyes -->
      <polygon points="46,32 57,35 48,38" fill="#3ec5e8"/>
      <polygon points="74,32 63,35 72,38" fill="#3ec5e8"/>
      <!-- Oni Fangs -->
      <path d="M49 44 H71 M52 44 L54 40 L56 44 M64 44 L66 40 L68 44"
        fill="#fff6e4" stroke="#ff3ea5" stroke-width="1.6" stroke-linejoin="round"/>
    `;
  }

  return out;
}

let portraitSeq = 1;

/**
 * Generates a bold-outline 1980s Golden-Era Bodybuilding Street Brawler SVG portrait.
 * @param {object} look - Rolled brawler appearance from rollBrawlerLook()
 * @param {'full'|'bust'} mode - 'full' for Heir Selection, Wardrobe & Ledger, 'bust' for compact Combat HUD
 * @param {string[]} equippedCosmetics - Array of equipped Regional Trophy Cosmetic visual keys
 */
export function renderBrawlerSVG(look, mode = 'full', equippedCosmetics = [], options = {}) {
  const uid = `b_${portraitSeq++}`;
  const ink = '#130b1e';
  const { skin, accent, mustache, gender } = look;
  const viewBox = mode === 'bust' ? '12 2 96 92' : '0 0 120 158';
  const cosmetics = Array.isArray(equippedCosmetics) ? equippedCosmetics : [];

  const facialHair = mustache
    ? `<path d="M49 42 C53 38 58 39 60 41 C62 39 67 38 71 42 C67 45 63 44 60 43 C57 44 53 45 49 42 Z"
         fill="${look.hairColor.shade}" stroke="${ink}" stroke-width="1.8" stroke-linejoin="round"/>`
    : `<path d="M53 43 Q60 47 67 43" fill="none" stroke="${ink}" stroke-width="2.1" stroke-linecap="round"/>`;

  const eyeDetails = gender === 'female'
    ? `<path d="M48 33 L55 34 M65 34 L72 33" stroke="${ink}" stroke-width="2.2" stroke-linecap="round"/>
       <circle cx="52" cy="36.5" r="2" fill="${ink}"/>
       <circle cx="68" cy="36.5" r="2" fill="${ink}"/>
       <path d="M48 35.5 L46 34 M72 35.5 L74 34" stroke="${ink}" stroke-width="1.5" stroke-linecap="round"/>`
    : `<path d="M48 32 L56 34 M64 34 L72 32" stroke="${ink}" stroke-width="2.5" stroke-linecap="round"/>
       <circle cx="52.5" cy="36.5" r="2.1" fill="${ink}"/>
       <circle cx="67.5" cy="36.5" r="2.1" fill="${ink}"/>`;

  return `
    <svg class="brawler-svg brawler-svg-${mode}" viewBox="${viewBox}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="sky_${uid}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#241938"/>
          <stop offset="56%" stop-color="#4a2545"/>
          <stop offset="100%" stop-color="#e88b3a"/>
        </linearGradient>
      </defs>

      <!-- Retro 80s Sunset Backdrop -->
      ${options.transparentBg ? '' : `
      <rect x="0" y="0" width="120" height="158" fill="url(#sky_${uid})"/>
      <circle cx="60" cy="64" r="46" fill="#e88b3a" opacity="0.22"/>
      <path d="M0 128 H120 V158 H0 Z" fill="#1c122e" opacity="0.72"/>
      `}

      <!-- Back Cosmetic Layer (Corsair Coat / Coastal Storm-Cape) -->
      ${renderCosmeticBack(cosmetics)}

      <!-- Back Hair Layer -->
      ${renderHairBack(look)}

      <!-- Muscular Legs + Scrunched Neon Legwarmers + Striped Tube Socks + High-Top Sneakers -->
      <g>
        <path d="M41 112 L37 134 L54 134 L57 112 Z" fill="${skin.base}" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M63 112 L66 134 L83 134 L79 112 Z" fill="${skin.base}" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M45 117 L44 128 M75 117 L76 128" stroke="${skin.shade}" stroke-width="1.8" stroke-linecap="round"/>

        <rect x="37" y="124" width="16" height="8" fill="#ffffff" stroke="${ink}" stroke-width="2"/>
        <path d="M38 127 H52" stroke="${accent.base}" stroke-width="2"/>
        <rect x="67" y="124" width="16" height="8" fill="#ffffff" stroke="${ink}" stroke-width="2"/>
        <path d="M68 127 H82" stroke="${accent.base}" stroke-width="2"/>

        <path d="M35 130 C33 134 36 138 34 143 H55 C54 138 56 134 54 130 Z"
          fill="${accent.base}" stroke="${ink}" stroke-width="2.3" stroke-linejoin="round"/>
        <path d="M36 135 Q45 137 54 135 M35 140 Q45 142 54 140" fill="none" stroke="${accent.shade}" stroke-width="1.8"/>

        <path d="M66 130 C64 134 66 138 65 143 H86 C84 138 87 134 85 130 Z"
          fill="${accent.base}" stroke="${ink}" stroke-width="2.3" stroke-linejoin="round"/>
        <path d="M66 135 Q75 137 84 135 M66 140 Q75 142 85 140" fill="none" stroke="${accent.shade}" stroke-width="1.8"/>

        <path d="M34 143 H55 L56 153 H28 C28 148 31 145 34 143 Z" fill="#fffaf0" stroke="${ink}" stroke-width="2.3" stroke-linejoin="round"/>
        <path d="M29 150 H55" stroke="${accent.base}" stroke-width="2.2"/>
        <path d="M65 143 H86 C89 145 92 148 92 153 H64 Z" fill="#fffaf0" stroke="${ink}" stroke-width="2.3" stroke-linejoin="round"/>
        <path d="M65 150 H91" stroke="${accent.base}" stroke-width="2.2"/>
      </g>

      <!-- Hyper-Muscular Flexed Arms + Striped Wristbands + Taped Fists (ZERO bladed weapons) -->
      <g>
        <path d="M38 58 C24 55 15 62 15 74 C15 84 23 89 31 85 L34 73 L41 72 Z"
          fill="${skin.base}" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M22 62 C18 67 19 76 24 80" fill="none" stroke="${skin.shade}" stroke-width="2" stroke-linecap="round"/>
        <path d="M16 74 L12 52 L24 51 L27 72 Z" fill="${skin.base}" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/>
        <rect x="11.5" y="53" width="13.5" height="7" rx="1.5" fill="#ffffff" stroke="${ink}" stroke-width="2"/>
        <path d="M12.5 56.5 H24" stroke="${accent.base}" stroke-width="2.2"/>
        <rect x="10" y="40" width="16" height="14" rx="4" fill="#f7f1e3" stroke="${ink}" stroke-width="2.4"/>
        <path d="M14 41 V47 M18 41 V47 M22 41 V47 M11 49 H25" stroke="#bfb29a" stroke-width="1.5"/>

        <path d="M82 58 C96 55 105 62 105 74 C105 84 97 89 89 85 L86 73 L79 72 Z"
          fill="${skin.base}" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M98 62 C102 67 101 76 96 80" fill="none" stroke="${skin.shade}" stroke-width="2" stroke-linecap="round"/>
        <path d="M104 74 L108 52 L96 51 L93 72 Z" fill="${skin.base}" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/>
        <rect x="95" y="53" width="13.5" height="7" rx="1.5" fill="#ffffff" stroke="${ink}" stroke-width="2"/>
        <path d="M96 56.5 H107.5" stroke="${accent.base}" stroke-width="2.2"/>
        <rect x="94" y="40" width="16" height="14" rx="4" fill="#f7f1e3" stroke="${ink}" stroke-width="2.4"/>
        <path d="M98 41 V47 M102 41 V47 M106 41 V47 M95 49 H109" stroke="#bfb29a" stroke-width="1.5"/>
      </g>

      <!-- Trapezius, Neck, Massive Torso & Carved Abs -->
      <path d="M46 53 L52 45 H68 L74 53 L86 58 L81 96 H39 L34 58 Z"
        fill="${skin.base}" stroke="${ink}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M44 68 Q52 72 59 68 M61 68 Q68 72 76 68 M60 66 V90 M51 77 H69 M52 84 H68"
        fill="none" stroke="${skin.shade}" stroke-width="1.9" stroke-linecap="round"/>

      <!-- Capped Deltoid Shoulders -->
      <circle cx="37" cy="61" r="10.5" fill="${skin.base}" stroke="${ink}" stroke-width="2.5"/>
      <path d="M32 57 Q36 53 41 56" fill="none" stroke="${skin.hi}" stroke-width="2" stroke-linecap="round"/>
      <circle cx="83" cy="61" r="10.5" fill="${skin.base}" stroke="${ink}" stroke-width="2.5"/>
      <path d="M79 56 Q84 53 88 57" fill="none" stroke="${skin.hi}" stroke-width="2" stroke-linecap="round"/>

      <!-- Top Outfit -->
      ${renderTop(look, uid)}

      <!-- Bottoms -->
      ${renderBottoms(look)}

      <!-- Thick Leather Weightlifting Belt with Antique Bronze Buckle -->
      <rect x="38" y="90" width="44" height="9" rx="2" fill="#4f2c1a" stroke="${ink}" stroke-width="2.3"/>
      <rect x="53" y="89" width="14" height="11" rx="2" fill="#e5b84b" stroke="${ink}" stroke-width="2.1"/>
      <rect x="57" y="92" width="6" height="5" rx="1" fill="#4f2c1a"/>

      <!-- Draped Regional Cosmetics Over Torso (Corsair Coat Lapels / Championship Belt) -->
      ${renderCosmeticTorso(cosmetics)}

      <!-- Heroic Chiseled Head & Jawline -->
      <path d="M42 25 C42 15 78 15 78 25 L77 39 C77 47 68 51 60 51 C52 51 43 47 43 39 Z"
        fill="${skin.base}" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M59 35 L61 39 H58" fill="none" stroke="${skin.shade}" stroke-width="1.8" stroke-linecap="round"/>
      ${eyeDetails}
      ${facialHair}

      <!-- Front Hair & Sweatband / Neon Bandana -->
      ${renderHairFrontAndHeadgear(look)}

      <!-- Head/Face Regional Cosmetics (Neon Oni Mask / Hinterland Sun-Shades & Cane Hat / King Sweatband) -->
      ${renderCosmeticHead(cosmetics)}
    </svg>
  `;
}

export function describeBrawlerLook(look) {
  const hairLabel = {
    mullet: 'Mullet',
    perm: '80s Perm',
    flat_top: 'Flat-Top',
    side_pony: 'Crimped Pony',
  }[look.hairStyle] || '80s Hair';

  const topLabel = {
    fishnet: 'Fishnet Crop',
    stringer: 'Stringer',
    cutoff: 'Cut-Off Tank',
    leotard: 'Neon Leotard',
  }[look.topStyle] || 'Gym Gear';

  return `${hairLabel} · ${topLabel}`;
}
