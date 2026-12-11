# Path of Exile - Türkçe Çeviri

Path of Exile'ın hikâyesini, görev metinlerini, arayüzünü ve eşya alt yazılarını Türkçeye çeviren bir yama. Oyunun resmi Türkçe desteği yok; bu proje metinleri oyunun kendi veri tablolarına yazarak ekler. Çeviri birebir değil, anlamı koruyan doğal Türkçedir. Özel adlar (eşya, bölge, boss, mekanik) ve temel oyun terimleri İngilizce kalır.

**Durum:** hikâye, görevler, NPC diyalogları, lig mekanikleri, Divination Card ve eşya alt yazıları ✅ tamamlandı. Arayüz metinlerinin %87'si çevrildi (kalan kısım özel ad). Eşya özellik satırları, eşya adları ve skill açıklamaları çevrilmedi (aşağıya bakın).

## Ekran görüntüleri

| NPC diyalog seçenekleri | NPC diyaloğu |
|:--:|:--:|
| ![NPC diyalog seçenekleri](docs/img/npc-secenekler.png) | ![NPC diyaloğu](docs/img/npc-diyalog.png) |

| Eşya alt yazısı | Divination Card | Divination Card |
|:--:|:--:|:--:|
| ![Eşya alt yazısı](docs/img/esya-alt-yazisi.png) | ![Kart](docs/img/kart-1.png) | ![Kart](docs/img/kart-2.png) |

| Görev paneli | Görev bildirimi | Görev eşyası | Logbook |
|:--:|:--:|:--:|:--:|
| ![Görev paneli](docs/img/gorev-paneli.png) | ![Görev bildirimi](docs/img/gorev-bildirimi.png) | ![Görev eşyası](docs/img/gorev-esyasi.png) | ![Logbook](docs/img/logbook.png) |

## Neler çevrildi

| Kategori | Metin | Durum | Klasör |
|----------|------:|:-----:|--------|
| Hikâye NPC diyalogları ve boss replikleri (Act 1-11) | 1.874 | ✅ | `act1` ... `act11` |
| Görev adları | 130 | ✅ | `act*/quests.json` |
| Görev günlüğü, bildirimler, harita işaretleri | 1.889 | ✅ | `act*/quest_log.json` |
| NPC diyalog seçenekleri | 693 | ✅ | `act*/dialogue_options.json` |
| Lig mekanikleri diyalogları (27 lig, Atlas, MTX, boss çığlıkları) | 25.951 | ✅ | `leagues/` |
| Lig görev adları, günlüğü ve seçenekleri | 1.404 | ✅ | `leagues/` |
| Eşya alt yazıları (unique, harita, scarab, fragman, gem) | 2.466 | ✅ | `item-flavour/` |
| Divination Card alt yazıları | 469 | ✅ | `divination-cards/` |
| Arayüz metinleri (menüler, düğmeler, ipuçları, hata mesajları, eğitimler) | 6.442 / 7.412 | ◐ | `ui/` |

Toplam 41.000'den fazla metin. Okunan metinler (Labirent tabletleri, Sarn Kütüphanesi kitapları, Vaal mektupları, vitray pencereler, sürgün belgeleri) hikâye çevirisine dahildir.

### Act durumu

Her act'in NPC diyalogları, görevleri ve seçenekleri tamamen çevrildi.

| Act | Yer | Görev adı | Görev günlüğü | Seçenek |
|-----|-----|----------:|--------------:|--------:|
| 1 | Lioneye's Watch | 25 | 362 | 55 |
| 2 | Forest Encampment | 16 | 218 | 61 |
| 3 | Sarn Encampment | 13 | 193 | 57 |
| 4 | Highgate | 11 | 169 | 40 |
| 5 | Overseer's Tower | 8 | 93 | 39 |
| 6 | Lioneye's Watch | 13 | 207 | 49 |
| 7 | Bridge Encampment | 12 | 163 | 57 |
| 8 | Sarn Encampment | 8 | 104 | 35 |
| 9 | Highgate | 7 | 146 | 77 |
| 10 | Oriath Docks | 9 | 124 | 94 |
| 11 (Epilogue) | Karui Shores | 8 | 110 | 75 |

### Lig mekanikleri

<!-- leagues:start -->
| Lig | Diyalog | Durum |
|-----|---------|-------|
| `misc` | 150 / 150 | ✅ Tamamlandı |
| `atlas` | 2436 / 2436 | ✅ Tamamlandı |
| `synthesis` | 415 / 415 | ✅ Tamamlandı |
| `unsorted-boss-shouts` | 298 / 298 | ✅ Tamamlandı |
| `trial-of-the-ancestors` | 1519 / 1519 | ✅ Tamamlandı |
| `betrayal` | 2404 / 2404 | ✅ Tamamlandı |
| `bestiary` | 46 / 46 | ✅ Tamamlandı |
| `incursion` | 62 / 62 | ✅ Tamamlandı |
| `delve` | 191 / 191 | ✅ Tamamlandı |
| `legion` | 318 / 318 | ✅ Tamamlandı |
| `blight` | 72 / 72 | ✅ Tamamlandı |
| `delirium` | 168 / 168 | ✅ Tamamlandı |
| `harvest` | 104 / 104 | ✅ Tamamlandı |
| `heist` | 2630 / 2630 | ✅ Tamamlandı |
| `maven` | 2170 / 2170 | ✅ Tamamlandı |
| `ultimatum` | 1015 / 1015 | ✅ Tamamlandı |
| `expedition` | 807 / 807 | ✅ Tamamlandı |
| `cosmetic` | 3929 / 3929 | ✅ Tamamlandı |
| `affliction` | 323 / 323 | ✅ Tamamlandı |
| `necropolis` | 166 / 166 | ✅ Tamamlandı |
| `settlers-of-kalguur` | 1478 / 1478 | ✅ Tamamlandı |
| `mercenaries` | 3015 / 3015 | ✅ Tamamlandı |
| `breach` | 626 / 626 | ✅ Tamamlandı |
| `mirage` | 414 / 414 | ✅ Tamamlandı |
| `deepwater` | 827 / 827 | ✅ Tamamlandı |
| `abyss` | 3 / 3 | ✅ Tamamlandı |
| `augury` | 519 / 519 | ✅ Tamamlandı |
<!-- leagues:end -->

### Arayüz

`ClientStrings` tablosundaki 7.412 çevrilebilir metinden 6.442'si çevrildi. Geri kalan yaklaşık 970 metin bilerek İngilizce bırakıldı: bölge, boss ve eşya adları, dosya yolları, hata ayıklama etiketleri. Ayrıntı ve kurallar: [`ui/README.md`](ui/README.md).

## Neler çevrilmedi

| Metin | Neden |
|-------|-------|
| Eşya özellik (modifier) satırları, ör. "+10% to Fire Resistance" | `.dat` tablosunda değil, `stat_descriptions` metin dosyalarında. Mevcut yama aracı bunlara dokunmuyor. |
| Eşya, unique, skill gem, passive ve harita adları | Oyun ve topluluk (ticaret siteleri, build rehberleri) bu adlarla çalışıyor. |
| Skill ve gem açıklamaları, passive skill metinleri | Henüz ele alınmadı. |
| Bölge, boss ve NPC adları | Özel ad. İngilizce kalır. |
| Karakter sınıfları | Witch, Templar, Marauder... İngilizce kalır. Sınıf olarak değil tarikat olarak geçen Templar "Tapınakçı" olur. |
| Temel oyun terimleri (Passive Skill, Life, Mana, Energy Shield, Stash, Atlas, League...) | Eşya satırlarıyla tutarlı kalsın diye İngilizce. Türkçe ekler apostrofla gelir: `Flask'ı`, `Atlas'ta`. |
| Ses kayıtları | Yalnızca altyazı ve metinler çevrildi, seslendirme İngilizce. |
| Konsol metinleri (`XBoxText`, `PlaystationText`) | Bilgisayar sürümünde kullanılmıyor. |

## Çeviri ilkeleri

- Birebir çeviri yok. Anlam korunur, cümle Türkçe düşünülmüş gibi kurulur.
- Her NPC'nin kendi tonu var: [`docs/npc-tones.md`](docs/npc-tones.md).
- `{0}`, `{1}`, `%s`, `<etiket>` ve satır sonları İngilizce ile aynı sayıda kalır. `npm test` bunu denetler.
- Aynı terim her yerde aynı çevrilir. Doğallaştırma turunun notları: [`normalize_text.md`](normalize_text.md).

## Kurulum

Oyun dosyalarını değiştirmek Grinding Gear Games'in kullanım şartlarına aykırı olabilir. Risk size aittir.

1. [Releases](https://github.com/oemer-kara/poe-tr/releases/latest) sayfasından `PoE-Turkce-Yama.exe` dosyasını indirin. Başka bir şey kurmanız gerekmez.
2. Oyunu kapatıp programı çalıştırın. Windows "bilinmeyen yayımcı" uyarısı verirse **Ek bilgi → Yine de çalıştır** deyin.
3. Program oyunu kendisi bulur (Standalone, Steam, Epic) ve yamanın durumunu gösterir. Bulamazsa **Klasörü değiştir** ile oyunun klasörünü seçin. **Neler çevrilsin?** listesinden istediklerinizi işaretleyin (hikâye, Divination Card ve eşya alt yazıları, arayüz, lig mekanikleri; her birinin yanında örnek bir satır var), sonra **Yamayı kur**'a basın. Seçimi sonradan değiştirip **Seçimi uygula** diyebilirsiniz.

Oyun her güncellendiğinde yamalı dosyalar İngilizceye dönebilir; programı yeniden çalıştırmanız yeter. Yamayı kaldırmak için programda **Yamayı kaldır**'a basın (ya da launcher'ın dosya doğrulamasını / Steam'in "dosya bütünlüğünü doğrula" seçeneğini kullanın). Bir güncelleme tablo yapısını değiştirirse program o dosyayı atlar ve uyarır; yamanın yeni sürümünü bekleyin.

Program orijinal dosyaların bir kopyasını `%LOCALAPPDATA%\PoE-Turkce-Yama` klasöründe tutar. Her çalıştırmanın günlüğü `logs` alt klasörüne yazılır (programdaki **Log dosyasını aç** bağlantısı); bir sorun bildirirken bu dosyayı ekleyin.

## Geliştirme

Standalone istemci (`Content.ggpk`) için yamayı elle kurmak:

```
npm install
node tools/patch_dat.mjs      # tools/<Tablo>_patched.datc64 dosyalarını üretir (internet gerekir)
python tools/patch_fonts.py   # tools/fonts/<font>_patched.ttf dosyalarını üretir (pip install fonttools)
pwsh tools/ggpk.ps1 -Check    # oyundaki tabloların ve fontların durumunu gösterir
pwsh tools/ggpk.ps1           # yamalı tabloları ve fontları Content.ggpk'ye alır (oyun kapalı olmalı)
```

Fontin Regular, Bold, Italic (metinler) ve Optimus Princeps'te (düğmeler) `ş Ş ğ Ğ ı İ` harfleri yok; oyun bunları başka bir fontla çiziyordu. `patch_fonts.py` bu harfleri fontun kendi harf ve aksanlarından (s + çengel, g + kısa çizgi, I + nokta) üretir. Orijinal fontlar `tools/fonts/<font>_original.ttf` olarak VisualGGPK2 ile `Art/2DArt/Fonts/` klasöründen çıkarılır (`fontin-regular`, `fontin-bold`, `fontin-italic`, `optimusprincepssemibold`).

Yamalanan tablolar: `NPCTextAudio`, `NPCTalk`, `Quest`, `QuestStates`, `FlavourText`, `ClientStrings`. Orijinal tablolar `tools/<Tablo>_original.datc64` olarak VisualGGPK2 ile `Data/` klasöründen çıkarılır.

### Sürüm çıkarmak

`installer/` tek dosyalık bir .NET (WPF) programıdır (`PoE-Turkce-Yama.exe`). Soldaki fotoğraf: "Ruins of Castle of Pontaningen", Lucas Mathis, Wikimedia Commons, CC BY-SA 2.0; kırpılıp renkleri değiştirildi (`installer/assets/hero.jpg`, aynı lisansla). Çeviriler ve yamalı fontlar exe'nin içine gömülür. Program tabloları oyuncunun kendi oyun dosyaları üzerinde, `patch_dat.mjs` ile aynı yöntemle yamalar; böylece tablo yapısını değiştirmeyen oyun güncellemelerinden sonra da çalışır. .NET 10 SDK ve `tools/VisualGGPK2` gerekir.

```
python tools/patch_fonts.py
node tools/build_payload.mjs                                       # installer/payload/ (çeviriler + fontlar)
dotnet publish installer -c Release -o release                     # release/PoE-Turkce-Yama.exe
release/PoE-Turkce-Yama.exe --verify tools                         # patch_dat.mjs çıktısıyla bayt bayt aynı mı
gh release create vX.Y release/PoE-Turkce-Yama.exe --draft
```

## Proje yapısı

```
act1 ... act11/       # act başına NPC diyalogları, görevler, günlük, seçenekler
leagues/              # lig diyalogları ve ortak görev metinleri (leagues/TODO.md durum listesi)
divination-cards/     # kart alt yazıları
item-flavour/         # eşya alt yazıları
ui/                   # arayüz metinleri (ClientStrings)
docs/                 # ekran görüntüleri, NPC tonları
tools/                # patch_dat.mjs, build_payload.mjs, extract_*.mjs, ggpk.ps1, testler
installer/            # PoE-Turkce-Yama.exe (sürüm programı)
export/               # pathofexile-dat export ayarları
```

Dosya biçimleri: NPC diyalogları `{npc, act, dialogues: [{id, topic, en, tr}]}` ve `id` ile eşleşir. Diğer tablolar `{table, columns, strings: [{context, en, tr}]}` ve İngilizce metnin birebir kendisiyle eşleşir; boş `tr` atlanır.

## Lisans

MIT
