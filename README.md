# חגיגל — דף נחיתה לימי הולדת ספורט וכדורגל לילדים

אתר תדמית והמרות בעברית מלאה (`lang="he"`, `dir="rtl"`), בנוי ב-HTML5, CSS3 ו-Vanilla JavaScript (ES6+) ללא תלויות חיצוניות מיותרות, מותאם למובייל ולמחשב, וערוך לנגישות לפי ת"י 5568 / WCAG 2.1 AA ולדרישות חוק הגנת הפרטיות ותיקון מס' 13.

---

## מבנה הפרויקט

```text
hagigal/
├── index.html                 # דף הנחיתה הראשי
├── privacy-policy.html        # טיוטת מדיניות פרטיות
├── accessibility.html         # טיוטת הצהרת נגישות
├── terms.html                 # טיוטת תנאי שימוש
├── robots.txt                 # הנחיות לסורקי חיפוש
├── sitemap.xml                # מפת אתר
├── css/
│   ├── style.css              # משתני עיצוב, צבעים, טיפוגרפיה ורכיבים
│   ├── responsive.css         # התאמות רספונסיביות (Mobile-First)
│   └── accessibility.css      # ניגודיות, פוקוס, Skip link, Reduced Motion
├── js/
│   ├── content.js             # קובץ ניהול תוכן והגדרות מרכזי
│   ├── accessibility.js       # לכידת פוקוס (Focus Trap) והכרזות לקורא מסך
│   ├── gallery.js             # קרוסלת תמונות אוטומטית עם חצים ו-Lightbox נגיש
│   ├── form.js                # וולידציה, הגנת ספאם וחיבור לשרת טפסים
│   └── main.js                # אתחול ניווט מובייל, וואטסאפ, המלצות ושנת זכויות
└── assets/
    ├── logo/LOGO.png (משמש גם כ-Favicon)
    └── images/
        ├── hero/main.jpeg
        ├── gal/IMG_3164 (1).jpeg
        ├── gallery/ (hagigal1-blurred..hagigal13-blurred.jpg)
        └── testimonials/
```

---

## הרצה מקומית (Local Development)

מומלץ להריץ את האתר דרך שרת HTTP מקומי (ולא ישירות כקובץ `file://`) כדי לבדוק נתיבים וכותרות כראוי:

### אפשרות 1: Python
```bash
cd hagigal
python -m http.server 8080
```
לאחר מכן פתחו בדפדפן: `http://localhost:8080/`

### אפשרות 2: Node.js
```bash
npx serve . -l 8080
```

---

## עדכון תוכן, תמונות, סרטונים והמלצות (`js/content.js`)

כל המידע העסקי מרוכז בקובץ [`js/content.js`](js/content.js) כדי שניתן יהיה לעדכן ללא עריכת ה-HTML:

1. **פרטי עסק ויצירת קשר (`business`):** מוגדרים כעת עבור **גל שלהבת** (מס' מזהה `211586227`, אזור פעילות `מרכז`, טלפון `0555081171`, דוא"ל `gal.shalhevet@gmail.com`).
2. **וואטסאפ (`whatsapp`):** מוגדר כעת אל `972555081171` (`isConfigured: true`).
3. **תמונה של גל (`about`):** מוגדרת כעת לתמונה [`assets/images/gal/IMG_3164 (1).jpeg`](assets/images/gal/IMG_3164%20(1).jpeg).
4. **גלריית תמונות וסרטונים (`gallery`):**
   - כוללת כעת את כל 13 התמונות המעובדות עם טשטוש פנים של הילדים (`hagigal1-blurred.jpg`–`hagigal13-blurred.jpg`), בעוד גל המפעיל נשמר חד וברור.
   - בעת הוספת סרטונים או תמונות נוספות בעתיד, סמנו `isPlaceholder: false`, כתבו `alt` תיאורי בעברית, וודאו שפני הילדים מטושטשים לפני הפרסום.
5. **המלצות הורים (`testimonials`):**
   - מוגדרות כעת במצב `publishMode: 'live'` עם 9 המלצות של אימהות (`שירי, קריית מוצקין` עד `ליאת, קריית מלאכי`). ניתן להוסיף או לערוך המלצות בקובץ `js/content.js`.

---

## חיבור טופס יצירת הקשר לוואטסאפ (או לשרת חיצוני)

בקובץ `js/form.js`, הטופס מוגדר כברירת מחדל (`submitMode: 'whatsapp'`) לפתיחה ושליחה ישירה של פרטי הפנייה להודעת WhatsApp אל גל (`972555081171`), עם הודעת אישור וקישור גיבוי אם הדפדפן חוסם חלונות קופצים.

אם תרצו בעתיד לחבר שרת טפסים חיצוני במקום או בנוסף:
1. בחרו שירות טפסים תואם HTTPS POST (למשל Formspree, Web3Forms או API ייעודי) שמחזיר סטטוס `200–299`.
2. עדכנו את `form.submitMode` ל-`'endpoint'` ואת `form.endpoint` לכתובת ה-HTTPS המלאה בקובץ `js/content.js`.
3. בצד השרת יש לוודא אכיפת HTTPS (TLS), וולידציה, HTML Escaping ו-Rate Limiting, ולעדכן בהתאם את `privacy-policy.html`.

---

## רשימת השלמות לפני העלייה לאוויר (Pre-Launch Checklist)

- [x] הגדרת פרטי העסק (`גל שלהבת`, `211586227`, `מרכז`, `gal.shalhevet@gmail.com`, `0555081171`) וחיבור הוואטסאפ והטופס ב-`js/content.js`.
- [x] החלפת `[PRODUCTION_DOMAIN]` ב-`index.html`, `privacy-policy.html`, `accessibility.html`, `robots.txt` ו-`sitemap.xml` לכתובת `ronybarak16-sys.github.io/Hagigal`.
- [ ] הוספת תמונת `assets/images/hero/og-image.jpg` בגודל `1200x630` (JPG/PNG) לשיתוף תקין בוואטסאפ ובפייסבוק.
- [x] שילוב הלוגו (`LOGO.png`), התמונה הראשית (`main.jpeg`), התמונה של גל (`IMG_3164 (1).jpeg`) ו-13 תמונות הגלריה המטושטשות לפרטיות הילדים (`hagigal1-blurred.jpg`–`hagigal13-blurred.jpg`).
- [ ] סקירה משפטית סופית של `accessibility.html`, `privacy-policy.html` ו-`terms.html` (עודכנו ל-`14/12/2026`), והסרת תגית `noindex` והערות הטיוטה לאחר האישור.
- [ ] וידוא הסכמת הממליצות לפרסום ההמלצות.
- [ ] מחיקת תמונות המקור הלא-מטושטשות (`hagigal1.JPG`–`hagigal13.jpg`) מתיקיית `assets/images/gallery/` לפני העלאה לשרת ציבורי.
- [ ] הפעלת האתר על גבי דומיין מאובטח (`HTTPS`).
