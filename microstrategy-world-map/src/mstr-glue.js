/* ------------------------------------------------------------------
 * MicroStrategy custom visualization: WorldMapSVG
 * Drop zones: Origin (airport/city code), Destination (optional),
 *             Size, Color, Latitude, Longitude, Tooltip.
 * ------------------------------------------------------------------ */
(function () {
    if (!mstrmojo.plugins.WorldMapSVG) {
        mstrmojo.plugins.WorldMapSVG = {};
    }

    mstrmojo.requiresCls(
        "mstrmojo.CustomVisBase",
        "mstrmojo.models.template.DataInterface",
        "mstrmojo.vi.models.editors.CustomVisEditorModel"
    );

    var ZONES = ['Origin', 'Destination', 'Size', 'Color', 'Latitude', 'Longitude', 'Tooltip'];

    function zoneObjects(vis, name) {
        try {
            var z = vis.zonesModel && vis.zonesModel.getDropZoneObjectsByName(name);
            return z || [];
        } catch (e) {
            return [];
        }
    }

    function objName(o) {
        return o ? (o.n || o.name || (o.getName && o.getName()) || '') : '';
    }

    function propColor(v, fallback) {
        if (v && typeof v === 'object') { return v.fillColor || v.color || fallback; }
        return v || fallback;
    }

    function propBool(v, fallback) {
        if (v === undefined || v === null || v === '') { return fallback; }
        return v === true || v === 'true';
    }

    /* Attribute names in template order */
    function attributeNames(di, rows) {
        var names = [];
        try {
            var titles = di.getRowTitles();
            for (var i = 0; i < titles.size(); i++) { names.push(titles.getTitle(i).getName()); }
        } catch (e) { /* fall back below */ }
        if (!names.length && rows.length) {
            rows[0].headers.forEach(function (h, i) { names.push(h.tname || ('A' + i)); });
        }
        return names;
    }

    /* Metric names in template order */
    function metricNames(di, rows) {
        var names = [];
        try {
            var ch = di.getColHeaders(0);
            for (var i = 0; i < ch.size(); i++) { names.push(ch.getHeader(i).getName()); }
        } catch (e) { /* fall back below */ }
        if (!names.length && rows.length) {
            rows[0].values.forEach(function (v, i) { names.push(v.mname || v.name || ('M' + i)); });
        }
        return names;
    }

    /* Map each drop zone to column indexes: by name first, then by drop-zone order. */
    function buildMapping(vis, aNames, mNames) {
        var map = {}, usedA = {}, usedM = {}, aPos = 0, mPos = 0;
        ZONES.forEach(function (zn) {
            var objs = zoneObjects(vis, zn), idx = [];
            var isAttr = (zn === 'Origin' || zn === 'Destination');
            objs.forEach(function (o) {
                var list = isAttr ? aNames : mNames, used = isAttr ? usedA : usedM;
                var i = list.indexOf(objName(o));
                if (i < 0 || used[i]) {
                    i = isAttr ? aPos : mPos;
                }
                used[i] = true;
                idx.push(i);
                if (isAttr) { aPos = Math.max(aPos, i + 1); } else { mPos = Math.max(mPos, i + 1); }
            });
            map[zn] = idx;
        });
        /* No drop zones used (e.g. converted from a grid): first attribute = origin, first metric = size */
        if (!map.Origin.length && aNames.length) {
            map.Origin = [0];
            if (aNames.length > 1) { map.Destination = [1]; }
            if (mNames.length) { map.Size = [0]; }
            if (mNames.length > 1) { map.Color = [1]; }
            for (var t = 2; t < mNames.length; t++) { map.Tooltip.push(t); }
        }
        return map;
    }

    function num(v) {
        if (!v) { return null; }
        var r = v.rv;
        if (r === undefined || r === null || r === '') { return null; }
        r = typeof r === 'number' ? r : parseFloat(String(r).replace(',', '.'));
        return isNaN(r) ? null : r;
    }

    mstrmojo.plugins.WorldMapSVG.WorldMapSVG = mstrmojo.declare(
        mstrmojo.CustomVisBase,
        null,
        {
            scriptClass: "mstrmojo.plugins.WorldMapSVG.WorldMapSVG",
            cssClass: "worldmapsvg",
            errorMessage: "Harita icin veri yok ya da Origin (Kalkis) alanina bir havalimani/sehir kodu niteligi ekleyin.",
            errorDetails: "Origin alanina IATA havalimani (IST, JFK) veya sehir kodu (LON, NYC) iceren bir nitelik surukleyin.",
            externalLibraries: [],
            useRichTooltip: false,
            reuseDOMNode: true,
            supportNEE: true,

            plot: function () {
                var me = this;

                me.setDefaultPropertyValues({
                    bubbleColor: { fillColor: '#2E86DE', fillAlpha: '100' },
                    routeColor: { fillColor: '#E4572E', fillAlpha: '100' },
                    lowColor: { fillColor: '#FFD166', fillAlpha: '100' },
                    highColor: { fillColor: '#D62828', fillAlpha: '100' },
                    landColor: { fillColor: '#D5DCE4', fillAlpha: '100' },
                    oceanColor: { fillColor: '#EAF2FA', fillAlpha: '100' },
                    maxRadius: '22',
                    showLabels: 'true',
                    showSearch: 'true',
                    showRoutes: 'true',
                    showLegend: 'true',
                    showGraticule: 'true',
                    filterMode: 'filter',
                    initialQuery: ''
                });

                if (me.addUseAsFilterMenuItem) {
                    try { me.addUseAsFilterMenuItem(); } catch (e) { /* older versions */ }
                }

                var DI = mstrmojo.models.template.DataInterface;
                var di = me.dataInterface;
                var rows = di.getRawData(DI.ENUM_RAW_DATA_FORMAT.ROWS_ADV, { hasSelection: true, hasTitleName: true }) || [];

                var aNames = attributeNames(di, rows), mNames = metricNames(di, rows);
                var map = buildMapping(me, aNames, mNames);

                var records = rows.map(function (row) {
                    var H = row.headers || [], V = row.values || [];
                    var oH = H[map.Origin[0]], dH = map.Destination.length ? H[map.Destination[0]] : null;
                    var sV = map.Size.length ? V[map.Size[0]] : null, cV = map.Color.length ? V[map.Color[0]] : null;
                    var la = map.Latitude, lo = map.Longitude;
                    return {
                        origin: oH ? oH.name : null,
                        dest: dH ? dH.name : null,
                        lat: la.length ? num(V[la[0]]) : null,
                        lon: lo.length ? num(V[lo[0]]) : null,
                        dlat: la.length > 1 ? num(V[la[1]]) : null,
                        dlon: lo.length > 1 ? num(V[lo[1]]) : null,
                        size: num(sV),
                        sizeFmt: sV ? sV.v : null,
                        color: num(cV),
                        colorFmt: cV ? cV.v : null,
                        tooltip: map.Tooltip.map(function (i) { return { name: mNames[i], value: V[i] ? V[i].v : '' }; }),
                        selector: (dH && dH.attributeSelector) ? null : (oH ? oH.attributeSelector : null),
                        selectors: [oH && oH.attributeSelector, dH && dH.attributeSelector].filter(Boolean)
                    };
                });

                me._wmState = me._wmState || {};
                var gp = function (n) { return me.getProperty(n); };

                WMSVG.render(me.domNode, records, {
                    bubbleColor: propColor(gp('bubbleColor')),
                    routeColor: propColor(gp('routeColor')),
                    lowColor: propColor(gp('lowColor')),
                    highColor: propColor(gp('highColor')),
                    landColor: propColor(gp('landColor')),
                    oceanColor: propColor(gp('oceanColor')),
                    maxRadius: parseFloat(gp('maxRadius')) || 22,
                    showLabels: propBool(gp('showLabels'), true),
                    showSearch: propBool(gp('showSearch'), true),
                    showRoutes: propBool(gp('showRoutes'), true),
                    showLegend: propBool(gp('showLegend'), true),
                    showGraticule: propBool(gp('showGraticule'), true),
                    filterMode: gp('filterMode') || 'filter',
                    initialQuery: gp('initialQuery') || '',
                    sizeName: map.Size.length ? mNames[map.Size[0]] : 'Deger',
                    colorName: map.Color.length ? mNames[map.Color[0]] : '',
                    onSelect: function (rec) {
                        /* Click a bubble/route: filter or highlight the other visualizations (targets) */
                        var sel = rec.selector || rec.selectors[0];
                        if (sel && me.applySelection) {
                            try { me.applySelection(sel); } catch (e) { /* not a filter source */ }
                        }
                    }
                }, me._wmState);
            }
        }
    );
}());
