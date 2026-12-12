<img src="docs/img/logo.png" width="96" alt="" align="right">

# Path of Exile Türkçe Yama

Path of Exile'ı Türkçe oynayın. Hikâye, görevler, NPC diyalogları, 27 lig, arayüz ve eşya alt yazıları dahil 41.000'den fazla metin, tek bir programla kurulur.

[![İndir](https://img.shields.io/github/v/release/oemer-kara/poe-tr?label=%C4%B0ndir&color=D2A867&style=for-the-badge)](https://github.com/oemer-kara/poe-tr/releases/latest)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-Destek%20ol-FFDD00?logo=buymeacoffee&logoColor=black&style=for-the-badge)](https://buymeacoffee.com/oemerkara)
[![Discord](https://img.shields.io/badge/Discord-Toplulu%C4%9Fa%20kat%C4%B1l-5865F2?logo=discord&logoColor=white&style=for-the-badge)](https://discord.gg/93AzwA8bSS)

![Türkçe Yama programı](docs/img/yukleyici.png)

Kurulum, çevrilen bölümler ve sorunlar için site: **[oemer-kara.github.io/poe-tr](https://oemer-kara.github.io/poe-tr/)**

## Kurulum

1. [Releases](https://github.com/oemer-kara/poe-tr/releases/latest) sayfasından `PoE-Turkce-Yama.exe` dosyasını indirin. Başka bir şey kurmanız gerekmez.
2. Oyunu kapatıp programı açın. Windows "bilinmeyen yayımcı" derse **Ek bilgi → Yine de çalıştır**'a basın.
3. Program oyunu kendisi bulur. Bulamazsa **Klasörü değiştir** ile oyunun klasörünü seçin.
4. **Neler çevrilsin?** listesinden istediklerinizi işaretleyip **Yamayı kur**'a basın.

Oyun güncellenince bazı metinler İngilizceye dönebilir. Programı yeniden açıp **Yamayı güncelle**'ye basmanız yeter.

Standalone sürümde test edildi. Steam ve Epic sürümleri de destekleniyor ama daha az denendi; sorun çıkarsa aşağıdaki gibi bildirin.

## Neler Türkçe

Programda her bölümü ayrı seçebilirsiniz. Yanlarındaki örnekler çeviriden alınmıştır.

| Bölüm | Metin | Örnek |
|-------|------:|-------|
| Hikâye (Act 1-11): diyaloglar, boss replikleri, görevler, görev günlüğü | 4.250 | Merveil: "Çok üşüyorum ve yapayalnızım. Sarıl bana." |
| Divination Card alt yazıları | 469 | Vinia's Token: "Adını değiştirebilirsin, ama geçmişini değiştiremezsin." |
| Eşya alt yazıları: unique, harita, scarab, fragman, gem | 2.466 | "Savaş yatışınca kan paslanır." |
| Arayüz: menüler, düğmeler, ipuçları, hata mesajları, eğitimler | 6.377 | Giriş Yap · Seçenekler · Emeği Geçenler |
| Lig mekanikleri: 27 lig, Atlas, Einhar, Alva, Jun, Kirac, Zana… | 27.355 | Einhar: "Haha! Yakalandın, aptal canavar." |

Oyunun fontlarında `ş Ş ğ Ğ ı İ` harfleri yoktu; yama bu harfleri fontların kendisine ekler, düğmelerde ve metinlerde düzgün görünürler.

| NPC diyalog seçenekleri | NPC diyaloğu |
|:--:|:--:|
| ![NPC diyalog seçenekleri](docs/img/npc-secenekler.png) | ![NPC diyaloğu](docs/img/npc-diyalog.png) |

| Eşya alt yazısı | Divination Card | Divination Card |
|:--:|:--:|:--:|
| ![Eşya alt yazısı](docs/img/esya-alt-yazisi.png) | ![Kart](docs/img/kart-1.png) | ![Kart](docs/img/kart-2.png) |

| Görev paneli | Görev bildirimi | Görev eşyası | Logbook |
|:--:|:--:|:--:|:--:|
| ![Görev paneli](docs/img/gorev-paneli.png) | ![Görev bildirimi](docs/img/gorev-bildirimi.png) | ![Görev eşyası](docs/img/gorev-esyasi.png) | ![Logbook](docs/img/logbook.png) |

### İngilizce kalanlar

| Ne | Neden |
|----|-------|
| Eşya, skill gem, passive, harita, bölge, boss ve NPC adları | Ticaret siteleri, build rehberleri ve topluluk bu adlarla çalışıyor. |
| Eşya özellik satırları ("+10% to Fire Resistance") ve skill açıklamaları | Başka dosyalarda duruyorlar; henüz çevrilmedi. |
| Ctrl+C ile kopyalanan eşya etiketleri ("Item Class", "Requirements"…) | Awakened PoE Trade gibi araçlar bunları İngilizce okuyor. |
| Temel terimler: Life, Mana, Energy Shield, Stash, Atlas, League… | Eşya satırlarıyla tutarlı kalsın diye. Ekler apostrofla gelir: `Flask'ı`, `Atlas'ta`. |
| Karakter sınıfları ve seslendirme | Witch, Templar, Marauder… Yalnızca altyazılar çevrildi. |

## Sorun çözme

**"Oyun dosyalarına yazılamadı"**: programa sağ tıklayıp **Yönetici olarak çalıştır**'ı seçin.

**"Dosya kullanımda"**: oyunu ve launcher'ı tamamen kapatıp tekrar deneyin.

**Yamayı kaldırmak**: programda **Yamayı kaldır, İngilizceye dön**'e basın. Launcher'ın dosya doğrulaması ya da Steam'in "dosya bütünlüğünü doğrula" seçeneği de oyunu orijinal haline döndürür.

**Bir güncelleme sonrası dosya atlandı**: oyun bir tablonun yapısını değiştirmiş demektir. Program o dosyayı bozmadan atlar; yamanın yeni sürümünü bekleyin.

**Hata bildirmek**: programdaki **Log dosyasını aç** bağlantısı günlüğü açar (`%LOCALAPPDATA%\PoE-Turkce-Yama\logs`). Bu dosyayı bir [issue](https://github.com/oemer-kara/poe-tr/issues) ile paylaşın ya da [Discord sunucusunda](https://discord.gg/93AzwA8bSS) sorun.

Oyun dosyalarını değiştirmek Grinding Gear Games'in kullanım şartlarına aykırı olabilir. Risk size aittir.

## Destek

Yama ücretsiz ve öyle kalacak. İşinize yaradıysa bir kahve ısmarlayabilirsiniz: [buymeacoffee.com/oemerkara](https://buymeacoffee.com/oemerkara)

Soru, öneri ve çeviri hataları için Discord sunucusu: [discord.gg/93AzwA8bSS](https://discord.gg/93AzwA8bSS)

## Katkı

### Çeviri ilkeleri

- Birebir çeviri yok. Anlam korunur, cümle Türkçe düşünülmüş gibi kurulur.
- Her NPC'nin kendi tonu var: [`docs/npc-tones.md`](docs/npc-tones.md).
- `{0}`, `{1}`, `%s`, `<etiket>` ve satır sonları İngilizce ile aynı sayıda kalır. `npm test` bunu denetler.
- Aynı terim her yerde aynı çevrilir: [`normalize_text.md`](normalize_text.md). Arayüz kuralları: [`ui/README.md`](ui/README.md).

<details>
<summary>Act durumu</summary>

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

</details>

<details>
<summary>Lig durumu</summary>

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

</details>

### Geliştirme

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

#### Sürüm çıkarmak

`installer/` tek dosyalık bir .NET (WPF) programıdır (`PoE-Turkce-Yama.exe`). Çeviriler ve yamalı fontlar exe'nin içine gömülür. Program tabloları oyuncunun kendi oyun dosyaları üzerinde, `patch_dat.mjs` ile aynı yöntemle yamalar; böylece tablo yapısını değiştirmeyen oyun güncellemelerinden sonra da çalışır. .NET 10 SDK ve `tools/VisualGGPK2` gerekir.

```
python tools/patch_fonts.py
node tools/build_payload.mjs                                       # installer/payload/ (çeviriler + fontlar)
dotnet publish installer -c Release -o release                     # release/PoE-Turkce-Yama.exe
release/PoE-Turkce-Yama.exe --verify tools                         # patch_dat.mjs çıktısıyla bayt bayt aynı mı
gh release create vX.Y release/PoE-Turkce-Yama.exe --draft
```

### Proje yapısı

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

MIT. Programdaki fotoğraf: "Ruins of Castle of Pontaningen", Lucas Mathis, Wikimedia Commons, [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/); kırpılıp renkleri değiştirildi (`installer/assets/hero.jpg`, aynı lisansla).
