(function () {
    if (!mstrmojo.plugins.WorldMapSVG) {
        mstrmojo.plugins.WorldMapSVG = {};
    }

    mstrmojo.requiresCls(
        "mstrmojo.vi.models.editors.CustomVisEditorModel",
        "mstrmojo.array"
    );

    var $WT = mstrmojo.vi.models.editors.CustomVisEditorModel.WIDGET_TYPE;

    mstrmojo.plugins.WorldMapSVG.WorldMapSVGEditorModel = mstrmojo.declare(
        mstrmojo.vi.models.editors.CustomVisEditorModel,
        null,
        {
            scriptClass: "mstrmojo.plugins.WorldMapSVG.WorldMapSVGEditorModel",
            cssClass: "worldmapsvgeditormodel",

            getCustomProperty: function getCustomProperty() {
                var host = this.getHost();
                var refresh = function () { host.refresh(); };

                function colorRow(label, prop) {
                    return [
                        { style: $WT.LABEL, labelText: label },
                        { style: $WT.FILLGROUP, propertyName: prop, config: { suppressData: true, onPropertyChange: refresh } }
                    ];
                }
                function check(label, prop) {
                    return { style: $WT.CHECKBOXANDLABEL, propertyName: prop, labelText: label, config: { suppressData: true, onPropertyChange: refresh } };
                }

                return [{
                    name: 'Harita',
                    value: [{
                        style: $WT.EDITORGROUP,
                        items: [
                            check('Arama / kod filtresi kutusu', 'showSearch'),
                            {
                                style: $WT.TWOCOLUMN,
                                items: [
                                    { style: $WT.LABEL, labelText: 'Arama modu' },
                                    {
                                        style: $WT.PULLDOWN, propertyName: 'filterMode',
                                        items: [{ name: 'Filtrele (gizle)', value: 'filter' }, { name: 'Vurgula (soldur)', value: 'highlight' }],
                                        config: { suppressData: true, onPropertyChange: refresh }
                                    }
                                ]
                            },
                            {
                                style: $WT.TWOCOLUMN,
                                items: [
                                    { style: $WT.LABEL, labelText: 'Varsayilan kodlar' },
                                    { style: $WT.TEXTBOX, propertyName: 'initialQuery', config: { suppressData: true, onPropertyChange: refresh } }
                                ]
                            },
                            check('Kod etiketleri', 'showLabels'),
                            check('Hatlar (Varis varsa)', 'showRoutes'),
                            check('Lejant', 'showLegend'),
                            check('Enlem/boylam cizgileri', 'showGraticule'),
                            {
                                style: $WT.TWOCOLUMN,
                                items: [
                                    { style: $WT.LABEL, labelText: 'Maks. balon yaricapi' },
                                    { style: $WT.STEPPER, propertyName: 'maxRadius', min: 4, max: 80, config: { suppressData: true, onPropertyChange: refresh } }
                                ]
                            }
                        ]
                    }]
                }, {
                    name: 'Renkler',
                    value: [{
                        style: $WT.EDITORGROUP,
                        items: [].concat(
                            colorRow('Balon rengi (Renk metrigi yoksa)', 'bubbleColor'),
                            colorRow('Hat rengi (Renk metrigi yoksa)', 'routeColor'),
                            colorRow('Renk skalasi: dusuk', 'lowColor'),
                            colorRow('Renk skalasi: yuksek', 'highColor'),
                            colorRow('Kara', 'landColor'),
                            colorRow('Okyanus', 'oceanColor')
                        )
                    }]
                }];
            }
        }
    );
}());
