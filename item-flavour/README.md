# Eşya Alt Yazıları (Item Flavour)

Eşya ipucu kutularındaki alt yazılar (benzersiz eşyalar, haritalar, scarab'lar, fragmanlar, tılsım ve parşömenler, support gem'ler) Türkçeye çevrildi. Örnek: Death's Oath için "Tears of blood, aching heart, / My dear Isildria must depart."

Durum: 2466 metin ✅ Tamamlandı.

## Neler çevrildi, neler çevrilmedi

- Çevrildi: `FlavourText` tablosundaki `Text` sütunu (kart alt yazıları hariç, onlar [`divination-cards/`](../divination-cards/README.md) altında).
- Çevrilmedi: eşya adları, özellik satırları, karakter sınıfları ve kart/ödül metinleri.
- Çevrilmedi: `[DNT]` ve `WIP` yer tutucuları, `<<HBG..>>` glif kodlarıyla yazılmış gizli yazılar, Latince metinler (Sanctum anahtarları).
- Kişi, yer ve topluluk adları ile "Prototype #N" gibi kodlar İngilizce kalır.

## Korunan biçim

- `<default>{...}` sarmalayıcıları ve içindeki eşya adları (ör. Meadow, Valley, Mountain yüzükleri).
- Satır sonları: Türkçe metin İngilizce ile aynı sayıda satıra sahip olmalıdır (`\r\n`).
- Alıntı sahibi satırları (`- Ad`) olduğu gibi kalır.

## Dosya biçimi

`flavour.json`: `{table: "FlavourText", columns: ["Text"], strings: [{context, en, tr}]}`. Eşleşme İngilizce metnin birebir kendisi üzerinden yapılır. `patch_dat.mjs` bu klasörü kart dosyasıyla birlikte otomatik yükler.

## Doğrulama ve oyuna alma

```
node --test tools/flavour.test.mjs   # boş tr, etiket ve satır sayısı denetimi
node tools/patch_dat.mjs             # FlavourText_patched.datc64 üretir
```

`FlavourText_patched.datc64` dosyasını VisualGGPK2 ile Content.ggpk'ye import edin.

## Not

Çeviri elle yapıldı. Kalıcı bir Türkçe akıcılık turu henüz yapılmadı.
