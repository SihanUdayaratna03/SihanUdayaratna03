def generate_banner():
    svg = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 600" width="100%" height="100%">
  <defs>

    <!-- Dark blue radial background -->
    <radialGradient id="bg" cx="45%" cy="50%" r="80%">
      <stop offset="0%"   stop-color="#0c1a3a"/>
      <stop offset="50%"  stop-color="#060d22"/>
      <stop offset="100%" stop-color="#020510"/>
    </radialGradient>

    <!-- Blue glow for octocat circle -->
    <radialGradient id="octoBg" cx="50%" cy="45%" r="55%">
      <stop offset="0%"   stop-color="#1a6fff" stop-opacity="0.9"/>
      <stop offset="60%"  stop-color="#0d4acc" stop-opacity="0.8"/>
      <stop offset="100%" stop-color="#051a6b" stop-opacity="0.6"/>
    </radialGradient>

    <!-- Glow filter for the circle -->
    <filter id="circleGlow" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur in="SourceGraphic" stdDeviation="18" result="blur"/>
      <feMerge>
        <feMergeNode in="blur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>

    <!-- Glow filter for GitHub text -->
    <filter id="textGlow" x="-15%" y="-80%" width="130%" height="260%">
      <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="blur"/>
      <feMerge>
        <feMergeNode in="blur"/>
        <feMergeNode in="blur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>

    <!-- Glow for name text -->
    <filter id="nameGlow" x="-10%" y="-60%" width="120%" height="220%">
      <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="blur"/>
      <feMerge>
        <feMergeNode in="blur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>

    <!-- Top-right blue flare -->
    <radialGradient id="flare" cx="100%" cy="0%" r="50%">
      <stop offset="0%"   stop-color="#38b0ff" stop-opacity="0.5"/>
      <stop offset="100%" stop-color="#38b0ff" stop-opacity="0"/>
    </radialGradient>

    <!-- Bottom vignette -->
    <radialGradient id="vignette" cx="50%" cy="50%" r="70%">
      <stop offset="55%"  stop-color="#000000" stop-opacity="0"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0.6"/>
    </radialGradient>

  </defs>

  <!-- Background -->
  <rect width="1200" height="600" fill="url(#bg)"/>

  <!-- Top-right flare -->
  <rect width="1200" height="600" fill="url(#flare)"/>

  <!-- Vignette -->
  <rect width="1200" height="600" fill="url(#vignette)"/>

  <!-- ── Octocat logo group (left-center) ── -->
  <g transform="translate(230, 260)" filter="url(#circleGlow)">
    <!-- Outer glow ring -->
    <circle cx="0" cy="0" r="115" fill="url(#octoBg)" opacity="0.6"/>
    <!-- Main circle -->
    <circle cx="0" cy="0" r="95" fill="url(#octoBg)" opacity="0.95"/>

    <!-- Octocat silhouette (simplified path) -->
    <!-- Head -->
    <ellipse cx="0" cy="-10" rx="48" ry="44" fill="#020c2a"/>
    <!-- Ears -->
    <ellipse cx="-34" cy="-46" rx="10" ry="12" fill="#020c2a" transform="rotate(-15,-34,-46)"/>
    <ellipse cx="34"  cy="-46" rx="10" ry="12" fill="#020c2a" transform="rotate(15,34,-46)"/>
    <!-- Eyes -->
    <ellipse cx="-16" cy="-14" rx="7" ry="8" fill="#1a6fff"/>
    <ellipse cx="16"  cy="-14" rx="7" ry="8" fill="#1a6fff"/>
    <!-- Nose -->
    <ellipse cx="0" cy="2" rx="5" ry="4" fill="#1a6fff"/>
    <!-- Body/tentacles (stylized) -->
    <ellipse cx="0" cy="42" rx="30" ry="24" fill="#020c2a"/>
    <!-- Tentacle left -->
    <path d="M-30 52 Q-55 68 -50 85" stroke="#020c2a" stroke-width="10" fill="none" stroke-linecap="round"/>
    <!-- Tentacle right -->
    <path d="M30 52 Q55 68 50 85" stroke="#020c2a" stroke-width="10" fill="none" stroke-linecap="round"/>
    <!-- Center tentacle -->
    <path d="M0 64 Q0 80 0 90" stroke="#020c2a" stroke-width="10" fill="none" stroke-linecap="round"/>
  </g>

  <!-- ── "GitHub" glowing text ── -->
  <g filter="url(#textGlow)">
    <text
      x="390" y="295"
      font-family="'Segoe UI', 'Inter', 'Helvetica Neue', Arial, sans-serif"
      font-size="148"
      font-weight="700"
      fill="#3a9fff"
      letter-spacing="-2"
    >GitHub</text>
  </g>

  <!-- ── "Sihan Udayaratna" name ── -->
  <g transform="translate(600, 450)" filter="url(#nameGlow)">
    <!-- Divider line -->
    <line x1="-220" y1="-22" x2="220" y2="-22" stroke="#3a9fff" stroke-width="1" opacity="0.45"/>

    <text
      x="0" y="0"
      font-family="'Segoe UI', 'Inter', 'Helvetica Neue', Arial, sans-serif"
      font-size="42"
      font-weight="500"
      fill="#ffffff"
      text-anchor="middle"
      letter-spacing="3"
    >Sihan Udayaratna</text>

    <!-- Subtitle -->
    <text
      x="0" y="36"
      font-family="'Segoe UI', 'Inter', 'Helvetica Neue', Arial, sans-serif"
      font-size="13"
      font-weight="400"
      fill="#5599dd"
      text-anchor="middle"
      letter-spacing="6"
    >SOFTWARE DEVELOPER</text>
  </g>

</svg>'''

    with open('banner.svg', 'w', encoding='utf-8') as f:
        f.write(svg)
    print("banner.svg written successfully.")

if __name__ == '__main__':
    generate_banner()
