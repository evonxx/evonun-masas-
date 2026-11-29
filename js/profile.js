/**
 * Okey 3D - Özgün Vektör İkon Sistemi (OkeyIcons) & Profil, Ekonomi, Seviye ve Ödül Sistemi
 * El işçiliği Türk Kahvehanesi / Selçuklu motifli animasyonlu SVG ikonlar,
 * Bahisli masalar, seviye atlama, XP ve Türk kahvehanesi ödülleri.
 */

const OkeyIcons = {
    // Ana Kulüp Arması (Selçuklu 8 Köşeli Yıldızı + Çapraz 3D Okey Taşları + Minyatür Istaka)
    logoEmblem: `<svg class="okey-svg okey-svg-logo" viewBox="0 0 96 96" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <radialGradient id="lgGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="#ffd700" stop-opacity="0.45"/>
                <stop offset="100%" stop-color="#d35400" stop-opacity="0"/>
            </radialGradient>
            <linearGradient id="lgGold" x1="0" y1="0" x2="96" y2="96" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="#fff3b0"/>
                <stop offset="35%" stop-color="#f1c40f"/>
                <stop offset="70%" stop-color="#b8860b"/>
                <stop offset="100%" stop-color="#ffeaa7"/>
            </linearGradient>
            <linearGradient id="lgWood" x1="0" y1="60" x2="96" y2="90" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="#6e3518"/>
                <stop offset="50%" stop-color="#3e1b0a"/>
                <stop offset="100%" stop-color="#240e04"/>
            </linearGradient>
            <linearGradient id="lgIvory" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#fffdf7"/>
                <stop offset="100%" stop-color="#e5dcc8"/>
            </linearGradient>
        </defs>
        <circle cx="48" cy="48" r="44" fill="url(#lgGlow)" class="svg-pulse-glow"/>
        <!-- Selçuklu 8 Köşeli Yıldız Çerçeve -->
        <g class="svg-slow-spin-reverse" style="transform-origin:48px 48px;">
            <rect x="18" y="18" width="60" height="60" rx="6" fill="#0f3822" stroke="url(#lgGold)" stroke-width="2.5"/>
            <rect x="18" y="18" width="60" height="60" rx="6" transform="rotate(45 48 48)" fill="#14492c" stroke="url(#lgGold)" stroke-width="2.5"/>
        </g>
        <circle cx="48" cy="48" r="27" fill="#0b2919" stroke="url(#lgGold)" stroke-width="1.6" stroke-dasharray="3 2"/>
        <!-- Sol Çapraz Okey Taşı (Kırmızı 13) -->
        <g transform="translate(36 44) rotate(-14)">
            <rect x="-13" y="-20" width="26" height="38" rx="4" fill="#b8ad96" transform="translate(2, 2.5)"/>
            <rect x="-13" y="-20" width="26" height="38" rx="4" fill="url(#lgIvory)" stroke="#d4c9b0" stroke-width="1.2"/>
            <text x="0" y="-2" text-anchor="middle" fill="#c9241b" font-family="Georgia, serif" font-weight="900" font-size="14">13</text>
            <circle cx="0" cy="9" r="3" fill="#c9241b" opacity="0.85"/>
        </g>
        <!-- Sağ Çapraz Okey Taşı (Altın Yıldızlı Sahte/Gerçek Okey) -->
        <g transform="translate(58 43) rotate(13)" class="svg-float-tile">
            <rect x="-13" y="-20" width="26" height="38" rx="4" fill="#9e7b1c" transform="translate(2, 2.5)"/>
            <rect x="-13" y="-20" width="26" height="38" rx="4" fill="url(#lgIvory)" stroke="url(#lgGold)" stroke-width="1.8"/>
            <path d="M0 -13 L3.2 -5.5 L11 -4.8 L5 0.5 L6.8 8.2 L0 4.2 L-6.8 8.2 L-5 0.5 L-11 -4.8 L-3.2 -5.5 Z" fill="#d35400" stroke="#f1c40f" stroke-width="0.8"/>
            <circle cx="0" cy="12" r="2.6" fill="#d35400"/>
        </g>
        <!-- Alt Ahşap Istaka Kaidesi -->
        <path d="M16 68 L80 68 L85 79 L11 79 Z" fill="url(#lgWood)" stroke="url(#lgGold)" stroke-width="1.8" stroke-linejoin="round"/>
        <rect x="24" y="71" width="48" height="4.5" rx="2" fill="#1a0903" stroke="#f1c40f" stroke-width="0.9"/>
        <circle cx="19" cy="73.5" r="1.6" fill="#ffd700"/>
        <circle cx="77" cy="73.5" r="1.6" fill="#ffd700"/>
    </svg>`,

    // İkram İkonları (8 Adet Özgün Türk Kahvehanesi İkramı)
    cay: `<svg class="okey-svg okey-svg-cay" viewBox="0 0 48 48" fill="none">
        <path class="svg-steam s1" d="M20 11 C18 7, 23 5, 20 2" stroke="#fff5e6" stroke-width="1.8" stroke-linecap="round" opacity="0.75"/>
        <path class="svg-steam s2" d="M27 10 C25 6, 30 4, 27 1" stroke="#fff5e6" stroke-width="1.8" stroke-linecap="round" opacity="0.6"/>
        <ellipse cx="24" cy="40" rx="15" ry="4" fill="#d92b2b" stroke="#ffd700" stroke-width="1.4"/>
        <ellipse cx="24" cy="40" rx="9" ry="2" fill="#961717"/>
        <path d="M16 14 C16 21, 20 24, 19 28 C18 33, 14 35, 16 39 L32 39 C34 35, 30 33, 29 28 C28 24, 32 21, 32 14 Z" fill="#a81c07" fill-opacity="0.9" stroke="#ffd700" stroke-width="1.5"/>
        <path d="M17 17 C17 22, 20 24, 19.5 28 C18.5 32, 16 34, 17 38 L31 38 C32 34, 29.5 32, 28.5 28 C28 24, 31 22, 31 17 Z" fill="#c9241b"/>
        <ellipse cx="24" cy="14" rx="8" ry="2.2" fill="#f7d794" stroke="#ffd700" stroke-width="1.2"/>
        <rect x="33" y="36" width="5" height="3.5" rx="0.8" transform="rotate(-12 33 36)" fill="#ffffff" stroke="#dcdde1" stroke-width="0.8"/>
    </svg>`,

    simit: `<svg class="okey-svg okey-svg-simit" viewBox="0 0 48 48" fill="none">
        <circle cx="24" cy="24" r="16" stroke="#b35917" stroke-width="9"/>
        <circle cx="24" cy="24" r="16" stroke="#e0822b" stroke-width="7" stroke-dasharray="8 4"/>
        <circle cx="24" cy="24" r="16" stroke="#f5a64c" stroke-width="3.5" stroke-dasharray="5 7"/>
        <!-- Susam Taneleri -->
        <g fill="#fff3cd">
            <ellipse cx="24" cy="8" rx="1.6" ry="0.9" transform="rotate(12 24 8)"/>
            <ellipse cx="34" cy="12" rx="1.6" ry="0.9" transform="rotate(40 34 12)"/>
            <ellipse cx="40" cy="22" rx="1.6" ry="0.9" transform="rotate(80 40 22)"/>
            <ellipse cx="36" cy="34" rx="1.6" ry="0.9" transform="rotate(-35 36 34)"/>
            <ellipse cx="25" cy="40" rx="1.6" ry="0.9" transform="rotate(8 25 40)"/>
            <ellipse cx="13" cy="35" rx="1.6" ry="0.9" transform="rotate(45 13 35)"/>
            <ellipse cx="8" cy="24" rx="1.6" ry="0.9" transform="rotate(-70 8 24)"/>
            <ellipse cx="14" cy="12" rx="1.6" ry="0.9" transform="rotate(-30 14 12)"/>
            <ellipse cx="29" cy="9" rx="1.4" ry="0.8"/>
            <ellipse cx="19" cy="39" rx="1.4" ry="0.8"/>
        </g>
    </svg>`,

    oralet: `<svg class="okey-svg okey-svg-oralet" viewBox="0 0 48 48" fill="none">
        <path class="svg-steam s1" d="M22 10 C20 6, 25 4, 22 1" stroke="#ffeaa7" stroke-width="1.8" stroke-linecap="round"/>
        <ellipse cx="24" cy="40" rx="14" ry="3.8" fill="#e67e22" stroke="#ffd700" stroke-width="1.3"/>
        <path d="M16 14 L18 39 L30 39 L32 14 Z" fill="#ff9f1a" stroke="#ffd700" stroke-width="1.5"/>
        <path d="M17 18 L18.5 38 L29.5 38 L31 18 Z" fill="#ff7f00"/>
        <!-- Portakal Dilimi Süsü -->
        <circle cx="33" cy="15" r="5.5" fill="#ffa502" stroke="#fff" stroke-width="1.2"/>
        <circle cx="33" cy="15" r="4" fill="#ff6348"/>
    </svg>`,

    kahve: `<svg class="okey-svg okey-svg-kahve" viewBox="0 0 48 48" fill="none">
        <path class="svg-steam s1" d="M21 11 C19 7, 24 5, 21 2" stroke="#f7d794" stroke-width="1.8" stroke-linecap="round"/>
        <path class="svg-steam s2" d="M27 12 C25 8, 29 6, 27 3" stroke="#f7d794" stroke-width="1.6" stroke-linecap="round"/>
        <ellipse cx="23" cy="40" rx="15" ry="3.8" fill="#d4af37" stroke="#fff3b0" stroke-width="1.2"/>
        <!-- Bakır/Altın Zarflı Fincan -->
        <path d="M13 16 L15 37 C16 40, 30 40, 31 37 L33 16 Z" fill="#fffdf9" stroke="#d4af37" stroke-width="1.6"/>
        <path d="M14 25 L15 37 C16 40, 30 40, 31 37 L32 25 Z" fill="#b8860b" stroke="#ffd700" stroke-width="1.2"/>
        <path d="M32 19 C38 19, 38 30, 31.5 30" stroke="#ffd700" stroke-width="2.4" stroke-linecap="round"/>
        <ellipse cx="23" cy="16" rx="10" ry="2.6" fill="#6f4e37" stroke="#d4af37" stroke-width="1.2"/>
    </svg>`,

    kupa: `<svg class="okey-svg okey-svg-kupa" viewBox="0 0 48 48" fill="none">
        <path d="M17 39 L31 39 L33 43 L15 43 Z" fill="#b8860b" stroke="#ffd700" stroke-width="1.3"/>
        <rect x="21.5" y="31" width="5" height="8" fill="#d4af37" stroke="#ffd700" stroke-width="1.1"/>
        <path d="M13 10 L35 10 L32 26 C31 31, 17 31, 16 26 Z" fill="#f1c40f" stroke="#fff3b0" stroke-width="1.5"/>
        <path d="M13 13 C7 13, 7 24, 15 24" stroke="#ffd700" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M35 13 C41 13, 41 24, 33 24" stroke="#ffd700" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M24 14 L25.8 18 L30 18.4 L26.8 21.2 L27.8 25.4 L24 23.1 L20.2 25.4 L21.2 21.2 L18 18.4 L22.2 18 Z" fill="#fff9d6"/>
    </svg>`,

    zar: `<svg class="okey-svg okey-svg-zar" viewBox="0 0 48 48" fill="none">
        <g transform="translate(6, 12) rotate(-10)">
            <rect x="0" y="0" width="20" height="20" rx="4" fill="#fffdf5" stroke="#c8bfa8" stroke-width="1.6"/>
            <circle cx="5.5" cy="5.5" r="1.8" fill="#1e272e"/>
            <circle cx="10" cy="10" r="1.8" fill="#c9241b"/>
            <circle cx="14.5" cy="14.5" r="1.8" fill="#1e272e"/>
        </g>
        <g transform="translate(23, 15) rotate(12)">
            <rect x="0" y="0" width="20" height="20" rx="4" fill="#fffdf5" stroke="#d4af37" stroke-width="1.6"/>
            <circle cx="5.5" cy="5.5" r="1.8" fill="#1e272e"/>
            <circle cx="14.5" cy="5.5" r="1.8" fill="#1e272e"/>
            <circle cx="10" cy="10" r="1.8" fill="#c9241b"/>
            <circle cx="5.5" cy="14.5" r="1.8" fill="#1e272e"/>
            <circle cx="14.5" cy="14.5" r="1.8" fill="#1e272e"/>
        </g>
    </svg>`,

    altin_tas: `<svg class="okey-svg okey-svg-altin-tas" viewBox="0 0 48 48" fill="none">
        <rect x="13" y="7" width="24" height="35" rx="4" fill="#9c7316"/>
        <rect x="11" y="5" width="24" height="35" rx="4" fill="#f1c40f" stroke="#fff5b8" stroke-width="1.8"/>
        <rect x="14" y="8" width="18" height="29" rx="2.5" stroke="#b8860b" stroke-width="1" stroke-dasharray="2 1.5"/>
        <path d="M23 11 L25.2 16 L30.6 16.5 L26.5 20 L27.8 25.3 L23 22.4 L18.2 25.3 L19.5 20 L15.4 16.5 L20.8 16 Z" fill="#c9241b" stroke="#fff" stroke-width="0.8"/>
        <circle cx="23" cy="31" r="2.8" fill="#9c7316" stroke="#fff3b0" stroke-width="0.9"/>
    </svg>`,

    nargile: `<svg class="okey-svg okey-svg-nargile" viewBox="0 0 48 48" fill="none">
        <path class="svg-steam s1" d="M24 6 C21 3, 27 2, 24 0" stroke="#dfe6e9" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M16 42 C14 34, 19 30, 21 25 L27 25 C29 30, 34 34, 32 42 Z" fill="#1b6ca8" stroke="#ffd700" stroke-width="1.5"/>
        <rect x="22" y="13" width="4" height="12" fill="#d4af37" stroke="#fff3b0" stroke-width="1"/>
        <ellipse cx="24" cy="11" rx="5" ry="2.5" fill="#c0392b" stroke="#ffd700" stroke-width="1.2"/>
        <path d="M27 27 C36 26, 39 35, 36 40 C34 43, 39 44, 41 38" stroke="#c0392b" stroke-width="2.2" stroke-linecap="round"/>
    </svg>`,

    // Dinamik Istaka İkon Üreticisi
    rackIcon(woodHex, darkHex, trimHex) {
        return `<svg class="okey-svg okey-svg-rack" viewBox="0 0 48 36" fill="none">
            <path d="M4 26 L44 26 L46 32 L2 32 Z" fill="${darkHex}" stroke="${trimHex}" stroke-width="1.5"/>
            <path d="M6 12 L42 12 L44 26 L4 26 Z" fill="${woodHex}" stroke="${trimHex}" stroke-width="1.4"/>
            <line x1="7" y1="19" x2="41" y2="19" stroke="${darkHex}" stroke-width="2.2"/>
            <!-- Istaka Üzerindeki Minyatür Taşlar -->
            <rect x="10" y="9" width="6" height="9" rx="1.2" fill="#fffdf7" stroke="#d4c9b0" stroke-width="0.8"/>
            <rect x="17.5" y="9" width="6" height="9" rx="1.2" fill="#fffdf7" stroke="#d4c9b0" stroke-width="0.8"/>
            <rect x="25" y="9" width="6" height="9" rx="1.2" fill="#fffdf7" stroke="#d4c9b0" stroke-width="0.8"/>
            <rect x="13" y="16" width="6" height="9" rx="1.2" fill="#fffdf7" stroke="#d4c9b0" stroke-width="0.8"/>
            <rect x="20.5" y="16" width="6" height="9" rx="1.2" fill="#fffdf7" stroke="#d4c9b0" stroke-width="0.8"/>
            <rect x="31" y="16" width="6" height="9" rx="1.2" fill="#f1c40f" stroke="#fff" stroke-width="0.8"/>
            <circle cx="7" cy="29" r="1.4" fill="${trimHex}"/>
            <circle cx="41" cy="29" r="1.4" fill="${trimHex}"/>
        </svg>`;
    },

    // Genel Arayüz ve Aksiyon İkonları
    quickPlay: `<svg class="okey-svg okey-svg-quick" viewBox="0 0 36 36" fill="none">
        <circle cx="18" cy="18" r="15" fill="rgba(46,204,113,0.18)" stroke="#2ecc71" stroke-width="1.6"/>
        <path d="M19.5 6 L10 19.5 H17.5 L15.5 30 L26 16.5 H18.5 L19.5 6 Z" fill="#f1c40f" stroke="#fff7d6" stroke-width="1.2" stroke-linejoin="round"/>
    </svg>`,

    tables: `<svg class="okey-svg okey-svg-tables" viewBox="0 0 36 36" fill="none">
        <ellipse cx="18" cy="19" rx="14" ry="9" fill="#0f5c35" stroke="#f1c40f" stroke-width="2"/>
        <ellipse cx="18" cy="19" rx="10.5" ry="6.2" stroke="#ffd700" stroke-width="1" stroke-dasharray="2.5 2"/>
        <rect x="11" y="15" width="5" height="7" rx="1" fill="#fffdf7" transform="rotate(-12 11 15)"/>
        <rect x="19" y="14" width="5" height="7" rx="1" fill="#f1c40f" transform="rotate(14 19 14)"/>
    </svg>`,

    rewards: `<svg class="okey-svg okey-svg-rewards" viewBox="0 0 36 36" fill="none">
        <rect x="6" y="15" width="24" height="15" rx="2.5" fill="#9c27b0" stroke="#ffd700" stroke-width="1.8"/>
        <rect x="4.5" y="11" width="27" height="5" rx="2" fill="#ba68c8" stroke="#ffd700" stroke-width="1.6"/>
        <rect x="16" y="11" width="4" height="19" fill="#ffd700"/>
        <path d="M18 11 C13 5, 9 8, 13 11 C15 11, 18 11, 18 11 Z" fill="#ffd700"/>
        <path d="M18 11 C23 5, 27 8, 23 11 C21 11, 18 11, 18 11 Z" fill="#ffd700"/>
    </svg>`,

    settings: `<svg class="okey-svg okey-svg-settings" viewBox="0 0 36 36" fill="none">
        <g class="svg-gear-spin" style="transform-origin:18px 18px;">
            <circle cx="18" cy="18" r="9.5" stroke="#7ec8ff" stroke-width="3.2" stroke-dasharray="4.2 3.2"/>
            <circle cx="18" cy="18" r="7.5" fill="#1b3a57" stroke="#aee1ff" stroke-width="1.6"/>
            <circle cx="18" cy="18" r="3.2" fill="#ffd700"/>
        </g>
    </svg>`,

    rules: `<svg class="okey-svg" viewBox="0 0 24 24" fill="none">
        <path d="M4 5.5 C4 4.4, 5.2 3.8, 6.5 4 L11.5 5 V19 L6.5 18 C5.2 17.8, 4 18.4, 4 19.5 Z" fill="#f7d794" stroke="#ffd700" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M20 5.5 C20 4.4, 18.8 3.8, 17.5 4 L12.5 5 V19 L17.5 18 C18.8 17.8, 20 18.4, 20 19.5 Z" fill="#f3c663" stroke="#ffd700" stroke-width="1.5" stroke-linejoin="round"/>
    </svg>`,

    home: `<svg class="okey-svg" viewBox="0 0 24 24" fill="none">
        <path d="M3 11 L12 3.5 L21 11" stroke="#ffd700" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M6 9.5 V19.5 H18 V9.5" fill="rgba(241,196,15,0.2)" stroke="#ffd700" stroke-width="1.8" stroke-linejoin="round"/>
        <rect x="10" y="13.5" width="4" height="6" rx="1" fill="#ffd700"/>
    </svg>`,

    coin: `<svg class="okey-svg okey-svg-coin" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="9.5" fill="#f1c40f" stroke="#fff4b8" stroke-width="1.6"/>
        <circle cx="12" cy="12" r="6.8" fill="#d49b0b" stroke="#ffeaa7" stroke-width="1" stroke-dasharray="2.2 1.4"/>
        <path d="M12 7.5 L14.2 12 L12 16.5 L9.8 12 Z" fill="#fff9d6"/>
    </svg>`,

    pot: `<svg class="okey-svg okey-svg-pot" viewBox="0 0 24 24" fill="none">
        <ellipse cx="12" cy="7" rx="6" ry="2.2" fill="#ffd700" stroke="#fff" stroke-width="1"/>
        <path d="M6 8 C4 13, 5 19, 9 20.5 H15 C19 19, 20 13, 18 8 Z" fill="#e67e22" stroke="#ffd700" stroke-width="1.5"/>
        <circle cx="12" cy="14" r="2.5" fill="#ffd700"/>
    </svg>`,

    zoomIn: `<svg class="okey-svg" viewBox="0 0 24 24" fill="none">
        <circle cx="10.5" cy="10.5" r="6.5" fill="rgba(241,196,15,0.18)" stroke="#ffd700" stroke-width="2"/>
        <line x1="15.5" y1="15.5" x2="20.5" y2="20.5" stroke="#ffd700" stroke-width="2.4" stroke-linecap="round"/>
        <line x1="10.5" y1="7.5" x2="10.5" y2="13.5" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>
        <line x1="7.5" y1="10.5" x2="13.5" y2="10.5" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>
    </svg>`,

    zoomOut: `<svg class="okey-svg" viewBox="0 0 24 24" fill="none">
        <circle cx="10.5" cy="10.5" r="6.5" fill="rgba(46,204,113,0.22)" stroke="#2ecc71" stroke-width="2"/>
        <line x1="15.5" y1="15.5" x2="20.5" y2="20.5" stroke="#2ecc71" stroke-width="2.4" stroke-linecap="round"/>
        <line x1="7.5" y1="10.5" x2="13.5" y2="10.5" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>
    </svg>`,

    camWide: `<svg class="okey-svg" viewBox="0 0 24 24" fill="none">
        <rect x="3" y="6.5" width="18" height="13" rx="2.5" fill="rgba(255,255,255,0.12)" stroke="#ffd700" stroke-width="1.8"/>
        <circle cx="12" cy="13" r="3.5" fill="#ffd700"/>
        <path d="M8 6.5 L9.5 4.5 H14.5 L16 6.5" stroke="#ffd700" stroke-width="1.6" stroke-linecap="round"/>
    </svg>`,

    camFree: `<svg class="okey-svg" viewBox="0 0 24 24" fill="none">
        <path d="M2 12 C5 6.5, 19 6.5, 22 12 C19 17.5, 5 17.5, 2 12 Z" fill="rgba(52,152,219,0.2)" stroke="#5dade2" stroke-width="1.8"/>
        <circle cx="12" cy="12" r="3.2" fill="#ffd700"/>
    </svg>`,

    camTop: `<svg class="okey-svg" viewBox="0 0 24 24" fill="none">
        <rect x="3.5" y="5" width="17" height="14" rx="3" fill="#0f5c35" stroke="#ffd700" stroke-width="1.8"/>
        <rect x="7.5" y="8.5" width="9" height="7" rx="1.5" stroke="#fff" stroke-width="1.2" stroke-dasharray="2 1.5"/>
    </svg>`,

    soundOn: `<svg class="okey-svg" viewBox="0 0 24 24" fill="none">
        <path d="M4 9.5 H8 L13.5 5 V19 L8 14.5 H4 Z" fill="#ffd700" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/>
        <path d="M16.5 8.5 C18.2 10.2, 18.2 13.8, 16.5 15.5" stroke="#2ecc71" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M19 6 C21.8 9, 21.8 15, 19 18" stroke="#2ecc71" stroke-width="1.8" stroke-linecap="round"/>
    </svg>`,

    soundOff: `<svg class="okey-svg" viewBox="0 0 24 24" fill="none">
        <path d="M4 9.5 H8 L13.5 5 V19 L8 14.5 H4 Z" fill="#95a5a6" stroke="#dcdde1" stroke-width="1.2" stroke-linejoin="round"/>
        <line x1="16.5" y1="9.5" x2="21" y2="14.5" stroke="#e74c3c" stroke-width="2" stroke-linecap="round"/>
        <line x1="21" y1="9.5" x2="16.5" y2="14.5" stroke="#e74c3c" stroke-width="2" stroke-linecap="round"/>
    </svg>`,

    drawDeck: `<svg class="okey-svg" viewBox="0 0 24 24" fill="none">
        <rect x="7" y="3" width="12" height="16" rx="2" fill="#dcd4c0" stroke="#8c7c62" stroke-width="1.2"/>
        <rect x="4.5" y="5" width="12" height="16" rx="2" fill="#fffdf7" stroke="#ffd700" stroke-width="1.5"/>
        <path d="M10.5 8.5 V15.5 M10.5 8.5 L7.8 11.2 M10.5 8.5 L13.2 11.2" stroke="#1b8a4b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,

    drawSide: `<svg class="okey-svg" viewBox="0 0 24 24" fill="none">
        <rect x="4" y="4" width="13" height="16" rx="2.2" fill="#fffdf7" stroke="#ffd700" stroke-width="1.5"/>
        <path d="M21 12 H11 M11 12 L14.5 8.5 M11 12 L14.5 15.5" stroke="#2ecc71" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,

    sortRuns: `<svg class="okey-svg" viewBox="0 0 24 24" fill="none">
        <rect x="2.5" y="5" width="5.5" height="14" rx="1.2" fill="#fffdf7" stroke="#c9241b" stroke-width="1.4"/>
        <rect x="9.2" y="5" width="5.5" height="14" rx="1.2" fill="#fffdf7" stroke="#e67e22" stroke-width="1.4"/>
        <rect x="16" y="5" width="5.5" height="14" rx="1.2" fill="#fffdf7" stroke="#2980b9" stroke-width="1.4"/>
        <text x="5.2" y="13.5" text-anchor="middle" fill="#c9241b" font-size="7.5" font-weight="900">1</text>
        <text x="12" y="13.5" text-anchor="middle" fill="#e67e22" font-size="7.5" font-weight="900">2</text>
        <text x="18.7" y="13.5" text-anchor="middle" fill="#2980b9" font-size="7.5" font-weight="900">3</text>
    </svg>`,

    sortPairs: `<svg class="okey-svg" viewBox="0 0 24 24" fill="none">
        <rect x="3" y="5.5" width="7.5" height="13" rx="1.5" fill="#fffdf7" stroke="#c9241b" stroke-width="1.4"/>
        <rect x="13.5" y="5.5" width="7.5" height="13" rx="1.5" fill="#fffdf7" stroke="#c9241b" stroke-width="1.4"/>
        <text x="6.7" y="14" text-anchor="middle" fill="#c9241b" font-size="8" font-weight="900">7</text>
        <text x="17.2" y="14" text-anchor="middle" fill="#c9241b" font-size="8" font-weight="900">7</text>
    </svg>`,

    discard: `<svg class="okey-svg" viewBox="0 0 24 24" fill="none">
        <rect x="5.5" y="5" width="13" height="16" rx="2.2" fill="#fffdf7" stroke="#ff7675" stroke-width="1.5"/>
        <path d="M12 16.5 V8 M12 8 L8.5 11.5 M12 8 L15.5 11.5" stroke="#c9241b" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,

    finishTrophy: `<svg class="okey-svg" viewBox="0 0 24 24" fill="none">
        <path d="M7 4 H17 L15.8 12.5 C15 15.5, 9 15.5, 8.2 12.5 Z" fill="#fff3b0" stroke="#b8860b" stroke-width="1.4"/>
        <path d="M7 6 C4 6, 4 11, 7.5 11.5" stroke="#fff3b0" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M17 6 C20 6, 20 11, 16.5 11.5" stroke="#fff3b0" stroke-width="1.8" stroke-linecap="round"/>
        <rect x="10.8" y="14.5" width="2.4" height="4" fill="#fff3b0"/>
        <rect x="7.5" y="18.5" width="9" height="2.2" rx="1" fill="#fff3b0"/>
    </svg>`,

    // Bot Portre SVG Üreticisi (Her botun kendi saç, bıyık, sakal, gözlük, başörtüsü ve kıyafet rengine göre özgün portre)
    botPortrait(arch) {
        if (!arch) {
            return `<svg class="okey-svg okey-svg-avatar" viewBox="0 0 40 40" fill="none">
                <circle cx="20" cy="20" r="18" fill="#1e3c2f" stroke="#ffd700" stroke-width="1.6"/>
                <circle cx="20" cy="15" r="6.5" fill="#e8be9e"/>
                <path d="M8 35 C9 26, 31 26, 32 35" fill="#2c3e50"/>
            </svg>`;
        }
        const toHex = (n, fallback) => {
            if (typeof n === 'string' && n.startsWith('#')) return n;
            const val = (typeof n === 'number') ? n : fallback;
            return '#' + val.toString(16).padStart(6, '0');
        };
        const feats = arch.features || {};
        const skin = toHex(arch.skinColor ?? arch.skin, 0xf3cfb3);
        const hair = toHex(arch.hairColor ?? arch.hair, 0x2c1b10);
        const jacket = toHex(arch.clothColor ?? arch.jacket, 0x1e3a8a);
        const shirt = toHex(arch.shirtColor ?? arch.shirt, 0xffffff);
        const isFemale = arch.gender === 'female';

        let hairBack = '';
        let hairTop = '';
        if (feats.headscarf) {
            hairBack = `<path d="M7 18 C7 6.5, 33 6.5, 33 18 L35 34 L5 34 Z" fill="${jacket}"/>`;
            hairTop = `<path d="M9 14 C14 9, 26 9, 31 14 C32 23, 29 29, 20 30 C11 29, 8 23, 9 14 Z" fill="none" stroke="#f1c40f" stroke-width="1.2"/>`;
        } else if (isFemale && (feats.hair === 'wavy_chestnut' || feats.hair === 'straight_shoulder_blonde' || feats.frontHairStrands)) {
            hairBack = `<path d="M8 15 C6.5 25, 7 33, 11 35 L29 35 C33 33, 33.5 25, 32 15 Z" fill="${hair}"/>`;
            hairTop = `<path d="M9 16 C9 7.5, 31 7.5, 31 16 C27 11.5, 13 11.5, 9 16 Z" fill="${hair}"/>`;
            if (feats.hair === 'high_bun_gold_pin' || feats.hair === 'high_ponytail') {
                hairBack = `<circle cx="20" cy="6.2" r="4.6" fill="${hair}" stroke="#f1c40f" stroke-width="1"/>` + hairBack;
            }
        } else if (feats.hat === 'kasket') {
            hairTop = `<path d="M7 13.5 C10 7, 30 7, 33 13.5 Z" fill="#4b3621"/><path d="M6 13.5 L35 13.5" stroke="#1f140a" stroke-width="2.2" stroke-linecap="round"/>`;
        } else if (feats.hat === 'cap_backward') {
            hairTop = `<path d="M8.5 14.5 C9 7.5, 31 7.5, 31.5 14.5 Z" fill="#dc2626"/><path d="M28 13.5 L35 14.5" stroke="#991b1b" stroke-width="2.4" stroke-linecap="round"/>`;
        } else {
            hairTop = `<path d="M9.5 16 C9.5 7.2, 30.5 7.2, 30.5 16 C26 11.2, 14 11.2, 9.5 16 Z" fill="${hair}"/>`;
        }

        let facial = '';
        if (feats.mustache === 'pala' || feats.mustache === 'curled' || feats.mustache === 'white_bushy') {
            facial = `<path d="M13.5 21.6 C16.5 19.6, 23.5 19.6, 26.5 21.6 C24 23.4, 16 23.4, 13.5 21.6 Z" fill="${hair}"/>`;
        } else if (feats.stubbleBeard) {
            facial = `<path d="M12 19.5 C12 26.5, 28 26.5, 28 19.5 C26 23, 14 23, 12 19.5 Z" fill="#18181b" opacity="0.5"/>`;
        }

        let glasses = '';
        if (feats.glasses) {
            const gCol = feats.glasses === 'silver_round' ? '#cbd5e1' : '#111827';
            glasses = `<g stroke="${gCol}" stroke-width="1.3" fill="rgba(255,255,255,0.18)">
                <circle cx="16.2" cy="17" r="2.7"/><circle cx="23.8" cy="17" r="2.7"/>
                <line x1="18.9" y1="17" x2="21.1" y2="17"/>
            </g>`;
        }

        return `<svg class="okey-svg okey-svg-avatar" viewBox="0 0 40 40" fill="none">
            <circle cx="20" cy="20" r="18.5" fill="#0d311e" stroke="#d4af37" stroke-width="1.6"/>
            ${hairBack}
            <!-- Omuzlar ve Ceket -->
            <path d="M6 36 C7.5 26.5, 32.5 26.5, 34 36 Z" fill="${jacket}"/>
            <path d="M15 27 L20 35 L25 27 Z" fill="${shirt}"/>
            <!-- Baş ve Yüz -->
            <ellipse cx="20" cy="17.5" rx="8.5" ry="9.5" fill="${skin}"/>
            <!-- Gözler -->
            <circle cx="16.5" cy="17" r="1.15" fill="#1a1a1a"/>
            <circle cx="23.5" cy="17" r="1.15" fill="#1a1a1a"/>
            <!-- Ağız -->
            <path d="M17.5 22.4 Q20 24.0 22.5 22.4" stroke="${isFemale ? '#dc2626' : '#7a3e2e'}" stroke-width="1.3" stroke-linecap="round"/>
            ${facial}
            ${glasses}
            ${hairTop}
        </svg>`;
    }
};

window.OkeyIcons = OkeyIcons;

class ProfileManager {
    constructor() {
        this.STORAGE_KEY = 'okey_3d_profile_data';

        // Seviye İsimleri
        this.levelTitles = [
            'Çaylak Oyuncu',      // Seviye 1
            'Kahveci Çırağı',     // Seviye 2
            'Masa Müdavimi',      // Seviye 3
            'Usta Okeyci',        // Seviye 4
            'Kahvehane Kralı',    // Seviye 5
            'Mahalle Efsanesi',   // Seviye 6
            'Grandmaster Okeyci'  // Seviye 7+
        ];

        // Masalar ve Bahisler (Özgün Vektör İkonlarıyla)
        this.tables = [
            {
                id: 'pratik',
                name: 'Mahalle Kahvesi (Pratik)',
                icon: OkeyIcons.cay,
                entryFee: 0,
                potMultiplier: 0,
                rewardChips: 0,
                rewardXP: 60,
                minLevel: 1,
                desc: 'Ücretsiz, kaybetme riski olmadan alıştırma yapın.'
            },
            {
                id: 'cirak',
                name: 'Çırak Masası',
                icon: OkeyIcons.simit,
                entryFee: 250,
                potMultiplier: 4,
                rewardChips: 1000,
                rewardXP: 150,
                minLevel: 1,
                desc: 'Düşük bahisli eğlenceli başlangıç masası.'
            },
            {
                id: 'usta',
                name: 'Usta Kahvehanesi',
                icon: OkeyIcons.zar,
                entryFee: 1000,
                potMultiplier: 4,
                rewardChips: 4000,
                rewardXP: 300,
                minLevel: 2,
                desc: 'Deneyimli okeycilerin buluştuğu çekişmeli masa.'
            },
            {
                id: 'sampiyon',
                name: 'Şampiyonlar Arenası',
                icon: OkeyIcons.kupa,
                entryFee: 5000,
                potMultiplier: 4,
                rewardChips: 20000,
                rewardXP: 750,
                minLevel: 3,
                desc: 'Yüksek kazanç ve zorlu rakipler.'
            },
            {
                id: 'vip',
                name: 'VIP Altın Salon',
                icon: OkeyIcons.altin_tas,
                entryFee: 20000,
                potMultiplier: 4,
                rewardChips: 80000,
                rewardXP: 2000,
                minLevel: 5,
                desc: 'Büyük oynayanların prestijli özel salonu.'
            }
        ];

        // Ödüller / Kahvehane İkramları Kataloğu (3 başlangıçta açık, diğerleri seviye ile açılır)
        this.rewardsCatalog = [
            {
                id: 'cay',
                name: 'Tavşan Kanı Çay',
                icon: OkeyIcons.cay,
                desc: 'İnce belli bardakta taze demli çay. Masanın olmazsa olmazı.',
                minLevel: 1,
                buff: '+%10 XP Bonusu'
            },
            {
                id: 'simit',
                name: 'Çıtır Sokak Simidi',
                icon: OkeyIcons.simit,
                desc: 'Bol susamlı fırından yeni çıkmış gevrek simit.',
                minLevel: 1,
                buff: 'Oyun başı +50 Çip İkram'
            },
            {
                id: 'oralet',
                name: 'Portakallı Oralet',
                icon: OkeyIcons.oralet,
                desc: 'Nostaljik kahvehane klasiği, sıcacık ve tatlı.',
                minLevel: 1,
                buff: '+%15 Çip Kazancı'
            },
            {
                id: 'kahve',
                name: 'Közde Türk Kahvesi',
                icon: OkeyIcons.kahve,
                desc: 'Bol köpüklü, yanında lokumuyla közde pişirilmiş kahve.',
                minLevel: 2,
                buff: '+%20 XP Bonusu'
            },
            {
                id: 'kupa',
                name: 'Altın Kupa Bardak',
                icon: OkeyIcons.kupa,
                desc: 'Masanın parlayan prestij kupası.',
                minLevel: 3,
                buff: 'Masada Parlayan Kupa Efekti'
            },
            {
                id: 'zar',
                name: 'Kemik Tavla Zarları',
                icon: OkeyIcons.zar,
                desc: 'Şans ve ustalık simgesi antika fildişi zarlar.',
                minLevel: 4,
                buff: 'Çifte Gitmede +%25 Çip'
            },
            {
                id: 'altin_tas',
                name: 'Altın Okey Taşı',
                icon: OkeyIcons.altin_tas,
                desc: 'Efsanevi koleksiyon parçası saf altın işlemeli taş.',
                minLevel: 5,
                buff: 'Okeyle Bitişte 2x Ödül'
            },
            {
                id: 'nargile',
                name: 'VIP Elmalı Nargile',
                icon: OkeyIcons.nargile,
                desc: 'Özel nargile tütünüyle krallara layık keyif.',
                minLevel: 6,
                buff: 'Masa Başı Duman Efekti'
            }
        ];

        this.defaultData = {
            name: 'Usta Oyuncu',
            coins: 5000,
            xp: 0,
            level: 1,
            stats: {
                gamesPlayed: 0,
                gamesWon: 0,
                okeyFinishes: 0,
                totalEarned: 0
            },
            inventory: ['cay', 'simit', 'oralet'],
            equippedItem: 'cay',
            equippedRack: 'ceviz',
            currentTableId: 'cirak'
        };

        this.data = this.loadProfile();
    }

    // Istaka Koleksiyonu (ilk 3 ücretsiz, diğerleri seviye ile açılır)
    getRackCatalog() {
        return [
            { id: 'ceviz', name: 'Klasik Ceviz', icon: OkeyIcons.rackIcon('#6a381b', '#1f0e06', '#f1c40f'), minLevel: 1, desc: 'Geleneksel kahvehane cevizi.', swatch: ['#6a381b', '#1f0e06', '#f1c40f'],
              skin: { wood: 0xffffff, dark: 0x1f0e06, trim: 0xf1c40f, velvet: 0x140804 } },
            { id: 'mese', name: 'Açık Meşe', icon: OkeyIcons.rackIcon('#c79a5b', '#6b4a22', '#d4af37'), minLevel: 1, desc: 'Aydınlık, ferah doğal meşe.', swatch: ['#c79a5b', '#6b4a22', '#d4af37'],
              skin: { wood: 0xd9a766, boost: 2.1, dark: 0x6b4a22, trim: 0xd4af37, velvet: 0x3a2a14 } },
            { id: 'kiraz', name: 'Kırmızı Kiraz', icon: OkeyIcons.rackIcon('#a2402a', '#4a1710', '#e0b24a'), minLevel: 1, desc: 'Sıcak kızıl kiraz ağacı.', swatch: ['#a2402a', '#4a1710', '#e0b24a'],
              skin: { wood: 0xc9503a, boost: 1.9, dark: 0x4a1710, trim: 0xe0b24a, velvet: 0x2a0a08 } },
            { id: 'abanoz', name: 'Siyah Abanoz', icon: OkeyIcons.rackIcon('#1c1c20', '#08080a', '#c9d1d9'), minLevel: 2, desc: 'Cilalı koyu abanoz, gümüş işleme.', swatch: ['#1c1c20', '#08080a', '#c9d1d9'],
              skin: { wood: 0x3a3a42, boost: 1.0, dark: 0x0a0a0c, trim: 0xcfd6dd, velvet: 0x050507, roughness: 0.2, metalness: 0.2 } },
            { id: 'maun', name: 'Maun Saray', icon: OkeyIcons.rackIcon('#7a2a1a', '#2e0d07', '#f1c40f'), minLevel: 3, desc: 'Derin kırmızımsı saray mobilyası maunu.', swatch: ['#7a2a1a', '#2e0d07', '#f1c40f'],
              skin: { wood: 0xb04a30, boost: 1.5, dark: 0x2e0d07, trim: 0xf6d04d, velvet: 0x3a0a0a, roughness: 0.25 } },
            { id: 'zumrut', name: 'Zümrüt Kadife', icon: OkeyIcons.rackIcon('#1c7a4a', '#0a3321', '#ffd700'), minLevel: 4, desc: 'Yeşil lake, altın kaplama.', swatch: ['#1c7a4a', '#0a3321', '#ffd700'],
              skin: { wood: 0x2fae6f, boost: 1.3, dark: 0x0a3321, trim: 0xffd700, velvet: 0x06231a, roughness: 0.22, metalness: 0.2 } },
            { id: 'lacivert', name: 'Gece Mavisi', icon: OkeyIcons.rackIcon('#1f3b7a', '#0a1533', '#e6ecf5'), minLevel: 5, desc: 'Lacivert lake, gümüş kakma.', swatch: ['#1f3b7a', '#0a1533', '#e6ecf5'],
              skin: { wood: 0x3d63c0, boost: 1.2, dark: 0x0a1533, trim: 0xe6ecf5, velvet: 0x070d22, roughness: 0.2, metalness: 0.25 } },
            { id: 'altin', name: 'Saf Altın', icon: OkeyIcons.rackIcon('#e8bd33', '#6b4a05', '#fff2a8'), minLevel: 6, desc: 'Parlak altın kaplama, efsane seviye.', swatch: ['#e8bd33', '#6b4a05', '#fff2a8'],
              skin: { wood: 0xffd54a, boost: 1.1, dark: 0x7a5508, trim: 0xfff2a8, velvet: 0x3a2604, roughness: 0.15, metalness: 0.75 } }
        ];
    }

    equipRack(rackId) {
        const rack = this.getRackCatalog().find(r => r.id === rackId);
        if (!rack || this.data.level < rack.minLevel) return false;
        this.data.equippedRack = rackId;
        this.saveProfile();
        return true;
    }

    getEquippedRackSkin() {
        const cat = this.getRackCatalog();
        const r = cat.find(x => x.id === this.data.equippedRack && this.data.level >= x.minLevel) || cat[0];
        return r.skin;
    }

    loadProfile() {
        const baseUnlockedItems = ['cay', 'simit', 'oralet'];
        try {
            const raw = localStorage.getItem(this.STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                const merged = Object.assign({}, this.defaultData, parsed);
                const currentLevel = merged.level || 1;

                if (!Array.isArray(merged.inventory)) {
                    merged.inventory = [...baseUnlockedItems];
                } else {
                    // Yalnızca kullanıcının seviyesine uygun veya meşru ödülleri envanterde tut
                    merged.inventory = merged.inventory.filter(id => {
                        const r = this.rewardsCatalog.find(item => item.id === id);
                        return r && r.minLevel <= currentLevel;
                    });
                    // Başlangıç seviye 1 ödülleri mutlaka olsun
                    baseUnlockedItems.forEach(id => {
                        if (!merged.inventory.includes(id)) merged.inventory.push(id);
                    });
                }

                // Kuşanılan eşya veya ıstaka kilitliyse varsayılana çek
                const curReward = this.rewardsCatalog.find(r => r.id === merged.equippedItem);
                if (!curReward || curReward.minLevel > currentLevel) {
                    merged.equippedItem = 'cay';
                }

                const curRack = this.getRackCatalog().find(r => r.id === merged.equippedRack);
                if (!curRack || curRack.minLevel > currentLevel) {
                    merged.equippedRack = 'ceviz';
                }

                return merged;
            }
        } catch (e) {
            console.warn('Profil verisi okunamadı:', e);
        }
        return Object.assign({}, this.defaultData);
    }

    saveProfile() {
        try {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.data));
        } catch (e) {
            console.warn('Profil verisi kaydedilemedi:', e);
        }
    }

    // Seviye için gerekli toplam XP (1: 0, 2: 400, 3: 1000, 4: 2000 ...)
    getXPForLevel(lvl) {
        return Math.floor(250 * Math.pow(lvl, 1.4));
    }

    getLevelTitle(lvl) {
        const idx = Math.min(this.levelTitles.length - 1, Math.max(0, lvl - 1));
        return this.levelTitles[idx];
    }

    addXP(amount) {
        this.data.xp += amount;
        let leveledUp = false;
        let newLevel = this.data.level;
        let allUnlocks = { rewards: [], racks: [] };

        while (this.data.xp >= this.getXPForLevel(newLevel)) {
            newLevel++;
            leveledUp = true;
            const stepUnlocks = this.checkLevelUnlocks(newLevel);
            allUnlocks.rewards.push(...stepUnlocks.rewards);
            allUnlocks.racks.push(...stepUnlocks.racks);
        }

        if (leveledUp) {
            this.data.level = newLevel;
        }

        this.saveProfile();
        return {
            leveledUp,
            newLevel,
            currentXP: this.data.xp,
            unlocks: allUnlocks
        };
    }

    addCoins(amount) {
        this.data.coins += Math.max(0, Math.floor(amount));
        this.data.stats.totalEarned += Math.max(0, Math.floor(amount));
        this.saveProfile();
        return this.data.coins;
    }

    deductCoins(amount) {
        if (this.data.coins < amount) return false;
        this.data.coins -= amount;
        this.saveProfile();
        return true;
    }

    checkLevelUnlocks(newLevel) {
        // Yeni seviyeye ulaşınca açılan ikramları bildir
        const unlockedRewards = this.rewardsCatalog.filter(r => r.minLevel <= newLevel && !this.data.inventory.includes(r.id));
        unlockedRewards.forEach(u => {
            this.data.inventory.push(u.id);
        });

        // Yeni seviyeye ulaşınca açılan ıstakalar
        const unlockedRacks = this.getRackCatalog().filter(r => r.minLevel === newLevel);

        return {
            rewards: unlockedRewards,
            racks: unlockedRacks
        };
    }

    // Rastgele İkram Kutusu Açma (Günlük şans veya maç sonu ödülü)
    openLuckyBox() {
        const unowned = this.rewardsCatalog.filter(r => !this.data.inventory.includes(r.id) && r.minLevel <= this.data.level);
        if (unowned.length > 0 && Math.random() < 0.5) {
            const wonItem = unowned[Math.floor(Math.random() * unowned.length)];
            this.data.inventory.push(wonItem.id);
            this.saveProfile();
            return { type: 'item', item: wonItem };
        } else {
            // Çip ikramı
            const wonChips = (Math.floor(Math.random() * 5) + 2) * 200;
            this.addCoins(wonChips);
            return { type: 'chips', amount: wonChips };
        }
    }

    equipItem(itemId) {
        const reward = this.rewardsCatalog.find(r => r.id === itemId);
        if (!reward) return false;

        // Seviye yeterli mi veya envanterde var mı kontrolü
        if (this.data.level < reward.minLevel && !this.data.inventory.includes(itemId)) {
            return false;
        }

        if (!this.data.inventory.includes(itemId)) {
            this.data.inventory.push(itemId);
        }
        this.data.equippedItem = itemId;
        this.saveProfile();
        return true;
    }

    getCurrentTable() {
        return this.tables.find(t => t.id === this.data.currentTableId) || this.tables[1];
    }

    setCurrentTable(tableId) {
        const t = this.tables.find(tbl => tbl.id === tableId);
        if (t && this.data.level >= t.minLevel) {
            this.data.currentTableId = tableId;
            this.saveProfile();
            return true;
        }
        return false;
    }

    claimDailyBonus() {
        const bonus = 1000;
        this.addCoins(bonus);
        return bonus;
    }

    resetProfile() {
        this.data = Object.assign({}, this.defaultData);
        this.saveProfile();
        return this.data;
    }

    setLevel(targetLevel) {
        const lvl = Math.max(1, Math.min(10, Math.floor(targetLevel)));
        this.data.level = lvl;
        this.data.xp = (lvl > 1) ? this.getXPForLevel(lvl - 1) : 0;
        const unlocks = this.checkLevelUnlocks(lvl);
        this.saveProfile();
        return { level: lvl, unlocks };
    }

    unlockAllCollection() {
        if (this.data.level < 7) {
            this.setLevel(7);
        }
        this.rewardsCatalog.forEach(r => {
            if (!this.data.inventory.includes(r.id)) {
                this.data.inventory.push(r.id);
            }
        });
        this.saveProfile();
        return true;
    }
}

window.ProfileManager = ProfileManager;
