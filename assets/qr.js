/* ============================================================
   Sabor Brasil Market — QR Code local (byte mode, nível M)
   Sem dependências externas e sem chamadas de rede.
   API:
     SBQR.encode(texto)   -> { version, size, mask, modules }
     SBQR.svg(texto, opts) -> string SVG pronta para imprimir
     SBQR.matrix(texto)   -> array de arrays 0/1
   Versões suportadas: 1 a 15 (até 415 bytes com nível M).
   ============================================================ */

(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.SBQR = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /* ---------- aritmética de Galois (GF 256) ---------- */
  var EXP = new Uint8Array(512);
  var LOG = new Uint8Array(256);

  (function () {
    var x = 1;
    for (var i = 0; i < 255; i += 1) {
      EXP[i] = x;
      LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11D;
    }
    for (var j = 255; j < 512; j += 1) EXP[j] = EXP[j - 255];
  })();

  function gfMul(a, b) {
    return (a === 0 || b === 0) ? 0 : EXP[LOG[a] + LOG[b]];
  }

  /* Coeficientes do polinômio gerador de Reed-Solomon (grau n). */
  function generator(n) {
    var poly = [1];
    for (var i = 0; i < n; i += 1) {
      var next = [];
      for (var k = 0; k <= poly.length; k += 1) next[k] = 0;
      for (var j = 0; j < poly.length; j += 1) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], EXP[i]);
      }
      poly = next;
    }
    return poly;
  }

  /* Códigos de correção para um bloco de dados. */
  function rsRemainder(data, degree) {
    var gen = generator(degree);
    var res = [];
    for (var i = 0; i < degree; i += 1) res[i] = 0;
    for (var d = 0; d < data.length; d += 1) {
      var factor = data[d] ^ res[0];
      res.shift();
      res.push(0);
      for (var j = 0; j < degree; j += 1) res[j] ^= gfMul(gen[j + 1], factor);
    }
    return res;
  }

  /* ---------- tabelas do padrão (nível M) ---------- */
  var EC_BLOCKS_M = [
    1, 1, 1, 2, 2, 4, 4, 4, 5, 5,
    5, 8, 9, 9, 10, 10, 11, 13, 14, 16,
    17, 17, 18, 20, 21, 23, 25, 26, 28, 29,
    31, 33, 35, 37, 38, 40, 43, 45, 47, 49
  ];

  var EC_CODEWORDS_M = [
    10, 16, 26, 36, 48, 64, 72, 88, 110, 130,
    150, 176, 198, 216, 240, 280, 308, 338, 364, 416,
    442, 476, 504, 560, 588, 644, 700, 728, 784, 812,
    868, 924, 980, 1036, 1064, 1120, 1204, 1260, 1316, 1372
  ];

  var MAX_VERSION = 15;

  /* Total de codewords (dados + correção) por versão. */
  function totalCodewords(version) {
    var result = (16 * version + 128) * version + 64;
    if (version >= 2) {
      var numAlign = Math.floor(version / 7) + 2;
      result -= (25 * numAlign - 10) * numAlign - 55;
      if (version >= 7) result -= 36;
    }
    return Math.floor(result / 8);
  }

  function blockLayout(version) {
    var total = totalCodewords(version);
    var ecTotal = EC_CODEWORDS_M[version - 1];
    var blocks = EC_BLOCKS_M[version - 1];
    var dataTotal = total - ecTotal;
    var group2 = total % blocks;
    var group1 = blocks - group2;
    var dataShort = Math.floor(dataTotal / blocks);
    return {
      total: total,
      ecTotal: ecTotal,
      ecCount: ecTotal / blocks,
      blocks: blocks,
      group1: group1,
      group2: group2,
      dataShort: dataShort,
      dataLong: dataShort + 1,
      dataTotal: dataTotal
    };
  }

  function countBits(version) {
    return version < 10 ? 8 : 16;
  }

  /* ---------- bits de dados ---------- */
  function utf8Bytes(text) {
    if (typeof TextEncoder === 'function') return new TextEncoder().encode(text);
    var out = [];
    var str = unescape(encodeURIComponent(text));
    for (var i = 0; i < str.length; i += 1) out.push(str.charCodeAt(i));
    return new Uint8Array(out);
  }

  function pickVersion(byteLength) {
    for (var v = 1; v <= MAX_VERSION; v += 1) {
      var capacity = blockLayout(v).dataTotal * 8;
      if (4 + countBits(v) + byteLength * 8 <= capacity) return v;
    }
    return 0;
  }

  function dataBytes(bytes, version) {
    var layout = blockLayout(version);
    var capacityBits = layout.dataTotal * 8;
    var bits = [];

    function put(value, length) {
      for (var i = length - 1; i >= 0; i -= 1) bits.push((value >>> i) & 1);
    }

    put(4, 4);                       /* modo byte */
    put(bytes.length, countBits(version));
    for (var i = 0; i < bytes.length; i += 1) put(bytes[i], 8);

    var remaining = capacityBits - bits.length;
    if (remaining > 0) {
      var terminator = Math.min(4, remaining);
      for (var t = 0; t < terminator; t += 1) bits.push(0);
    }
    while (bits.length % 8 !== 0) bits.push(0);

    var out = [];
    for (var b = 0; b < bits.length; b += 8) {
      var value = 0;
      for (var k = 0; k < 8; k += 1) value = (value << 1) | bits[b + k];
      out.push(value);
    }
    var padIndex = 0;
    while (out.length < layout.dataTotal) {
      out.push(padIndex % 2 ? 0x11 : 0xEC);
      padIndex += 1;
    }
    return out;
  }

  function interleave(data, version) {
    var layout = blockLayout(version);
    var offset = 0;
    var dc = [];
    var ec = [];
    var maxLen = 0;
    for (var b = 0; b < layout.blocks; b += 1) {
      var size = b < layout.group1 ? layout.dataShort : layout.dataLong;
      var block = data.slice(offset, offset + size);
      dc.push(block);
      ec.push(rsRemainder(block, layout.ecCount));
      offset += size;
      if (size > maxLen) maxLen = size;
    }
    var out = [];
    var i;
    var r;
    for (i = 0; i < maxLen; i += 1) {
      for (r = 0; r < layout.blocks; r += 1) {
        if (i < dc[r].length) out.push(dc[r][i]);
      }
    }
    for (i = 0; i < layout.ecCount; i += 1) {
      for (r = 0; r < layout.blocks; r += 1) out.push(ec[r][i]);
    }
    return out;
  }

  /* ---------- padrões fixos ---------- */
  function alignmentCoords(version) {
    if (version === 1) return [];
    var count = Math.floor(version / 7) + 2;
    var size = version * 4 + 17;
    var intervals = size === 145 ? 26 : Math.ceil((size - 13) / (2 * count - 2)) * 2;
    var positions = [size - 7];
    for (var i = 1; i < count - 1; i += 1) positions[i] = positions[i - 1] - intervals;
    positions.push(6);
    return positions.reverse();
  }

  /* BCH(15,5): nível M fixo em 0b00. */
  function formatBits(mask) {
    var data = mask;
    var rem = data;
    for (var i = 0; i < 10; i += 1) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    return ((data << 10) | rem) ^ 0x5412;
  }

  /* BCH(18,6) para versões 7+. */
  function versionBits(version) {
    var rem = version;
    for (var i = 0; i < 12; i += 1) rem = (rem << 1) ^ ((rem >>> 11) * 0x1F25);
    return (version << 12) | rem;
  }

  function maskAt(pattern, row, col) {
    switch (pattern) {
      case 0: return (row + col) % 2 === 0;
      case 1: return row % 2 === 0;
      case 2: return col % 3 === 0;
      case 3: return (row + col) % 3 === 0;
      case 4: return (Math.floor(row / 2) + Math.floor(col / 3)) % 2 === 0;
      case 5: return (row * col) % 2 + (row * col) % 3 === 0;
      case 6: return ((row * col) % 2 + (row * col) % 3) % 2 === 0;
      case 7: return ((row * col) % 3 + (row + col) % 2) % 2 === 0;
      default: return false;
    }
  }

  /* ---------- montagem da matriz ---------- */
  function buildMatrix(version, codewords, mask) {
    var size = version * 4 + 17;
    var grid = [];
    var fixed = [];
    var row;
    var col;
    for (row = 0; row < size; row += 1) {
      grid[row] = new Uint8Array(size);
      fixed[row] = new Uint8Array(size);
    }

    function set(r, c, value, isFixed) {
      if (r < 0 || c < 0 || r >= size || c >= size) return;
      grid[r][c] = value ? 1 : 0;
      if (isFixed) fixed[r][c] = 1;
    }

    /* localizadores + separadores */
    var finders = [[0, 0], [size - 7, 0], [0, size - 7]];
    finders.forEach(function (pos) {
      for (var r = -1; r <= 7; r += 1) {
        for (var c = -1; c <= 7; c += 1) {
          var dark = (r >= 0 && r <= 6 && (c === 0 || c === 6)) ||
            (c >= 0 && c <= 6 && (r === 0 || r === 6)) ||
            (r >= 2 && r <= 4 && c >= 2 && c <= 4);
          set(pos[0] + r, pos[1] + c, dark, true);
        }
      }
    });

    /* linhas de sincronismo */
    for (var t = 8; t < size - 8; t += 1) {
      set(t, 6, t % 2 === 0, true);
      set(6, t, t % 2 === 0, true);
    }

    /* padrões de alinhamento */
    var coords = alignmentCoords(version);
    for (var a = 0; a < coords.length; a += 1) {
      for (var b = 0; b < coords.length; b += 1) {
        var last = coords.length - 1;
        if ((a === 0 && b === 0) || (a === 0 && b === last) || (a === last && b === 0)) continue;
        var cr = coords[a];
        var cc = coords[b];
        for (var dr = -2; dr <= 2; dr += 1) {
          for (var dc = -2; dc <= 2; dc += 1) {
            var isDark = dr === -2 || dr === 2 || dc === -2 || dc === 2 || (dr === 0 && dc === 0);
            set(cr + dr, cc + dc, isDark, true);
          }
        }
      }
    }

    /* informação de formato (reserva a área) */
    var bits = formatBits(0);
    for (var i = 0; i < 15; i += 1) {
      var mod = ((bits >> i) & 1) === 1;
      if (i < 6) set(i, 8, mod, true);
      else if (i < 8) set(i + 1, 8, mod, true);
      else set(size - 15 + i, 8, mod, true);

      if (i < 8) set(8, size - i - 1, mod, true);
      else if (i < 9) set(8, 7, mod, true);
      else set(8, 15 - i - 1, mod, true);
    }
    set(size - 8, 8, true, true);

    /* informação de versão */
    if (version >= 7) {
      var vbits = versionBits(version);
      for (var v = 0; v < 18; v += 1) {
        var bit = ((vbits >> v) & 1) === 1;
        var vr = Math.floor(v / 3);
        var vc = v % 3 + size - 11;
        set(vr, vc, bit, true);
        set(vc, vr, bit, true);
      }
    }

    /* dados em zigue-zague */
    var byteIndex = 0;
    var bitIndex = 7;
    var inc = -1;
    row = size - 1;
    for (col = size - 1; col > 0; col -= 2) {
      if (col === 6) col -= 1;
      for (;;) {
        for (var side = 0; side < 2; side += 1) {
          var x = col - side;
          if (!fixed[row][x]) {
            var value = false;
            if (byteIndex < codewords.length) {
              value = ((codewords[byteIndex] >>> bitIndex) & 1) === 1;
            }
            grid[row][x] = value ? 1 : 0;
            bitIndex -= 1;
            if (bitIndex === -1) { byteIndex += 1; bitIndex = 7; }
          }
        }
        row += inc;
        if (row < 0 || row >= size) { row -= inc; inc = -inc; break; }
      }
    }

    /* máscara + informação de formato definitiva */
    for (row = 0; row < size; row += 1) {
      for (col = 0; col < size; col += 1) {
        if (fixed[row][col]) continue;
        if (maskAt(mask, row, col)) grid[row][col] ^= 1;
      }
    }

    var finalBits = formatBits(mask);
    for (var f = 0; f < 15; f += 1) {
      var m = ((finalBits >> f) & 1) === 1;
      if (f < 6) set(f, 8, m, true);
      else if (f < 8) set(f + 1, 8, m, true);
      else set(size - 15 + f, 8, m, true);

      if (f < 8) set(8, size - f - 1, m, true);
      else if (f < 9) set(8, 7, m, true);
      else set(8, 15 - f - 1, m, true);
    }
    set(size - 8, 8, true, true);

    return grid;
  }

  /* ---------- penalidades (escolha da máscara) ---------- */
  function penalty(grid) {
    var size = grid.length;
    var points = 0;
    var row;
    var col;

    /* N1 — sequências de 5+ módulos iguais */
    for (row = 0; row < size; row += 1) {
      var runRow = 1;
      var runCol = 1;
      for (col = 1; col < size; col += 1) {
        if (grid[row][col] === grid[row][col - 1]) runRow += 1;
        else { if (runRow >= 5) points += 3 + (runRow - 5); runRow = 1; }
        if (grid[col][row] === grid[col - 1][row]) runCol += 1;
        else { if (runCol >= 5) points += 3 + (runCol - 5); runCol = 1; }
      }
      if (runRow >= 5) points += 3 + (runRow - 5);
      if (runCol >= 5) points += 3 + (runCol - 5);
    }

    /* N2 — blocos 2x2 da mesma cor */
    var blocks = 0;
    for (row = 0; row < size - 1; row += 1) {
      for (col = 0; col < size - 1; col += 1) {
        var sum = grid[row][col] + grid[row][col + 1] + grid[row + 1][col] + grid[row + 1][col + 1];
        if (sum === 0 || sum === 4) blocks += 1;
      }
    }
    points += blocks * 3;

    /* N3 — padrão tipo localizador 1:1:3:1:1 */
    var patterns = 0;
    for (row = 0; row < size; row += 1) {
      var bitsRow = 0;
      var bitsCol = 0;
      for (col = 0; col < size; col += 1) {
        bitsRow = ((bitsRow << 1) & 0x7FF) | grid[row][col];
        if (col >= 10 && (bitsRow === 0x5D0 || bitsRow === 0x05D)) patterns += 1;
        bitsCol = ((bitsCol << 1) & 0x7FF) | grid[col][row];
        if (col >= 10 && (bitsCol === 0x5D0 || bitsCol === 0x05D)) patterns += 1;
      }
    }
    points += patterns * 40;

    /* N4 — proporção de módulos escuros */
    var dark = 0;
    for (row = 0; row < size; row += 1) {
      for (col = 0; col < size; col += 1) dark += grid[row][col];
    }
    var percent = dark * 100 / (size * size);
    points += Math.abs(Math.ceil(percent / 5) - 10) * 10;

    return points;
  }

  /* ---------- API ---------- */
  function encode(text, options) {
    var value = String(text == null ? '' : text);
    if (!value) return null;
    var bytes = utf8Bytes(value);
    var version = pickVersion(bytes.length);
    if (!version) return null;

    var codewords = interleave(dataBytes(bytes, version), version);
    var best = 0;
    var bestScore = Infinity;

    for (var mask = 0; mask < 8; mask += 1) {
      var grid = buildMatrix(version, codewords, mask);
      var score = penalty(grid);
      if (score < bestScore) { bestScore = score; best = mask; }
    }

    if (typeof options === 'object' && options !== null && options.mask >= 0) {
      best = Number(options.mask) % 8;
    }

    return {
      version: version,
      size: version * 4 + 17,
      mask: best,
      modules: buildMatrix(version, codewords, best)
    };
  }

  function matrix(text) {
    var result = encode(text);
    return result ? result.modules : null;
  }

  function svg(text, options) {
    var opts = options || {};
    var result = encode(text, opts);
    if (!result) return '';

    var grid = result.modules;
    var size = result.size;
    var margin = typeof opts.margin === 'number' ? opts.margin : 4;
    var total = size + margin * 2;
    var dark = opts.dark || '#000';
    var light = opts.light || '#fff';
    var px = opts.size || 0;

    var path = '';
    for (var row = 0; row < size; row += 1) {
      var col = 0;
      while (col < size) {
        if (grid[row][col]) {
          var start = col;
          while (col < size && grid[row][col]) col += 1;
          path += 'M' + (start + margin) + ' ' + (row + margin) +
            'h' + (col - start) + 'v1h-' + (col - start) + 'z';
        } else {
          col += 1;
        }
      }
    }

    var dims = px
      ? ' width="' + px + '" height="' + px + '"'
      : ' width="' + total + '" height="' + total + '"';

    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + total + ' ' + total + '"' + dims +
      ' role="img" aria-label="' + (opts.label || 'QR Code') + '" shape-rendering="crispEdges">' +
      '<rect width="' + total + '" height="' + total + '" fill="' + light + '"/>' +
      '<path d="' + path + '" fill="' + dark + '"/>' +
      '</svg>';
  }

  return {
    encode: encode,
    matrix: matrix,
    svg: svg,
    maxVersion: MAX_VERSION,
    capacity: function (version) { return blockLayout(version).dataTotal; }
  };
});