# WorldMapSVG: MicroStrategy için SVG dünya haritası

MicroStrategy dossier / dashboard'larında çalışan özel görselleştirme (custom visualization).
Havalimanı (IATA: `IST`, `JFK`, `LHR`) ya da şehir kodlarını (`LON`, `NYC`, `PAR`, `TYO`) verideki
nitelikten okur ve haritada balon ya da hat olarak gösterir. Harici kütüphane veya internet
bağlantısı gerekmez: harita ve havalimanı koordinatları eklentinin içinde gelir.

![önizleme](docs/preview.png)

## Özellikler

- **Nokta modu**: `Origin` alanına kod niteliği, `Size` alanına metrik koyun. Balon boyutu metriğe göre değişir.
- **Hat modu**: `Destination` alanına da bir nitelik koyunca kalkış→varış eğrileri çizilir. Hat kalınlığı `Size`, rengi `Color` metriğine göre belirlenir.
- **Renk skalası**: `Color` metriği (doluluk %, büyüme % gibi) düşük→yüksek renk geçişiyle gösterilir.
- **Kodla arama / filtreleme**: haritanın içindeki kutuya `IST, JFK, LON` gibi kodlar, şehir adı (`Ankara`) ya da 2 harfli ülke kodu (`TR`) yazılabilir.
  - *Filtrele* modunda eşleşmeyenler gizlenir, *Vurgula* modunda soluklaşır (buton ile geçiş yapılır).
  - Enter tuşu eşleşen noktalara yakınlaştırır. Hat modunda bir ucu eşleşen hatlar da gösterilir.
  - Format panelindeki *Varsayılan kodlar* alanı, harita açıldığında uygulanacak aramayı belirler.
- **Dossier filtreleri** zaten veriyi süzdüğü için harita kendiliğinden güncellenir.
- **Diğer görselleri filtreleme**: balona ya da hatta tıklamak `applySelection` çağırır. Haritayı "Use as filter" ile hedef görsellere bağlayabilirsiniz.
- Fare tekerleği ile yakınlaştırma, sürükleyerek kaydırma, +/−/sığdır butonları, tooltip ve lejant.
- **Bulunamayan kodlar** sağ üstte uyarı olarak listelenir. Bu kodlar için `Latitude` / `Longitude` metrikleri verilebilir (2'şer metrik konursa ikincisi varış noktası için kullanılır).

Kod çözümleme sırası: tam kod (`IST`) → şehir adı (`Istanbul`, `New York`) → metindeki 3 harfli kod (`IST - Istanbul`, `Heathrow (LHR)`).

## Drop zone'lar

| Alan | Tip | Açıklama |
|---|---|---|
| Origin | Nitelik (zorunlu) | Havalimanı ya da şehir kodu |
| Destination | Nitelik | Varsa hat çizer |
| Size | Metrik | Balon büyüklüğü / hat kalınlığı |
| Color | Metrik | Renk skalası |
| Latitude, Longitude | Metrik | Koordinat (bulunamayan kodlar için) |
| Tooltip | Metrik(ler) | Tooltip'e eklenecek ek metrikler |

## Kurulum

1. `dist/WorldMapSVG.zip` dosyasını indirin.
2. **Workstation / Library (2020 ve sonrası)**: bir dossier açın, görselleştirme galerisinden (Insert → Visualization)
   **Import Visualization** seçeneğiyle zip'i yükleyin. Ortamda özel görselleştirmelere izin verilmiş olmalı (yönetici ayarı).
3. **Klasik MicroStrategy Web**: `plugin/WorldMapSVG` klasörünü web sunucusundaki `MicroStrategy/plugins/` altına kopyalayıp uygulamayı yeniden başlatın.

> Not: Eklenti standart SDK düzenini (`javascript/mojo/js/source`, `style/Global.css`, `WEB-INF/xml/config/visualizations.xml`) kullanır,
> ancak gerçek bir MicroStrategy ortamında test edilmedi. İçe aktarma sırasında `visualizations.xml` hatası alırsanız
> Visualization Builder ile `WorldMapSVG` adında boş bir eklenti oluşturup bu klasördeki üç JS dosyasını ve CSS'i onun yerine koyun.

## Tarayıcıda önizleme

`demo/index.html` dosyasını tarayıcıda açın. Küçük bir `mstrmojo` taklidiyle eklentinin aynı JS dosyasını çalıştırır.
Soldaki CSV alanına kendi verinizi (`Kalkis,Varis,Boyut,Renk` ya da `Kod,Boyut,Renk`) yapıştırıp deneyebilirsiniz.

## Geliştirme

- Kaynak: `src/core.js` (çizim, MicroStrategy'den bağımsız), `src/mstr-glue.js` (MicroStrategy veri bağlantısı), `src/geo.generated.js` (harita + havalimanları).
- `tools/build.sh`: `plugin/WorldMapSVG/javascript/mojo/js/source/WorldMapSVG.js` dosyasını ve `dist/WorldMapSVG.zip` paketini üretir.
- `tools/gen-geo.mjs`: harita/havalimanı verisini yeniden üretir (`world-atlas`, `topojson-client`, `d3-geo` ve
  [mwgg/Airports](https://github.com/mwgg/Airports) `airports.json` gerekir).
- Eksik metro şehir kodu varsa `src/core.js` içindeki `CITY_CODES` listesine ekleyin.

## Veri kaynakları ve lisanslar

- Ülke sınırları: Natural Earth 1:110m (kamu malı), [world-atlas](https://github.com/topojson/world-atlas) (ISC) üzerinden.
- Havalimanları (~7.900 IATA kodu): [mwgg/Airports](https://github.com/mwgg/Airports) (MIT).
