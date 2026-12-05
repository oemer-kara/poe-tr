# Divination Card Metinleri

Oyundaki 470 Divination Card'ın alt yazısı (flavour text) Türkçeye çevrildi. Dosya: [`flavour.json`](flavour.json).

## Ne çevrildi, ne çevrilmedi

| Metin | Tablo / sütun | Durum |
|-------|---------------|-------|
| Kart alt yazısı (şiir, söz, anekdot) | `FlavourText.Text` | ✅ 469 metin (470 kart, iki kart aynı metni paylaşıyor) |
| Kart adı (`The Doctor`) | `BaseItemTypes.Name` | İngilizce kalır |
| Ödül satırı (`<uniqueitem>{Headhunter}`) | `CurrencyItems.Description` | İngilizce kalır |
| Yığın boyutu | `CurrencyItems.StackSize` | Sayı, metin değil |

Kart adları ve ödüller İngilizce kalır çünkü oyunun eşya adları, trade sitesi ve tooltip etiketleri (`Item Level`, `Corrupted`, `Map Tier`) İngilizce. Türkçe bir kart adı ya da ödül, eşyayla eşleşmez ve aramada bulunmaz.

## Korunan özel yapılar

Çeviride şunlar aynen kalır:

- **Renk ve boyut etiketleri**: `<size:31>{...}`, `<smaller>{...}`. Etiket ve süslü parantez çifti metnin etrafında durur.
- **Satır sonları**: Şiirlerde `\r\n` sayısı aynı kalır. Türkçe dizeler İngilizce dizelerle aynı sayıda satıra bölünür.
- **Özel adlar**: kişi, yer ve varlık adları (Kaom, Malachai, Wraeclast, Lunaris, Atziri) ve oyun terimleri (thaumaturgy, Eternal Empire, Karui, Vaal) İngilizce yazılır. Ek gerekirse kesme işaretiyle eklenir: Kaom'un, Eternal'lar. Oyuncu sınıfları İngilizce kalma kuralı burada da geçerli.
- **Alıntı kaynakları**: `- Klopek the Cannibal` gibi imza satırları. Unvanlar İngilizce kalır.
- **Çevrilmeyen kartlar**: `The Void` (yalnızca boşluk) ve `The Messenger` (oyunun özel glif kodları `<<HBG..>>`). İkisinin de `tr` alanı İngilizce metinle aynı.

## Dosya formatı

Metin tablosu formatıdır (`quests.json` ile aynı). İngilizce metne göre eşleşir:

```json
{
  "table": "FlavourText",
  "columns": ["Text"],
  "strings": [
    {
      "context": "The Doctor",
      "en": "\"They said I needed my head examined, but I'd rather just take yours.\" - Klopek the Cannibal",
      "tr": "\"Kafamı muayene ettirmem gerektiğini söylediler, ama ben senin kafanı almayı tercih ederim.\" - Klopek the Cannibal"
    }
  ]
}
```

`context` yalnızca okumak içindir, patcher onu kullanmaz. `en` oyundaki ham metin olmalıdır (etiketler ve `\r\n` dahil).

## Ton

Alt yazılar kısa, ağırlıklı olarak atasözü, şiir ya da bir karakterin sözü. Düz konuşma Türkçesi kullanılır. Şiirlerde dizeler kısa kalır, uyak aranmaz ama dize bölümleri İngilizce ile aynı kalır. Yankı ve söz oyunları anlama sadık kalarak çevrilir.

## Doğrulama

```
node --test tools/divination_cards.test.mjs
```

Test iki şeyi denetler: boş `tr` yok, etiketler/süslü parantezler/satır sayısı İngilizce metinle aynı.

## Oyuna yükleme

`tools/FlavourText_original.datc64` dosyasını `Data/` klasöründen VisualGGPK2 ile çıkarın (yalnızca bir kez gerekir, git'e girmez), sonra:

```
node tools/patch_dat.mjs
pwsh tools/ggpk.ps1 -Check
```

Patcher `FlavourText_patched.datc64` üretir. `ggpk.ps1` `*_patched.datc64` dosyalarının hepsini içe aktarır, yeni tablo için ek ayar gerekmez. Patcher tablodaki her satırı İngilizce metinle eşleştirir; yalnızca bu dosyadaki metinler değişir, eşya alt yazıları (unique'ler) etkilenmez.

## Yeni kart eklenince

Yeni bir kartın alt yazısı `FlavourText` tablosuna gelir. Yeni satırı `strings` dizisine `en` olarak ekleyip `tr` alanını doldurun, ardından testi çalıştırın.
