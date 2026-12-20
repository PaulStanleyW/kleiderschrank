// Symbole für die Unterkategorien (weiße Silhouetten, grau umrandet – wie im Bogenmenü).
// Details sind graue Linien (G) oder graue Flächen (F).
(function () {
  const G = 'fill="none" stroke="#9fb3c4" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"';
  const F = 'fill="#9fb3c4" stroke="none"';
  const W = 'fill="currentColor"';

  const ICONS = {
    i_spange: `<path ${W} d="M10 62 Q50 20 90 62 Q92 72 82 72 Q50 46 18 72 Q8 72 10 62Z"/><path ${G} d="M24 58 L30 66 M40 49 L43 58 M60 49 L57 58 M76 58 L70 66"/>`,
    i_beinwaermer: `<path ${W} d="M20 10 H44 L42 90 H22Z"/><path ${W} d="M56 10 H80 L78 90 H58Z"/><path ${G} d="M20 22 H44 M21 36 H43 M21 50 H43 M22 64 H42 M22 78 H42 M56 22 H80 M57 36 H79 M57 50 H79 M58 64 H78 M58 78 H78"/>`,
    i_stulpen: `<path ${W} d="M16 14 H42 L40 86 H20Z"/><path ${W} d="M58 14 H84 L80 86 H60Z"/><path ${G} d="M17 28 H41 M58 28 H83 M20 72 H40 M60 72 H81 M30 72 V86 M70 72 V86"/>`,
    i_krawatte: `<path ${W} d="M38 8 H62 L56 24 L68 76 L50 96 L32 76 L44 24Z"/><path ${G} d="M44 24 H56"/>`,
    i_oversized: `<path ${W} d="M28 16 L4 40 L12 66 L22 60 L22 88 H78 L78 60 L88 66 L96 40 L72 16 Q50 34 28 16Z"/><path ${G} d="M22 78 H78 M38 18 Q50 30 62 18"/>`,
    i_bolero: `<path ${W} d="M36 16 L20 22 L6 66 L19 70 L28 46 L28 58 Q42 56 46 38 L42 20 Z M64 16 L80 22 L94 66 L81 70 L72 46 L72 58 Q58 56 54 38 L58 20 Z"/>`,
    i_korsett: `<path ${W} d="M22 14 Q36 30 50 18 Q64 30 78 14 L68 52 L78 90 L50 82 L22 90 L32 52Z"/><path ${G} d="M42 34 L58 46 M58 34 L42 46 M42 50 L58 62 M58 50 L42 62 M42 66 L58 76 M58 66 L42 76"/>`,
    i_winterjacke: `<path ${W} d="M32 12 Q50 2 68 12 L90 32 L94 78 L76 80 L74 92 H26 L24 80 L6 78 L10 32Z"/><path ${G} d="M50 14 V92 M16 44 L30 46 M70 46 L84 44 M26 46 H74 M26 62 H74 M26 78 H74"/>`,
    i_minirock: `<path ${W} d="M30 28 H70 L86 72 Q50 82 14 72Z"/><path ${G} d="M31 40 H69 M44 40 L36 76 M56 40 L64 76"/>`,
    i_langrock: `<path ${W} d="M36 6 H64 L84 94 Q50 102 16 94Z"/><path ${G} d="M36 16 H64 M45 16 L34 97 M55 16 L66 97"/>`,
    /* ---- Oberteile ---- */
    i_bluse: `<path ${W} d="M32 12 L8 28 L16 44 L28 38 L28 90 H72 L72 38 L84 44 L92 28 L68 12 L50 38Z"/>
      <path ${G} d="M32 12 L50 38 L68 12 M50 38 V90"/><circle ${F} cx="50" cy="56" r="2.6"/><circle ${F} cx="50" cy="70" r="2.6"/><circle ${F} cx="50" cy="84" r="2.6"/>`,
    i_hemd: `<path ${W} d="M36 10 L12 26 L16 82 L28 82 L30 46 L30 92 H70 L70 46 L72 82 L84 82 L88 26 L64 10 L50 24Z"/>
      <path ${G} d="M36 10 L50 32 L64 10 M50 32 V92"/><circle ${F} cx="50" cy="48" r="2.4"/><circle ${F} cx="50" cy="64" r="2.4"/><circle ${F} cx="50" cy="80" r="2.4"/>`,
    i_pullover: `<path ${W} d="M32 10 L10 30 L14 82 L27 82 L30 46 L30 90 Q50 94 70 90 L70 46 L73 82 L86 82 L90 30 L68 10 Q50 26 32 10Z"/>
      <path ${G} d="M30 80 H70 M14 70 H28 M72 70 H86 M38 12 Q50 28 62 12"/>`,
    i_hoodie: `<path ${W} d="M34 16 L10 34 L14 84 L27 84 L30 50 L30 92 Q50 96 70 92 L70 50 L73 84 L86 84 L90 34 L66 16 Q50 36 34 16Z"/>
      <path ${W} d="M34 16 Q50 -6 66 16 Q50 38 34 16Z"/>
      <path ${G} d="M40 14 Q50 30 60 14 M46 32 V44 M54 32 V44 M38 70 H62 V84 H38Z"/>`,
    i_polo: `<path ${W} d="M30 12 L8 26 L17 42 L28 36 L28 88 Q50 92 72 88 L72 36 L83 42 L92 26 L70 12 Q50 28 30 12Z"/>
      <path ${G} d="M38 12 L50 28 L62 12 M50 28 V50"/><circle ${F} cx="50" cy="38" r="2.2"/><circle ${F} cx="50" cy="47" r="2.2"/>`,
    i_crop: `<path ${W} d="M34 18 L12 30 L20 46 L32 42 L32 64 Q50 68 68 64 L68 42 L80 46 L88 30 L66 18 Q50 34 34 18Z"/>`,

    /* ---- Jacken ---- */
    i_blazer: `<path ${W} d="M30 8 L8 30 L12 84 L26 82 L28 94 H72 L74 82 L88 84 L92 30 L70 8 L50 38Z"/>
      <path ${G} d="M30 8 L50 50 L70 8 M50 50 L56 94"/><circle ${F} cx="54" cy="66" r="2.6"/><circle ${F} cx="55" cy="80" r="2.6"/>`,
    i_leder: `<path ${W} d="M32 8 L6 30 L12 78 L26 76 L28 94 H72 L74 76 L88 78 L94 30 L68 8 L50 22Z"/>
      <path ${G} d="M32 8 L42 32 L50 22 L58 32 L68 8 M50 22 L44 94 M60 66 H72 M28 66 H40"/>`,
    i_jeansjacke: `<path ${W} d="M32 8 L6 30 L12 78 L26 76 L28 94 H72 L74 76 L88 78 L94 30 L68 8 L50 22Z"/>
      <path ${G} d="M32 8 L50 34 L68 8 M50 34 V94 M32 46 H44 V58 H32Z M56 46 H68 V58 H56Z"/>`,
    i_mantel: `<path ${W} d="M30 8 L6 28 L10 84 L24 82 L20 98 H80 L76 82 L90 84 L94 28 L70 8 L50 26Z"/>
      <path ${G} d="M30 8 L50 46 L70 8 M50 46 V98 M26 66 H74"/><circle ${F} cx="46" cy="60" r="2.6"/><circle ${F} cx="46" cy="80" r="2.6"/>`,
    i_weste: `<path ${W} d="M30 8 L38 8 L50 36 L62 8 L70 8 L72 40 L76 92 H24 L28 40Z"/>
      <path ${G} d="M50 36 V92"/><circle ${F} cx="45" cy="52" r="2.4"/><circle ${F} cx="45" cy="66" r="2.4"/><circle ${F} cx="45" cy="80" r="2.4"/>`,
    i_strick: `<path ${W} d="M32 10 L8 32 L12 82 L26 80 L28 94 H72 L74 80 L88 82 L92 32 L68 10 Q50 30 32 10Z"/>
      <path ${G} d="M50 28 V94 M28 86 H72"/><circle ${F} cx="44" cy="44" r="2.6"/><circle ${F} cx="44" cy="58" r="2.6"/><circle ${F} cx="44" cy="72" r="2.6"/>`,

    /* ---- Ganzkörper ---- */
    i_overall: `<path ${W} d="M34 6 H40 V22 H60 V6 H66 V32 L74 94 H54 L50 52 L46 94 H26 L34 32Z"/>
      <path ${G} d="M42 28 H58 V38 H42Z M34 32 H66"/>`,
    i_jumpsuit: `<path ${W} d="M32 8 L12 20 L18 36 L30 32 L32 50 L26 94 H46 L50 54 L54 94 H74 L68 50 L70 32 L82 36 L88 20 L68 8 Q50 22 32 8Z"/>
      <path ${G} d="M32 48 H68"/>`,
    i_anzug: `<path ${W} d="M30 8 L8 30 L12 84 L26 82 L28 94 H72 L74 82 L88 84 L92 30 L70 8 L50 38Z"/>
      <path ${G} d="M30 8 L50 44 L70 8"/><path ${F} d="M50 30 L45 42 L50 76 L55 42Z"/>`,
    i_pyjama: `<path ${W} d="M32 10 L10 30 L14 82 L27 82 L30 46 L30 90 Q50 94 70 90 L70 46 L73 82 L86 82 L90 30 L68 10 Q50 26 32 10Z"/>
      <path ${F} d="M58 44 a11 11 0 1 0 7 19 a9 9 0 0 1 -7 -19z"/>`,

    /* ---- Hosen & Röcke ---- */
    i_jeans: `<path ${W} d="M27 6 H73 L80 94 H56 L50 40 L44 94 H20Z"/>
      <path ${G} d="M27 16 H73 M30 18 Q38 28 44 18 M70 18 Q62 28 56 18 M50 16 V40"/>`,
    i_stoff: `<path ${W} d="M28 6 H72 L76 94 H55 L50 40 L45 94 H24Z"/>
      <path ${G} d="M28 16 H72 M37 30 L32 94 M63 30 L68 94 M50 16 V40"/>`,
    i_shorts: `<path ${W} d="M26 12 H74 L82 62 H54 L50 40 L46 62 H18Z"/>
      <path ${G} d="M26 24 H74 M50 24 V40"/>`,
    i_leggings: `<path ${W} d="M32 6 H68 L64 94 H52 L50 40 L48 94 H36Z"/>
      <path ${G} d="M32 16 H68"/>`,
    i_jogger: `<path ${W} d="M26 8 H74 L80 82 Q80 94 68 94 H58 Q54 94 54 84 L50 46 L46 84 Q46 94 42 94 H32 Q20 94 20 82Z"/>
      <path ${G} d="M26 20 H74 M46 8 V26 M54 8 V26 M22 80 H44 M56 80 H78"/>`,
    i_rock: `<path ${W} d="M32 12 H68 L90 90 Q50 100 10 90Z"/>
      <path ${G} d="M33 24 H67 M44 24 L36 94 M56 24 L64 94"/>`,

    /* ---- Schuhe ---- */
    i_stiefel: `<path ${W} d="M28 8 H58 V48 Q62 56 78 60 Q94 66 94 78 V88 H24 Q24 88 28 68Z"/>
      <path ${G} d="M24 78 H94 M28 20 H58"/>`,
    i_heels: `<path ${W} d="M10 18 H30 Q34 44 56 50 L90 56 Q98 58 96 68 Q92 74 78 72 L54 68 Q44 66 38 60 L30 94 H21 L24 56 Q10 44 10 18Z"/>
      <path ${G} d="M12 26 H28"/>`,
    i_sandale: `<path ${W} d="M8 76 Q8 68 18 68 H86 Q96 68 94 78 Q92 86 84 86 H18 Q8 86 8 76Z"/>
      <path ${W} d="M24 68 Q40 22 60 68 L50 68 Q40 42 34 68Z"/><path ${W} d="M58 68 Q68 36 86 68 L78 68 Q70 50 66 68Z"/>`,
    i_ballerina: `<path ${W} d="M8 62 Q8 50 24 50 L46 56 Q72 58 90 64 Q98 70 92 78 H14 Q8 78 8 62Z"/>
      <circle ${F} cx="78" cy="64" r="3.4"/><path ${G} d="M10 70 H90"/>`,
    i_loafer: `<path ${W} d="M8 48 Q8 40 18 42 L40 50 Q70 50 92 62 Q98 66 96 74 V82 H8Z"/>
      <path ${G} d="M40 52 H56 V62 H40Z M8 76 H96"/>`,

    /* ---- Kopfbedeckung ---- */
    i_cap: `<path ${W} d="M20 62 Q20 24 54 24 Q82 26 84 62Z"/>
      <path ${W} d="M58 58 Q88 54 98 68 Q96 74 84 72 L56 66Z"/>
      <path ${G} d="M52 24 V62 M20 62 H84"/>`,
    i_muetze: `<path ${W} d="M22 62 Q22 22 52 22 Q82 22 82 62Z"/>
      <rect ${W} x="18" y="58" width="68" height="18" rx="5"/><circle ${W} cx="52" cy="15" r="8"/>
      <path ${G} d="M30 60 V74 M41 60 V74 M52 60 V74 M63 60 V74 M74 60 V74"/>`,
    i_haarband: `<path ${W} d="M8 62 Q50 -12 92 62 L83 68 Q50 12 17 68Z"/><circle ${F} cx="50" cy="26" r="3.4"/>`,
    i_kopftuch: `<path ${W} d="M8 30 Q50 18 92 30 L50 92Z"/>
      <circle ${F} cx="34" cy="40" r="3"/><circle ${F} cx="50" cy="40" r="3"/><circle ${F} cx="66" cy="40" r="3"/><circle ${F} cx="42" cy="56" r="3"/><circle ${F} cx="58" cy="56" r="3"/><circle ${F} cx="50" cy="72" r="3"/>`,
    i_schleife: `<path ${W} d="M50 50 L10 26 Q4 50 10 74Z"/><path ${W} d="M50 50 L90 26 Q96 50 90 74Z"/>
      <rect ${W} x="41" y="38" width="18" height="24" rx="6"/>`,

    /* ---- Brillen ---- */
    i_brille: `<path ${W} fill-rule="evenodd" d="M8 40 Q8 34 14 34 H40 Q46 34 46 40 V58 Q46 68 38 68 H16 Q8 68 8 58Z M15 41 V58 Q15 62 18 62 H36 Q39 62 39 58 V41Z"/>
      <path ${W} fill-rule="evenodd" d="M54 40 Q54 34 60 34 H86 Q92 34 92 40 V58 Q92 68 84 68 H62 Q54 68 54 58Z M61 41 V58 Q61 62 64 62 H82 Q85 62 85 58 V41Z"/>
      <rect ${W} x="45" y="42" width="10" height="5"/>`,

    /* ---- Schmuck ---- */
    i_ohrringe: `<path ${W} d="M26 32 Q8 54 26 70 Q44 54 26 32Z"/><path ${W} d="M74 32 Q56 54 74 70 Q92 54 74 32Z"/>
      <path ${G} d="M26 12 V32 M74 12 V32"/>`,
    i_armband: `<ellipse cx="50" cy="52" rx="34" ry="24" fill="none" stroke="currentColor" stroke-width="12"/><circle ${W} cx="50" cy="28" r="9"/>`,
    i_ring: `<circle cx="50" cy="64" r="22" fill="none" stroke="currentColor" stroke-width="10"/><path ${W} d="M38 22 H62 L70 34 L50 48 L30 34Z"/>`,
    i_uhr: `<path ${W} d="M36 4 H64 V30 H36Z"/><path ${W} d="M36 70 H64 V96 H36Z"/><circle ${W} cx="50" cy="50" r="25"/>
      <path ${G} d="M50 50 V34 M50 50 L61 57"/>`,

    /* ---- Taschen ---- */
    i_rucksack: `<path ${W} d="M26 28 Q26 12 50 12 Q74 12 74 28 V88 Q74 94 68 94 H32 Q26 94 26 88Z"/><rect ${W} x="43" y="4" width="14" height="10" rx="4"/>
      <path ${G} d="M34 58 H66 V84 H34Z M34 40 H66"/>`,
    i_umhaenge: `<path fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" d="M30 54 Q50 -10 70 54"/>
      <path ${W} d="M22 52 H78 V90 H22Z"/><path ${G} d="M22 52 L50 72 L78 52"/>`,
    i_shopper: `<path fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" d="M32 38 Q32 6 50 6 Q68 6 68 38"/>
      <path ${W} d="M20 36 H80 V92 H20Z"/>`,
    i_clutch: `<path ${W} d="M10 34 H90 Q94 34 94 38 V70 Q94 74 90 74 H10 Q6 74 6 70 V38 Q6 34 10 34Z"/>
      <path ${G} d="M6 40 L50 62 L94 40"/><circle ${F} cx="50" cy="61" r="4"/>`,

    /* ---- Strümpfe & Mehr ---- */
    i_strumpfhose: `<path ${W} d="M28 6 H72 L68 88 Q68 96 58 96 H52 Q49 96 49 88 L50 40 L51 88 Q51 96 48 96 H42 Q32 96 32 88Z"/>
      <path ${G} d="M28 16 H72"/>`,
    i_handschuh: `<rect ${W} x="28" y="22" width="11" height="40" rx="5.5"/><rect ${W} x="40" y="8" width="11" height="52" rx="5.5"/>
      <rect ${W} x="52" y="6" width="11" height="54" rx="5.5"/><rect ${W} x="64" y="16" width="11" height="46" rx="5.5"/>
      <path ${W} d="M26 52 H76 V68 Q76 92 54 92 Q30 92 26 70Z"/><path ${W} d="M24 58 L10 46 Q7 40 13 37 Q18 36 22 41 L36 56Z"/>`,
    i_schal: `<path ${W} d="M16 24 Q50 8 84 24 V44 Q50 28 16 44Z"/><path ${W} d="M54 38 L80 44 L86 92 H60Z"/>
      <path ${G} d="M64 84 V92 M72 84 V92 M80 84 V92 M30 22 L30 38 M46 18 V34"/>`,
    i_guertel: `<path ${W} d="M4 40 H96 V60 H4Z"/>
      <path ${W} fill-rule="evenodd" d="M54 30 H82 V70 H54Z M61 37 H75 V63 H61Z"/>
      <circle ${F} cx="14" cy="50" r="2.6"/><circle ${F} cx="26" cy="50" r="2.6"/><circle ${F} cx="38" cy="50" r="2.6"/>`
  };

  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('width', '0'); svg.setAttribute('height', '0'); svg.style.position = 'absolute';
  const defs = document.createElementNS(ns, 'defs');
  svg.appendChild(defs);
  // innerHTML auf <defs> parst im SVG-Namensraum
  defs.innerHTML = Object.entries(ICONS).map(([id, body]) => `<symbol id="${id}" viewBox="0 0 100 100">${body}</symbol>`).join('');
  document.body.insertBefore(svg, document.body.firstChild);
})();
