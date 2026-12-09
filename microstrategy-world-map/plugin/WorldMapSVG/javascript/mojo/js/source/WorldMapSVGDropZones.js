(function () {
    if (!mstrmojo.plugins.WorldMapSVG) {
        mstrmojo.plugins.WorldMapSVG = {};
    }

    mstrmojo.requiresCls(
        "mstrmojo.vi.models.CustomVisDropZones",
        "mstrmojo.array"
    );

    var ENUM_ALLOW_DROP_TYPE = mstrmojo.vi.models.CustomVisDropZones.ENUM_ALLOW_DROP_TYPE;

    mstrmojo.plugins.WorldMapSVG.WorldMapSVGDropZones = mstrmojo.declare(
        mstrmojo.vi.models.CustomVisDropZones,
        null,
        {
            scriptClass: "mstrmojo.plugins.WorldMapSVG.WorldMapSVGDropZones",
            cssClass: "worldmapsvgdropzones",

            getCustomDropZones: function getCustomDropZones() {
                return [
                    { name: 'Origin', title: 'Kalkis / Nokta: havalimani veya sehir kodu (IST, JFK, LON)', maxCapacity: 1, allowObjectType: ENUM_ALLOW_DROP_TYPE.ATTRIBUTE },
                    { name: 'Destination', title: 'Varis (opsiyonel, hat cizer)', maxCapacity: 1, allowObjectType: ENUM_ALLOW_DROP_TYPE.ATTRIBUTE },
                    { name: 'Size', title: 'Boyut metrigi (balon / hat kalinligi)', maxCapacity: 1, allowObjectType: ENUM_ALLOW_DROP_TYPE.METRIC },
                    { name: 'Color', title: 'Renk metrigi (opsiyonel)', maxCapacity: 1, allowObjectType: ENUM_ALLOW_DROP_TYPE.METRIC },
                    { name: 'Latitude', title: 'Enlem (opsiyonel, bulunamayan kodlar icin)', maxCapacity: 2, allowObjectType: ENUM_ALLOW_DROP_TYPE.METRIC },
                    { name: 'Longitude', title: 'Boylam (opsiyonel, bulunamayan kodlar icin)', maxCapacity: 2, allowObjectType: ENUM_ALLOW_DROP_TYPE.METRIC },
                    { name: 'Tooltip', title: 'Ipucu metrikleri (opsiyonel)', allowObjectType: ENUM_ALLOW_DROP_TYPE.METRIC }
                ];
            }
        }
    );
}());
