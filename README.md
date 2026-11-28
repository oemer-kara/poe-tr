# Path of Exile - Türkçe Çeviri Projesi

Path of Exile'ın hikaye diyaloglarını Türkçeye çeviren topluluk projesi. Oyunun resmi Türkçe desteği olmadığı için, NPC diyaloglarını doğal ve akıcı bir Türkçeyle oyuna ekliyoruz.

## Durum

### Act 1 — Lioneye's Watch
| NPC | Diyalog | Durum |
|-----|---------|-------|
| Bestel | 23 | ✅ Tamamlandı |
| Nessa | 20 | ✅ Tamamlandı |
| Tarkleigh | 25 | ✅ Tamamlandı |

**Toplam: 68 diyalog çevrildi**

Henüz çevrilmemiş: Quest metinleri, yeşil NPC yazıları, diğer act'ler.

## Proje Yapısı

```
act1/
  bestel.json      # Bestel diyalogları (EN + TR)
  nessa.json       # Nessa diyalogları (EN + TR)
  tarkleigh.json   # Tarkleigh diyalogları (EN + TR)
tools/
  patch_dat.mjs    # Çeviri patcher — datc64 binary dosyasını yamar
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

Bu komut `act1/*.json` dosyalarındaki çevirileri okuyup `tools/NPCTextAudio_patched.datc64` oluşturur. Ardından VisualGGPK2 ile Content.ggpk'ye import edilir.

⚠️ **Uyarı**: Oyun dosyalarını değiştirmek ToS'a aykırı olabilir. Risk size aittir. Sorun olursa PoE launcher'dan dosya doğrulaması yapabilirsiniz.

## İhtiyaç Duyulan

- [ ] Act 1 quest metinleri (QuestStates, NPCTalk tabloları)
- [ ] Act 1 yeşil NPC yazıları
- [ ] Act 2-10 NPC diyalogları
- [ ] Quest isimleri
- [ ] Patcher'ı diğer tablolara genişletme

## Lisans

MIT
