def generate_banner_svg():
    width = 1200
    height = 400

    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" width="100%" height="100%">
  <defs>

    <!-- Deep navy background gradient -->
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%"   stop-color="#060a14" />
      <stop offset="50%"  stop-color="#0a0f1e" />
      <stop offset="100%" stop-color="#06080f" />
    </linearGradient>

    <!-- Left blue pillar gradient -->
    <linearGradient id="pillarGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%"   stop-color="#1a4fd6" />
      <stop offset="60%"  stop-color="#1d6ef5" />
      <stop offset="100%" stop-color="#0d2a6b" stop-opacity="0" />
    </linearGradient>

    <!-- Right sphere gradient -->
    <radialGradient id="sphereGrad" cx="60%" cy="40%" r="60%">
      <stop offset="0%"   stop-color="#60aaff" />
      <stop offset="40%"  stop-color="#3a7fe8" />
      <stop offset="70%"  stop-color="#6c4fd8" />
      <stop offset="100%" stop-color="#1a2560" stop-opacity="0.3" />
    </radialGradient>

    <!-- Sphere highlight -->
    <radialGradient id="sphereHighlight" cx="35%" cy="30%" r="40%">
      <stop offset="0%"  stop-color="#a8d4ff" stop-opacity="0.6" />
      <stop offset="100%" stop-color="#a8d4ff" stop-opacity="0" />
    </radialGradient>

    <!-- Soft glow for name text -->
    <filter id="glow" x="-20%" y="-60%" width="140%" height="220%">
      <feGaussianBlur in="SourceGraphic" stdDeviation="8" result="blur" />
      <feMerge>
        <feMergeNode in="blur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>

    <!-- Very subtle vignette -->
    <radialGradient id="vignette" cx="50%" cy="50%" r="70%">
      <stop offset="60%"  stop-color="#000000" stop-opacity="0" />
      <stop offset="100%" stop-color="#000000" stop-opacity="0.5" />
    </radialGradient>

    <clipPath id="leftClip">
      <rect x="0" y="0" width="220" height="{height}" />
    </clipPath>
    <clipPath id="rightClip">
      <rect x="{width - 260}" y="0" width="260" height="{height}" />
    </clipPath>

  </defs>

  <!-- Background -->
  <rect width="{width}" height="{height}" fill="url(#bgGrad)" />

  <!-- ═══ LEFT SIDE: Tall blue 3D pillar / cylinder ═══ -->
  <g clip-path="url(#leftClip)">
    <!-- Main cylinder body -->
    <rect x="-40" y="-20" width="210" height="{height + 40}"
          rx="0" fill="url(#pillarGrad)" opacity="0.85" />
    <!-- Top ellipse cap -->
    <ellipse cx="65" cy="-18" rx="105" ry="22" fill="#2060e8" opacity="0.9" />
    <!-- Top highlight -->
    <ellipse cx="65" cy="-18" rx="75" ry="14" fill="#4a90f8" opacity="0.5" />
    <!-- Left edge shading -->
    <rect x="-40" y="-20" width="30" height="{height + 40}" fill="#000000" opacity="0.35" />
    <!-- Right edge highlight -->
    <rect x="140" y="-20" width="30" height="{height + 40}" fill="#ffffff" opacity="0.04" />
    <!-- Subtle inner glow line -->
    <line x1="60" y1="0" x2="60" y2="{height}" stroke="#6ab0ff" stroke-width="2" opacity="0.2" />
  </g>

  <!-- ═══ RIGHT SIDE: Blue-purple faceted sphere ═══ -->
  <g clip-path="url(#rightClip)">
    <!-- Main sphere -->
    <circle cx="{width - 60}" cy="{height // 2 + 20}" r="200"
            fill="url(#sphereGrad)" opacity="0.92" />
    <!-- Highlight overlay -->
    <circle cx="{width - 60}" cy="{height // 2 + 20}" r="200"
            fill="url(#sphereHighlight)" />
    <!-- Faceted edge lines (polygon feel) -->
    <line x1="{width - 200}" y1="60"  x2="{width - 30}"  y2="190" stroke="#90c8ff" stroke-width="1" opacity="0.25" />
    <line x1="{width - 260}" y1="120" x2="{width - 20}"  y2="300" stroke="#90c8ff" stroke-width="1" opacity="0.20" />
    <line x1="{width - 260}" y1="200" x2="{width - 40}"  y2="{height - 40}" stroke="#90c8ff" stroke-width="1" opacity="0.20" />
    <line x1="{width - 200}" y1="60"  x2="{width - 260}" y2="200" stroke="#90c8ff" stroke-width="1" opacity="0.20" />
    <line x1="{width - 30}"  y1="190" x2="{width - 40}"  y2="{height - 40}" stroke="#90c8ff" stroke-width="1" opacity="0.20" />
    <!-- Bottom dark fade -->
    <ellipse cx="{width - 60}" cy="{height + 100}" rx="200" ry="80"
             fill="#000000" opacity="0.4" />
  </g>

  <!-- Vignette overlay -->
  <rect width="{width}" height="{height}" fill="url(#vignette)" />

  <!-- ═══ CENTER: Name text ═══ -->
  <g transform="translate({width // 2}, {height // 2})">
    <!-- Name -->
    <text
      x="0" y="10"
      font-family="'Segoe UI', 'Inter', 'Helvetica Neue', Arial, sans-serif"
      font-size="56"
      font-weight="700"
      fill="#ffffff"
      text-anchor="middle"
      letter-spacing="4"
      filter="url(#glow)"
    >Sihan Udayaratna</text>

    <!-- Thin divider line -->
    <line x1="-180" y1="38" x2="180" y2="38" stroke="#4a7fff" stroke-width="1" opacity="0.6" />

    <!-- Tagline -->
    <text
      x="0" y="65"
      font-family="'Segoe UI', 'Inter', 'Helvetica Neue', Arial, sans-serif"
      font-size="14"
      font-weight="400"
      fill="#7a9cc8"
      text-anchor="middle"
      letter-spacing="5"
    >SOFTWARE DEVELOPER</text>
  </g>

</svg>
'''

    with open('banner.svg', 'w', encoding='utf-8') as f:
        f.write(svg)
    print("banner.svg generated successfully.")

if __name__ == '__main__':
    generate_banner_svg()
