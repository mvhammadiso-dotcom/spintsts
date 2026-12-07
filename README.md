# Spin the Bottle — Telegram bot + WebApp

## Render'ga joylash (tunnel kerak emas)
1. Bu papkani GitHub'ga yuklang (yangi repo, `node_modules` va `.env` yuklanmaydi).
2. render.com → **New → Blueprint** → repo'ni tanlang (`render.yaml` avtomatik o'qiladi).
   Yoki **New → Web Service**: Build `npm install --omit=dev`, Start `npm start`, Health check `/health`.
3. **Environment** bo'limiga kiriting: `BOT_TOKEN`, `CREATOR_ID`, `YT_API_KEY` (qiymatlari zip ichidagi `.env` faylida).
   `.env` GitHub'ga yuklanmaydi (`.gitignore`) — token ochiq repoga tushib qolmasligi uchun. Shuning uchun Render'da qo'lda kiritiladi.
4. Deploy tugagach server Render manzilini (`RENDER_EXTERNAL_URL`) o'zi oladi va botga avtomatik ulaydi:
   menyu tugmasi "🍾 O'ynash", /start tugmasi va webhook. Hech narsa qo'lda yozilmaydi.

Telegram Stars to'lovlari uchun BotFather'da qo'shimcha sozlash shart emas (valyuta XTR).

### Muhim: Render bepul rejasi
- Bepul rejada disk vaqtinchalik: qayta deploy/restartda `data/db.json` o'chadi.
  Shuning uchun bot har 6 soatda creator'ga `db.json` zaxirasini yuboradi (Creator menyu → 💾 Zaxira nusxa — qo'lda).
  Tiklash: o'sha faylni botga **«/restore»** izohi (caption) bilan yuboring.
- Doimiy saqlash uchun: pullik reja + Disk (`/var/data`) va `DATA_DIR=/var/data`.
- Server 15 daqiqa bo'sh tursa uxlaydi — server o'ziga har 9 daqiqada ping yuboradi.


## O'yin qoidalari (yangilangan)
- **Tepish (kick)** va **saqlash**: 15 daqiqada bir marta bepul (`KICK_FREE_MIN`). Oraliqda — mrbon evaziga, vaqt cheklovisiz; har pullik safar narx 2 baravar: 5, 10, 20, 40 … (hisob har kuni yangilanadi). Tepilgan o'yinchi stolga `KICK_MINUTES` (standart 10) daqiqa kira olmaydi.
- **Shaxsiy xabar**: ikki o'yinchi bir-biriga «Maftun bo'lish» qilgandan keyingina; ungacha faqat umumiy chat. Xodimlarga (admin/CEO/creator) cheklov yo'q.
- **Xodimlar**: CEO va creator — sovg'a va emoji bepul, yuraklari to'planib boradi (kunlik qo'shilmaydi). Admin — sovg'a mrbon evaziga, mrcoin evaziga; o'yinchilarga kuniga jami 10 000 ❤ gacha qo'sha oladi (`ADMIN_GIVE`), o'ziga emas; adminning o'z balansi har kuni 11 000 ❤ ga tenglanadi (`ADMIN_DAILY`, eski balans 0).
- **O'pish**: o'zaro o'pishda mrbon qo'shilmaydi (faqat ochko); o'yindagi o'pishish ovozsiz va tez — natija ~0.5 s da, navbat ~1.5 s da keyingi odamga o'tadi.
- **O'pishlar soni (💋)** har stol uchun alohida: boshqa stolga o'tganda yoki chiqib qayta kirganda 0 dan boshlanadi (umumiy reyting o'zgarmaydi). Son 💋 ichida, o'rtada.
- **Gubka 🧽 / sovun 🧼**: pomidor, tuxum, o'pich, pul va qurbaqani — hammasini yuvadi.
- **Stolga kirish**: har kirishda (qayta kirish, boshqa stolga o'tish) avatar toza — sovg'alar va o'pich izlari qaytmaydi.

## Zaxira (backup) — hamma narsa saqlanadi
- Botda **/creator → 💾 Zaxira nusxa**: bot sizga **to'liq zaxira zip** yuboradi (har 6 soatda o'zi ham yuboradi). Ichida: baza (o'yinchilar, mrbonlar, adminlar va ularning huquqlari, barcha narxlar, sozlamalar, kanal, m. ro'yxati) + yuklangan sovg'a/butilka/ramka/chat ramka rasmlari, ikonlar va stol fonlari.
- **Tiklash**: shu zip'ni botga **«/restore»** izohi bilan yuboring (eski `db.json` ham ishlaydi). Faqat creator. Fayl 20 MB gacha (Telegram cheklovi); sig'magan katta fayllar haqida izohda yoziladi.
- Telefondan yuklangan musiqalar zaxiraga kirmaydi (katta); Telegram musiqalari (m., Saqlanganlar) bazada bo'lgani uchun qoladi.
- Eng ishonchlisi: Render Disk (`DATA_DIR=/var/data`) — unda deploydan keyin hech narsa o'chmaydi.

## Creator: kanal, rasm/narxlar, ikonlar (yangi)
- **🛠 Rasm va narxlar** (Panel): bo'limlar — Sovg'alar, Butilkalar, Ramkalar, Chat ramka, Ism ramka. Har biri doim hozirgi holatda ochiladi: rasmga bosib yangisini yuklash, narxni yozish → «Saqlash» (hammada darhol). Bo'sh narx = asl, 0 = bepul. Faqat creator.
  - Yuklangan rasmlar `DATA_DIR/items` da saqlanadi (deploydan keyin ham qoladi), `/img/x/…` orqali beriladi. Yangi ramka: «Yangi yil archasi». Ramka rasmida o'rtasi shaffof bo'lsa avatar o'rni o'zi aniqlanadi; chat ramka rasmi 3 qismga (chap/o'rta/o'ng) avtomatik bo'linadi.
  - Chat va ism ramkalari narxi alohida; «Chat + Ism» birga — chegirma bilan (`NP_BOTH_K`).
- **🎛 Ikonlar**: tepadagi tugmalar, chat paneli, ≡ menyu, sozlamalar va pleyerdagi barcha ikonlar — tayyor ikon, emoji yoki o'z rasmingiz (`DATA_DIR/icons`).
- **📢 Kanal obunasi**: kanal (standart `@thespln`), obuna bonusi (har kimga bir marta), cheklov: *yo'q* — obuna bo'lmasa ham o'ynaydi (chatda taklif kartasi), *bor* — obuna bo'lmaguncha kira olmaydi («Kanalga o'tish» / «Tekshirish»). Creator/CEO/adminlarga cheklov yo'q. **Bot kanalda admin bo'lishi shart.**
- **💝 Kanalda mrbon**: «necha odamga» × «nechta mrbon» — bot kanalga «Olish» tugmali xabar yuboradi; har bosilganda xabar yangilanadi: «Ishlatildi: 3/10» + ismlar. Har kim bir marta; o'yinga kirmaganlar va kanalga obuna bo'lmaganlar ololmaydi; tugagach tugma o'chadi.
- **Musiqa**: faqat Telegram va telefondan (YouTube — faqat video). Telegram bo'limida: **m.** (musiqa kanali, standart `@mrlistm`) | Profil | Saqlanganlar. Bot musiqa kanalida admin bo'lsa yangi postlar o'zi qo'shiladi; eski postlarni creator botga *forward* qilib qo'shadi.
- **Stol**: profillar 1.5× katta (sovg'alar ham), yon ustunlar teng oraliqda; butilka +20%. Asosiy fon — yangi yog'och (`img/bg/wood.webp`), yana: Tabiiy yog'och, Qizil daraxt, Taxtalar, Yangi yil, Archa, Bayram kechasi, Maysa, Och yog'och (eski). Fon rasmlari 3× tiniqlashtirilgan.
- **O'pish ovozi**: `public/sfx/kiss.mp3` — o'pich yo'lda ketayotganda chalinadi (sovg'a va o'yindagi o'pich).
- **Pleyer**: xabarlar tepasida bir qator; 5 soniya tegilmasa burchakka yig'iladi (musiqa — dumaloq, video — kichik oyna, o'ynab turadi); bir bosishda qayta ochiladi.

## Lokal ishga tushirish
    bash run.sh
Birinchi marta BOT_TOKEN va CREATOR_ID so'raladi (`.env`). Lokal rejimda bot long polling bilan ishlaydi;
WebApp Telegram ichida faqat https manzilda ochiladi, shuning uchun internetga Render orqali chiqariladi.
Brauzerda test: `.env` ga `DEV_MODE=1` (BOT_TOKEN siz) va `http://localhost:3000/?dev=123456`.

## Rollar
| Rol | Kim beradi | Imkoniyat |
|---|---|---|
| Creator | `.env` dagi CREATOR_ID | hammasi; o'z yozuvi (CREATOR) matni va rangini o'zgartiradi; adminlar ruxsatlarini tahrirlaydi |
| Bosh CEO (doimiy) | `SUPER_CEO` (standart `6930548908`) | creatorga yaqin: admin/CEO berish-olish, ruxsatlar, Premium pass, ban, mrbon, xabar yuborish. **Mumkin emas:** o'z badge nomini o'zgartirish, bot sozlamalari (taklif bonusi, kunlik bonus, tugma ikonlari), zaxira. Uni CEO'dan olib bo'lmaydi |
| CEO | creator yoki bosh CEO (badge **nomi va rangi** bilan, masalan BOSS) | admin hisoblanadi, barcha ruxsatlar: ban, mrbon ±, statistika, stol foni, qulf |
| Admin | creator (badge matni+rangi bilan) | ruxsatlari creator tanlaydi: 🚫 ban · ❤ mrbon · 📊 statistika · 🎨 fon · 🔒 qulf (standart: ban, qulf) |
| VIP | Telegram Premium yoki Premium pass | VIP badge, 7-stol, barcha stikerlar |
| TOP | top-10 ball | TOP badge |

Badge'lar stolda ko'rinmaydi — faqat profil kartasida. Stolda: ♂/♀ ikon + ism, yosh.
Admin/creator menyusi botda: /admin, /creator; o'yinda ☰ → 🛡 panel.

## Stollar
- **7** — VIP stol, sotilmaydi: faqat VIP, admin, CEO, creator.
- **77, 777, 7777, 77777** — hozircha sotilmaydi (ro'yxatda ko'rinmaydi). Qaytarish: Render'da `TABLE_SALE=77,777,7777,77777`.
- **Raqam orqali kirish**: ☰ → Stollar → "Stol raqami" (1 — 999999). Bunday stol bo'lmasa — ochiladi, do'stlar shu raqam bilan topishadi.
- **So'nggi 10 ta stol** va **sizga sovg'a yuborgan oxirgi 10 kishi** (faqat hozir o'yinda bo'lganlari) Stollar oynasida — bosilsa o'sha stolga kiradi.
  Narxlar: `TABLE_PRICES=77,777,7777,10000` (Telegram bitta to'lovga ⭐ chegarasi bor — 10000 dan oshirmang).
- Oddiy stollar avtomatik ochiladi. Ruxsati borlar istalgan stolni qulflaydi / fonini o'zgartiradi.

## Iqtisod
- ❤ mrbon: do'kon (Stars), g'ildirak (har kuni 1 bepul), mavsumiy pass, yutuqlar.
- **Mavsumiy pass — 30 kunlik mavsum.** Har kun — bitta qator, sanasi o'rtada (chapda bepul, o'ngda premium sovg'a).
  O'sha kuni kamida **50 ball** yig'ilsa (sizni o'pishsa +5, o'zaro o'pishda yana +5) — shu kunning sovg'asi ochiladi.
  Kelajakdagi kunlarni oldindan olib bo'lmaydi; o'tkazib yuborilgan kun yopiq qoladi. 30 kundan keyin yangi mavsum boshlanadi.
  Kunlik ball miqdorini creator o'zgartiradi: Panel → 📆 Mavsumiy pass.
- ⭐ yulduz = o'pishlar/2. **17 ta liga** (barcha kuboklar ishlatilgan): Yog'och 0, Tosh 500, Temir 2000, Po'lat 4000, Bronza 6000, Kumush 8000, Oltin 10000, Platina 12000, Marmar 14000, Qahrabo 16000, Topaz 18000, Marvarid 20000, Yoqut 22000, Sapfir 24000, Zumrad 26000, Ametist 28000, Brilliand 30000 yulduz. O'zgartirish: `LEAGUE_STARS` — 16 ta son (Tosh…Brilliand), aks holda standart qiymatlar.
- Liga belgilari — kuboklar `img/league/l0–l16.webp`. Liga ramkalari: Yog'och…Bronza (0–4) va Brilliand (16).
- Sovg'a ochilish shartlari (⭐ yoki 💋) kamida 10 000 dan, keyingi pog'onalar +2 000 dan (eng yuqorisi ~92 000). O'zgartirish: `GIFT_COND_MIN`, `GIFT_COND_STEP`.
- Sovg'alar `public/img/gifts` dagi rasmlar (fayl nomi qoidalari shu papkadagi README.txt da):
  `_hat` — bosh kiyim (avatarning o'ng tepasi), `_drk` — ichimlik (o'ng past), boshqalari chap past.
- 🎡 Omad g'ildiragi ("Spin the Bottle" uslubi): 16 bo'lak — mrbon, mrcoin (😊) va qo'shimcha urinish (🎲). Har kuni 1 bepul urinish; "Urinishlar do'koni": 1/5/15/50/300 urinish — ❤5/20/45/150/900. **Jekpot ❤1000 kuniga faqat 1 kishiga** tushadi (Toshkent vaqti bo'yicha); g'olib g'ildirak ostida ko'rsatiladi. Sozlash: `WHEEL_JACKPOT`, `WHEEL_JACK_W` (ehtimollik og'irligi).
- Avatar yonidagi sovg'alar va o'pich izlari stoldan stolga o'tadi (24 soat saqlanadi, `DECO_HOURS`); uchayotgan sovg'a avatar yonidagi bilan bir xil o'lchamda.
- Sehrli ichimlik faqat Brilliand darajada: N ta yuborilsa qabul qiluvchiga +N ❤.
- Maftun: eng ko'p ❤ sarflagan odam profil kartasida; profil egasida "Uchrashishni boshlash" tugmasi. Hozirgi maftun qayta ola olmaydi — boshqa birov olmaguncha.
- 📅 **Kunlik bonus** (5 kunlik aylana, doimiy): 1-kun 100, 2-kun 200, 3-kun 300, 4-kun 400, 5-kun 500 ❤, keyin yana 1-kundan.
  Bir kun o'tkazib yuborilsa — 1-kundan. Miqdorlarni creator o'zgartiradi (o'yinda Panel → Kunlik bonus yoki botda /creator → 📅). Kun chegarasi `TZ_OFFSET` (standart +5).
- 🍾 **Butilka** (☰ → Butilka) stolga tegishli: kimdir mrbon to'lab tanlasa, stoldagi **hamma** uchun shu butilka aylanadi. Qo'ygan odamdan boshqasi uni `BOTTLE_LOCK` (standart 120 soniya) o'tgach almashtira oladi; admin/creator tekin. Klassik bepul, Oq ❤300, Qizil vino ❤500, Oltin shampan ❤1000, Konyak ❤1000, Billur grafin ❤2000, 14 ta ichimlik ❤200–300. Sotib olingan (maxsus) stolda butilka saqlanib qoladi.
- 🖼 **Ramkalar** (yangi to'plam, siz bergan rasmlar: `public/img/frames/*.webp`): 17 ta ❤500, 2 ta VIP (Premium uchun bepul), TOP 50/25/10/3/1 va 11 ta daraja ramkasi; «Qirol sher» ❤1500 (`LION_PRICE`); «Pushti ajdar» — faqat creator uchun, pastki taxtachada ismi yoziladi; «Ko'k toj» (`w4`) — ❤500; eski chizilganlardan 10 tasi qoldi (8 davlat, Sevgi, Neon).
- 🛍 **Shop** (☰ → Shop): to'rt bo'lim — **Profil ramkasi** (avatar ramkalari), **Ism ramkasi** (stolda avatar ostidagi ism bezakli plashkada chiqadi), **Chat ramkasi** (chatdagi xabar ramka ichida chiqadi; ramka matn uzunligiga moslashadi, bezaklar cho'zilmaydi), **Chat + Ism** (bitta dizayn ikkalasiga, arzonroq: narx × `NP_BOTH_K`, standart 1.6). 17 ta dizayn: 9 ta hayvonli (sher, yo'lbars, bo'ri, ilon, maymun, ayiq, ajdar, burgut, jirafa), Barokko, Yoqut, Qora tikan, Oltin naqsh — ❤500 (`NP_PRICE`); Feniks, Qirollik, Qirol toji, Ko'k gulzor — ❤1000 (`NP_PRICE_VIP`). Admin/creator uchun bepul. Rasmlar: `public/img/nameplates/`.
- 🎨 **Stol fonlari**: 6 ta rangli + 3 ta naqshli — Damask (bordo), Art-deko (butilka rasmdagi doira ichida aylanadi), Krem naqsh (`public/img/bg/`).
- Profil kartasida: ❤ mrbon, 🪙 coin va ID (bosilsa nusxa olinadi).
- Musiqa/video: YouTube (havola yopishtiriladi; nom bo'yicha qidirish uchun `YT_API_KEY`).

## O'yin ichida
- **Avatarga bosish:** boshqa o'yinchiga 1-bosish — sovg'a tokchasi (shu odamga), 2-bosish — profil menyusi.
  O'z avataringizga 1-bosish — animatsiyali emoji (imo-ishora), 2-bosish — shaxsiy profil.
- **Imo-ishoralar** (stikerlar o'rniga): yuboruvchining avatari ustida animatsiyali iOS emoji. Ba'zilari ⭐ bilan, ba'zilari faqat VIP.
- **Chatda emoji** faqat VIP (Telegram Premium yoki Premium pass) va adminlar uchun. Emoji'lar Apple (iOS) uslubida
  `cdn.jsdelivr.net` (emoji-datasource-apple) dan yuklanadi; internet bo'lmasa telefonning o'z emojisi ko'rinadi.
- **Guruhga sovg'a:** tokchadagi `+` → ♂ barcha yigitlar, ♀ barcha qizlar, ⚥ hammaga. Narx = sovg'a narxi × odamlar soni.
- **Sehrli ichimlik:** oddiy sovg'adek bitta bosishda yuboriladi; pastidagi `+ / −` bilan soni (×2, ×3 ...). Har biri qabul qiluvchiga +1 ❤.
- **Haydash va saqlash:** profil kartasidagi 👢. 30 soniyada hech kim chat qatoridagi 🛡 tugmasi bilan saqlamasa, o'yinchi
  shu stoldan `KICK_MINUTES` (10) daqiqaga chiqariladi. Narx kuniga: 1-chisi bepul, keyin 5, 10, 20, 40 ... (saqlash ham shunday).
  Oddiy o'yinchi admin/CEO/creator'ni haydolmaydi.
- **Butilka qarama-qarshi jinsni tanlaydi.** Stolda faqat yigitlar bo'lsa — "Qizlarni kutyapmiz o'yinni boshlash uchun" (va aksincha).
  O'chirish: `ANY_GENDER=1`.
- **Musiqa/video qoidasi:** qo'ygan odam istalgan payt o'chiradi yoki almashtiradi; boshqalar faqat 1 daqiqadan keyin almashtira oladi
  (🔄 tugmasida qolgan soniya ko'rinadi). Pleer chat ustida emas, ixcham qator bo'lib turadi; videoni ⤢ bilan kattalashtirish mumkin.
- **Maftun bo'lish:** oddiy o'yinchi joriy maftundan aynan 1 ta ko'p mrbon to'laydi (210 bo'lsa — 211). Admin/CEO/creator miqdorni + / − bilan tanlaydi.
- **Ekran:** stol ~60%, chat ~40%; sovg'a tokchasi ochilganda stol va tokcha yarmidan; menyular pastdan chiqadigan yarim ekran oynalar.
  Katta sonlar qisqa ko'rinadi: 1 500 → 1.5k, 50 487 → 50k.
- **Musiqa:** 🎵 → YouTube | Telegram | Telefon.
  - Telegram: profilingizdagi musiqalar (Bot API `getUserProfileAudios`) va botga yuborilgan/forward qilingan audio.
  - Telefon: xotiradan audio fayl yuklash (20 MB gacha). Fayllar `DATA_DIR/media` da; Render bepul rejasida restartda o'chadi.

## Do'stlarni taklif qilish
- ☰ menyu → 🤝 **Do'stlarni chaqirish**: shaxsiy havola (`t.me/<bot>?start=r<ID>`), nusxalash va Telegram'da ulashish, statistika.
- Do'st havola orqali botga kirib, profilini (jins va yosh) to'ldirganda mukofot avtomatik tushadi:
  oddiy do'st — ❤ 1000, Telegram Premium do'st — ❤ 2000. Har bir do'st faqat bir marta hisoblanadi; o'zini taklif qilib bo'lmaydi;
  oldin o'ynagan odam yangi do'st hisoblanmaydi.
- **Yangi kirish bonusi:** har bir yangi o'yinchi profilini to'ldirganda bir marta ❤ 5000 oladi (oldin o'ynaganlar olmaydi).
- Miqdorlarni creator o'zgartiradi: o'yinda 🛡 Panel → 🎁 Taklif va bonus, yoki botda /creator → 🤝 Taklif va 🎁 bonus.

## Sovg'alar (yangi to'plam)
- Tartib: o'pich/pomidor/tuxum → o'yinning asl sovg'alari (`g###`) → siz qo'shgan sovg'alar (`b###`) eng oxirida. Rasm yangilansa, Telegram keshi avtomatik yangilanadi (URL ga versiya qo'shiladi).
- 232 ta sovg'a `public/img/gifts/`: o'yinning asl sovg'alari (`g###`) qaytarildi + 71 ta yangi (`b###`) va o'pich, pomidor, tuxum, sehrli ichimlik. Yangilari: gullar, ayiqcha, shirinliklar, ichimliklar (avatar yonida turadi), bayroqlar, kepka/toj/tiara (boshga kiyiladi), ichki kiyimlar, atir, sumka, zargarlik, soat, texnika, pul, oltin, zahar (hazil), 8 ta mashina.
- Sehrli ichimlik — siz bergan sehrli suv rasmi (`public/img/special/magic.webp`). Uzuklar ichidagi va gulchambar o'rtasidagi oq joylar shaffof qilindi; Qatar bayrog'ining oq qismi va o'zbek bayroqchasi qayta chizildi.
- Barcha rasmlar (yangi sovg'alar, butilkalar, asl sovg'alar) AI fon-o'chirgich (rembg, isnet-general-use) bilan qayta kesilgan: bayroqlarning oq qismlari, uzuk toshlari, zanjir, qalyon shlangi to'liq; oq hoshiyalar olib tashlangan. Ramkalardagi ortiqcha zarrachalar tozalangan, ajdarho (w3) ramka yorug' fonda ham to'liq.
- Fayl nomi: `b014_2_drk.webp` → tartib, narx (❤), joy. `_hat` — boshga, `_drk` — ichimlik, `_car3` — mashina (3 = motor ovozi turi). Narxni o'zgartirish uchun faylni qayta nomlang.
- **Mashina** yuborilsa: stol bo'ylab yurib boradi, orqasidan tutun chiqadi, har birining motor ovozi har xil (Mercedes silliq, BMW sport, Porsche, G-class dizel, Rolls jimjit, Ferrari V8 otishlari bilan, Lamborghini V12, kulrang Lambo turbo), yetib borgach signal chaladi va avatar yonida turadi.
  Haqiqiy ovoz qo'ymoqchi bo'lsangiz: `public/sfx/car1.mp3` … `car8.mp3` — fayl bo'lsa, o'shani chaladi.
- O'pich (iOS 💋), pomidor va tuxum maxsus effektlari saqlandi.
- 👑 **Mrbon toji** (`b036a_100_k100_h100_hat.webp`): yuborish narxi ❤100, kimga yuborilsa unga +100 ❤ qo'shiladi, 100 marta o'pilgandan keyin ochiladi. `_h100` — qabul qiluvchiga beriladigan mrbon, `_k100` — ochilish sharti.
- Qalpoq/shlyapa/toj/tiara (`_hat`) — boshga kiyiladi; kalyanlar va uzuklar avatar yonida turadi.

## Sovg'a effektlari va ovozlar
- Ichimliklar uchayotganda stakan asta-sekin to'ladi (pufakchalar bilan), yetganda "jiring" ovozi.
- O'pich (`_kis`) avatarning tasodifiy joyiga yopishadi; **100 dollar** (`_stk`, 10 ❤) ham o'pich kabi sekin uchib borib avatarga yopishib qoladi (qog'oz shitirlashi ovozi bilan); **qurbaqa** (`_hop`) sakramaydi — o'pich kabi aylanib uchib borib avatarga yopishadi (bir marta vaqillaydi); pomidor (`_spl`) va tuxum (`_egg`) avatarga urilib, dog' qoldiradi
  (avatarda 6 tagacha iz turadi, o'yinchi stoldan chiqqanda tozalanadi).
- **Bir nechta odamga sovg'a:** odamning avatariga bosing (u avtomatik belgilanadi) → tokchadagi **+** → stoldagi boshqa odamlarni bosib belgilang (yana 10 tagacha, jami 11). O'zingizni belgilab bo'lmaydi; qayta bossangiz belgi olinadi. Belgilanganlar yashil halqa va ✓ bilan ko'rinadi. Belgilash rejimida pastda **Yigitlar / Qizlar / Hamma** tugmalari ham bor: bosilsa o'sha guruhdagilar stolda birdan belgilanadi (yana bosilsa — olinadi), keyin alohida odamlarni bosib qo'shish/olib tashlash mumkin. Keyin sovg'ani bosing — har biriga bittadan boradi (narxi × odamlar soni). **×** — tanlashni tugatish.
- Har sovg'a o'zi turadigan joyga uchadi (bosh kiyim — chap tepa burchakka qiya kiyiladi, ichimlik — o'ng pastga). Yo'lda ovoz yo'q, yetib borganda bitta ovoz.
- Ketma-ket yuborilganda tezlashadi: 1–2 ta sekin, 3–10 asta tezlashadi, 10 dan ko'pi tez uchadi. Chatda bir xil sovg'alar bitta qatorda ×N.
- Barcha sovg'a, imo-ishora, butilka, o'pish, haydash/saqlash, g'ildirak uchun ovoz (Web Audio, fayl yuklanmaydi).
  O'chirish: ⚙ Sozlamalar → 🔊 Ovoz.

## Stol foni
- Fonni stoldagi istalgan o'yinchi o'zgartiradi (hamma ko'radi). Sotib olingan stolda — faqat egasi va ruxsati bor adminlar.
- Telefondan rasm qo'yish — faqat Premium pass egalari, admin/CEO va creator. Rasm avtomatik kichraytiriladi (1280px).

## Shaxsiy xabarlar (faqat bot ichida)
- Botda /start → **🍾 O'yinni boshlash** va **💬 Xabarlar** tugmalari. O'yinda: ☰ → ✉ Xabarlar, yoki o'yinchi profilidagi ✉ tugmasi.
- Suhbatlar ro'yxati (eski gaplashganlar, o'qilmaganlar soni, onlayn belgisi), ism va matn bo'yicha qidiruv.
- Xabarlar: mening xabarim o'ngda, suhbatdoshniki chapda; javob (reply), tahrirlash, reaksiyalar, rasm, ovozli xabar (60 soniyagacha),
  o'qildi belgisi (✓✓), nusxa olish.
- Profil menyusi: **Uning stoliga o'tish** (o'yinda bo'lsa), **Stolimga taklif qilish** (xabarda "Qo'shilish" tugmasi), **Bloklash** (faqat o'zingiz uchun:
  u sizga yoza olmaydi va o'yin chatida xabarlari ko'rinmaydi).
- Maftun profilidagi **Uchrashishni boshlash** endi Telegram'ga emas, shu bot ichidagi suhbatni ochadi.
- Oflayn odamga yangi xabar haqida bot xabar beradi (har suhbat uchun 2 daqiqada bir marta) va "Javob berish" tugmasi bilan.
- O'yin chati: meniki o'ngda, boshqalarniki chapda; xabarga bosib **javob berish**, ismga bosib **@belgilash** (belgilangan odamga ovozli signal).
- Eslatma: Render bepul rejasida rasm va ovozli xabar fayllari server qayta ishga tushganda o'chadi (matnlar db.json zaxirasida saqlanadi).

## Tillar: o'zbek, rus, ingliz
- ⚙ Sozlamalar → 🇺🇿 O'zbek / 🇷🇺 Русский / 🇬🇧 English. Birinchi ochilishda Telegram tiliga qarab tanlanadi (ru/uk/kk/… → rus, en → ingliz, qolgani — o'zbek).
- Tarjimalar: `public/js/i18n-ru.js`, `public/js/i18n-en.js` (o'zbekcha matn → tarjima lug'ati). Faqat rus/ingliz tanlanganda yuklanadi, o'zbekchada qo'shimcha yuklama yo'q.
  Yangi matn qo'shsangiz va tarjimasi bo'lmasa — o'zbekcha ko'rinaveradi. Chat xabarlari va ismlar tarjima qilinmaydi.
- Bot ham /start xabari va tugmalarni foydalanuvchi tilida yozadi.

## Shaxsiy chat — Telegram uslubida
- Naqshli fon (o'zimiz chizgan: mrbon, butilka, toj, nota…), oq (kiruvchi) va och yashil (chiquvchi) pufaklar dumcha bilan, vaqt va ✓✓ pufak ichida,
  kun ajratgichlari (Bugun / Kecha / sana), suzib turuvchi sarlavha va xabar maydoni. Qo'ng'iroq tugmasi yo'q. Qorong'i mavzuda — Telegram tungi ranglari.

- Shaxsiy chatda sarlavhadagi rasm/ism bosilsa — profil kartasi ochiladi; **⋮** bosilsa — nuqtadan suvdek kengayib menyu ochiladi:
  «O'z stolimga chaqirish», «Uning stoliga kirish», «Bloklash» (faqat chat uchun).
- Menyular va oynalar shaffof «shisha» ko'rinishida: orqadagi narsa xiralashib ko'rinadi.
- G'ildirak ostida kunlik jekpot (1000 ❤) g'olibi hamma uchun ko'rinib turadi; bosilsa uning profili ochiladi.

## Profil: tug'ilgan sana, burj, VIP
- Kirishda: jins + tug'ilgan **kun / oy / yil** (‹ › tugmalari yoki surib tanlanadi); yosh va burj o'zi hisoblanadi, 18 yoshdan kichiklar kira olmaydi.
- Eski o'yinchilar (faqat yoshi bor) o'yin ichida «Aniqlik maqsadida yoshingizni to'g'irlang» eslatmasini ko'radi (sana kiritilguncha har kirishda).
- Profil rasmining burchagida burj belgisi (♌ va h.k.) — bosilsa nomi chiqadi.
- **VIP = Telegram Premium.** Har kirishda tekshiriladi: Premium bo'lsa — VIP va lenta; Premium tugasa — VIP o'chadi (Premium pass bo'lsa qoladi). O'zgarganda o'yinda xabar chiqadi.
  ☰ → VIP — imkoniyatlar jadvali (Oddiy / VIP) va qanday VIP bo'lish.
- Birinchi kirishda funksiyalar bilan tanishtiruv (bir marta): tezkor javob (xabarni chapga surish), ismga bosib belgilash, sovg'a/profil, xabar menyusi, kunlik sovg'alar, VIP.

## Tezlik
- Server js/css/html/svg ni brotli/gzip bilan siqib beradi, ETag/304; css/js havolalariga mazmun xeshi qo'shiladi (`?v=…`) — 1 yil keshlanadi, o'zgarsa darhol yangilanadi.
- Oynalar (g'ildirak, pass, reyting, do'kon, profil…) ikkinchi marta darhol ochiladi: oxirgi ma'lumot ko'rsatiladi va jim yangilanadi.
- Chatga yozayotganda (klaviatura ochiq) musiqa/video pleyer yig'iladi — ovoz to'xtamaydi.
- Rasmlar 7 kun keshlanadi; sovg'a PNG lari sifat yo'qotmasdan ~55% kichraytirildi; skriptlar `defer`, shriftlar bloklamaydi; kirishdagi 2 soniyalik kutish olib tashlandi;
  zarracha effektlari endi kod bilan chiziladi (1 MB atlas yuklanmaydi); butun ekranni xiralashtirish (blur) o'chirildi.

## Dizayn (v8 — "Spin the Bottle" uslubi)
- Stol: och yog'och fon (standart) + o'yma yog'och gul naqsh, to'q sariq dumaloq tugmalar. Qo'shimcha fonlar: Qayin, Qizil yog'och, Yong'oq va avvalgi rangli/naqshli fonlar (`public/img/bg/`).
- Oynalar: oq kartochka, kulrang sarlavha, oq doiradagi yashil ✕; tugmalar — yashil / ko'k / to'q sariq; ☰ menyu — oq ro'yxat.
- Chat: kvadrat avatar, "Ism: matn" bir qatorda, oq pufakcha; yozish qatori va to'q sariq yuborish tugmasi.
- Yorug' va qorong'i rejim (Sozlamalar → Qorong'i/Yorug'/Avto). Birinchi kirishda — yorug'.
- Sovg'a ovozlari: `public/sfx/gifts/<sovg'a fayli nomi>.mp3` yoki `<tartib raqami>.mp3` (masalan `g070.mp3`) — fayl bo'lsa sovg'a yuborilganda o'sha ovoz chalinadi.
- Kulrang (qulflangan) sovg'alar rangli qilindi: ochilmagan bo'lsa oynada kulrang turadi, ochilgach — rangli.
- Sovg'a ovozlari: har bir sovg'aning turiga qarab o'z ovozi (gul, zargarlik, toj, soat, ichimlik, shirinlik, o'yinchoq, mrbon, musiqa, shapka, bayroq, qurol, dinamit, qalyon, atir, pul, mashina...). Ro'yxat — `public/js/app.js` dagi `GCATS`.
- Sovg'a uchishi: yuboruvchidan qabul qiluvchiga to'g'ri chiziq bo'ylab, o'lchami o'zgarmasdan, sekin; avatar qimirlamaydi.
- Telegram animatsiyali emojilari: bot ishga tushganda Telegram'ning rasmiy Bot API'sidan (`getStickerSet AnimatedEmojies`) ro'yxatni oladi; imo-ishora yuborilganda shu animatsiya (Lottie, `public/js/vendor/lottie_light.min.js`, MIT) avatar ustida o'ynaydi. Fayllar loyihaga qo'shilmaydi — serverda `DATA_DIR/temoji/` ga kesh qilinadi. `BOT_TOKEN` kerak; o'chirish: `TEMOJI=0`. Animatsiya topilmasa — iOS emoji harakati.
- 🧽 **Gubka / 🧼 sovun** imo-ishorasi yuzni yuvadi: o'z avataringizdagi pomidor, tuxum va o'pish izlari ko'pik bilan o'chadi (pul kabi yopishgan sovg'alar qoladi). Yuvilgani saqlanadi — qayta kirganda izlar qaytmaydi.
- Chatda: xabar **faqat bitta emoji** bo'lsa — katta va animatsiyali (Telegram'dagidek, bir marta o'ynaydi, bosilsa qayta o'ynaydi). 2 va undan ko'p emoji yoki matn bilan emoji — oddiy, animatsiyasiz iOS emoji.
- Jonli emoji videolari: `public/img/emoji_anim/<emoji kodi>.webm|mp4|webp|gif` (masalan `1f602.webm` — 😂). Fayl bo'lsa avatar ustida video o'ynaydi, bo'lmasa iOS emoji harakati.

## Dizayn
- Imo-ishora emojilari — 42 ta asosiy + **Telegram'ning barcha animatsiyali emojilari** (bot ularni Telegram'dan yuklaganda ro'yxatga avtomatik qo'shiladi, hammaga ochiq). Telegram ro'yxati yuklanmasa (masalan `BOT_TOKEN` yo'q) — 183 ta (42 + 141) zaxira ro'yxat — **iOS (Apple) emoji** ko'rinishida va avatar ustida jonli harakatlanadi: har biriga o'z harakati (😂 kulib chayqaladi va yoshlari otiladi, 😭 yig'laydi — ko'zidan yosh oqadi, ❤️ uradi va mrbonlar ko'tariladi, 😴 💤 chiqaradi, 😡 qizarib titraydi va h.k.). Aylanmaydi.
- Sovg'alar bosilganda yoki uchganda aylanmaydi — tirikdek siqilib-cho'zilib suzadi; avatardagi sovg'alar ham "tirik": shapka tebranadi, ichimlik suzadi, boshqalari nafas oladi, mashina motorida titraydi.
- Badge'lar profil kartasida qora-oltin bayroq ko'rinishida (VIP MEMBER shabloni asosida: toj, yozuv, yulduzlar); kichik badge'lar ham qora-oltin.
- Premium uslub: qorong'i (standart) va yorug' mavzu — ⚙ Sozlamalar → Qorong'i / Yorug' / Avto (Telegram mavzusiga ergashadi). Tanlov har qurilmada eslab qolinadi.
- Tugmalar — fonsiz, tiniq chiziqli ikonlar: yopish (X) qizil, stol tepasidagilar oq, qolganlari vazifasiga qarab rangli.
- Stol fonlari: Yong'oq, Noir, Zumrad, Safir, Ametist, Bordo (yoki Premium pass bilan o'z rasmingiz); butilka nafis oltin halqada aylanadi.
- Kirish ekrani: yumshoq yorug'lik, butilka halqada aylanadi, yozuv sekin paydo bo'ladi.
- Creator tugma ikonlarini o'zgartiradi: Panel → 🎛 Tugma ikonlari (tayyor ikonlar yoki istalgan emoji).
- Tepadagi tugmalar — qora doira ichida oq belgi (o'zimiz chizgan solid ikonlar: toj, g'ildirak, kubok, menyu ≡, tishli g'ildirak, almashtirish ↻); qorong'i rejimda oq doira. Creator Panel → 🎛 Tugma ikonlari'da boshqasiga almashtirishi mumkin.
- Sozlamalar — asl o'yindagidek ro'yxat: Ovozlar (yoqish/o'chirish), Musiqa balandligi (slayder, eslab qoladi), Profil, Shop, Kunlik bonus, Mrbon, Taklif.
- Barcha mrbon ikonlari va matndagi ❤ — iOS ❤️ emoji (avtomatik almashtiriladi). iOS emoji to'plami: `emoji-datasource-apple@16.0.0` (jsDelivr, ochilmasa unpkg); `public/js/emoji.js` dagi xarita to'plamdagi barcha 3793 faylni qamraydi, shuning uchun murakkab emojilar (❤️‍🔥, 🏃‍♀️, 🏳️‍🌈...) ham iOS ko'rinishida chiqadi.
- 💰 **Sovg'a narxlari — faqat creator** o'zgartiradi: Panel → 💰 Sovg'a narxlari. Har bir sovg'a (sehrli suv, video/musiqa ham) narxini yozib «Saqlash» — hamma o'yinchilarda darhol yangilanadi va server yangi narxni oladi. Bo'sh katak = asl narx (fayl nomidagi), 0 = bepul, chegara 0 — 1 000 000. Admin, CEO va bosh CEO o'zgartira olmaydi (server tekshiradi). Narxlar `db.json` → `gprice` da saqlanadi.
- 🍾 **Butilka narxlari — faqat creator**: Panel → 🍾 Butilka narxlari. Xuddi sovg'alardagidek: yozib «Saqlash» — hammada darhol, bo'sh = standart narx (`BOTTLE_PRICE_1..4` yoki koddagi), 0 = bepul. Admin/CEO/bosh CEO o'zgartira olmaydi. `db.json` → `bprice`.
- Chat (o'yin va shaxsiy) Telegram tuzilishida: pufakchalar, vaqt, ✓✓, chapga surish — javob, uzoq bosish — menyu, ovozli xabarga ham javob (↩).
- O'pich sovg'asi — iOS 💋: sekin uchib boradi va avatarga haqiqiy o'pich izi kabi bosiladi.
- Creator va doimiy CEO uchun katta kirish animatsiyasi o'chirilgan — oddiy o'yinchidek kiradi.

## Valyutalar va Omad g'ildiragi (yangilanish)
- Nomlar: **mrbon** (avvalgi "yurak", ❤ ikonka) va **mrcoin** (avvalgi "stiker coin"). Barcha matnlar uz/ru/en da yangilandi.
- MrCoin ikonkasi: `public/img/ui/mrcoin.svg` (o'zimiz chizgan oltin tabassum tanga); 🪙 belgisi ham avtomatik shu ikonkaga almashadi.
- G'ildirak ekrani telefon balandligiga moslashadi (yopish tugmasi doim ko'rinadi), sonlar hammasi radius bo'ylab — strelkadagi bo'lak to'g'ri o'qiladi.
- Pastda faqat **bugungi** jekpot g'olibi chiqadi (eski g'oliblar ko'rsatilmaydi); bosilsa profili ochiladi.

## Avto-saqlash va avto-tiklash (Render bepul disk)
- Render bepul tarifida har deploy / uyqudan keyin disk tozalanadi — baza (o'yinchilar, TOP, mrbon...) o'chib ketardi.
- Endi baza creator chatidagi **qadalgan (pin)** «♻️ Avto-saqlash» xabarida saqlanadi: har 10 daqiqada (o'zgargan bo'lsa) va server to'xtashidan oldin shu xabar jimgina tahrirlanadi (yangi xabar yuborilmaydi).
- Server bo'sh diskda ishga tushsa — baza shu xabardan, rasmlar/ikonlar/fonlar oxirgi to'liq zaxiradan avtomatik tiklanadi va creatorga «♻️ … tiklandi» xabari keladi.
- Yangi rasm/ikon/fon qo'shilsa — to'liq zaxira (zip) ham jim yuboriladi. 6 soatlik zaxira va «/restore» avvalgidek ishlaydi.
- Qadalgan avto-saqlash xabarini o'chirmang va pindan olmang.

## Ligalar, badge'lar va ramkalar (yangilanish)
- Ligalar: 17 ta (ro'yxat yuqorida, «Liga» bo'limida). ⭐1 = 2 o'pish.
- Reyting (toj tugmasi) endi ligalar bilan ochiladi: har ligada TOP 10, burchakdagi «?» — liga haqida (talablar va ochiladigan ramkalar).
- Har liga o'z profil ramkasi va ism/chat ramkasini ochadi (o'zimiz chizgan: yog'och, tosh, temir, po'lat, bronza, brilliant).
- TOP badge — o'z ligasidagi eng yaxshi 10 talik; eng yuqori ligada 1-2-3 o'rin oltin/kumush/bronza medal oladi (TOP o'rniga).
- VIP (Telegram Premium) badge — oq toj ikon (creator «Ikonlar → Badge» bo'limida oq yulduz yoki boshqasiga almashtiradi).
- Admin badge — yozuv, emoji yoki yuklangan ikon; CEO — yozuv.
- Yulduz ramkalari endi mrbonga ham sotiladi (yoki yulduz yig'ib bepul ochiladi).
- Uzun chat xabarlarida ramka bezaklari burchaklarda turadi, hoshiya xabarni to'liq o'raydi.

## Fasl mavzulari (creator panel → «Fasl mavzusi»)
- Oddiy, Bahor, Yoz, Kuz, Qish, Yangi yil, Qurbon hayiti — tanlansa hammada darhol yoqiladi.
- Bezaklar realistik: qishda tugma va menyular tepasida haqiqiydek qor uyumi, bahorda gullar, yozda kungaboqar/gullar, kuzda barglar, Qurbon hayitida oy va yulduzlar; chat chetida ham shu bezak. Qish va Yangi yilda stol chetida qirov (eski burchak bezaklari olib tashlandi).
- Har faslning 4K o'yin foni bor (telefonlarga 1080p nusxasi). Stol mavzusi «🌸 Fasl foni» bo'lsa — fasl foni, boshqa mavzu tanlansa — o'sha. Creator «Fasl mavzusi» oynasida har fasl uchun «🖼 Fon» bilan o'z rasmini qo'ya oladi, «↩️» — asl fonga qaytaradi.
- Butilka ostidagi taglik fasl foniga mos: qishda qorli muz disk (o'yilgan qor parchasi), Yangi yilda archa gulchambari (o'yinchoqlar, chiroqchalar), bahorda olcha gulchambari, yozda somon (jut) to'qima va romashkalar, kuzda daraxt kesmasi va barglar, Qurbon hayitida o'ymakor jez patnis. Oddiy yog'och fonlarda — avvalgi o'yma gul.
- Oynalar (menyular) va keng video oynasi tepasida — chetga mos yupqa bezak: qishda yupqa qor qatlami (burchak yoyi bo'ylab ingichkalashadi), Yangi yilda qor + archa novdasi va o'yinchoqlar, bahorda olcha novdasi, yozda romashkalar, kuzda barglar, hayitda oy, yulduzlar va oltin hoshiya. Yopish (×) tugmasida ham fasl qalpog'i. Bezak 3 bo'lakli (burchaklar cho'zilmaydi), shuning uchun har qanday kenglikda to'g'ri turadi.
- Shaxsiy xabarlar (bot ichidagi) ham faslga moslashadi: fon (yorug'/qorong'i), zarrachalar, sarlavha va tugmalar ustida qor/gullar.
- Zarrachalar CSS (GPU) animatsiyasida — o'yinga va bosishlarga xalaqit bermaydi, menyu ochiq bo'lsa to'xtaydi; zaif telefonlarda kamaytiriladi.
- Kirish ekrani: 3D harflar animatsiyasi va fasl tabrigi.

## Tezlik
- Ko'p ochiladigan oynalar ma'lumoti o'yinga kirgach oldindan yuklanadi (birinchi ochilish ham darhol), do'kon ramkalari keshda.
- Zaif telefonlarda (Telegram LOW sinfi) blur va og'ir soyalar o'chadi, o'rtacha telefonlarda blur yengillashadi.

## Doimiy CEO'ning xonasi
- Doimiy CEO (SUPER_CEO) «Stollar» menyusida VIP xona ostida o'z xonasini doim ko'radi. U kirganda xona ochiladi.
- Ochiq paytda xona hammaning «Stollar» menyusida (VIP ostida) chiqadi va istalgan o'yinchi kira oladi.
- Egasi chiqib ketsa (yoki ilovani yopsa) xona yopiladi: ichidagilar oddiy stollarga o'tkaziladi, xona hammadan yashirinadi; yopiq paytda raqami bilan ham kirib bo'lmaydi.
- Creator ham ocha oladi — faqat Panel → «CEO xonasi» ichidagi «Xonani ochish va kirish» tugmasi orqali (u yerda doimiy CEO ID va xona holati ham ko'rinadi). Ikkalasidan biri ichida bo'lsa — xona ochiq turadi.
- Nomini creator o'zgartiradi (shu bo'limda).

## Media: Kanal, Olov, Sevimli, Tarix, Qidirish
- Video: Kanal (kanalga tashlangan videolar), Olov (eng ko'p qo'yilganlar), Sevimli, Tarix (oxirgi 10 ta), Qidirish (YouTube).
- Musiqa: Kanal (kanaldagi musiqalar), Olov (eng ko'p qo'yilganlar), Profil (profil va botga yuborilganlar), Telefon, Qidiruv (kanal musiqalari ichidan qidirish).
- Bitta kanal (@mrlistm): video tashlansa — video «Kanal»ga, musiqa tashlansa — musiqa «Kanal»ga tushadi.
- Kanaldagi eski postlar: bot ishga tushgach ~45 soniyada bir marta o'zi tekshiradi (postlarni creator chatiga ovozsiz forward qilib o'qiydi va darhol o'chiradi). Qo'lda: musiqa «Kanal» bo'limidagi «🔄 Eski postlar» (faqat creator). Bot kanalda admin bo'lishi shart.
- Video o'lchami: menyu ochiq — 64x36, menyu yopiq (suzuvchi kichik oyna) — 75x45.
- Musiqa doirasida (plastinka) musiqani qo'ygan odamning profil rasmi aylanib turadi (rasmi bo'lmasa — ismining bosh harfi).
- Telegram cheklovi: bot 20 MB dan katta videoni ocholmaydi — bunday videolar ro'yxatga kirmaydi.

## Sovg'a ovozlari
- Bir xil sovg'a (masalan o'pish) ketma-ket ko'p yuborilganda yetib borganda faqat bitta ovoz chiqadi — barcha ovozli sovg'alar uchun.

## To'liq ekran (Telegram tepasidagi sarlavhasiz)
- Telefonda (Android/iOS, Telegram Bot API 8.0+) o'yin o'zi to'liq ekranda ochiladi: Telegramning qora sarlavhasi yo'qoladi, o'yin foni (fasl bezaklari bilan) ekranning eng tepasigacha chiqadi; Telegramning «Yopish» va «⋮» tugmalari fon ustida suzib turadi.
- O'yin tugmalari, menyular, oynalar va shaxsiy xabarlar Telegram tugmalari ostidan boshlanadi (safe area hisobga olinadi).
- Sozlamalar → «To'liq ekran» — o'chirib-yoqish (har qurilmada eslab qolinadi). Kompyuterda oddiy oynada qoladi.
- BotFather'da hech narsa o'zgartirish shart emas.

## Panel sozlamalarda
- Sozlamalar oynasining eng pastida «Panel» qatori bor (creator, bosh CEO, CEO va adminlarga ko'rinadi).
- ☰ menyu stolga sig'masa, endi aylantiriladi — pastdagi tugmalar (Qulf, Fon, Panel) yashirinib qolmaydi.

## Doimiy CEO: yoqish / o'chirish
- Creator panel → «👑 Doimiy CEO»: ID (6930548908), ismi va holati; bitta tugma bilan yoqiladi/o'chiriladi.
- O'chirilsa — oddiy o'yinchi: panel, CEO badge, admin/CEO huquqlari, CEO xonasi yo'q (ichida bo'lsa xona yopiladi). Unga darhol xabar boradi, ilovasi o'zi yangilanadi.
- Qayta yoqilsa — barcha huquqlari qaytadi.

## Reklama va obuna uchun mrbon (Creator panel → «📣 Reklama va obuna»)
- Ikki tur: «📢 Reklama matni» (ixtiyoriy havola tugmasi bilan) yoki «🎁 Obuna — mrbon» (kanal + bonus).
- Barcha stollar chatida chiqadi: o'yinga kirganda bir marta va har N daqiqada (0 — faqat qo'lda, «📣» tugmasi bilan darhol hammaga). «Xabarlar» ro'yxati tepasida ham turadi.
- Obuna bonusi: «Obuna bo'lish» → kanal ochiladi; «+N olish» → bot obunani tekshiradi va mrbon beradi (har kishiga bir marta). Bot o'sha kanalda admin bo'lishi shart.
- Har reklamani to'xtatish/yoqish, o'chirish; nechta marta yuborilgani va nechta kishi bonus olgani ko'rinadi. Ko'pi bilan 30 ta.

## Yangi ramkalar (500 mrbon)
- Ametist kristall, Farishta, Karamel, Kino, Olmos toshi, Sharq, Misr, Zumrad toshi, Marmelad, Oltin barokko, Tikanli yurak, Muz — o'zimiz chizgan, do'konda har biri 500 mrbon.

## 🎵 Musiqa boti (Spin bilan bitta serverda)
- Ikkinchi bot Spin bilan **bitta jarayonda** ishga tushadi (`node server/index.js`) — alohida server shart emas. Token: `MUSIC_BOT_TOKEN` (.env va Render → Environment).
- **Kim yuborsa ham** musiqa kanalga tushadi:
  - artist — siz qo'ygan nom, rasm (muqova) — siz qo'ygan rasm; **fayl nomi musiqa nomi bilan bir xil** bo'ladi (masalan «Yomg'ir.mp3»);
  - MP3 faylning ichidagi teglar ham yangilanadi (eski artist, albom, eski rasm o'chiriladi) — yuklab olinganda ham yangi ma'lumot ko'rinadi;
  - bir xil musiqa ikki marta joylanmaydi; 20 MB dan katta fayl — Telegram cheklovi (yuboruvchiga tushuntiriladi).
- **Video** — hech narsa o'zgartirilmaydi, o'zi qanday bo'lsa kanalga shunday (forward yozuvisiz) joylanadi.
- Sozlash faqat creator (CREATOR_ID) uchun, botning o'zida: `/artist Nomi`, rasm yuborish (yoki `/rasm`), `/kanal @kanal` (standart — Spin musiqa kanali @mrlistm), `/izoh matn` (o'chirish: `/izoh -`), `/sozlama`.
- Musiqa boti kanalga **admin** bo'lishi kerak («Post yuborish» huquqi bilan).
- Kanal Spin musiqa kanali bo'lsa — joylangan musiqa/video Spin o'yinidagi «📢 Kanal» bo'limiga darhol qo'shiladi.
- Spin o'yinidagi musiqa «📱 Telefon» bo'limi endi musiqa botiga yo'naltiradi («@bot ga yuborish» tugmasi).
- Oddiy foydalanuvchiga: soatiga 30 tagacha fayl.

## Sovg'alar, butilkalar va liga kuboklari (2026-12)
- Sovg'alar: 124 tasi yangi rasmga almashtirildi, 99 tasi yangi (g163–g261). Eski nom → yangi nom: server/gifts_renamed.json.
- Butilkalar: Coca-Cola, Sprite, Klassik, Konyak yangi rasmda; 23 ta yangi butilka (Shampan, Aroq, Viski, Vermut, Limonad, Sut, Chortoq, Ketchup, Chaqaloq shishasi, Sehrli iksir, Sakura, Zarang bargi, To'qilgan, Ayoz, Qorli shar, Yangi yil 2026, Disko, Qaroqchi, Kema, Yaxta, Skelet, Shashlik, VIP).

## Botni almashtirish (yangi BotFather boti)
- Render → Environment: `BOT_TOKEN` = yangi bot tokeni, `OLD_BOT_TOKEN` = eski bot tokeni (bir nechta bo'lsa vergul bilan).
- Server ishga tushganda eski bot chatidagi qadalgan avto-nusxadan baza (o'yinchilar, mrbon, sozlamalar) va rasmlar **bir marta** avtomatik ko'chiriladi; creatorga xabar boradi. Keyin zaxira yangi bot chatida saqlanadi.
- Eski botning musiqa/video fayllari (file_id) `OLD_BOT_TOKEN` orqali ishlashda davom etadi; eski botdan o'yinni ochganlar ham o'sha akkaunt bilan kiradi.
- Eski bot o'chirilgan bo'lsa: eski bot chatidagi (u Telegram'da qoladi) `spinbot-zaxira-….zip` (rasmlar bilan) va keyin qadalgan `spinbot-auto.json.gz` faylini yangi botga **forward** qiling — baza va rasmlar tiklanadi (yangi botda paydo bo'lgan o'yinchilar ham saqlanadi). Kanal musiqalari yangi bot bilan avtomatik qayta o'qiladi; o'yinchilarning eski botga yuborgan musiqalarini qayta yuborish kerak.
- Yangi bot @mrlistm kanalida admin bo'lishi kerak (kanal musiqalari uchun); creator yangi botda /start bosgan bo'lishi kerak (zaxira yuborish uchun).


## Tezlik va barqaror ulanish (2026-12)
- Ulanish o'zi tiklanadi: jim (o'lik) ulanish 25 s ichida aniqlanadi, ilovaga qaytganda yoki internet qaytganda darhol tekshiriladi, qayta ulanish 0.25–5 s.
- Uzilish paytida yozilgan xabar, sovg'a, imo-ishora 20 soniyagacha saqlanadi va ulanish tiklangach o'zi yuboriladi.
- Server yangilansa (yangi versiya), ochiq ilovalar o'zi yangilanadi — qayta kirish shart emas (yozayotgan bo'lsangiz, tugatguncha kutadi).
- So'rovlar osilib qolmaydi (vaqt chegarasi), ro'yxatlar xato bo'lsa bir marta qayta so'raladi.
- Katta xabarlar siqilib yuboriladi; js/css server ishga tushganda oldindan siqiladi; zaxira siqish serverni to'xtatmaydi.
- Animatsiyalar GPU'da: navbat halqasi, holat yozuvi, sovg'a bezaklari endi har kadrda qayta chizilmaydi — telefon qizimaydi, qotmaydi.
- Ilova chapga-o'ngga surilmaydi (fasl bezagi ekrandan chiqib turgan edi).
- 🍾 Butilka tanlash pastki qatorda (xabar yozish joyi yonida) — sovg'alar kabi pastdan ochiladi.

## Sovg'alar menyusi, shaxsiy fon/butilka, ovozlar (2026-12, 3-qism)
- Chat qatori: 😊 stiker · xabar · ☰ · yuborish. ☰ ichida pastki «suyuq oyna» menyu: **Gifts** (zipdagi sovg'alar), **MrGifts** (B-seriya va maxsus), **Bottles**.
  Tanlangan joy suv tomchisidek cho'zilib-yig'ilib o'tadi; oxirgi qator menyu ostida qolmaydi. Har uch bo'lim boshida — 🎵 Musiqa va 🎬 Video.
- Fon va butilka: **Barcha uchun | O'zim uchun**. «O'zim uchun» — faqat sizga ko'rinadi (barcha stollarda), butilka narxi bir xil, qaytarish bepul.
  «Barcha uchun» qo'yilgan fon/butilka 24 soat hech kim o'zgartirmasa o'z holiga qaytadi (sotib olingan stollardan tashqari). `TABLE_RESET_H=24`.
- Stolga kirgach 10 soniya boshqa stolga o'tib bo'lmaydi (`ROOM_HOP_SEC=10`).
- Sovg'ani bosib turish ham bitta yuboradi; rasmni saqlash menyusi chiqmaydi.
- Ulanish uzilsa: pastdan animatsiyali «Ulanish uzildi» oynasi; «Qayta ulanish» ilovani yangilab **oxirgi stolga** kiritadi. Avtomatik qayta ulanishda ham oxirgi stolga qaytadi.
- Mashina sovg'asi: yuboruvchining profili yonida paydo bo'ladi → o't oladi (starter + motor, tutun) → qabul qiluvchiga yurib boradi va o'sha yerda qoladi.
  Haqiqiy ovoz qo'ymoqchi bo'lsangiz: `public/sfx/carstart.mp3` (yoki `carstart3.mp3`) va `car3.mp3`.
- Sovg'a ovozlari: yuborilayotganda (yumshoq) va yetib borganda — sovg'aning o'z ovozi. Yangi ovozlar: pianino, grammofon, olqish, it, mushuk, cho'chqa,
  qush, pingvin, vanna, samolyot, telefon, qamchi, kishan, tank, shar, sham, choy, pivo, kubok, muz va boshqalar. Fayl qo'ysangiz o'sha chalinadi: `public/sfx/gifts/g205.mp3`.
- 38 ta eski sovg'a rasmi yangilandi (34 tasi almashtirildi), 9 ta yangi: Tojikiston kepkasi, Daiquiri, Martini, romantik sham, shar va 4 rangli tosh (profilga yopishadi).

## Yuqori menyu va kirish (2026-12, 4-qism)
- ☰ (yuqori) menyu ixchamlashdi: Xabarlar, Yutuqlar, Taklif qilish, VIP, Fon almashtirish, Qoida, Yordam (@thspinsprt guruhi). Stol egasi/adminlarga — Qulf.
  Stollar — xona raqamini bosib, Shop — mrbon balansini bosib, Butilka — chatdagi ☰, Panel — Sozlamalar ostida.
- Xona raqami yonidagi aylantirish tugmasi olib tashlandi; mrbon balansi fonsiz (faqat belgi va son).
- Kirish animatsiyasidan so'ng «O'ynash» tugmasisiz to'g'ridan-to'g'ri tasodifiy stolga kiradi
  («Qayta ulanish» yoki yangi versiya bilan yangilanganda — oxirgi stolga).
- «Bottle» yozuvidagi arvoh harf (B ustida ikkinchi «o») tuzatildi.

## Baza, tezlik, ovoz, stikerlar (2026-12, 5-qism)
- **Yangilanishda baza yo'qolmaydi**: yangi server avto-nusxadan tiklanadi, so'ng 4 daqiqa (`HANDOVER_MIN`) davomida o'zi saqlamaydi va
  eski server to'xtashda saqlagan eng oxirgi holatni ham oladi (botga «♻️ Yangilanish: eski serverning eng oxirgi saqlovi ham olindi» keladi).
  Avto-nusxa doim eng yangi qadalgan xabar bo'lib turadi (boshqa xabar qadalsa ham topiladi).
- Ko'p sovg'a ketma-ket yuborilganda qotmaydi: o'lchamlar keshlanadi, bir vaqtda 8 tadan ortiq sovg'a uchmaydi, turli sovg'alar chatda bitta qatorda,
  ichimlik to'lishi GPU'da, tokcha plitkalari hech qachon ko'rinmay qolmaydi.
- Ovozlar bitta aralashtirgichdan (kompressor) o'tadi, fayl ovozlari ham Web Audio orqali — bir-birini o'chirmaydi; ko'p sovg'ada ovozlar to'planib ketmaydi.
- Ich kiyimlar (b038–b041, g181, g218, g234) profilga yopishadi (`_stk`).
- Kirish animatsiyasi paytida ulanadi va sovg'a/butilka/ramka rasmlari, menyular jim yuklanadi; «Yuklanmoqda...» yozuvlari o'rniga aylanma belgi.
- Butilka ~15% kattaroq.
- Animatsiyali emojilar: pastda «suyuq oyna» toifalar — Asosiy, Face, Barmoq, Yurak, Boshqalar (bayroqlar bo'lsa — Bayroq).
  Asosiy: 🧽 😂 😭 😴 🖕, keyin hamma eng ko'p ishlatganlari; har toifa ichida ham ishlatilishiga qarab.

## Liga bellashuvi, admin tarixi, ochib berish, bepul rejim (2026-12, 6-qism)
- **Kunlik liga bellashuvi** (`server/league.js`): har bir yuborilgan sovg'a = 1 ball. Har kuni 00:00 da (UTC+5) yakun:
  o'tish balidan (Yog'och 300, Tosh 500, … har ligada +200) o'tganlarning hammasi keyingi ligaga ko'tariladi; ular orasidagi TOP 10:
  1-o'rin +500 … 10-o'rin +30 mrbon (oxirgi ligada 1-o'rin 5000 gacha), TOP 1-3 — animatsiyali emoji (1x → 5x) va qulflangan sovg'alar (5x / 3x / 2x) ochiladi.
  Liga endi saqlanadi (eski o'yinchilar hozirgi ligasidan davom etadi). Natija botga va o'yinda ko'rsatiladi.
- **Qulflar**: har bo'limda (Gifts, MrGifts) eng arzon 30 tasi ochiq, qolganlari 🏆 ligada yoki 💋 1 000 – 10 000 o'pishda ochiladi
  (`GIFT_OPEN_N`, `GIFT_K_MIN`, `GIFT_K_MAX`). Animatsiyali emojilar: asosiy 45 tasi ochiq, qolganlari ligada yoki o'pishda.
- **Creator panel**: 📜 Tarix (adminlar/CEOlar va har birining amallari — kimga qancha mrbon/mrcoin, ochib berish, ban…),
  🪙 Mrcoin ±, 🔓 Ochib berish (ID bo'yicha: sovg'alar, emojilar, profil va ism ramkalari), 🔐 Ruxsatlar — «Adminlar uchun» / «CEOlar uchun»
  (mrbon berish, mrcoin berish, ochib berish), 🎉 Hamma uchun bepul (sehrli damlamadan tashqari; o'chirilganda hamma o'z ramkasiga qaytadi).
- Obuna/reklama mukofoti: mrbon, mrcoin yoki ikkalasi — har biri o'z miqdori bilan.
- Doimiy CEO creator ramkalarini ham kiya oladi.
- Tezlik: tokcha 4 baravar tez ochiladi, ko'p o'yinchi birdan sovg'a yuborganda chat bitta «+N sovg'a» qatoriga yig'iladi,
  bir vaqtda 4 tadan ortiq jonli emoji animatsiyasi o'ynamaydi; kirishda emoji rasmlari va eng ko'p ishlatiladigan jonli emojilar oldindan yuklanadi.
- **⏱ Soat bonusi** (`server/hbonus.js`): stolda o'tirgan vaqt — 1 soat +500, 3 soat +1000, 6 soat +3000 mrbon (creator panel → «⏱ Soat bonusi»da o'zgaradi);
  oxirgi pog'onaga yetganga bepul vaqt (daqiqa) berish mumkin — yuqori qatorda soat sanaydi. Kirishda oyna o'zi ochiladi; chat qatorida ⏱ tugmasi, sozlamalarda ham bor.
  Faollik bellashuvi: chatda xabar +10 (15 soniyada bir marta), musiqa +3, video +5, mrcoin ishlatish +3; har kuni 00:00 da TOP 10: +1000 … +100.
- **Har bir ligada** profil, ism va chat ramkasi (Kumush … Ametist ham — lg6–lg16, lgn6–lgn16).

## Taymerlar, rasmlar va jadval tuzatishlari (2026-12, 7-qism)
- **Yuqori qatorda taymerlar**: ⏱ bugun o'yinda o'tirgan vaqt va 🎉 bepul vaqt — `00:00:00:00` (soat : daqiqa : soniya : soniyaning yuzdan biri), tez sanaydi.
  Taymerlar ko'rinsa stol bir qator pastga suriladi — o'yinchilar to'silmaydi. Mrbon balansi va xona raqami uzaysa shrift kichrayadi.
- **Holat yozuvi** («O'yinchilar kutilmoqda…») o'yinchi ismi ustiga tushsa — butilkaning tepasi yoki ostidagi bo'sh joyga o'tadi.
- **Rasmlar**: sovg'a, butilka, liga rasmlari 2,5 baravar yengil (WebP, sifat o'zgarmagan); rasm to'liq yuklanmaguncha ko'rinmaydi
  (yarim chizilgan rasm chiqmaydi), xato yoki osilib qolsa o'zi qayta so'raydi. Rasm versiyasi — mazmun xeshi: deploy'dan keyin rasmlar qayta yuklanmaydi.
  Oldindan yuklash navbat bilan (6 ta, tokcha ochiq bo'lsa 2 ta; sekin internetda 1 ta). Avatar rasmi kelmasa — ism harfi ko'rinadi.
- **Mavsumiy pass** jadvali (BEPUL · Sana · PREMIUM) yana ustunlar bo'yicha tekis.

## Tezlik, klaviatura, markazlash, creator chat (2026-12, 8-qism)
- **Qotish tuzatildi**: taymerning yuzdan bir soniyalari endi CSS animatsiya (raqamlar tasmasi) — har kadrda JS/layout yo'q.
  Bo'sh stolda asosiy oqim yuki ~390 → ~45 ms/s (4× sekinlashtirilgan protsessorda).
- **Yozish paytida stol kichraymaydi**: klaviatura ochilsa stol balandligi muzlatiladi, chat va yozish qatori stolning pastki qismi ustida turadi.
- **Butilka har doim markazda**: quti nisbati qat'iy (1:3.04), rasm ichida o'rtada; markazdan qochgan butilka rasmlari (frost, globe, knit, maple, potion, sakura, disco, chortoq, redbull) to'g'rilandi.
  Fasl likopchalari (kuz, qish, bahor, yangi yil) aniq markazga surildi; «deco» fonining doirasi butilka markaziga moslanadi.
- **Creator uchun «💬 Chatga o'tish»** (profil oynasining eng pastida): username bo'lsa — Telegram'da to'g'ridan-to'g'ri shaxsiy chat;
  bo'lmasa — bot creator'ga «Shaxsiy chatga o'tish» tugmasini yuboradi (`/api/tgchat`, faqat creator).
- **❤️ Love fon** (Fonni almashtirish ro'yxatida): qizil fon, oq «XO» va yuraklar; butilka ostida tinch doira — butilka yaxshi ko'rinadi.

## Qotish, sovg'a ovozlari, ichimlik animatsiyasi (2026-12, 9-qism)
- **Qotish**: o'rindiqlar endi faqat o'zgarganda qayta chiziladi (har raunddan keyin 12 tasini qaytadan qurish to'xtadi);
  yopiq sovg'a tokchasi o'yin paytida qayta qurilmaydi; chat pastga aylantirish kadrda bir marta; o'lchamlar keshi stol o'zgarganda yangilanadi;
  holat yozuvi majburiy reflow'siz. 4× sekin protsessorda 5 kishilik o'yin: uzun vazifalar 14 → 3–9, eng uzuni ~340 → ~120–170 ms.
- **Xato tuzatildi**: pomidor dog'ining SVG yo'li buzuq edi (konsolda xato, dog' chizilmasdi).
- **Sovg'a ovozlari**: uchib ketayotganda har bir sovg'a uchun bittadan o'z ovozi (yetib borguncha tugaydi), hammasi yetib borgach — bitta to'liq ovoz.
  Ichimliklar: uchishda «suv to'lishi» (`sfx/fill.mp3`), yetganda — jiring + qultum. O'pish ovozi tuzatildi (oldingi faylda 1,3 s shovqin bor edi).
  Toifa ovozlari Kenney.nl (CC0) yozuvlaridan: tanga, metall, kishan, mato, poshna, pichoq, sovg'a qutisi, soat, kubok, toj (`sfx/cat_*.mp3`).
- **Uchayotgan sovg'a** avatarning ~90% o'lchamida uchadi va joyiga yetganda kichrayadi. Ichimlik to'lish animatsiyasi tuzatildi (ichki rasm siljimay qolardi).
- **Tokcha**: Gifts va MrGifts boshida — Musiqa, Video, O'pish, Pomidor. Bottles'da Musiqa/Video yo'q.
- **Noir, Zumrad, Safir, Ametist, Bordo** va boshqa fonlarning nur doirasi butilka markaziga moslanadi.
- **Shaxsiy xabarlar**: yozish qatori bitta toza panel (ilova, matn, ovoz alohida fonlarsiz); rasmni ochganda «⬇ Rasmni saqlash».

## Soat bonusi oynasi, X qalpog'i, yorug' rejim (2026-12, 10-qism)
- **Soat bonusi oynasi qayta chizildi**: markazda sekundomer siferblati — bugungi vaqt (00:00:00:00), 6 soatlik halqa
  (to'lib boradi), 1/3/6 soat tugunchalari (olinganda yashil), ichida «keyingi bonus: +X mrbon · N daq qoldi».
  Ostida pog'onalar yo'li 1 → 2 → 3 (Olindi / qoldi / Kutilmoqda). Faollik bellashuvi: ball qoidalari, TOP 3 shohsupa
  (har o'rinning mrbon mukofoti bilan), 4–10 ro'yxat, o'zingiz TOP 10 da bo'lmasangiz — «Siz» qatori.
- **X tugmasi**: fasl qalpog'i (qor, gul, barg) endi X ga yopishib turadi (umumiy `.b3:after` uslubi qalpoqni ezib, ajratib qo'yardi).
- **Yorug' rejim birinchi**: sahifa ochilishi bilanoq yorug' (qorong'i «chaqnash» yo'q); qorong'ini tanlaganlarga — darhol qorong'i.
