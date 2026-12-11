# Arayüz Metinleri (ClientStrings)

Menü, düğme, ipucu, hata mesajı ve eğitim metinleri Türkçeye çevrildi.

Durum: 6442 / 7412 metin ✅. Kalan ~970 metin bilerek İngilizce bırakıldı (bölge, boss, eşya ve mekanik adları, dosya yolları, hata ayıklama etiketleri).

## Neler çevrildi, neler çevrilmedi

- Çevrildi: `ClientStrings` tablosundaki `Text` sütunu.
- İngilizce kaldı: Passive Skill, Ascendancy, Skill Gem, Support Gem, Flask, Life, Mana, Energy Shield, Strength/Dexterity/Intelligence, Stash, Atlas, League, Realm, Hideout ve benzeri oyun terimleri; karakter sınıfları; bölge, boss, NPC, eşya ve lig mekaniği adları. Türkçe ek apostrofla gelir (`Flask'ı`, `Atlas'ta`).
- Ctrl+C ile kopyalanan eşya metnindeki etiketler (`Item Class`, `Requirements`, `Level`, `Sockets`, `Stack Size`, silah satırları, etki türleri vb.) ve fısıltı önekleri (`@From`, `@To`) İngilizce kaldı. Awakened PoE Trade gibi araçlar bu metni İngilizce ayrıştırır. Liste `tools/ui.test.mjs` içindeki `CLIPBOARD` dizisinde; test bunların çevrilmesini engeller.
- Çevrilmedi: eşya modifier satırları (`stat_descriptions` dosyalarında, `.dat` değil) ve `XBoxText`/`PlaystationText` sütunları.

## Korunan biçim

`{0}`, `{1}`, `{}`, `%s`, `%d`, `<etiket>`, süslü parantezler ve satır sonları (`\r\n` ya da `\n`) İngilizce ile aynı sayıda kalır.

## Dosya biçimi

`strings.json`: `{table: "ClientStrings", columns: ["Text"], strings: [{context, en, tr}]}`. Eşleşme İngilizce metnin birebir kendisi üzerinden yapılır; boş `tr` atlanır.

## Üretim ve doğrulama

```
node tools/extract_ui.mjs          # strings.json iskeletini yeniler (mevcut tr korunur)
node --test tools/ui.test.mjs      # yer tutucu, etiket ve satır sayısı denetimi
node tools/patch_dat.mjs           # ClientStrings_patched.datc64 üretir
```

`ClientStrings_patched.datc64` dosyasını `pwsh tools/ggpk.ps1` ile Content.ggpk'ye alın (oyun kapalı olmalı).

## Not

Çeviri yapay zekâ alt ajanlarıyla yapıldı; akıcılık turu henüz yapılmadı. Aynı terimin farklı yerlerde farklı çevrilmiş olması mümkün.
