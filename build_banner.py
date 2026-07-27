with open('github_bg_b64.txt', 'r', encoding='ascii') as f:
    b64 = f.read().strip()

svg = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 800" width="100%" height="100%">\n'
    '  <defs>\n'
    '    <filter id="shadow" x="-5%" y="-40%" width="110%" height="180%">\n'
    '      <feDropShadow dx="0" dy="0" stdDeviation="16" flood-color="#000" flood-opacity="0.9"/>\n'
    '    </filter>\n'
    '  </defs>\n\n'
    '  <!-- GitHub background image -->\n'
    '  <image href="data:image/png;base64,' + b64 + '" x="0" y="0" width="1600" height="800" preserveAspectRatio="xMidYMid slice"/>\n\n'
    '  <!-- Dark overlay -->\n'
    '  <rect width="1600" height="800" fill="black" opacity="0.45"/>\n\n'
    '  <!-- Name only -->\n'
    '  <text\n'
    '    x="800" y="430"\n'
    '    font-family="\'Segoe UI\', \'Inter\', Arial, sans-serif"\n'
    '    font-size="80"\n'
    '    font-weight="300"\n'
    '    fill="#ffffff"\n'
    '    text-anchor="middle"\n'
    '    letter-spacing="8"\n'
    '    filter="url(#shadow)"\n'
    '  >Sihan Udayaratna</text>\n\n'
    '</svg>\n'
)

with open('banner.svg', 'w', encoding='utf-8') as f:
    f.write(svg)
print("Done.")
