with open('github_bg_b64.txt', 'r', encoding='ascii') as f:
    b64 = f.read().strip()

svg = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 800" width="100%" height="100%">
  <defs>
    <filter id="textShadow" x="-10%" y="-50%" width="120%" height="200%">
      <feDropShadow dx="0" dy="0" stdDeviation="14" flood-color="#000000" flood-opacity="0.85"/>
    </filter>
  </defs>

  <!-- Actual GitHub background image embedded as base64 -->
  <image href="data:image/png;base64,""" + b64 + """" x="0" y="0" width="1600" height="800" preserveAspectRatio="xMidYMid slice"/>

  <!-- Subtle dark overlay so text pops cleanly -->
  <rect width="1600" height="800" fill="black" opacity="0.32"/>

  <!-- Centered name text group -->
  <g transform="translate(800, 460)">

    <!-- Name -->
    <text
      x="0" y="0"
      font-family="'Segoe UI', 'Inter', 'Helvetica Neue', Arial, sans-serif"
      font-size="72"
      font-weight="600"
      fill="#ffffff"
      text-anchor="middle"
      letter-spacing="3"
      filter="url(#textShadow)"
    >Sihan Udayaratna</text>

    <!-- Divider -->
    <line x1="-200" y1="28" x2="200" y2="28" stroke="#ffffff" stroke-width="1" opacity="0.45"/>

    <!-- Tagline -->
    <text
      x="0" y="58"
      font-family="'Segoe UI', 'Inter', 'Helvetica Neue', Arial, sans-serif"
      font-size="16"
      font-weight="400"
      fill="#aaccff"
      text-anchor="middle"
      letter-spacing="6"
    >SOFTWARE DEVELOPER</text>

  </g>
</svg>"""

with open('banner.svg', 'w', encoding='utf-8') as f:
    f.write(svg)

print('Done! banner.svg written.')
