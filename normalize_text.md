# normalize_text (turkish-humanify)

Mevcut çevirileri "makine çevirisi gibi" okunmaktan çıkarmak için act act yapılan düzeltme turu. **Act 1-11 bitti.** Bu dosya bir sonraki oturumun (insan ya da yapay zekâ) hiçbir şey bilmeden işe başlayabilmesi için yazıldı.

## Durum

| Act | Doğallaştırma | Not |
|-----|---------------|-----|
| 1 | ✅ Bitti | Commit'ler: `c1b73de`, `7ffade9`, `13c3d38` |
| 2 | ✅ Bitti | NPC tonları README'ye eklendi. Ortak tablo metinlerine dokunulmadı. |
| 3 | ✅ Bitti | NPC tonları README'ye eklendi. Ortak tablo metinlerine dokunulmadı. |
| 4 | ✅ Bitti | NPC tonları README'ye eklendi. Ortak tablo metinlerine dokunulmadı. |
| 5 | ✅ Bitti | NPC tonları README'ye eklendi. Ortak tablo metinlerine dokunulmadı. |
| 6 | ✅ Bitti | Weylam tonu README'ye eklendi. Ortak tablo metinlerine dokunulmadı. |
| 7 | ✅ Bitti | Silk ve Yeena tonları README'de zaten vardı. Ortak tablo metinlerine dokunulmadı. |
| 8 | ✅ Bitti | Clarissa, Maramoa, Hargan ve Sin tonları README'de zaten vardı. Ortak tablo metinlerine dokunulmadı. |
| 9 | ✅ Bitti | Irasha, Petarus ve Vanja, Sin ve Tasuni tonları README'de zaten vardı. Ortak tablo metinlerine ve `dialogue_options.json`'a dokunulmadı. |
| 10 | ✅ Bitti | Lani, Bannon, Vilenta, Sin, Lilly, Weylam, Divinia ve Lycia tonları README'de zaten vardı. Tarikat olarak Templar → Tapınakçı. Ortak tablo metinlerine dokunulmadı. |
| 11 | ✅ Bitti | Johan, Tane, Raulf, Faustus ve Trialmaster tonları README'ye eklendi. Ortak tablo metinlerine (Lani/Kitava Epilog satırları dahil) dokunulmadı. |


## Skill

- Kaynak: https://github.com/durmazoguzhan/turkish-humanify (MIT). Repoya kopyalandı: `.claude/skills/turkish-humanify/` (commit `301aeaf`).
- Claude Code'da skill listesi oturum açılırken yüklenir. Görünmüyorsa oturumu yeniden başlatın ya da `/reload-plugins` çalıştırın. Skill sadece markdown talimatlarından oluşuyor; listede görünmese bile dosyaları okuyup aynen uygulayabilirsiniz.
- `SKILL.md` her katmanın referans dosyasının, o katman çalıştırılırken yeniden okunmasını ister. Bunlar: `references/rewrite-mode.md`, `registers.md`, `voices.md`, `layer-2-sentence.md`, `layer-3-surface.md`. `layer-1-structure.md` başlık, madde işareti ve kalın yazı içindir; diyalog için neredeyse hiç gerekmez.
- Skill blog, teknik, kurumsal ve akademik metin için yazıldı. Oyun diyaloğu için kuralı yok. Aşağıdaki eşlemeler bu proje için yapılan seçimlerdir.

## Mod ve register

Mod her zaman **repair (onarım)**. Metin zaten var, anlamı İngilizce kaynak belirler.

| Dosya | Register | Ne demek |
|-------|----------|----------|
| NPC dosyaları (`bestel.json` vb.) | blog/konuşma (tam doz) | Devrik cümle, `işte/zaten/de` gibi ilgeçler ve duyulan şey için `-mIş` serbest. Ama her biri bir iş görmeli, süs olmamalı. |
| `quest_log.json` | teknik/talimat | Devrik yok, ilgeç az. Ulaç (`-ip`, `-erek`) ve önden niteleme kullanılır. |
| `dialogue_options.json`, `quests.json` | tek başına duran etiket | `layer-3-surface.md` §8: yanında bağlam olmadan anlaşılmalı. |

## Sadakat kuralları (her şeyden önce gelir)

`rewrite-mode.md`'den. Act 1'de en çok bunlar düzeltildi:

1. **Kaynakta olmayan hiçbir şey eklenmez.** İsim, sayı, sebep ve kişisel deneyim dahil.
2. **Kaynaktaki her iddia çıktıda kalır.** Eski çeviride atlanmış ayrıntılar geri kondu. Örnek: Nessa'nın tanışma replikleri Hillock'un adını düşürmüştü; Tarkleigh'in Dweller satırı "comes looking for us" kısmını atlamıştı.
3. **Kesinlik derecesi korunur.** "I suppose I should thank you" → "Sanırım ... teşekkür etmeliyim", düz "sağ ol" değil. "may also be the only thing" → "tek şey de belki", "seemed incapable" → "yutamıyor gibi göründüğü", "Sounds like a right bastard" → "tam bir alçağa benziyor", "would have everything" → "o sandıkta vardır" (tahmin bildiren `-DIr`).
4. **Cümleler arası ilişki kaynaktan gelir.** Kaynak "because/so" demiyorsa `çünkü`, `o yüzden` ya da sebep bildiren ulaç eklenmez.

## Act 1'de düzeltilen hata türleri (örnekli)

- **Yanlış anlam:** "Piety's raised Shavronne's Barricade" → eski "Barikadı'nı mı kaldırmış" (kaldırmak = yok etmek), yeni "Barikatı'nı mı dikmiş". "First Mate" → "Birinci Kaptan" değil "İkinci Kaptan".
- **Yanlış eşdizim (collocation):** "took the wind out of my sails" → "yelkenlerimi söndürdü" değil "yelkenlerimdeki rüzgârı da aldı". "When they write the song about you" → "türkünü yaktıklarında". "cut them down to size" → "boylarının ölçüsünü verirsin".
- **Arkadan eklenen niteleme (İngilizce dizilim):** "Arrol, Şen Martı'nın aşçısı, kayalıklara vurdu" → "Şen Martı'nın aşçısı Arrol kayalara vurdu". "Gemi doktorunu yerliler çevirme gibi kızarttı, gözümün önünde" → "Yerlilerin gemi doktorunu şişe geçirip kızarttığını kendi gözümle gördüm".
- **`ve` yerine ulaç:** "öldürdün ve seviye atladın" → "öldürüp seviye atladın". "Canavarları öldür ve ... kanlarını dök" → "Canavarları öldürüp kanlarını dökerek Crucible'ı besle".
- **`-mIş` (duyulan/görülmeyen):** Nessa, görmediği gemi kazasını `-mIş` ile anlatır ("karaya oturmuş", "son bekliyormuş"). Bestel kendi gördüğünü `-DI` ile anlatır.
- **Kalıp çeviri:** "Sen de tam öyle bir günsün" → "Bil ki o gün bugün". "Ben değil." → "Ben etmedim." "Life is like wine, best enjoyed in moderation" → "azı karar çoğu zarar". "poetic justice" → "ilahi adalet". "Dying for a Fight" → "Dövüşe Can Atmak".
- **Gramer ve yazım:** "Bu enfes mahallenin en güzel komşum" → "komşusu". "Boynımda" → "Boynumda". "gibillerden" → "gibilerden". "çıkaramamanız" (tekil "sen") → "çıkaramaman". Cins isimde kesme işareti olmaz: "Rhoa'lar" → "Rhoalar".
- **Terim tutarlılığı:** Aynı şey dosyalar arasında farklı yazılmamalı. Act 1'de Nessa "Merry Gull" diyordu, Bestel "Şen Martı": ikisi de "Şen Martı" yapıldı. "Necromancer" diyalog seçeneklerinde "Ölü Çağıran", Tarkleigh'de "ölü büyücüsü" idi: "ölü çağıran" yapıldı. "Barikadı" ve "Barikatı" birlikte vardı: "Barikatı" yapıldı. "High Templar" için "Baş Tapınakçı" yerine diğer act'lerdeki "Yüce Tapınakçı" kullanıldı.

## İsim kuralları

**İngilizce kalanlar** (kullanıcı kararı):

- **Yer adları** (README'nin eski kuralı): Mud Flats, Tidal Island, Submerged Passage, Fetid Pool, Siren's Cove, Prisoner's Gate, Emperor's Road, Axiom Prison, Ship Graveyard, Western Forest, Terraces... Act 1 diyaloglarında "Çamur Düzlükleri", "Sualtı Geçidi", "Kokmuş Göl", "Gelgit Adası", "İmparator Yolu", "Mahkum Kapısı", "Aksiyom Hapishanesi", "Siren Koyu", "Teraslar" gibi çeviriler vardı; hepsi İngilizceye döndü. Görev günlüğü ve harita zaten İngilizce kullanıyor.
- **Oyuncu sınıfları:** Marauder, Witch, Ranger, Duelist, Shadow, Templar, Scion. Sadece oyuncunun sınıfı kastedildiğinde: hitap ("değil mi Templar", "Lordum Templar"), tanım ("Heybetli bir Marauder", "Hem de bir Templar") ya da sınıf espirisi ("Bir Shadow'u yakalayamazsın").
- **Gruplar:** Blackguards ("Blackguard'lar", "Blackguard'ları"; tek başına duran seçenek etiketi "Blackguards"), Ebony Legion, Eternals ("Eternal'lar"), Eternal Empire, Eternal Legion, Eternal Emperor.
- **Tekil/çoğul kaynaktaki gibi kalır.** "their mighty Duelist" → "Yüce Duelist gidince". "Yüce Duelist'leri" yanlış: çoğul gibi okunuyor.

- **Boss, unique, görev eşyası, bölge ve grup adları** (kullanıcı kararı, 2026-12-11): oyundaki adıyla İngilizce kalır. Örnek: Doedre Darktongue (Kara Dilli Doedre değil), Shavronne of Umbra, Inquisitor Maligaro, Puppet Mistress, Great White Beast, Mother of Despair, Spinner of Shadows, Master of a Million Faces, King of Swords, Silver Locket, Medicine Chest, Sewer Keys, Fire Dew, Kishara's Star, Deshret's Banner, Deshret's Seal, Sekhema Feather, Awakening Engine, Sceptre of God, Cruel Labyrinth, Gemling Legion, Highgate Legion, Court of Reckoning, Lioneye.
- **Eşya terimleri** İngilizce kalır: Map (Harita değil), Map Device, Hideout (Sığınak değil), Invitation, Tattoo, Socket, Book of Skill, Gloves, Boots, Helmet, Ring, Quiver, Dagger, Virtue Gem, Corrupted, Item Level... İstisna: oyun içi mini harita ("Haritayı Ortala", "Harita Rehberi") ve diyalogda genel anlamda "silah", "davet etmek" Türkçe kalır.

**Türkçe kalanlar:**

- **Templar tarikatı ve unvanları:** "Tapınakçılar", "Yüce Tapınakçı" (High Templar), "Tarikat" (the Order), "Tapınakçı zulmü"... Sınıf değil, grup. Yaklaşık 60 satır. Kullanıcıya İngilizceye çevrilip çevrilmeyeceği soruldu, henüz cevap yok. Act 2'ye başlamadan önce sorun.
- Utula'nın "Templar murders Templar" satırı bilerek karışık: "Templar, Tapınakçıyı öldürüyor". İlk kelime oyuncunun sınıfı, ikincisi tarikat.
- Cins isim olarak "witch": Vanja'nın Piety için "o kara kalpli Cadı" demesi Türkçe kalır.
- Gemi adı **Şen Martı**, lakaplar ve unvanlar (**Acı Yiyici Abberath**, **Toynaklı Tanrı**, **Cesur Daresso**, **Titrek Eller**, **Dalgaların Efendisi**, **Korsanların Belası**): kullanıcı Türkçe kalmasını seçti.
- Sıfat olarak "eternal" ("ebedi huzur", "ebedi aşk") ve görev adı "Ebedi Kâbus".
- Görev adları (`quests.json`) Türkçe kalır, ama İngilizce özel isim içeriyorsa isim İngilizce kalır ("Nexus'a Doğru").

**İngilizce isme gelen ek telaffuza göre seçilir**, yazılışa göre değil (`layer-3-surface.md` §2):

| İsim | Okunuş | Doğru |
|------|--------|-------|
| Marauder | marodır | Marauder'ı |
| Witch | viç | Witch'i |
| Ranger | reyncır | Ranger'ımız |
| Duelist | düelist | Duelist'in |
| Shadow | şedov | Shadow'u, Shadow'a, Shadow'lar |
| Blackguard | blekgard | Blackguard'lar, Blackguard'ları **mı?** |
| Eternal Empire | ... empayır | Eternal Empire'ın, Eternal Empire'dan |
| Ebony Legion | ... liicın | Ebony Legion'ın, Ebony Legion'a |
| Terraces | teresız | Terraces'ın |
| Sovereign | sovrin | Sovereign'de, Sovereign'in, Sovereign'e |
| Mirrored Tablet | tablet | Tablet'in, Tablet'ine |
| Dead Man's Sulphur | salfır | Sulphur'ını |
| Scourge | skörç | Scourge'ün |
| Allflame Capsule | kepsül | Capsule'lerle |

Soru eki de uyuma girer: "Blackguard'ları mi?" yanlış, "mı?" doğru.

## Dokunulmayanlar

- **Act'ler arasında ortak İngilizce metinler.** Patcher aynı `en` metnini tablonun her yerinde aynı çeviriyle değiştirir. Bu yüzden ortak bir `tr` tek bir act'te değişirse act'ler arası tutarsızlık çıkar. Act 1'de bunlara hiç dokunulmadı: "Quest Complete", Labyrinth/Ascendancy satırları, "Purchase Items", "Sell Items", "Identify Items", "Gamble for Items", "Respecialisation", "Introduction", "Talk to Bestel for your reward", Emperor's Road / Western Forest satırları. Ortak olanları bulmak için aşağıdaki komuta bakın. Bunları değiştirmek gerekiyorsa bütün act'lerde birlikte değiştirin.
- Doğru ve doğal okunan metinler. Skill'in kuralı: zaten iyi olan metne dokunma.
- Lig görevlerindeki oyun terimleri (Ritual Altar, Blood Crucible, Allflame Lantern, Chart...): oyundaki eşya ve mekanik adlarıyla eşleşsin diye İngilizce kalır.

## Çalışma yöntemi (Act 1'de böyle yapıldı)

1. **Döküm:** act'in bütün EN/TR çiftlerini okuyun. NPC dosyalarında `dialogues[].id/en/tr`, tablolarda `strings[].en/tr` vardır.
2. **Teşhis:** `rewrite-mode.md`'deki tablolarla her satırı kontrol edin. Sıra: sadakat, anlam hatası, isim kuralları, cümle yapısı, yüzey (ek, kesme işareti, yazım).
3. **Düzenleme:** değişiklikleri tek bir script'te toplayın. NPC dosyaları için `id → yeni tr`, tablolar için `en → yeni tr` eşlemesi kullanın. Script her değişikliği doğrulasın:
   - `\n\n` (paragraf) sayısı İngilizcedekiyle aynı olmalı.
   - `{0}`, `{1}` ve `<italic>{...}` etiketleri aynen korunmalı.
   - Orijinal `tr` içinde `\r\n` varsa yeni metinde de `\r\n` kullanılmalı.
   - Bilinmeyen bir `id` ya da `en` gelirse script hata vermeli.
4. **Biçim:** dosyalar `JSON.stringify(obj, null, 2) + "\n"` biçiminde, LF satır sonuyla yazılır. Türkçe karakterler kaçış dizisine çevrilmez. Yazmadan önce dosyanın bu biçimle birebir eşleştiğini kontrol edin.
5. **Test:** `npm test`.
6. **Commit:** `main` dalına doğrudan, sadece ilgili act klasörü (`git add act2`). README'deki ve diğer act'lerdeki ilgisiz değişiklikleri aynı commit'e katmayın.

Act'ler arası ortak İngilizce metinleri bulmak için (PowerShell ya da script dosyası kullanın, aşağıdaki not'a bakın):

```js
// node shared.js 2   -> act2 tablolarında başka act'lerde de geçen en metinleri
const fs = require("fs"), n = process.argv[2];
for (const t of ["quest_log", "dialogue_options", "quests"]) {
  const mine = new Set(require(`./act${n}/${t}.json`).strings.map(s => s.en)), hit = new Set();
  for (let k = 1; k <= 7; k++) if (k != n) try { for (const s of require(`./act${k}/${t}.json`).strings) if (mine.has(s.en)) hit.add(s.en) } catch {}
  console.log(t, [...hit]);
}
```

**Windows notu:** Git Bash, `node -e '...'` içindeki `/^act\d$/` gibi regex'leri yol sanıp bozuyor ve script sessizce hiçbir şey bulmuyor. Regex içeren Node kodunu bir `.js` dosyasına yazıp çalıştırın ya da PowerShell kullanın.

## Act 2 için başlangıç notları

- Dosyalar: `alira`, `eramir`, `greust`, `helena`, `kraityn`, `oak`, `silk`, `yeena` ve `quest_log` (218), `quests` (16), `dialogue_options` (61).
- **Zaten yapılanlar** (tekrar etmeyin, kontrol edin): Blackguards → `Blackguard'lar` (eramir, helena, quest_log, dialogue_options "Blackguards" ve "Blackguard Ödülü"), Eternal Empire (eramir, helena), Ebony Legion (helena). Eramir'deki "Blackguard'ları mı?" düzeltildi.
- **Bakılacaklar:** yer adlarının hep İngilizce olması (diyaloglarda Türkçeleştirilmiş yer adı kalmış mı), oyuncu sınıfı hitapları (Act 2'de bulunamadı ama yeniden tarayın), "Rhoa'" gibi cins isimde kesme işareti, `-yor` ve geniş zaman seçimi, arkadan eklenen nitelemeler, `ve` ile bağlanmış yüklemler, eksik kesinlik ifadeleri.
- Act 2 NPC'lerinin tonu README'de tanımlı değil. Önce İngilizce metinleri okuyun, her NPC'nin tonunu Act 1'deki gibi kısa bir notla "Çeviri Kuralları" bölümüne ekleyin, sonra o tona göre düzeltin. Tonu tahminle değil, metinden çıkararak yazın.
- Act 2 `quest_log.json`, Act 1 ile bazı metinleri paylaşıyor (Western Forest geçidi, Emperor's Road, Bestel ödülü). Bunlar Act 1'de değişmedi; Act 2'de değiştirirseniz Act 1'deki karşılığını da aynı yapın.
