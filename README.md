<div align="center" dir="rtl">

<img src="tadabbur-ui/public/logo.png" width="130" alt="شعار منصة تدبر" />

# منصة تدبر القرآن

### ﴿ كِتَابٌ أَنزَلْنَاهُ إِلَيْكَ مُبَارَكٌ لِّيَدَّبَّرُوا آيَاتِهِ ﴾

اقرأ السورة، واعرف محاورها، وتتبّع ما يربط آياتها بالأنبياء والأماكن والأحداث.

### [افتح الموقع: tadabbur-platform.vercel.app](https://tadabbur-platform.vercel.app)

![React](https://img.shields.io/badge/React_19-0b5d45?logo=react&logoColor=white) ![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-0b5d45?logo=tailwindcss&logoColor=white) ![FastAPI](https://img.shields.io/badge/FastAPI-0b5d45?logo=fastapi&logoColor=white) ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-0b5d45?logo=postgresql&logoColor=white) ![Neo4j](https://img.shields.io/badge/Neo4j-0b5d45?logo=neo4j&logoColor=white) ![PWA](https://img.shields.io/badge/PWA-c9a227?logo=pwa&logoColor=white) ![Android](https://img.shields.io/badge/Android-c9a227?logo=android&logoColor=white)

[جولة مصورة](#جولة-مصورة) · [تطبيق أندرويد](#تطبيق-أندرويد) · [الأقسام](#أقسام-المنصة) · [كيف تعمل](#كيف-تعمل-المنصة) · [التشغيل](#التشغيل-على-جهازك) · [المصادر](#المصادر) · [English](#in-english)

<br />

<img src="docs/screenshots/home.webp" width="900" alt="الصفحة الرئيسية لمنصة تدبر" />

</div>

<br />

<div align="center" dir="rtl">

| 114 | 6236 | 932 | 233 | 1506 |
|:---:|:---:|:---:|:---:|:---:|
| سورة | آية | محورًا موضوعيًا | عنصرًا في الشبكة | علاقة بينها |

</div>

<div dir="rtl">

## الفكرة

نقرأ القرآن عادةً آية بعد آية، فيسهل أن تفوتنا الروابط بين السور والقصص والأحكام. منصة تدبر تعرض هذه الروابط أمامك: لكل سورة محاورها وآيات كل محور، ولكل نبي أو مكان أو حدث علاقاته والآيات التي ذُكر فيها.

المنصة مجانية، وتعمل على الهاتف والحاسوب، وهي صدقة جارية.

## جولة مصورة

### خريطة السور

السور كلها في دائرة واحدة. كل شعاع سورة، وطوله بعدد آياتها، ولونه يفرّق بين المكي والمدني. مرّر عليه لتتعرّف على السورة ثم افتحها.

</div>

<div align="center"><img src="docs/screenshots/surah-map.webp" width="820" alt="خريطة السور: دائرة من 114 شعاعًا" /></div>

<div dir="rtl">

### شبكة العلاقات

233 عنصرًا من الأنبياء والأشخاص والأماكن والأقوام والأحداث، تربطها 1506 علاقات. اختر عنصرًا لترى علاقاته، وافتح أي علاقة لتقرأ آياتها.

</div>

<div align="center"><img src="docs/screenshots/graph.webp" width="820" alt="شبكة العلاقات بين الأنبياء والأماكن والأحداث" /></div>

<div dir="rtl">

### صفحة السورة

القراءة والاستماع والتفسير والمحاور في مكان واحد، مع سبب تسمية السورة.

</div>

<div align="center"><img src="docs/screenshots/surah.webp" width="820" alt="صفحة سورة الكهف" /></div>

<div dir="rtl">

### بحث واحد لكل شيء

اضغط <kbd>Ctrl</kbd> + <kbd>K</kbd> من أي صفحة، وابحث في السور والقصص والأدعية وباقي الأقسام.

</div>

<div align="center"><img src="docs/screenshots/search.webp" width="820" alt="نتائج البحث عن يوسف" /></div>

<div dir="rtl">

### على الهاتف

</div>

<div align="center">
<img src="docs/screenshots/mobile-home.webp" width="250" alt="الرئيسية على الهاتف" />
&nbsp;
<img src="docs/screenshots/mobile-mushaf.webp" width="250" alt="قراءة سورة يس على الهاتف" />
&nbsp;
<img src="docs/screenshots/mobile-duas.webp" width="250" alt="الأدعية القرآنية في الوضع الليلي" />
</div>

<div dir="rtl">

## تطبيق أندرويد

المنصة نفسها في تطبيق للهاتف، حجمه أقل من 5 ميجابايت، ويعمل على أندرويد 7 أو أحدث.

</div>

<div align="center">
<img src="docs/screenshots/app-start.webp" width="250" alt="شاشة بداية التطبيق" />
&nbsp;
<img src="docs/screenshots/app-sections.webp" width="250" alt="كل الأقسام في لوحة تنزلق من أسفل الشاشة" />
&nbsp;
<img src="docs/screenshots/app-sheet.webp" width="250" alt="تفاصيل حوار قرآني في الوضع الليلي" />
</div>

<div dir="rtl">

| الميزة | في التطبيق |
|:---|:---|
| **دون إنترنت** | السور ومحاورها والأقسام الموضوعية وشبكة العلاقات محفوظة داخل التطبيق |
| **لوحات سفلية** | التفاصيل والأقسام والمشاركة تظهر من أسفل الشاشة، وتُغلق بالسحب أو بزر الرجوع |
| **حفظ فوري** | المحفوظات تتغير لحظة الضغط، ويمكنك التراجع عن الحذف |
| **استجابة اللمس** | اهتزاز خفيف وحركة مرنة مع الأزرار |
| **تحميل هادئ** | هيكل الصفحة يظهر مكان المحتوى حتى يصل |
| **مشاركة مباشرة** | أرسل البطاقة صورةً إلى أي تطبيق على هاتفك |

يحتاج نص المصحف والتفاسير والتلاوات وحصن المسلم إلى الإنترنت. والتطبيق غير متاح على Google Play حتى الآن.

## ماذا تجد فيها

| الميزة | ما تقدمه |
|:---|:---|
| **القراءة** | نص عثماني، مع تلوين أحكام التجويد وشرح كل لون |
| **الاستماع** | تلاوات لقراء وروايات متعددة، تستمر وأنت تتنقل بين الصفحات |
| **التفسير** | سبعة تفاسير: ابن كثير، والطبري، والقرطبي، والبغوي، والسعدي، والوسيط، والميسر، مع تفسير صوتي |
| **المحاور** | تقسيم كل سورة إلى موضوعاتها، مع آيات كل موضوع |
| **المتابعة** | ترجع إلى آخر سورة فتحتها، وتنتقل للسابقة والتالية |
| **دعاء اليوم** | دعاء من القرآن في الصفحة الرئيسية |
| **المحفوظات** | احفظ ما يهمك وارجع إليه لاحقًا |
| **المشاركة** | حوّل النص إلى بطاقة مصممة جاهزة للنشر |
| **الراحة** | وضع ليلي، وتثبيت كتطبيق، وعرض ما سبق فتحه من السور ومحاورها دون إنترنت |

## أقسام المنصة

| المجموعة | الأقسام |
|:---|:---|
| **الأحكام** | [آيات الأحكام](https://tadabbur-platform.vercel.app/ahkam) · [الناسخ والمنسوخ](https://tadabbur-platform.vercel.app/nasikh) · [التشريعات](https://tadabbur-platform.vercel.app/tashriaat) |
| **البلاغة** | [الأمثال](https://tadabbur-platform.vercel.app/amthal) · [المتشابهات والروابط](https://tadabbur-platform.vercel.app/mutash) · [الثنائيات](https://tadabbur-platform.vercel.app/contrasts) · [الفواصل](https://tadabbur-platform.vercel.app/endings) |
| **القصص** | [القصص](https://tadabbur-platform.vercel.app/stories) · [الشخصيات](https://tadabbur-platform.vercel.app/characters) · [الحوارات](https://tadabbur-platform.vercel.app/dialogues) |
| **العلوم** | [الآيات الكونية](https://tadabbur-platform.vercel.app/cosmic) · [أقسام الله](https://tadabbur-platform.vercel.app/aqsam) · [الأرقام](https://tadabbur-platform.vercel.app/arqam) · [أسباب النزول](https://tadabbur-platform.vercel.app/asbab) |
| **العبادات** | [الأدعية القرآنية](https://tadabbur-platform.vercel.app/duas) · [أسماء الله الحسنى](https://tadabbur-platform.vercel.app/asma) · [حصن المسلم](https://tadabbur-platform.vercel.app/hisnmuslim) |

## كيف تعمل المنصة

البيانات الثابتة تُنشر مع الموقع نفسه، فتفتح الصفحات دون انتظار أي سيرفر. ولا يحتاج الموقع إلى الـ API إلا لنموذج التواصل.

</div>

```mermaid
flowchart LR
    DB[("PostgreSQL<br/>السور والآيات والمحاور")] --> EX["export_static.py"]
    CSV[("Neo4j / CSV<br/>شبكة العلاقات")] --> EX
    EX --> FILES["public/data<br/>JSON"]
    FILES --> UI["الواجهة<br/>React · Vercel"]
    EXT["Quran.com · MP3Quran<br/>المصحف والتفسير والتلاوات"] --> UI
    UI -->|"نموذج التواصل"| API["الخلفية<br/>FastAPI · Render"]
```

<div dir="rtl">

| الجزء | التقنيات |
|:---|:---|
| **الواجهة** | React 19، وReact Router، وTanStack Query، وTailwind CSS، وFramer Motion، وreact-force-graph |
| **تطبيق أندرويد** | Capacitor، مع إضافة Java صغيرة للاهتزاز والمشاركة وألوان شريط الحالة |
| **الخلفية** | FastAPI، وPostgreSQL، وNeo4j (اختياري، وبديله ملفات CSV) |
| **جمع البيانات** | سكربتات Python مع Playwright |
| **النشر** | Vercel للواجهة، وRender للـ API |

### خريطة الملفات

</div>

```text
tadabbur-platform
├── tadabbur-ui                 React app
│   ├── android                 Android project (Capacitor)
│   ├── public/data             surahs, topics and graph as JSON
│   ├── scripts                 search index builder
│   └── src
│       ├── pages               one file per page
│       ├── components          home, surah, graph, search, audio, motion
│       ├── data                content of the study sections
│       ├── native.js           what the pages ask of the Android app
│       └── navigation.js       sections shown in the menus and search
├── tadabbur-data
│   ├── Scripts                 API (main.py) and export_static.py
│   ├── data                    raw data and import scripts
│   └── tests                   API tests
├── docs/screenshots
└── tadabbur_backup.sql         database backup
```

<div dir="rtl">

## التشغيل على جهازك

### الواجهة فقط

تكفي لتصفح الموقع كاملًا، لأن البيانات مرفقة معه. تحتاج إلى Node.js 20 أو أحدث.

</div>

```bash
git clone https://github.com/alhasangamal/tadabbur-platform.git
cd tadabbur-platform/tadabbur-ui
npm install
npm start
```

<div dir="rtl">

ثم افتح `http://localhost:3000`.

### بناء تطبيق أندرويد

مشروع أندرويد في `tadabbur-ui/android`. تحتاج إلى JDK 21 وAndroid SDK 36، مع ضبط `JAVA_HOME` و`ANDROID_HOME`:

</div>

```bash
cd tadabbur-ui
npm install
npm run build
npx cap sync android
cd android
./gradlew assembleRelease    # app/build/outputs/apk/release/app-release.apk
```

<div dir="rtl">

يُوقَّع الملف بمفتاح التجربة، وهو كافٍ للتثبيت المباشر. للنشر على Google Play، ضع بيانات مفتاحك في `android/keystore.properties` (مستبعد من Git).

### الخلفية وقاعدة البيانات

تحتاجها إذا أردت تعديل البيانات أو تجربة نموذج التواصل. المطلوب Python 3.11 وPostgreSQL 18.

</div>

```bash
# from the project root
createdb tadabbur
psql -d tadabbur -f tadabbur_backup.sql

cd tadabbur-data
pip install -r requirements.txt
cp .env.example .env        # then fill in DATABASE_URL

cd Scripts
uvicorn main:app --reload
```

<div dir="rtl">

لتستخدم الواجهة الـ API المحلي، أضف `REACT_APP_API_URL=http://localhost:8000` إلى ملف `tadabbur-ui/.env.local`. إعدادات Neo4j والبريد اختيارية، وتجدها في [ملف الإعدادات النموذجي](tadabbur-data/.env.example).

### بعد تعديل البيانات

التعديل في قاعدة البيانات لا يظهر في الموقع وحده. أعد توليد الملفات ثم ارفعها:

</div>

```bash
cd tadabbur-data/Scripts
python export_static.py
```

<div dir="rtl">

### الاختبارات

</div>

```bash
cd tadabbur-ui && npm test
cd tadabbur-data && python -m unittest discover tests
```

<div dir="rtl">

## المصادر

- [i-quran.com](https://i-quran.com): محتوى المحاور والأقسام الموضوعية
- [Tanzil](https://tanzil.net): نص القرآن الكريم
- [Quran.com API](https://api-docs.quran.com): المصحف والتجويد والتفاسير
- [MP3Quran](https://www.mp3quran.net): التلاوات والتفسير الصوتي
- [Quranic Arabic Corpus](https://corpus.quran.com): بيانات الكلمات والجذور
- [Adhkar-json](https://github.com/rn0x/Adhkar-json): أذكار حصن المسلم

جزى الله القائمين عليها خيرًا.

## شارك في التحسين

وجدت خطأ في آية أو معلومة؟ أبلغنا من [صفحة التواصل](https://tadabbur-platform.vercel.app/about) أو [افتح بلاغًا](https://github.com/alhasangamal/tadabbur-platform/issues). تصحيح المحتوى له الأولوية دائمًا.

</div>

## In English

**Tadabbur** is a free Arabic platform for reflecting on the Quran. It breaks all 114 surahs into 932 topics, maps 1,506 relations between 233 prophets, people, places and events, and adds 17 study sections, tajweed-coloured reading, seven tafsirs and audio recitation. The React site ships its own data, so it runs without a backend, and the same code powers an Android app built with Capacitor:

```bash
cd tadabbur-ui && npm install && npm start
```

<br />

<div align="center" dir="rtl">

### المطور

**الحسن جمال** · Alhassan Gamal

[GitHub](https://github.com/alhasangamal) · [LinkedIn](https://www.linkedin.com/in/alhasan-gamal-480473173/) · [الموقع الشخصي](https://alhassanprortfolio.netlify.app/)

<br />

هذا العمل خالص لوجه الله تعالى، وصدقة جارية.

إن نفعك المشروع فادعُ لنا، وضع له نجمة ليصل إلى غيرك.

</div>
