/* =========================================================================
   Citymap: the street map as real vector shapes, for the SVG export.
   Loaded by citymap.js only when somebody clicks "SVG + street map".

   It reads the same vector tiles and the same style (colours, line widths, zoom rules) as the map on the screen and
   writes them as nested <g> groups: Street_map > Water, Buildings, Roads > Main_roads …, Names > Street_names …
   Shapes that were cut at a tile edge are joined again. Works without WebGL.

   version history
   # version : 20261225-015951 - Initial version
   ========================================================================= */
(function () {
  const version = "20261225-015951";

  const LIBS = [
    { global: 'maplibreGlStyleSpecification', src: 'https://unpkg.com/@maplibre/maplibre-gl-style-spec@27.7.0/dist/index.cjs' },
    { global: 'polygonClipping', src: 'https://unpkg.com/polygon-clipping@0.15.7/dist/polygon-clipping.umd.min.js' }
  ];
  const E = 4096;               // every tile is converted to this grid
  const PARALLEL = 6;           // tiles downloaded at the same time
  const CREDITS = '© OpenStreetMap contributors · OpenMapTiles · OpenFreeMap';

  // Top groups, bottom to top. Inside a group the style layers keep the order of the map style.
  const GROUPS = ['Land', 'Areas', 'Water', 'Buildings', 'Airport', 'Roads', 'Railways', 'Borders', 'Names'];

  // Readable names for the style layers (Positron ids first; other styles use the same words in their ids).
  const LAYER_NAMES = [
    [/^park/, 'Parks'], [/residential/, 'Residential areas'], [/wood|forest/, 'Forest'], [/grass/, 'Grass'],
    [/tunnel.*motorway.*casing/, 'Motorway tunnel edges'], [/tunnel.*motorway/, 'Motorway tunnels'],
    [/motorway.*bridge.*casing|bridge.*motorway.*casing/, 'Motorway bridge edges'], [/motorway.*bridge|bridge.*motorway/, 'Motorway bridges'],
    [/highway_motorway_casing/, 'Motorway edges'], [/highway_motorway/, 'Motorways'],
    [/highway_major_casing/, 'Main road edges'], [/highway_major/, 'Main roads'],
    [/highway_minor/, 'Streets'], [/highway_path/, 'Paths'], [/pier/, 'Piers'],
    [/runway-casing/, 'Runway edges'], [/runway/, 'Runways'], [/taxiway/, 'Taxiways'], [/aeroway-area/, 'Airport area'],
    [/railway_transit_dash/, 'Metro and tram dashes'], [/railway_transit/, 'Metro and tram'],
    [/railway_service_dash/, 'Side track dashes'], [/railway_service/, 'Side tracks'],
    [/^railway_dash/, 'Railway dashes'], [/^railway$/, 'Railway'],
    [/^water$/, 'Lakes and rivers'], [/^waterway$/, 'Streams and canals'], [/^building$/, 'Building shapes']
  ];
  function layerName(l) {
    const hit = LAYER_NAMES.find(([re]) => re.test(l.id));
    return hit ? hit[1] : l.id.replace(/[-_]+/g, ' ');
  }
  function groupOf(l) {
    const src = l['source-layer'] || '';
    if (l.type === 'symbol') return 'Names';
    if (src === 'water' || src === 'waterway') return 'Water';
    if (src === 'building') return 'Buildings';
    if (src === 'aeroway') return 'Airport';
    if (src === 'boundary') return 'Borders';
    if (src === 'transportation') return /rail|transit/.test(l.id) ? 'Railways' : 'Roads';
    return 'Areas';
  }
  function nameGroupOf(l) {
    const src = l['source-layer'] || '';
    if (/shield/.test(l.id)) return 'Road numbers';
    if (src === 'transportation_name') return 'Street names';
    if (src === 'waterway' || src === 'water_name') return 'Water names';
    if (src === 'place') return 'Place names';
    return 'Other names';
  }

  // ── LIBRARIES ───────────────────────────────────────────────────────────────
  // Fetched as text and then run: browsers refuse a .cjs file in <script src> because of its file type.
  async function loadLib(lib) {
    if (window[lib.global]) return;
    const res = await fetch(lib.src);
    if (!res.ok) throw new Error('Could not load ' + lib.src);
    const s = document.createElement('script');
    s.textContent = await res.text();
    document.head.appendChild(s);
    s.remove();
    if (!window[lib.global]) throw new Error('Could not start ' + lib.src);
  }

  // ── VECTOR TILE READER (Mapbox Vector Tile 2) ───────────────────────────────
  class Reader {
    constructor(buf, pos, end) { this.buf = buf; this.pos = pos || 0; this.end = end == null ? buf.length : end; }
    more() { return this.pos < this.end; }
    varint() {
      let v = 0, mul = 1, b;
      do { b = this.buf[this.pos++]; v += (b & 127) * mul; mul *= 128; } while (b > 127);
      return v;
    }
    sint() { const v = this.varint(); return v % 2 ? -(v + 1) / 2 : v / 2; }
    sub() { const len = this.varint(), start = this.pos; this.pos += len; return new Reader(this.buf, start, start + len); }
    text() { const s = this.sub(); return new TextDecoder().decode(this.buf.subarray(s.pos, s.end)); }
    number(bytes) {
      const v = new DataView(this.buf.buffer, this.buf.byteOffset + this.pos, bytes);
      this.pos += bytes;
      return bytes === 4 ? v.getFloat32(0, true) : v.getFloat64(0, true);
    }
    skip(wire) {
      if (wire === 0) this.varint();
      else if (wire === 1) this.pos += 8;
      else if (wire === 2) this.sub();
      else if (wire === 5) this.pos += 4;
      else throw new Error('Unreadable vector tile');
    }
  }
  function readValue(r) {
    let v = null;
    while (r.more()) {
      const t = r.varint(), f = t >> 3;
      if (f === 1) v = r.text();
      else if (f === 2) v = r.number(4);
      else if (f === 3) v = r.number(8);
      else if (f === 4 || f === 5) v = r.varint();
      else if (f === 6) v = r.sint();
      else if (f === 7) v = !!r.varint();
      else r.skip(t & 7);
    }
    return v;
  }
  function readGeometry(r, scale) {
    const parts = [];
    let part = null, x = 0, y = 0;
    while (r.more()) {
      const c = r.varint(), cmd = c & 7, count = c >> 3;
      if (cmd === 7) continue;                       // close path
      for (let i = 0; i < count; i++) {
        x += r.sint(); y += r.sint();
        if (cmd === 1) parts.push(part = []);
        part.push([x * scale, y * scale]);
      }
    }
    return parts;
  }
  // { layerName: [{ type, id, properties, parts() }] }, only for the wanted source layers
  function readTile(buf, wanted) {
    const out = {}, tile = new Reader(buf);
    while (tile.more()) {
      const t = tile.varint();
      if (t >> 3 !== 3) { tile.skip(t & 7); continue; }
      const r = tile.sub(), keys = [], values = [], raw = [];
      let name = '', extent = 4096;
      while (r.more()) {
        const u = r.varint(), f = u >> 3;
        if (f === 1) name = r.text();
        else if (f === 2) raw.push(r.sub());
        else if (f === 3) keys.push(r.text());
        else if (f === 4) values.push(readValue(r.sub()));
        else if (f === 5) extent = r.varint();
        else r.skip(u & 7);
      }
      if (!wanted.has(name)) continue;
      out[name] = raw.map(q => {
        const ft = { type: 0, id: undefined, properties: {} };
        let geo = null;
        while (q.more()) {
          const u = q.varint(), f = u >> 3;
          if (f === 1) ft.id = q.varint();
          else if (f === 2) { const s = q.sub(); while (s.more()) { const k = s.varint(); ft.properties[keys[k]] = values[s.varint()]; } }
          else if (f === 3) ft.type = q.varint();
          else if (f === 4) geo = q.sub();
          else q.skip(u & 7);
        }
        let parts = null;
        ft.parts = () => parts || (parts = geo ? readGeometry(geo, E / extent) : []);
        return ft;
      });
    }
    return out;
  }

  // ── GEOMETRY ────────────────────────────────────────────────────────────────
  function ringArea(ring) {
    let a = 0;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) a += (ring[j][0] * ring[i][1]) - (ring[i][0] * ring[j][1]);
    return a / 2;
  }
  // Rings -> polygons [[outer, hole, …], …] (outer rings have a positive area in a vector tile)
  function toPolygons(rings) {
    const polys = [];
    rings.forEach(ring => {
      if (ring.length < 3) return;
      const a = ringArea(ring);
      if (a > 0 || !polys.length) polys.push([ring]); else if (a < 0) polys[polys.length - 1].push(ring);
    });
    return polys;
  }
  // Pieces of a line inside a rectangle
  function clipLine(pts, x1, y1, x2, y2) {
    const out = [];
    let cur = null;
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i], dx = bx - ax, dy = by - ay;
      let t0 = 0, t1 = 1, ok = true;
      [[-dx, ax - x1], [dx, x2 - ax], [-dy, ay - y1], [dy, y2 - ay]].forEach(([p, q]) => {
        if (!ok) return;
        if (p === 0) { if (q < 0) ok = false; return; }
        const t = q / p;
        if (p < 0) { if (t > t1) ok = false; else if (t > t0) t0 = t; }
        else if (t < t0) ok = false; else if (t < t1) t1 = t;
      });
      if (!ok) { cur = null; continue; }
      const a = t0 === 0 ? pts[i - 1] : [ax + t0 * dx, ay + t0 * dy];
      const b = t1 === 1 ? pts[i] : [ax + t1 * dx, ay + t1 * dy];
      if (!cur || t0 > 0) out.push(cur = [a]);
      cur.push(b);
      if (t1 < 1) cur = null;
    }
    return out.filter(l => l.length > 1 && lineLength(l) > 0);
  }
  // Ring cut to a rectangle (Sutherland-Hodgman)
  function clipRing(ring, x1, y1, x2, y2) {
    [[0, x1, 1], [0, x2, -1], [1, y1, 1], [1, y2, -1]].forEach(([axis, at, sign]) => {
      const src = ring;
      ring = [];
      src.forEach((b, i) => {
        const a = src[(i + src.length - 1) % src.length];
        const inA = (a[axis] - at) * sign >= 0, inB = (b[axis] - at) * sign >= 0;
        if (inA !== inB) {
          const t = (at - a[axis]) / (b[axis] - a[axis]);
          ring.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]);
        }
        if (inB) ring.push(b);
      });
    });
    return ring;
  }
  function lineLength(l) {
    let s = 0;
    for (let i = 1; i < l.length; i++) s += Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]);
    return s;
  }
  // Joins lines whose ends meet (within `tol`), but only where exactly two ends meet: crossings stay separate.
  function joinLines(lines, tol) {
    const cells = new Map(), nodes = [];
    const nodeAt = p => {
      const cx = Math.floor(p[0] / tol), cy = Math.floor(p[1] / tol);
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
        const hit = (cells.get((cx + i) + ',' + (cy + j)) || []).find(n => Math.hypot(n.p[0] - p[0], n.p[1] - p[1]) <= tol);
        if (hit) return hit;
      }
      const n = { p, ends: [] }, key = cx + ',' + cy;
      if (!cells.has(key)) cells.set(key, []);
      cells.get(key).push(n);
      nodes.push(n);
      return n;
    };
    const items = lines.map(pts => ({ pts, done: false }));
    items.forEach(it => {
      it.a = nodeAt(it.pts[0]); it.b = nodeAt(it.pts[it.pts.length - 1]);
      it.a.ends.push(it); it.b.ends.push(it);
    });
    const out = [];
    const walk = (it, from) => {
      let chain = [];
      while (it && !it.done) {
        it.done = true;
        const pts = it.a === from ? it.pts : it.pts.slice().reverse();
        chain = chain.length ? chain.concat(pts.slice(1)) : pts.slice();
        from = it.a === from ? it.b : it.a;
        it = from.ends.length === 2 ? from.ends.find(e => !e.done) : null;
      }
      out.push(chain);
    };
    nodes.forEach(n => { if (n.ends.length !== 2) n.ends.forEach(it => { if (!it.done) walk(it, n); }); });
    items.forEach(it => { if (!it.done) walk(it, it.a); });   // closed loops
    return out;
  }

  // ── STYLE ───────────────────────────────────────────────────────────────────
  function rgba(color) {
    const m = String(color).match(/[\d.]+/g) || [0, 0, 0];
    return { r: +m[0], g: +m[1], b: +m[2], a: m[3] == null ? 1 : +m[3] };
  }
  // Solid colour that looks the same as `color` with `opacity` on the land colour (design programs handle that best,
  // and shapes that overlap a little do not show darker strips).
  function solid(color, opacity, land) {
    const c = rgba(color), a = Math.max(0, Math.min(1, c.a * opacity));
    const mix = k => Math.round(c[k] * a + land[k] * (1 - a)).toString(16).padStart(2, '0');
    return a < 0.02 ? null : '#' + mix('r') + mix('g') + mix('b');
  }
  // get(prop, feature): value of a paint or layout property at this zoom
  function getter(spec, l, zoom) {
    const cache = {};
    return (prop, feature) => {
      if (!cache[prop]) {
        const kind = prop in spec.latest['paint_' + l.type] ? 'paint' : 'layout';
        const def = spec.latest[kind + '_' + l.type][prop];
        const own = l[kind] && l[kind][prop];
        cache[prop] = own === undefined && def.default === undefined ? { evaluate: () => undefined }
          : spec.normalizePropertyExpression(own === undefined ? def.default : own, prop, def);
      }
      return cache[prop].evaluate({ zoom }, feature || { type: 0, properties: {} }, {});
    };
  }

  // ── BUILD ───────────────────────────────────────────────────────────────────
  function tileRange(area, zoom, maxTileZoom) {
    const z = Math.max(0, Math.min(maxTileZoom || 14, Math.floor(zoom - 1)));   // Leaflet zoom = MapLibre zoom + 1
    const size = 256 * Math.pow(2, zoom - z), last = Math.pow(2, z) - 1;
    const at = v => Math.max(0, Math.min(last, Math.floor(v / size)));
    return { z, size, x1: at(area.x1), x2: at(area.x2 - 1e-6), y1: at(area.y1), y2: at(area.y2 - 1e-6) };
  }
  function tileCount(area, zoom) {
    const t = tileRange(area, zoom);
    return (t.x2 - t.x1 + 1) * (t.y2 - t.y1 + 1);
  }
  const pause = () => new Promise(r => setTimeout(r, 0));

  /* opts: style      MapLibre style object
           zoom       Leaflet zoom of the export
           area       { x1, y1, x2, y2 } in world pixels at that zoom
           ox, oy     world pixel that becomes 0,0 in the SVG
           layerId    label -> unique id
           esc        text -> XML-safe text
           onProgress (done, total) while the tiles load
     Returns the <g> element as text. */
  async function build(opts) {
    const { style, zoom, area, ox, oy, layerId, esc } = opts;
    for (const lib of LIBS) await loadLib(lib);
    const spec = window.maplibreGlStyleSpecification, union = window.polygonClipping.union;
    const glZoom = zoom - 1;

    const drawn = (style.layers || []).filter(l =>
      ['background', 'fill', 'line', 'symbol', 'fill-extrusion'].includes(l.type) &&
      !(l.layout && l.layout.visibility === 'none') &&
      glZoom >= (l.minzoom || 0) && glZoom < (l.maxzoom || 99));
    const vector = drawn.filter(l => l['source-layer']);
    const sourceId = (vector[0] || {}).source;
    let source = (style.sources || {})[sourceId] || {};
    if (source.url) {
      const res = await fetch(source.url);
      if (!res.ok) throw new Error('Tile list: HTTP ' + res.status);
      source = await res.json();
    }
    if (!source.tiles || !source.tiles.length) throw new Error('This map style has no vector tiles');

    // Tiles
    const range = tileRange(area, zoom, source.maxzoom), jobs = [];
    for (let y = range.y1; y <= range.y2; y++) for (let x = range.x1; x <= range.x2; x++) jobs.push({ x, y });
    const wanted = new Set(vector.map(l => l['source-layer']));
    let next = 0, done = 0;
    const load = async job => {
      const url = source.tiles[0].replace('{z}', range.z).replace('{x}', job.x).replace('{y}', job.y);
      for (let attempt = 1; ; attempt++) {
        try {
          const res = await fetch(url);
          if (res.status === 404 || res.status === 204) { job.layers = {}; return; }   // empty tile (open sea)
          if (!res.ok) throw new Error('Tile: HTTP ' + res.status);
          job.layers = readTile(new Uint8Array(await res.arrayBuffer()), wanted);
          return;
        } catch (e) {
          if (attempt === 3) throw e;
          await new Promise(r => setTimeout(r, 800 * attempt));
        }
      }
    };
    await Promise.all(Array.from({ length: PARALLEL }, async () => {
      while (next < jobs.length) {
        await load(jobs[next++]);
        done++;
        if (opts.onProgress) opts.onProgress(done, jobs.length);
      }
    }));

    // Grid units (tile * 4096 + position in tile) -> SVG units
    const k = range.size / E;
    const toSvg = p => [p[0] * k - ox, p[1] * k - oy];
    const box = [area.x1 - ox, area.y1 - oy, area.x2 - ox, area.y2 - oy];
    const n = v => String(Math.round(v * 10) / 10);
    const path = (pts, close) => {
      let d = '', last = '';
      pts.forEach(p => {
        const s = n(p[0]) + ' ' + n(p[1]);
        if (s === last) return;
        d += (d ? 'L' : 'M') + s;
        last = s;
      });
      return d.includes('L') ? d + (close ? 'Z' : '') : '';
    };

    const bg = drawn.find(l => l.type === 'background');
    const land = Object.assign(rgba(bg ? getter(spec, bg, glZoom)('background-color') : '#ffffff'));
    if (land.a < 1) { ['r', 'g', 'b'].forEach(c => { land[c] = land[c] * land.a + 255 * (1 - land.a); }); land.a = 1; }

    // tree: top group -> [{ name, body }]
    const tree = {};
    GROUPS.forEach(g => { tree[g] = []; });
    const rect = (fill) => `<path d="M${n(box[0])} ${n(box[1])}H${n(box[2])}V${n(box[3])}H${n(box[0])}Z" fill="${fill}"/>\n`;
    if (bg) tree.Land.push({ name: 'Background', body: rect(solid('rgba(0,0,0,0)', 1, land) || '#' + ['r', 'g', 'b'].map(c => Math.round(land[c]).toString(16).padStart(2, '0')).join('')) });

    const each = (l, fn) => {
      const pass = spec.featureFilter(l.filter, 'filter');
      jobs.forEach(job => (job.layers[l['source-layer']] || []).forEach(ft => {
        if (pass.filter({ zoom: glZoom }, ft)) fn(ft, job.x * E, job.y * E);
      }));
    };
    // Shapes with one look share the attributes on their group; otherwise each look gets its own attributes per shape.
    const addShapes = (l, looks) => {
      const filled = [...looks.entries()].filter(([, ds]) => ds.length);
      if (!filled.length) return;
      const one = filled.length === 1;
      const body = filled.map(([attrs, ds]) => ds.map(d => `<path d="${d}"${one ? '' : ' ' + attrs}/>\n`).join('')).join('');
      tree[groupOf(l)].push({ name: layerName(l), attrs: one ? filled[0][0] : '', body });
    };

    for (const l of vector.filter(v => v.type === 'fill' || v.type === 'fill-extrusion')) {
      const get = getter(spec, l, glZoom), t = l.type;
      if (l.paint && l.paint[t + '-pattern']) continue;    // picture patterns have no vector shape
      const looks = new Map();
      each(l, (ft, dx, dy) => {
        if (ft.type !== 3) return;
        const opacity = get(t + '-opacity', ft);
        const fill = solid(get(t + '-color', ft), opacity, land);
        if (!fill) return;
        const edge = t === 'fill' && l.paint && l.paint['fill-outline-color'] ? solid(get('fill-outline-color', ft), opacity, land) : null;
        const attrs = `fill="${fill}" fill-rule="evenodd"` + (edge && edge !== fill ? ` stroke="${edge}" stroke-width="0.5"` : '');
        if (!looks.has(attrs)) looks.set(attrs, { whole: [], cut: [] });
        toPolygons(ft.parts()).forEach(poly => {
          const xs = poly[0].map(p => p[0]), ys = poly[0].map(p => p[1]);
          const lx = Math.min(...xs), hx = Math.max(...xs), ly = Math.min(...ys), hy = Math.max(...ys);
          if (hx <= 0 || hy <= 0 || lx >= E || ly >= E) return;     // only in the margin: the next tile has it
          const world = poly.map(r => r.map(p => [p[0] + dx, p[1] + dy]));
          looks.get(attrs)[lx <= 0 || ly <= 0 || hx >= E || hy >= E ? 'cut' : 'whole'].push(world);
        });
      });
      const paths = new Map();
      looks.forEach(({ whole, cut }, attrs) => {
        let joined = cut;
        if (cut.length > 1) {
          try { joined = union(...cut.map(p => [p])); }
          catch (e) { console.warn('citymap: tile edges stay visible in', l.id, e); }
        }
        paths.set(attrs, whole.concat(joined).map(poly => poly
          .map(r => clipRing(r.map(toSvg), ...box))
          .filter(r => r.length > 2 && Math.abs(ringArea(r)) > 0.2)
          .map(r => path(r, true)).join('')).filter(Boolean));
      });
      addShapes(l, paths);
      await pause();
    }

    for (const l of vector.filter(v => v.type === 'line')) {
      const get = getter(spec, l, glZoom), looks = new Map();
      if (l.paint && l.paint['line-pattern']) continue;
      each(l, (ft, dx, dy) => {
        if (ft.type === 1) return;
        const stroke = solid(get('line-color', ft), get('line-opacity', ft), land), width = get('line-width', ft);
        if (!stroke || !(width > 0.05)) return;
        const dash = get('line-dasharray', ft);
        let attrs = `fill="none" stroke="${stroke}" stroke-width="${Math.round(width * 100) / 100}" stroke-linecap="${get('line-cap', ft)}" stroke-linejoin="${get('line-join', ft)}"`;
        if (Array.isArray(dash) && dash.length > 1 && dash.some((v, i) => i % 2 && v > 0)) attrs += ` stroke-dasharray="${dash.map(v => Math.round(v * width * 100) / 100).join(',')}"`;
        if (!looks.has(attrs)) looks.set(attrs, []);
        ft.parts().forEach(part => clipLine(ft.type === 3 ? part.concat([part[0]]) : part, 0, 0, E, E)
          .forEach(piece => looks.get(attrs).push(piece.map(p => [p[0] + dx, p[1] + dy]))));
      });
      const paths = new Map();
      // Round line ends stick out by half the line width: stop that much earlier, so nothing crosses the map edge.
      const inset = attrs => (/linecap="butt"/.test(attrs) ? 0 : Number(attrs.match(/stroke-width="([\d.]+)"/)[1]) / 2);
      const boxFor = attrs => { const i = inset(attrs); return [box[0] + i, box[1] + i, box[2] - i, box[3] - i]; };
      looks.forEach((lines, attrs) => paths.set(attrs, joinLines(lines, 2)
        .flatMap(line => clipLine(line.map(toSvg), ...boxFor(attrs))).map(line => path(line)).filter(Boolean)));
      addShapes(l, paths);
      await pause();
    }

    // ── Names ──
    const ctx = document.createElement('canvas').getContext('2d');
    const taken = [], hits = b => taken.some(o => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]);
    const inside = b => b[0] >= box[0] && b[1] >= box[1] && b[2] <= box[2] && b[3] <= box[3];
    const names = {};      // name group -> { halo, text, sign }
    // The style draws its last layer on top and gives it the first choice of space.
    for (const l of vector.filter(v => v.type === 'symbol' && v.layout && v.layout['text-field']).reverse()) {
      const get = getter(spec, l, glZoom), shield = /shield/.test(l.id);
      const onLine = get('symbol-placement') !== 'point';
      const lines = new Map(), points = [];
      each(l, (ft, dx, dy) => {
        let text = String(get('text-field', ft) || '').trim();
        if (!text) return;
        const tr = get('text-transform', ft);
        if (tr === 'uppercase') text = text.toUpperCase(); else if (tr === 'lowercase') text = text.toLowerCase();
        if (onLine) {
          if (ft.type === 1) return;
          if (!lines.has(text)) lines.set(text, { ft, parts: [] });
          ft.parts().forEach(p => clipLine(p, 0, 0, E, E).forEach(c => lines.get(text).parts.push(c.map(q => [q[0] + dx, q[1] + dy]))));
        } else ft.parts().forEach(p => {
          const [x, y] = p[0];
          if (x >= 0 && y >= 0 && x < E && y < E) points.push({ text, ft, at: toSvg([x + dx, y + dy]), rank: get('symbol-sort-key', ft) || ft.properties.rank || 0 });
        });
      });
      const group = nameGroupOf(l);
      const out = names[group] || (names[group] = { sign: '', halo: '', text: '' });
      const look = ft => {
        const size = get('text-size', ft), font = (get('text-font', ft) || []).join(' '), spacing = (get('text-letter-spacing', ft) || 0) * size;
        const bold = /bold/i.test(font), italic = /italic/i.test(font);
        ctx.font = `${italic ? 'italic ' : ''}${bold ? '700 ' : ''}${size}px 'Noto Sans', Arial, sans-serif`;
        return {
          size, width: s => ctx.measureText(s).width + s.length * spacing,
          fill: solid(get('text-color', ft), get('text-opacity', ft), land) || 'none',
          halo: solid(get('text-halo-color', ft), 1, land), haloWidth: get('text-halo-width', ft),
          attrs: `font-family="Noto Sans, Arial, Helvetica, sans-serif" font-size="${n(size)}"${bold ? ' font-weight="bold"' : ''}${italic ? ' font-style="italic"' : ''}${spacing ? ` letter-spacing="${n(spacing)}"` : ''} text-anchor="middle"`
        };
      };
      const write = (s, place, body) => {
        if (s.halo && s.haloWidth > 0 && !shield) out.halo += `<text ${place} ${s.attrs} fill="${s.halo}" stroke="${s.halo}" stroke-width="${n(s.haloWidth * 2)}" stroke-linejoin="round">${body}</text>\n`;
        out.text += `<text ${place} ${s.attrs} fill="${s.fill}">${body}</text>\n`;
      };

      if (onLine) {
        const spacing = Math.max(200, get('symbol-spacing') || 250);
        lines.forEach(({ ft, parts }, raw) => {
          const text = raw.replace(/\s+/g, ' '), s = look(ft), w = shield ? s.width(text) + 8 : s.width(text), h = s.size * 1.2, used = [];
          const chains = joinLines(parts, 2).map(c => c.map(toSvg)).map(c => ({ c, len: lineLength(c) })).sort((a, b) => b.len - a.len);
          chains.forEach(({ c, len }) => {
            if (!shield && len < w) return;
            const at = [0];                                     // distance along the line of every point
            for (let i = 1; i < c.length; i++) at.push(at[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]));
            const pos = d => {
              let i = 1;
              while (i < at.length - 1 && at[i] < d) i++;
              const t = Math.max(0, Math.min(1, (d - at[i - 1]) / ((at[i] - at[i - 1]) || 1)));
              return [c[i - 1][0] + t * (c[i][0] - c[i - 1][0]), c[i - 1][1] + t * (c[i][1] - c[i - 1][1])];
            };
            const room = shield ? 0 : w / 2, step = Math.max(6, w / 8);
            const spots = [];
            for (let d = room; d <= len - room + 0.01; d += step) spots.push(d);
            spots.sort((a, b) => Math.abs(a - len / 2) - Math.abs(b - len / 2));   // the middle of the street first
            spots.forEach(d => {
              const mid = pos(d);
              if (used.some(u => Math.hypot(u[0] - mid[0], u[1] - mid[1]) < spacing + w)) return;
              if (shield) {
                const b = [mid[0] - w / 2, mid[1] - h / 2 - 1, mid[0] + w / 2, mid[1] + h / 2 + 1];
                if (!inside(b) || hits(b)) return;
                taken.push(b); used.push(mid);
                out.sign += `<rect x="${n(b[0])}" y="${n(b[1])}" width="${n(w)}" height="${n(b[3] - b[1])}" rx="2" fill="#ffffff" stroke="#b5b0a8" stroke-width="0.75"/>\n`;
                write(s, `x="${n(mid[0])}" y="${n(mid[1] + s.size * 0.36)}"`, esc(text));
                return;
              }
              // Straight text: only where the street is almost straight over the length of the name.
              let a = pos(d - w / 2), b = pos(d + w / 2);
              if (Math.hypot(b[0] - a[0], b[1] - a[1]) < w * 0.97) return;
              if (b[0] < a[0]) [a, b] = [b, a];
              const cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2;
              const boxes = [], parts2 = Math.max(1, Math.ceil(w / h));
              for (let i = 0; i < parts2; i++) {
                const t = (i + 0.5) / parts2, x = a[0] + t * (b[0] - a[0]), y = a[1] + t * (b[1] - a[1]);
                boxes.push([x - h / 2, y - h / 2, x + h / 2, y + h / 2]);
              }
              if (!boxes.every(inside) || boxes.some(hits)) return;
              taken.push(...boxes); used.push(mid);
              const angle = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
              write(s, `transform="translate(${n(cx)} ${n(cy)}) rotate(${n(angle)})" x="0" y="${n(s.size * 0.36)}"`, esc(text));
            });
          });
        });
      } else {
        points.sort((a, b) => a.rank - b.rank).forEach(({ text, ft, at }) => {
          const s = look(ft), max = (get('text-max-width', ft) || 10) * s.size, rows = [];
          text.split('\n').forEach(line => {
            let row = '';
            line.split(/\s+/).forEach(word => {
              const longer = row ? row + ' ' + word : word;
              if (row && s.width(longer) > max) { rows.push(row); row = word; } else row = longer;
            });
            if (row) rows.push(row);
          });
          const lineH = s.size * 1.2, h = rows.length * lineH, w = Math.max(...rows.map(s.width));
          const anchor = String(get('text-anchor', ft) || 'center'), off = get('text-offset', ft) || [0, 0];
          const cx = at[0] + off[0] * s.size + (/left/.test(anchor) ? w / 2 : /right/.test(anchor) ? -w / 2 : 0);
          const top = at[1] + off[1] * s.size - (/top/.test(anchor) ? 0 : /bottom/.test(anchor) ? h : h / 2);
          const b = [cx - w / 2, top, cx + w / 2, top + h];
          if (!inside(b) || hits(b)) return;
          taken.push(b);
          const x = n(cx), y = n(top + lineH / 2 + s.size * 0.36);
          write(s, `x="${x}" y="${y}"`, rows.length === 1 ? esc(rows[0])
            : rows.map((r, i) => `<tspan x="${x}"${i ? ` dy="${n(lineH)}"` : ''}>${esc(r)}</tspan>`).join(''));
        });
      }
      await pause();
    }

    // ── Write ──
    const g = (label, body, depth, attrs) => {
      const pad = '  '.repeat(depth);
      return `${pad}<g id="${esc(layerId(label))}"${attrs ? ' ' + attrs : ''}>\n${body}${pad}</g>\n`;
    };
    let body = '';
    GROUPS.forEach(name => {
      const parts = tree[name];
      if (parts.length) body += g(name, parts.map(p => g(p.name, p.body, 3, p.attrs)).join(''), 2);
    });
    const nameBody = ['Water names', 'Street names', 'Road numbers', 'Other names', 'Place names'].filter(k2 => names[k2] && names[k2].text).map(k2 =>
      g(k2, (names[k2].sign ? g(k2 + ' signs', names[k2].sign, 4) : '') +
            (names[k2].halo ? g(k2 + ' halo', names[k2].halo, 4) : '') +
            g(k2 + ' text', names[k2].text, 4), 3)).join('');
    if (nameBody) body += g('Names', nameBody, 2);
    body += g('Credits', `<text x="${n(box[2] - 6)}" y="${n(box[3] - 6)}" font-family="Noto Sans, Arial, Helvetica, sans-serif" font-size="9" fill="#555555" text-anchor="end">${esc(CREDITS)}</text>\n`, 2);
    return g('Street map', body, 1);
  }

  window.CitymapBasemapSvg = { version, build, tileCount };
})();
