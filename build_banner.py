with open('earth_bg_b64.txt', 'r', encoding='ascii') as f:
    b64 = f.read().strip()

svg = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 800" width="100%" height="100%">\n'
    '  <defs>\n'
    '    <filter id="shadow" x="-5%" y="-50%" width="110%" height="200%">\n'
    '      <feDropShadow dx="0" dy="2" stdDeviation="20" flood-color="#000000" flood-opacity="1"/>\n'
    '    </filter>\n'
    '  </defs>\n\n'
    '  <!-- Earth from space background -->\n'
    '  <image href="data:image/png;base64,' + b64 + '" x="0" y="0" width="1600" height="800" preserveAspectRatio="xMidYMid slice"/>\n\n'
    '  <!-- Subtle dark overlay so name reads clearly -->\n'
    '  <rect width="1600" height="800" fill="black" opacity="0.25"/>\n\n'
    '  <!-- Name -->\n'
    '  <text\n'
    '    x="800" y="200"\n'
    '    font-family="\'Segoe UI\', \'Inter\', \'Helvetica Neue\', Arial, sans-serif"\n'
    '    font-size="86"\n'
    '    font-weight="300"\n'
    '    fill="#ffffff"\n'
    '    text-anchor="middle"\n'
    '    letter-spacing="10"\n'
    '    filter="url(#shadow)"\n'
    '  >Sihan Udayaratna</text>\n\n'
    '</svg>\n'
)

with open('banner.svg', 'w', encoding='utf-8') as f:
    f.write(svg)
print("Done.")
