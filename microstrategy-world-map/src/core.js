/* ------------------------------------------------------------------
 * WMSVG core renderer: framework independent SVG world map.
 * Used by the MicroStrategy plugin glue (mstr-glue.js) and the demo.
 * ------------------------------------------------------------------ */
var WMSVG = (function () {
    'use strict';

    var NS = 'http://www.w3.org/2000/svg';

    /* Metropolitan (multi-airport) IATA city codes not in the airport list. */
    var CITY_CODES = {
        LON: [51.507, -0.128, 'London (tum havalimanlari)', 'London', 'GB'],
        NYC: [40.713, -74.006, 'New York (tum havalimanlari)', 'New York', 'US'],
        PAR: [48.857, 2.352, 'Paris (tum havalimanlari)', 'Paris', 'FR'],
        TYO: [35.690, 139.692, 'Tokyo (tum havalimanlari)', 'Tokyo', 'JP'],
        OSA: [34.694, 135.502, 'Osaka (tum havalimanlari)', 'Osaka', 'JP'],
        SPK: [43.062, 141.354, 'Sapporo (tum havalimanlari)', 'Sapporo', 'JP'],
        SEL: [37.566, 126.978, 'Seoul (tum havalimanlari)', 'Seoul', 'KR'],
        BJS: [39.904, 116.407, 'Beijing (tum havalimanlari)', 'Beijing', 'CN'],
        SHA: [31.230, 121.474, 'Shanghai (tum havalimanlari)', 'Shanghai', 'CN'],
        MOW: [55.756, 37.617, 'Moscow (tum havalimanlari)', 'Moscow', 'RU'],
        MIL: [45.464, 9.190, 'Milan (tum havalimanlari)', 'Milan', 'IT'],
        ROM: [41.903, 12.496, 'Rome (tum havalimanlari)', 'Rome', 'IT'],
        STO: [59.329, 18.069, 'Stockholm (tum havalimanlari)', 'Stockholm', 'SE'],
        BUH: [44.427, 26.103, 'Bucharest (tum havalimanlari)', 'Bucharest', 'RO'],
        REK: [64.147, -21.942, 'Reykjavik (tum havalimanlari)', 'Reykjavik', 'IS'],
        CHI: [41.878, -87.630, 'Chicago (tum havalimanlari)', 'Chicago', 'US'],
        WAS: [38.907, -77.037, 'Washington (tum havalimanlari)', 'Washington', 'US'],
        DTT: [42.331, -83.046, 'Detroit (tum havalimanlari)', 'Detroit', 'US'],
        HOU: [29.760, -95.370, 'Houston (tum havalimanlari)', 'Houston', 'US'],
        QDF: [32.777, -96.797, 'Dallas (tum havalimanlari)', 'Dallas', 'US'],
        QLA: [34.052, -118.244, 'Los Angeles (tum havalimanlari)', 'Los Angeles', 'US'],
        QSF: [37.775, -122.419, 'San Francisco Bay (tum havalimanlari)', 'San Francisco', 'US'],
        YTO: [43.653, -79.383, 'Toronto (tum havalimanlari)', 'Toronto', 'CA'],
        YMQ: [45.502, -73.567, 'Montreal (tum havalimanlari)', 'Montreal', 'CA'],
        YEA: [53.546, -113.494, 'Edmonton (tum havalimanlari)', 'Edmonton', 'CA'],
        SAO: [-23.551, -46.633, 'Sao Paulo (tum havalimanlari)', 'Sao Paulo', 'BR'],
        RIO: [-22.907, -43.173, 'Rio de Janeiro (tum havalimanlari)', 'Rio de Janeiro', 'BR'],
        BHZ: [-19.917, -43.935, 'Belo Horizonte (tum havalimanlari)', 'Belo Horizonte', 'BR'],
        BUE: [-34.604, -58.382, 'Buenos Aires (tum havalimanlari)', 'Buenos Aires', 'AR'],
        JKT: [-6.209, 106.846, 'Jakarta (tum havalimanlari)', 'Jakarta', 'ID'],
        TCI: [28.464, -16.252, 'Tenerife (tum havalimanlari)', 'Tenerife', 'ES'],
        BAK: [40.409, 49.867, 'Baku (tum havalimanlari)', 'Baku', 'AZ'],
        EAP: [47.590, 7.529, 'Basel/Mulhouse', 'Basel', 'CH']
    };

    var lookupCache = null;

    function buildLookup() {
        if (lookupCache) { return lookupCache; }
        var byCode = {}, byCity = {};
        var rows = (typeof WMSVG_GEO !== 'undefined' ? WMSVG_GEO.airports : '').split(';');
        for (var i = 0; i < rows.length; i++) {
            var p = rows[i].split('|');
            if (p.length < 6) { continue; }
            var rec = { code: p[0], lat: +p[1], lon: +p[2], name: p[3], city: p[4], country: p[5], kind: 'airport' };
            byCode[p[0]] = rec;
            var ck = norm(p[4]);
            /* city name -> prefer the international airport (Ankara -> ESB, not ANK) */
            if (ck && (!byCity[ck] || (/international/i.test(p[3]) && !/international/i.test(byCity[ck].name)))) { byCity[ck] = rec; }
        }
        for (var c in CITY_CODES) {
            if (CITY_CODES.hasOwnProperty(c) && !byCode[c]) {
                var v = CITY_CODES[c];
                byCode[c] = { code: c, lat: v[0], lon: v[1], name: v[2], city: v[3], country: v[4], kind: 'city' };
            }
        }
        /* metro city names map to their city code (London -> LON, New York -> NYC) */
        for (var cc in CITY_CODES) {
            if (CITY_CODES.hasOwnProperty(cc)) { byCity[norm(CITY_CODES[cc][3])] = byCode[cc]; }
        }
        var PREFERRED = { istanbul: 'IST', ankara: 'ESB', izmir: 'ADB', dubai: 'DXB', doha: 'DOH', frankfurt: 'FRA', amsterdam: 'AMS',
            madrid: 'MAD', barcelona: 'BCN', munich: 'MUC', vienna: 'VIE', zurich: 'ZRH', athens: 'ATH', berlin: 'BER', baku: 'GYD' };
        for (var pc in PREFERRED) {
            if (PREFERRED.hasOwnProperty(pc) && byCode[PREFERRED[pc]]) { byCity[pc] = byCode[PREFERRED[pc]]; }
        }
        lookupCache = { byCode: byCode, byCity: byCity };
        return lookupCache;
    }

    function norm(s) {
        s = String(s == null ? '' : s).toLowerCase().replace(/ı/g, 'i');
        if (s.normalize) { s = s.normalize('NFD').replace(/[̀-ͯ]/g, ''); }
        return s.trim();
    }

    function safeColor(c, fallback) {
        if (c && typeof c === 'object') { c = c.fillColor || c.color; }
        if (typeof c === 'number') { c = '#' + ('000000' + c.toString(16)).slice(-6); }
        c = String(c || '').trim();
        return /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(c) ? c : fallback;
    }

    /* Resolve "IST", "IST - Istanbul", "Istanbul Airport (IST)" or a city name. */
    function resolve(raw) {
        var L = buildLookup();
        var s = String(raw == null ? '' : raw).trim();
        if (!s) { return null; }
        var up = s.toUpperCase();
        if (L.byCode[up]) { return L.byCode[up]; }
        if (L.byCity[norm(s)]) { return L.byCity[norm(s)]; }
        var m = up.match(/\b[A-Z0-9]{3}\b/g);
        if (m) {
            for (var i = 0; i < m.length; i++) { if (L.byCode[m[i]]) { return L.byCode[m[i]]; } }
        }
        return null;
    }

    /* Natural Earth I projection, identical to d3.geoNaturalEarth1 used to build the paths. */
    function project(lon, lat) {
        var G = WMSVG_GEO, r = Math.PI / 180;
        var l = lon * r, p = lat * r, p2 = p * p, p4 = p2 * p2;
        var x = l * (0.8707 - 0.131979 * p2 + p4 * (-0.013791 + p4 * (0.003971 * p2 - 0.001529 * p4)));
        var y = p * (1.007226 + p2 * (0.015085 + p4 * (-0.044475 + 0.028874 * p2 - 0.005916 * p4)));
        return [G.tx + G.scale * x, G.ty - G.scale * y];
    }

    function el(tag, attrs, parent) {
        var e = document.createElementNS(NS, tag);
        for (var k in attrs) { if (attrs.hasOwnProperty(k)) { e.setAttribute(k, attrs[k]); } }
        if (parent) { parent.appendChild(e); }
        return e;
    }

    function hdiv(cls, parent, html) {
        var d = document.createElement('div');
        d.className = cls;
        if (html != null) { d.innerHTML = html; }
        if (parent) { parent.appendChild(d); }
        return d;
    }

    function esc(s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }

    function hexToRgb(h) {
        h = String(h || '#000').replace('#', '');
        if (h.length === 3) { h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]; }
        var n = parseInt(h, 16);
        return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }

    function mix(a, b, t) {
        var x = hexToRgb(a), y = hexToRgb(b);
        var c = [0, 1, 2].map(function (i) { return Math.round(x[i] + (y[i] - x[i]) * t); });
        return 'rgb(' + c.join(',') + ')';
    }

    function fmtNum(v) {
        if (v == null || isNaN(v)) { return ''; }
        var a = Math.abs(v);
        if (a >= 1e9) { return (v / 1e9).toFixed(1) + 'B'; }
        if (a >= 1e6) { return (v / 1e6).toFixed(1) + 'M'; }
        if (a >= 1e4) { return (v / 1e3).toFixed(1) + 'K'; }
        return Math.round(v * 100) / 100 + '';
    }

    function parseTokens(q) {
        return String(q || '').split(/[\s,;]+/).map(function (t) { return t.trim(); }).filter(Boolean);
    }

    function nodeMatches(node, tokens) {
        for (var i = 0; i < tokens.length; i++) {
            var t = tokens[i], T = t.toUpperCase();
            if (node.code === T) { return true; }
            if (T.length === 2 && node.info && node.info.country === T) { return true; }
            if (t.length > 3 || (t.length === 3 && !/^[A-Za-z]{3}$/.test(t))) {
                var n = norm(t);
                if (node.info && (norm(node.info.city).indexOf(n) === 0 || norm(node.info.name).indexOf(n) >= 0)) { return true; }
                if (norm(node.label).indexOf(n) >= 0) { return true; }
            }
        }
        return false;
    }

    var DEFAULTS = {
        bubbleColor: '#2E86DE',
        lowColor: '#FFD166',
        highColor: '#D62828',
        routeColor: '#E4572E',
        oceanColor: '#EAF2FA',
        landColor: '#D5DCE4',
        borderColor: '#FFFFFF',
        maxRadius: 22,
        minRadius: 3,
        showLabels: true,
        showSearch: true,
        showRoutes: true,
        showLegend: true,
        showGraticule: true,
        filterMode: 'filter',      /* 'filter' hides non matches, 'highlight' dims them */
        sizeName: 'Deger',
        colorName: '',
        onSelect: null,
        initialQuery: ''
    };

    /**
     * records: [{ origin, originLabel?, dest?, destLabel?, lat?, lon?, dlat?, dlon?,
     *             size?, sizeFmt?, color?, colorFmt?, tooltip?: [{name, value}], selector? }]
     * state:   object kept between renders (search query, zoom) - pass the same object back.
     */
    function render(container, records, options, state) {
        var o = {}, k;
        for (k in DEFAULTS) { if (DEFAULTS.hasOwnProperty(k)) { o[k] = DEFAULTS[k]; } }
        for (k in options) { if (options.hasOwnProperty(k) && options[k] != null && options[k] !== '') { o[k] = options[k]; } }
        ['bubbleColor', 'lowColor', 'highColor', 'routeColor', 'oceanColor', 'landColor', 'borderColor'].forEach(function (c) {
            o[c] = safeColor(o[c], DEFAULTS[c]);
        });
        o.maxRadius = Math.max(4, Math.min(80, Number(o.maxRadius) || DEFAULTS.maxRadius));
        state = state || {};
        if (state.query == null) { state.query = o.initialQuery || ''; }
        if (state.mode == null) { state.mode = o.filterMode; }

        var G = WMSVG_GEO;
        container.innerHTML = '';
        var root = hdiv('wmsvg-root', container);

        /* ---------- build nodes & routes ---------- */
        var nodes = {}, routes = [], unknown = {};

        function getNode(code, label, lat, lon) {
            var info = null, key;
            if (lat != null && lon != null && !isNaN(lat) && !isNaN(lon) && (lat !== 0 || lon !== 0)) {
                info = resolve(code) || null;
                key = String(code || (lat + ',' + lon)).toUpperCase();
                if (!nodes[key]) {
                    nodes[key] = { code: key, label: label || code, info: info, lat: +lat, lon: +lon, size: 0, color: null, colorN: 0, rows: [], inbound: 0 };
                }
                return nodes[key];
            }
            info = resolve(code);
            if (!info) {
                if (code != null && String(code).trim()) { unknown[String(code).trim()] = true; }
                return null;
            }
            key = info.code;
            if (!nodes[key]) {
                nodes[key] = { code: key, label: label || code, info: info, lat: info.lat, lon: info.lon, size: 0, color: null, colorN: 0, rows: [], inbound: 0 };
            }
            return nodes[key];
        }

        records.forEach(function (r) {
            var a = getNode(r.origin, r.originLabel, r.lat, r.lon);
            var hasDest = r.dest != null && String(r.dest).trim() !== '';
            var b = hasDest ? getNode(r.dest, r.destLabel, r.dlat, r.dlon) : null;
            if (hasDest && !b) { return; } /* unknown destination: skip the row (listed in the warning) */
            var sz = (r.size == null || isNaN(r.size)) ? null : +r.size;
            if (a && !b) {
                a.size += sz == null ? 0 : sz;
                a.hasSize = a.hasSize || sz != null;
                if (r.color != null && !isNaN(r.color)) { a.color = (a.color || 0) + (+r.color); a.colorN++; }
                a.rows.push(r);
            } else if (a && b) {
                routes.push({ a: a, b: b, r: r, size: sz });
                a.rows.push(r);
                a.out = (a.out || 0) + (sz || 0);
                b.inbound += (sz || 0);
                b.isDest = true;
            }
        });
        var nodeList = Object.keys(nodes).map(function (key) {
            var n = nodes[key];
            if (!n.hasSize) { n.size = (n.out || 0) + (n.inbound || 0); }
            if (n.colorN) { n.color = n.color / n.colorN; }
            n.xy = project(n.lon, n.lat);
            return n;
        });

        var maxSize = 0, cMin = Infinity, cMax = -Infinity, rMax = 0;
        nodeList.forEach(function (n) {
            maxSize = Math.max(maxSize, Math.abs(n.size || 0));
            if (n.color != null) { cMin = Math.min(cMin, n.color); cMax = Math.max(cMax, n.color); }
        });
        routes.forEach(function (rt) {
            rMax = Math.max(rMax, Math.abs(rt.size || 0));
            if (rt.r.color != null && !isNaN(rt.r.color)) { cMin = Math.min(cMin, +rt.r.color); cMax = Math.max(cMax, +rt.r.color); }
        });
        var hasColor = cMin !== Infinity;

        function radius(v) {
            if (!maxSize) { return o.minRadius + 2; }
            return o.minRadius + (Number(o.maxRadius) - o.minRadius) * Math.sqrt(Math.abs(v || 0) / maxSize);
        }
        function colorOf(v, fallback) {
            if (!hasColor || v == null || isNaN(v)) { return fallback; }
            var t = cMax === cMin ? 1 : (v - cMin) / (cMax - cMin);
            return mix(o.lowColor, o.highColor, t);
        }

        /* ---------- svg scaffold ---------- */
        var svg = el('svg', { 'class': 'wmsvg-svg', viewBox: '0 0 ' + G.width + ' ' + G.height, preserveAspectRatio: 'xMidYMid meet' }, root);
        var vp = el('g', { 'class': 'wmsvg-viewport' }, svg);
        el('path', { d: G.sphere, fill: o.oceanColor, stroke: '#C9D6E3', 'stroke-width': 0.6, 'vector-effect': 'non-scaling-stroke' }, vp);
        if (o.showGraticule) {
            el('path', { d: G.graticule, fill: 'none', stroke: '#FFFFFF', 'stroke-opacity': 0.7, 'stroke-width': 0.5, 'vector-effect': 'non-scaling-stroke' }, vp);
        }
        var gLand = el('g', { 'class': 'wmsvg-land' }, vp);
        G.countries.forEach(function (c) {
            var p = el('path', { d: c[2], fill: o.landColor, stroke: o.borderColor, 'stroke-width': 0.5, 'vector-effect': 'non-scaling-stroke' }, gLand);
            p.setAttribute('data-name', c[1]);
        });
        var gRoutes = el('g', { 'class': 'wmsvg-routes' }, vp);
        var gNodes = el('g', { 'class': 'wmsvg-nodes' }, vp);
        var gLabels = el('g', { 'class': 'wmsvg-labels' }, vp);

        /* ---------- ui overlays ---------- */
        var tip = hdiv('wmsvg-tip', root);
        var toolbar = hdiv('wmsvg-toolbar', root);
        var search, modeBtn, countBadge;
        if (o.showSearch) {
            var sw = hdiv('wmsvg-search', toolbar);
            search = document.createElement('input');
            search.type = 'text';
            search.placeholder = 'Kod / sehir ara: IST, JFK, LON, TR...';
            search.value = state.query;
            sw.appendChild(search);
            var clr = document.createElement('button');
            clr.className = 'wmsvg-btn wmsvg-clear';
            clr.title = 'Temizle';
            clr.textContent = '×';
            sw.appendChild(clr);
            modeBtn = document.createElement('button');
            modeBtn.className = 'wmsvg-btn wmsvg-mode';
            sw.appendChild(modeBtn);
            countBadge = hdiv('wmsvg-count', toolbar);
            search.addEventListener('input', function () { state.query = search.value; applyFilter(false); });
            search.addEventListener('keydown', function (e) { if (e.key === 'Enter') { applyFilter(true); } e.stopPropagation(); });
            clr.addEventListener('click', function () { search.value = ''; state.query = ''; applyFilter(true); });
            modeBtn.addEventListener('click', function () {
                state.mode = state.mode === 'filter' ? 'highlight' : 'filter';
                applyFilter(false);
            });
        }
        var zoomBox = hdiv('wmsvg-zoom', root);
        var bIn = hdiv('wmsvg-btn', zoomBox, '+'), bOut = hdiv('wmsvg-btn', zoomBox, '−'), bFit = hdiv('wmsvg-btn', zoomBox, '⤢');
        bIn.title = 'Yakinlas'; bOut.title = 'Uzaklas'; bFit.title = 'Veriye sigdir';

        var unk = Object.keys(unknown);
        if (unk.length) {
            var w = hdiv('wmsvg-warn', root, esc(unk.length + ' kod bulunamadi: ' + unk.slice(0, 8).join(', ') + (unk.length > 8 ? ' ...' : '')));
            w.title = 'Bulunamayan kodlar icin Enlem/Boylam metriklerini kullanabilirsiniz:\n' + unk.join(', ');
        }

        /* ---------- legend ---------- */
        if (o.showLegend && nodeList.length) {
            var lg = hdiv('wmsvg-legend', root);
            var html = '';
            if (maxSize) {
                html += '<div class="wmsvg-lg-title">' + esc(o.sizeName) + '</div><svg width="130" height="' + (2 * o.maxRadius + 14) + '">';
                [1, 0.25].forEach(function (f) {
                    var rr = radius(maxSize * f);
                    html += '<circle cx="' + (o.maxRadius + 2) + '" cy="' + (2 * o.maxRadius + 11 - rr) + '" r="' + rr + '" fill="none" stroke="#5f6b7a"/>' +
                        '<line x1="' + (o.maxRadius + 2) + '" x2="' + (2 * o.maxRadius + 8) + '" y1="' + (2 * o.maxRadius + 11 - 2 * rr) + '" y2="' + (2 * o.maxRadius + 11 - 2 * rr) + '" stroke="#b5bfca" stroke-dasharray="2,2"/>' +
                        '<text x="' + (2 * o.maxRadius + 10) + '" y="' + (2 * o.maxRadius + 14 - 2 * rr) + '">' + esc(fmtNum(maxSize * f)) + '</text>';
                });
                html += '</svg>';
            }
            if (hasColor) {
                html += '<div class="wmsvg-lg-title">' + esc(o.colorName || 'Renk') + '</div>' +
                    '<div class="wmsvg-grad" style="background:linear-gradient(90deg,' + o.lowColor + ',' + o.highColor + ')"></div>' +
                    '<div class="wmsvg-grad-lbl"><span>' + esc(fmtNum(cMin)) + '</span><span>' + esc(fmtNum(cMax)) + '</span></div>';
            }
            lg.innerHTML = html;
            if (!html) { lg.parentNode.removeChild(lg); }
        }

        /* ---------- draw routes ---------- */
        var routeEls = [];
        if (o.showRoutes) {
            routes.forEach(function (rt) {
                var p1 = rt.a.xy, p2 = rt.b.xy;
                var dx = p2[0] - p1[0], dy = p2[1] - p1[1], d = Math.sqrt(dx * dx + dy * dy) || 1;
                var bend = Math.min(0.3 * d, 120);
                var cx = (p1[0] + p2[0]) / 2 - dy / d * bend, cy = (p1[1] + p2[1]) / 2 + dx / d * bend;
                if (cy > (p1[1] + p2[1]) / 2) { cx = (p1[0] + p2[0]) / 2 + dy / d * bend; cy = (p1[1] + p2[1]) / 2 - dx / d * bend; }
                var wdt = rMax ? 0.8 + 4.2 * Math.sqrt(Math.abs(rt.size || 0) / rMax) : 1.2;
                var col = colorOf(rt.r.color, o.routeColor);
                var path = el('path', {
                    d: 'M' + p1[0] + ',' + p1[1] + 'Q' + cx + ',' + cy + ' ' + p2[0] + ',' + p2[1],
                    fill: 'none', stroke: col, 'stroke-width': wdt, 'stroke-opacity': 0.65,
                    'stroke-linecap': 'round', 'vector-effect': 'non-scaling-stroke', 'class': 'wmsvg-route'
                }, gRoutes);
                rt.el = path;
                routeEls.push(rt);
                bindHover(path, function () { return routeTip(rt); });
                path.addEventListener('click', function (e) { e.stopPropagation(); select(rt.r); });
            });
        }

        /* ---------- draw nodes ---------- */
        nodeList.sort(function (a, b) { return (b.size || 0) - (a.size || 0); });
        nodeList.forEach(function (n) {
            var r = radius(n.size);
            n.r = r;
            var fill = colorOf(n.color, o.bubbleColor);
            n.el = el('circle', {
                cx: n.xy[0], cy: n.xy[1], r: r, fill: fill, 'fill-opacity': n.rows.length || !routes.length ? 0.78 : 0.55,
                stroke: '#ffffff', 'stroke-width': 1, 'vector-effect': 'non-scaling-stroke', 'class': 'wmsvg-node'
            }, gNodes);
            bindHover(n.el, function () { return nodeTip(n); });
            n.el.addEventListener('click', function (e) {
                e.stopPropagation();
                if (n.rows.length) { select(n.rows[0], n); }
            });
            if (o.showLabels) {
                n.lbl = el('text', { x: n.xy[0], y: n.xy[1] - r - 2, 'class': 'wmsvg-label', 'text-anchor': 'middle' }, gLabels);
                n.lbl.textContent = n.code;
            }
        });

        function select(row, node) {
            if (typeof o.onSelect === 'function') { o.onSelect(row, node); }
        }

        function rowTipLines(r) {
            var h = '';
            if (r.sizeFmt != null || r.size != null) { h += line(o.sizeName, r.sizeFmt != null ? r.sizeFmt : fmtNum(r.size)); }
            if (o.colorName && (r.colorFmt != null || r.color != null)) { h += line(o.colorName, r.colorFmt != null ? r.colorFmt : fmtNum(r.color)); }
            (r.tooltip || []).forEach(function (t) { h += line(t.name, t.value); });
            return h;
        }
        function line(a, b) { return '<div class="wmsvg-tl"><span>' + esc(a) + '</span><b>' + esc(b) + '</b></div>'; }
        function place(n) {
            var i = n.info;
            return i ? esc(i.name) + '<br><span class="wmsvg-sub">' + esc(i.city) + (i.country ? ', ' + esc(i.country) : '') + '</span>' : esc(n.label);
        }
        function nodeTip(n) {
            var h = '<div class="wmsvg-th">' + esc(n.code) + '</div><div class="wmsvg-tn">' + place(n) + '</div>';
            if (n.rows.length === 1 && !routes.length) { h += rowTipLines(n.rows[0]); }
            else {
                if (n.size) { h += line(o.sizeName + (routes.length ? ' (toplam)' : ''), fmtNum(n.size)); }
                if (n.color != null && o.colorName) { h += line(o.colorName + ' (ort.)', fmtNum(n.color)); }
                var outs = routes.filter(function (rt) { return rt.a === n; }).length;
                var ins = routes.filter(function (rt) { return rt.b === n; }).length;
                if (outs) { h += line('Giden hat', outs); }
                if (ins) { h += line('Gelen hat', ins); }
            }
            return h;
        }
        function routeTip(rt) {
            return '<div class="wmsvg-th">' + esc(rt.a.code) + ' → ' + esc(rt.b.code) + '</div>' +
                '<div class="wmsvg-tn">' + esc(rt.a.info ? rt.a.info.city : rt.a.label) + ' → ' + esc(rt.b.info ? rt.b.info.city : rt.b.label) + '</div>' +
                rowTipLines(rt.r);
        }

        function bindHover(target, contentFn) {
            target.addEventListener('mousemove', function (e) {
                tip.innerHTML = contentFn();
                tip.style.display = 'block';
                var b = root.getBoundingClientRect();
                var x = e.clientX - b.left + 14, y = e.clientY - b.top + 14;
                if (x + tip.offsetWidth > b.width) { x = e.clientX - b.left - tip.offsetWidth - 10; }
                if (y + tip.offsetHeight > b.height) { y = e.clientY - b.top - tip.offsetHeight - 10; }
                tip.style.left = Math.max(0, x) + 'px';
                tip.style.top = Math.max(0, y) + 'px';
            });
            target.addEventListener('mouseleave', function () { tip.style.display = 'none'; });
        }

        /* ---------- zoom & pan ---------- */
        var t = state.zoom || { k: 1, x: 0, y: 0 };
        function applyTransform() {
            vp.setAttribute('transform', 'translate(' + t.x + ',' + t.y + ') scale(' + t.k + ')');
            nodeList.forEach(function (n) {
                n.el.setAttribute('r', n.r / Math.sqrt(t.k));
                if (n.lbl) {
                    n.lbl.style.fontSize = (10 / t.k) + 'px';
                    n.lbl.style.strokeWidth = (2.5 / t.k) + 'px';
                    n.lbl.setAttribute('y', n.xy[1] - (n.r / Math.sqrt(t.k)) - 2 / t.k);
                }
            });
            state.zoom = t;
        }
        function clampK(k) { return Math.max(1, Math.min(40, k)); }
        function zoomAt(px, py, f) {
            var k2 = clampK(t.k * f);
            t = { k: k2, x: px - (px - t.x) * (k2 / t.k), y: py - (py - t.y) * (k2 / t.k) };
            applyTransform();
        }
        function svgPoint(e) {
            var b = svg.getBoundingClientRect();
            var s = Math.min(b.width / G.width, b.height / G.height);
            var ox = (b.width - G.width * s) / 2, oy = (b.height - G.height * s) / 2;
            return [(e.clientX - b.left - ox) / s, (e.clientY - b.top - oy) / s, s];
        }
        svg.addEventListener('wheel', function (e) {
            e.preventDefault();
            var p = svgPoint(e);
            zoomAt(p[0], p[1], e.deltaY < 0 ? 1.25 : 0.8);
        }, { passive: false });
        var drag = null;
        svg.addEventListener('mousedown', function (e) {
            if (e.button !== 0) { return; }
            var p = svgPoint(e);
            drag = { sx: e.clientX, sy: e.clientY, x: t.x, y: t.y, s: p[2], moved: false };
        });
        window.addEventListener('mousemove', function (e) {
            if (!drag) { return; }
            var dx = (e.clientX - drag.sx) / drag.s, dy = (e.clientY - drag.sy) / drag.s;
            if (Math.abs(dx) + Math.abs(dy) > 2) { drag.moved = true; root.classList.add('wmsvg-dragging'); }
            t = { k: t.k, x: drag.x + dx, y: drag.y + dy };
            applyTransform();
        });
        window.addEventListener('mouseup', function () { drag = null; root.classList.remove('wmsvg-dragging'); });
        bIn.addEventListener('click', function () { zoomAt(G.width / 2, G.height / 2, 1.5); });
        bOut.addEventListener('click', function () { zoomAt(G.width / 2, G.height / 2, 1 / 1.5); });
        bFit.addEventListener('click', function () { fitTo(visibleNodes()); });

        function fitTo(list) {
            if (!list.length) { t = { k: 1, x: 0, y: 0 }; applyTransform(); return; }
            var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
            list.forEach(function (n) {
                x0 = Math.min(x0, n.xy[0]); y0 = Math.min(y0, n.xy[1]);
                x1 = Math.max(x1, n.xy[0]); y1 = Math.max(y1, n.xy[1]);
            });
            var pad = 60, w = Math.max(x1 - x0, 40), h = Math.max(y1 - y0, 40);
            var k = clampK(Math.min(G.width / (w + 2 * pad), G.height / (h + 2 * pad)));
            if (list.length === 1) { k = clampK(6); }
            var cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
            t = { k: k, x: G.width / 2 - cx * k, y: G.height / 2 - cy * k };
            applyTransform();
        }

        /* ---------- filter / highlight by code ---------- */
        var visible = nodeList;
        function visibleNodes() { return visible; }
        function applyFilter(zoomToMatches) {
            var tokens = parseTokens(state.query);
            var active = tokens.length > 0;
            var hide = state.mode === 'filter';
            if (modeBtn) {
                modeBtn.textContent = hide ? 'Filtrele' : 'Vurgula';
                modeBtn.title = hide ? 'Eslesmeyenler gizleniyor (tikla: vurgula)' : 'Eslesmeyenler soluk (tikla: filtrele)';
            }
            var matchSet = {};
            nodeList.forEach(function (n) { n.match = !active || nodeMatches(n, tokens); if (n.match) { matchSet[n.code] = 1; } });
            /* a route is shown if one end matches; its other end becomes visible too */
            routeEls.forEach(function (rt) {
                rt.match = !active || matchSet[rt.a.code] || matchSet[rt.b.code];
                rt.el.style.display = (rt.match || !hide) ? '' : 'none';
                rt.el.setAttribute('stroke-opacity', rt.match ? 0.7 : 0.08);
            });
            var linked = {};
            routeEls.forEach(function (rt) { if (rt.match && active) { linked[rt.a.code] = 1; linked[rt.b.code] = 1; } });
            visible = [];
            nodeList.forEach(function (n) {
                var on = n.match || linked[n.code];
                n.el.style.display = (on || !hide) ? '' : 'none';
                n.el.style.opacity = on ? '' : 0.12;
                n.el.classList.toggle('wmsvg-hit', active && n.match);
                if (n.lbl) { n.lbl.style.display = (on || !hide) ? '' : 'none'; n.lbl.style.opacity = on ? '' : 0.2; }
                if (on) { visible.push(n); }
            });
            if (countBadge) {
                var hits = nodeList.filter(function (n) { return n.match; }).length;
                countBadge.textContent = active ? (hits + ' / ' + nodeList.length + ' nokta') : (nodeList.length + ' nokta');
            }
            if (zoomToMatches) { fitTo(active ? nodeList.filter(function (n) { return n.match; }) : nodeList); }
        }

        root.addEventListener('click', function () { tip.style.display = 'none'; });
        applyFilter(false);
        if (state.zoom) { applyTransform(); }
        else if (parseTokens(state.query).length) { applyFilter(true); }
        else { applyTransform(); }

        return {
            setQuery: function (q, zoom) { state.query = q; if (search) { search.value = q; } applyFilter(zoom !== false); },
            fit: function () { fitTo(visibleNodes()); },
            unknownCodes: unk,
            nodes: nodeList,
            routes: routes
        };
    }

    return { render: render, resolve: resolve, project: project, CITY_CODES: CITY_CODES };
}());
