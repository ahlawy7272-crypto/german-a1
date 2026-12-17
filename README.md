# Deutsch A1 — موقع كورس الألماني

موقع مذاكرة للألماني (Netzwerk neu A1) بنفس تصميم موقع الكتاب: خلفية خضرا غامقة `#003333`، خط IBM Plex Sans Arabic، كروت، و شريط سفلي زجاجي (liquid glass).

اللينك بعد النشر: https://ahlawy7272-crypto.github.io/german-a1/

## الدروس

| الدرس | العنوان | الصفحة |
| --- | --- | --- |
| 1 | Hallo! Wie geht's? | `lektion-1.html` |
| 2 | Freunde, Kollegen und ich | `lektion-2.html` |
| 3 | In Hamburg | `lektion-3.html` |
| 4 | Guten Appetit! | `lektion-4.html` |

المحتوى مبني على فهرس Netzwerk neu A1.1 الرسمي من Klett (`www.klett-sprachen.de/downloads/21300/netzwerk-neu-a1-probekapitel/pdf`): كل درس فيه Sprachhandlungen و Wortschatz و Grammatik و Aussprache زي ما هي في الفهرس.

## الملفات

```
index.html          صفحة الموقع: كروت الدروس
lektion-1..4.html   الدروس
assets/style.css    التصميم
assets/app.js       التنقل بين الأقسام + الأصوات + تصحيح التمارين
audio/manifest.json كل كلمة ألمانية في الموقع و ملف الصوت بتاعها
audio/clips.tsv     نفس القائمة، سطر لكل كليب (id ثم النص الألماني)
audio/clips-new.tsv الكليبات اللي لسه مش مسجلة
```

## إضافة درس جديد

1. انسخ أي صفحة درس باسم `lektion-5.html` و غيّر المحتوى. الأقسام جوه الصفحة هي `<section class="sec" data-label="...">`، و شريط التنقل تحت بيتولّد منها أوتوماتيك.
2. في `index.html` حوّل كارت «Lektion 5» لـ `<a class="lcard" href="lektion-5.html">` و شيل `class="soon"`.
3. زوّد الكلمات الجديدة في `audio/manifest.json` (نفس طريقة الـ id).

## الصوت

كل كلمة أو جملة ألمانية في الصفحة معناها `<span class="de" data-say="Hallo">Hallo</span>`. الجافاسكريبت بتحط زرار التشغيل لوحدها، و بتدوّر على النص في `audio/manifest.json`:

```json
{
  "ready": true,
  "voice": "de-DE",
  "count": 577,
  "clips": [
    { "id": "hallo", "text": "Hallo", "file": "audio/hallo.mp3" },
    { "id": "der-beruf", "text": "der Beruf", "file": "audio/der-beruf.mp3", "ready": false }
  ]
}
```

- `id`: اسم الملف بدون امتداد. مكتوب في `audio/clips.tsv` جنب النص الألماني.
- `text`: النص الألماني زي ما هو في `data-say` بالحرف. ده اللي بيربط الكليب بالكلمة في الصفحة.
- `file`: مسار الكليب جوه الريبو.
- `ready` (جوه الكليب): لو `false` يبقى الكليب لسه مش مسجل، و الصفحة بتنطق الكلمة دي بصوت المتصفح الألماني. أول ما تحط الملف، شيل الـ `ready` (أو خليها `true`).
- `ready` (اللي فوق، للمانيفست كله): لو `false` الصفحة بتتجاهل الملفات كلها و تنطق بصوت المتصفح.

العدد الحالي: 577 كليب، 190 منهم مسجلين (Charon، mp3 mono 24 kHz) و 387 لسه.

## ملاحظات

- الصفحات ستاتيك بالكامل، مفيش أي طلبات خارجية غير خط IBM Plex Sans Arabic من Google Fonts.
- العربي RTL، و الألماني معزول LTR جوه الصفحة عشان الجمل تقرا صح.
