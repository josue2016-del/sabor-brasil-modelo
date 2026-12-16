/* Ilustrações vetoriais locais — fallback das fotos */

function artFrame(bg, inner, viewBox) {
  return '<svg xmlns="http://www.w3.org/2000/svg" class="art-svg" viewBox="' + (viewBox || '0 0 400 300') + '" ' +
    'preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
    '<rect width="400" height="300" fill="' + bg + '"/>' +
    '<ellipse cx="200" cy="252" rx="142" ry="16" fill="#173429" opacity="0.07"/>' +
    inner + '</svg>';
}

const ART = {
  picanha: artFrame('#E7EDE5',
    '<path d="M104 188c-4-42 34-78 92-84 64-7 116 22 116 60 0 31-35 52-92 55-54 3-113-7-116-31Z" fill="#9C4A38"/>' +
    '<path d="M118 170c24-33 78-49 132-37 22 5 39 15 48 27-24-12-54-14-82-7-38 10-68 30-98 17Z" fill="#E8DCC4"/>' +
    '<path d="M142 197c22-18 55-26 85-20m-69 32c26-16 57-22 84-16" fill="none" stroke="#D7B7A3" stroke-width="5" stroke-linecap="round" opacity="0.8"/>'),
  linguica: artFrame('#EDE7DC',
    '<g transform="rotate(-7 200 138)"><rect x="108" y="112" width="188" height="44" rx="22" fill="#A6513F"/>' +
    '<path d="M146 126h108" stroke="#D9A08A" stroke-width="5" stroke-linecap="round" opacity="0.75"/></g>' +
    '<g transform="rotate(4 200 178)"><rect x="96" y="156" width="206" height="44" rx="22" fill="#934433"/>' +
    '<path d="M136 170h126" stroke="#D9A08A" stroke-width="5" stroke-linecap="round" opacity="0.65"/></g>' +
    '<g transform="rotate(12 200 214)"><rect x="116" y="200" width="170" height="40" rx="20" fill="#AE5B45"/></g>'),
  feijao: artFrame('#EAE6DA',
    '<path d="M96 170q104 84 208 0Z" fill="#0E6B4F"/>' +
    '<ellipse cx="200" cy="170" rx="104" ry="36" fill="#F3EFE5"/>' +
    '<g fill="#2B2E27">' +
    '<ellipse cx="160" cy="162" rx="9" ry="6" transform="rotate(-25 160 162)"/>' +
    '<ellipse cx="188" cy="172" rx="9" ry="6" transform="rotate(18 188 172)"/>' +
    '<ellipse cx="216" cy="160" rx="9" ry="6" transform="rotate(-10 216 160)"/>' +
    '<ellipse cx="240" cy="176" rx="9" ry="6" transform="rotate(30 240 176)"/>' +
    '<ellipse cx="178" cy="185" rx="9" ry="6" transform="rotate(-32 178 185)"/>' +
    '<ellipse cx="212" cy="187" rx="9" ry="6" transform="rotate(8 212 187)"/>' +
    '<ellipse cx="146" cy="178" rx="9" ry="6" transform="rotate(40 146 178)"/>' +
    '<ellipse cx="252" cy="158" rx="8" ry="5" transform="rotate(-20 252 158)"/></g>'),
  farofa: artFrame('#F0E9D9',
    '<path d="M98 170q102 82 204 0Z" fill="#C88A3D"/>' +
    '<ellipse cx="200" cy="170" rx="102" ry="35" fill="#E7C893"/>' +
    '<g fill="#B47A31"><circle cx="158" cy="164" r="3.4"/><circle cx="178" cy="177" r="3"/>' +
    '<circle cx="198" cy="158" r="3.6"/><circle cx="220" cy="173" r="3.2"/>' +
    '<circle cx="240" cy="160" r="3"/><circle cx="186" cy="158" r="2.8"/>' +
    '<circle cx="210" cy="184" r="3.4"/><circle cx="252" cy="174" r="3"/>' +
    '<circle cx="146" cy="176" r="2.8"/><circle cx="230" cy="184" r="2.6"/></g>'),
  arroz: artFrame('#E5EBE8',
    '<path d="M98 170q102 82 204 0Z" fill="#0E6B4F"/>' +
    '<ellipse cx="200" cy="170" rx="102" ry="35" fill="#FAF8F1"/>' +
    '<g fill="#D8DCD2"><ellipse cx="162" cy="164" rx="7" ry="3" transform="rotate(20 162 164)"/>' +
    '<ellipse cx="186" cy="176" rx="7" ry="3" transform="rotate(-15 186 176)"/>' +
    '<ellipse cx="212" cy="160" rx="7" ry="3" transform="rotate(35 212 160)"/>' +
    '<ellipse cx="238" cy="174" rx="7" ry="3" transform="rotate(-25 238 174)"/>' +
    '<ellipse cx="202" cy="184" rx="7" ry="3" transform="rotate(10 202 184)"/>' +
    '<ellipse cx="150" cy="178" rx="7" ry="3" transform="rotate(-8 150 178)"/></g>'),
  guarana: artFrame('#E6ECE7',
    '<rect x="132" y="76" width="88" height="158" rx="12" fill="#B8762F"/>' +
    '<ellipse cx="176" cy="78" rx="44" ry="12" fill="#D8D9D2"/>' +
    '<path d="M132 128h88v34h-88z" fill="#E8B15E"/>' +
    '<path d="M132 168h88v66h-88z" fill="#A76726"/>' +
    '<path d="M246 118h38l-5 108h-28Z" fill="#F7F6F0" opacity="0.9"/>' +
    '<path d="M248 150h34l-4 76h-26Z" fill="#C88A3D"/>' +
    '<path d="M240 116h50" stroke="#D8D9D2" stroke-width="5" stroke-linecap="round"/>'),
  requeijao: artFrame('#EFEAE0',
    '<path d="M124 140h152l-14 100H138Z" fill="#FAF9F5"/>' +
    '<ellipse cx="200" cy="140" rx="76" ry="22" fill="#E3E6DE"/>' +
    '<ellipse cx="200" cy="140" rx="60" ry="14" fill="#F7F5EE"/>' +
    '<path d="M244 122l34-58 8 5-28 63Z" fill="#B9C0B8"/>' +
    '<ellipse cx="284" cy="62" rx="12" ry="8" transform="rotate(38 284 62)" fill="#D6DBD3"/>'),
  queijoCoalho: artFrame('#EEE7D8',
    '<g stroke="#A98252" stroke-width="5" stroke-linecap="round"><path d="M112 250 196 84"/>' +
    '<path d="M188 250 254 84"/><path d="M256 250 312 96"/></g>' +
    '<g fill="#F0DCA6" stroke="#D8BC7F" stroke-width="3">' +
    '<rect x="176" y="106" width="34" height="30" rx="4" transform="rotate(-25 193 121)"/>' +
    '<rect x="164" y="148" width="34" height="30" rx="4" transform="rotate(-25 181 163)"/>' +
    '<rect x="152" y="190" width="34" height="30" rx="4" transform="rotate(-25 169 205)"/>' +
    '<rect x="234" y="106" width="34" height="30" rx="4" transform="rotate(-20 251 121)"/>' +
    '<rect x="218" y="150" width="34" height="30" rx="4" transform="rotate(-20 235 165)"/>' +
    '<rect x="302" y="116" width="34" height="30" rx="4" transform="rotate(-18 319 131)"/>' +
    '<rect x="284" y="160" width="34" height="30" rx="4" transform="rotate(-18 301 175)"/></g>'),
  paoDeQueijo: artFrame('#EFE6D9',
    '<path d="M92 216q108 34 216 0v14q-108 34-216 0Z" fill="#C8BBA5"/>' +
    '<g fill="#D7A75E"><circle cx="150" cy="172" r="34"/><circle cx="214" cy="158" r="38"/>' +
    '<circle cx="272" cy="176" r="32"/><circle cx="180" cy="212" r="30"/><circle cx="244" cy="212" r="28"/></g>' +
    '<g fill="#E8C68C" opacity="0.8"><circle cx="140" cy="162" r="10"/><circle cx="204" cy="146" r="11"/>' +
    '<circle cx="264" cy="166" r="9"/><circle cx="172" cy="203" r="8"/><circle cx="236" cy="204" r="8"/></g>'),
  coxinha: artFrame('#E9E7DD',
    '<g fill="#D2A053"><path d="M138 118c34 8 58 46 56 96-30-4-62-42-56-96Z"/>' +
    '<path d="M196 108c34 8 58 46 56 96-30-4-62-42-56-96Z"/>' +
    '<path d="M254 122c32 8 56 44 54 92-30-4-60-40-54-92Z"/></g>' +
    '<g fill="#E8C486" opacity="0.85"><ellipse cx="150" cy="150" rx="9" ry="16" transform="rotate(18 150 150)"/>' +
    '<ellipse cx="208" cy="140" rx="9" ry="16" transform="rotate(18 208 140)"/>' +
    '<ellipse cx="266" cy="154" rx="9" ry="16" transform="rotate(18 266 154)"/></g>'),
  ervaMate: artFrame('#E4EBE2',
    '<path d="M124 128q76-24 152 0c-6 78-30 112-76 112s-70-34-76-112Z" fill="#9A7546"/>' +
    '<ellipse cx="200" cy="128" rx="76" ry="20" fill="#5E4529"/>' +
    '<ellipse cx="200" cy="127" rx="62" ry="13" fill="#3E5B35"/>' +
    '<path d="M232 118q40-54 84-32-8 58-84 32Z" fill="#52733D"/>' +
    '<path d="M252 96q34-18 56-12" stroke="#7C9A62" stroke-width="4" fill="none" stroke-linecap="round"/>'),
  leiteCondensado: artFrame('#E7E9E6',
    '<rect x="118" y="82" width="92" height="158" rx="12" fill="#F7F7F2"/>' +
    '<ellipse cx="164" cy="84" rx="46" ry="12" fill="#D2D8D6"/>' +
    '<path d="M118 126h92v44h-92z" fill="#A8BECB"/>' +
    '<path d="M118 170h92v70h-92z" fill="#EDEEEA"/>' +
    '<path d="M232 174q68 0 68 38c0 30-30 40-68 40Z" fill="#F5F2E6"/>' +
    '<ellipse cx="266" cy="174" rx="34" ry="11" fill="#E4D8AD"/>'),
  hero: (function () {
    return '<svg xmlns="http://www.w3.org/2000/svg" class="art-svg art-hero" viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<rect width="800" height="600" fill="#8F8F8F"/>' +
      '<circle cx="596" cy="150" r="172" fill="#2E8B57" opacity="0.55"/>' +
      '<path d="M0 424h800v176H0Z" fill="#E4E4E4"/>' +
      '<path d="M0 424h800v12H0Z" fill="#B0B0B0"/>' +
      '<path d="M74 258h172l16 166H58Z" fill="#C8A16A"/>' +
      '<path d="M74 258h172l4 38H70Z" fill="#B78C54"/>' +
      '<path d="M300 372q-4-72 74-92 86-22 136 32 30 34 14 62Z" fill="#9C4A38"/>' +
      '<path d="M318 332q30-44 104-40 40 2 66 26-60-10-104 2-40 11-66 12Z" fill="#E8DCC4"/>' +
      '<rect x="558" y="268" width="84" height="156" rx="11" fill="#B8762F"/>' +
      '<path d="M558 316h84v32h-84z" fill="#E8B15E"/>' +
      '<ellipse cx="600" cy="269" rx="42" ry="11" fill="#D8D9D2"/>' +
      '<path d="M96 170q102 82 204 0Z" fill="#0E6B4F" transform="translate(-30 230) scale(0.82)"/>' +
      '<ellipse cx="200" cy="398" rx="104" ry="36" fill="#F3EFE5" transform="translate(-30 230) scale(0.82)"/>' +
      '<g fill="#F0DCA6"><circle cx="376" cy="402" r="24"/><circle cx="420" cy="392" r="27"/>' +
      '<circle cx="464" cy="404" r="23"/></g>' +
      '<path d="M676 396h70v30h-70z" fill="#C8BBA5"/>' +
      '<g fill="#52733D"><path d="M690 396q26-52 56-30-8 38-56 30Z"/></g>' +
      '</svg>';
  })()
};

function artDataURI(key) {
  const svg = ART[key] || ART.feijao;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
