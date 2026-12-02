# Path of Exile - Türkçe Çeviri Projesi

Path of Exile'ın hikaye diyaloglarını Türkçeye çeviren topluluk projesi. Oyunun resmi Türkçe desteği olmadığı için, NPC diyaloglarını doğal ve akıcı bir Türkçeyle oyuna ekliyoruz.

## Durum

### Act 1 — Lioneye's Watch
| NPC | Diyalog | Durum |
|-----|---------|-------|
| Bestel | 23 | ✅ Tamamlandı |
| Nessa | 20 | ✅ Tamamlandı |
| Tarkleigh | 25 | ✅ Tamamlandı |

| Metin | Adet | Durum |
|-------|------|-------|
| Görev adları (`quests.json`) | 25 | ✅ Tamamlandı |
| Görev günlüğü, bildirimler, harita işaretleri (`quest_log.json`) | 362 | ✅ Tamamlandı |
| NPC diyalog seçenekleri (`dialogue_options.json`) | 55 | ✅ Tamamlandı |

Act 1'in tüm görevleri çevrildi: 9 hikaye görevi, Labirent ve Act 1'de başlayan lig görevleri.

Henüz çevrilmemiş: diğer act'ler.

## Proje Yapısı

```
act1/
  bestel.json      # Bestel diyalogları (EN + TR)
  nessa.json       # Nessa diyalogları (EN + TR)
  tarkleigh.json   # Tarkleigh diyalogları (EN + TR)
  quests.json            # Görev adları (Quest tablosu)
  quest_log.json         # Görev günlüğü metinleri (QuestStates tablosu)
  dialogue_options.json  # NPC diyalog seçenekleri (NPCTalk tablosu)
tools/
  patch_dat.mjs    # Çeviri patcher — datc64 binary dosyalarını yamar
  extract_act.mjs  # Bir act'in görev ve seçenek metinlerini çeviri dosyalarına çıkarır
export/
  config.json      # pathofexile-dat export ayarları
```

## Çeviri Formatı

Her NPC'nin JSON dosyası şu formatta:

```json
{
  "npc": "Bestel",
  "act": 1,
  "dialogues": [
    {
      "id": "BestelIntoduction1",
      "topic": "Introduction (Marauder)",
      "en": "Original English text...",
      "tr": "Türkçe çeviri..."
    }
  ]
}
```

- `id`: Oyunun dahili ID'si (NPCTextAudio tablosundaki Id). Değiştirmeyin.
- `en`: Orijinal İngilizce metin. Referans için, değiştirmeyin.
- `tr`: Türkçe çeviri. **Birebir çeviri değil, yorumlayarak doğal Türkçe.**

Görev ve diyalog seçeneği dosyaları (`quests.json`, `quest_log.json`, `dialogue_options.json`) ise İngilizce metne göre eşleşir:

```json
{
  "table": "QuestStates",
  "columns": ["Text", "Message", "MapPinsTexts"],
  "strings": [
    { "context": "Enemy at the Gate", "en": "Kill Hillock", "tr": "Hillock'u öldür" }
  ]
}
```

- Aynı İngilizce metin tablonun her yerinde aynı çeviriyle değişir (ör. "Quest Complete" tüm act'lerde).
- `context`: Metnin geçtiği görev/NPC. Sadece çevirmen için.
- `tr` boş bırakılırsa metin İngilizce kalır.
- `{0}`, `{1}` ve `
` aynen kalmalı.
- Yer adları (Mud Flats, Ship Graveyard) ve lig mekanikleri (Blood Crucible, Allflame) oyunun haritası ve eşyalarıyla eşleşsin diye İngilizce kalır.

Yeni bir act için dosyaları üretmek (mevcut `tr` değerleri korunur):

```bash
node tools/extract_act.mjs 2
```

## Katkıda Bulunma

Yardımınıza ihtiyacımız var! Çeviri yapabilecek, Türkçesi güçlü herkese açığız.

### Nasıl Katkıda Bulunulur

1. Repo'yu fork'layın
2. Çevirmek istediğiniz NPC/Act için bir JSON dosyası oluşturun veya mevcut çevirileri iyileştirin
3. PR açın

### Çeviri Kuralları

- **Birebir çeviri yapmayın.** Anlamı koruyarak doğal Türkçe yazın.
- Her NPC'nin kendi tonu var:
  - **Bestel**: Yaşlı, biraz kaçık bir denizci. Hikayeci, renkli konuşur.
  - **Nessa**: Nazik, şefkatli ama kararlı genç kadın.
  - **Tarkleigh**: Sert, dobra ama iyi kalpli eski kaçakçı.
- Karakter isimleri ve yer isimleri (Wraeclast, Oriath, vb.) aynen kalır
- Proper Turkish: İ/ı, ö, ü, ç, ş, ğ — düzgün Türkçe karakterler kullanın
- `\r\n` satır sonlarını İngilizce metindeki yerleriyle aynı tutun

### Yeni NPC Eklemek

Oyun verilerini `pathofexile-dat` ile export edebilirsiniz:

```bash
npm install
npx pathofexile-dat export/config.json
```

Bu, CDN'den güncel oyun verilerini çeker. `export/tables/English/NPCTextAudio.json` dosyasından ID'leri ve İngilizce metinleri alabilirsiniz.

### Oyuna Yükleme

```bash
node tools/patch_dat.mjs
```

Bu komut `act*/*.json` dosyalarındaki çevirileri okur ve her tablo için `tools/<Tablo>_original.datc64` dosyasından `tools/<Tablo>_patched.datc64` üretir: `NPCTextAudio`, `Quest`, `QuestStates`, `NPCTalk`. Orijinal dosyaları VisualGGPK2 ile `Data/` klasöründen çıkarın; eksik olan tablo atlanır. Patched dosyalar VisualGGPK2 ile Content.ggpk'ye import edilir. Patcher şema için internete bağlanır.

Testler: `npm test`

⚠️ **Uyarı**: Oyun dosyalarını değiştirmek ToS'a aykırı olabilir. Risk size aittir. Sorun olursa PoE launcher'dan dosya doğrulaması yapabilirsiniz.

## Lisans

MIT
