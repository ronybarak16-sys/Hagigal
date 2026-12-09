/**
 * חגיגל — Centralized Content & Configuration
 * -------------------------------------------
 * All business contact info, copy, gallery media, testimonials,
 * WhatsApp configuration, and form backend endpoint are managed here.
 *
 * IMPORTANT BEFORE LAUNCH:
 * Replace all placeholder fields marked with "[להשלמה...]" or `isConfigured: false`
 * with Gal's verified business details. Do not publish fabricated reviews or claims.
 */
(function (global) {
  'use strict';

  const HAGIGAL_CONTENT = {
    business: {
      brandName: 'חגיגל',
      tagline: 'הפעלות יום הולדת ספורטיבי וכדורגל לילדים מגיל 5 ומעלה',
      ownerFirstName: 'גל',
      ownerFullName: 'גל המפעיל',
      ownerAge: 26,
      ownerRoles: ['שחקן כדורגל מקצועי', 'מאמן כושר מקצועי'],
      minChildAge: 5,
      // Verified owner & business contact details
      legalEntityName: 'גל שלהבת',
      businessId: '211586227',
      email: 'gal.shalhevet@gmail.com',
      phoneDisplay: '0555081171',
      phoneTelHref: 'tel:0555081171',
      serviceArea: 'מרכז',
      accessibilityContactName: 'גל שלהבת',
    },

    whatsapp: {
      isConfigured: true,
      phoneE164: '972555081171',
      prefillMessage:
        'היי גל, הגעתי דרך האתר של חגיגל! אשמח לשמוע פרטים ולבדוק זמינות להפעלת יום הולדת לילד/ה.',
      buttonLabel: 'דברו עם גל בוואטסאפ',
      floatingAriaLabel: 'פתיחת שיחת וואטסאפ עם גל',
    },

    form: {
      // Inquiries are routed directly to Gal's WhatsApp (0555081171) rather than a database form server
      submitMode: 'whatsapp',
      endpoint: '',
      method: 'POST',
      providerDescription:
        'הפניות מהטופס נשלחות ישירות לוואטסאפ (0555081171) ואינן נשמרות בשרת טפסים או במאגר נתונים חיצוני באתר',
      retentionDescription: 'שלושה חודשים',
      enableMarketingOptIn: false,
    },

    social: [
      {
        id: 'instagram',
        label: 'אינסטגרם',
        ariaLabel: 'עמוד האינסטגרם של חגיגל',
        url: 'https://www.instagram.com/hagigal_events?gwpx=ODJpcGsydjVxenhq',
        isConfigured: true,
      },
      {
        id: 'facebook',
        label: 'פייסבוק',
        ariaLabel: 'עמוד הפייסבוק של חגיגל',
        url: 'https://www.facebook.com/share/1LuNc1QLsN/?mibextid=wwXIfr',
        isConfigured: true,
      },
      {
        id: 'tiktok',
        label: 'טיקטוק',
        ariaLabel: 'עמוד הטיקטוק של חגיגל (יחובר לפני ההשקה)',
        url: '',
        isConfigured: false,
      },
    ],

    about: {
      sectionTitle: 'נעים להכיר, אני גל!',
      imageSrc: 'assets/images/gal/bae5a36d-e836-4ce2-9149-27b09f9cccca.jfif',
      imageAlt: 'גל - מפעיל ימי הולדת ספורטיביים וכדורגל חגיגל',
      isPlaceholderImage: false,
      paragraphs: [
        'אהלן, אני גל המפעיל, שחקן כדורגל ומאמן כושר מקצועי. כבר 3 שנים שאני מפעיל ימי הולדת ואירועים לילדים עם ניסיון של מעל 100 הפעלות מוצלחות ומלאות שמחה. הקמתי את חגיגל מתוך האהבה שלי לילדים ולספורט ומתוך הרצון להפוך כל יום הולדת לחוויה מלאה באנרגיות, צחוק ואתגרים.',
        'בשבילי, יום הולדת הוא הרבה יותר מעוד מסיבה — זו הזדמנות לכל ילד וילדה להשתתף, להצליח, ליהנות ולהרגיש כוכבים!',
      ],
      highlights: [
        'שחקן כדורגל מקצועי',
        'מאמן כושר גופני',
        'ימי הולדת וימי גיבוש',
        'מעל 5 שנים בעולם הילדים',
      ],
    },

    activities: [
      {
        id: 'football',
        formValue: 'football',
        title: 'יום הולדת כדורגל',
        badge: 'חוויית מגרש אמיתית',
        description:
          'כל מה שאוהבים בכדורגל, בחגיגה אחת! אתגרי כדורגל, משחקי מיומנות, תחרויות ומשימות שיכניסו את כולם לאווירה של מגרש אמיתי.',
        highlights: [
          'אתגרי כדורגל ומשחקי מיומנות מהנים',
          'משימות ותחרויות ברוח ספורטיבית וגיבוש',
          'בהובלת שחקן כדורגל מקצועי',
        ],
        ctaLabel: 'בא לי לשמוע עוד',
      },
      {
        id: 'sports',
        formValue: 'sports',
        title: 'יום הולדת/ יום גיבוש ספורטיבי',
        badge: 'תנועה, גיבוש ואתגרים',
        description:
          'חגיגה של תנועה, אנרגיות ואתגרים! מגוון משחקי ספורט, תחרויות קבוצתיות ומשימות מהנות שיגרמו לכולם להשתתף, לצחוק וליהנות.',
        highlights: [
          'מגוון משחקי ספורט, תנועה וקואורדינציה',
          'תחרויות קבוצתיות באווירה חיובית ומעודדת',
          'התאמה אישית לגילאי 5 ומעלה',
        ],
        ctaLabel: 'בא לי לשמוע עוד',
      },
    ],

    // Centralized gallery array — privacy-blurred children's faces (Gal kept clear & sharp)
    gallery: [
      {
        id: 'gal-item-1',
        type: 'image',
        src: 'assets/images/gallery/hagigal1-blurred.jpg',
        thumbSrc: 'assets/images/gallery/hagigal1-blurred.jpg',
        alt: 'רגע מפעילות יום הולדת ספורטיבי וכדורגל של חגיגל — גל המפעיל עם חוגג וגביע',
        caption: 'רגעים מפעילות חגיגל',
        aspect: 'portrait',
        isPlaceholder: false,
      },
      {
        id: 'gal-item-2',
        type: 'image',
        src: 'assets/images/gallery/hagigal2-blurred.jpg',
        thumbSrc: 'assets/images/gallery/hagigal2-blurred.jpg',
        alt: 'רגע מפעילות יום הולדת ספורטיבי וכדורגל של חגיגל — גל המפעיל וחוגג ליד עוגת יום ההולדת',
        caption: 'רגעים מפעילות חגיגל',
        aspect: 'portrait',
        isPlaceholder: false,
      },
      {
        id: 'gal-item-3',
        type: 'image',
        src: 'assets/images/gallery/hagigal3-blurred.jpg',
        thumbSrc: 'assets/images/gallery/hagigal3-blurred.jpg',
        alt: 'רגע מפעילות יום הולדת ספורטיבי וכדורגל של חגיגל — משחקי תנועה עם הילדים על הדשא',
        caption: 'רגעים מפעילות חגיגל',
        aspect: 'portrait',
        isPlaceholder: false,
      },
      {
        id: 'gal-item-4',
        type: 'image',
        src: 'assets/images/gallery/hagigal4-blurred.jpg',
        thumbSrc: 'assets/images/gallery/hagigal4-blurred.jpg',
        alt: 'רגע מפעילות יום הולדת ספורטיבי וכדורגל של חגיגל — גל המפעיל וחוגג עם מדליה וגביע',
        caption: 'רגעים מפעילות חגיגל',
        aspect: 'portrait',
        isPlaceholder: false,
      },
      {
        id: 'gal-item-5',
        type: 'image',
        src: 'assets/images/gallery/hagigal5-blurred.jpg',
        thumbSrc: 'assets/images/gallery/hagigal5-blurred.jpg',
        alt: 'רגע מפעילות יום הולדת ספורטיבי וכדורגל של חגיגל — תמונה קבוצתית שמחה עם גל המפעיל',
        caption: 'רגעים מפעילות חגיגל',
        aspect: 'landscape',
        isPlaceholder: false,
      },
      {
        id: 'gal-item-6',
        type: 'image',
        src: 'assets/images/gallery/hagigal6-blurred.jpg',
        thumbSrc: 'assets/images/gallery/hagigal6-blurred.jpg',
        alt: 'רגע מפעילות יום הולדת ספורטיבי וכדורגל של חגיגל — חלוקת גביעים ליד השער',
        caption: 'רגעים מפעילות חגיגל',
        aspect: 'portrait',
        isPlaceholder: false,
      },
      {
        id: 'gal-item-7',
        type: 'image',
        src: 'assets/images/gallery/hagigal7-blurred.jpg',
        thumbSrc: 'assets/images/gallery/hagigal7-blurred.jpg',
        alt: 'רגע מפעילות יום הולדת ספורטיבי וכדורגל של חגיגל — גל המפעיל עם ילד יום ההולדת',
        caption: 'רגעים מפעילות חגיגל',
        aspect: 'portrait',
        isPlaceholder: false,
      },
      {
        id: 'gal-item-8',
        type: 'image',
        src: 'assets/images/gallery/hagigal8-blurred.jpg',
        thumbSrc: 'assets/images/gallery/hagigal8-blurred.jpg',
        alt: 'רגע מפעילות יום הולדת ספורטיבי וכדורגל של חגיגל — קבוצת ילדים מניפים ידיים עם גל המפעיל',
        caption: 'רגעים מפעילות חגיגל',
        aspect: 'portrait',
        isPlaceholder: false,
      },
      {
        id: 'gal-item-9',
        type: 'image',
        src: 'assets/images/gallery/hagigal9-blurred.jpg',
        thumbSrc: 'assets/images/gallery/hagigal9-blurred.jpg',
        alt: 'רגע מפעילות יום הולדת ספורטיבי וכדורגל של חגיגל — חגיגה ליד שולחן העוגה והמדליות',
        caption: 'רגעים מפעילות חגיגל',
        aspect: 'square',
        isPlaceholder: false,
      },
      {
        id: 'gal-item-10',
        type: 'image',
        src: 'assets/images/gallery/hagigal10-blurred.jpg',
        thumbSrc: 'assets/images/gallery/hagigal10-blurred.jpg',
        alt: 'רגע מפעילות יום הולדת ספורטיבי וכדורגל של חגיגל — גל המפעיל עם חוגג מחזיק גביע',
        caption: 'רגעים מפעילות חגיגל',
        aspect: 'portrait',
        isPlaceholder: false,
      },
      {
        id: 'gal-item-11',
        type: 'image',
        src: 'assets/images/gallery/hagigal11-blurred.jpg',
        thumbSrc: 'assets/images/gallery/hagigal11-blurred.jpg',
        alt: 'רגע מפעילות יום הולדת ספורטיבי וכדורגל של חגיגל — ריצה ומשחק תנועה על הדשא',
        caption: 'רגעים מפעילות חגיגל',
        aspect: 'portrait',
        isPlaceholder: false,
      },
      {
        id: 'gal-item-12',
        type: 'image',
        src: 'assets/images/gallery/hagigal12-blurred.jpg',
        thumbSrc: 'assets/images/gallery/hagigal12-blurred.jpg',
        alt: 'רגע מפעילות יום הולדת ספורטיבי וכדורגל של חגיגל — גל המפעיל מדריך את הילדים במעגל במגרש',
        caption: 'רגעים מפעילות חגיגל',
        aspect: 'landscape',
        isPlaceholder: false,
      },
      {
        id: 'gal-item-13',
        type: 'image',
        src: 'assets/images/gallery/hagigal13-blurred.jpg',
        thumbSrc: 'assets/images/gallery/hagigal13-blurred.jpg',
        alt: 'רגע מפעילות יום הולדת ספורטיבי וכדורגל של חגיגל — הנפת גביעים משותפת עם גל המפעיל',
        caption: 'רגעים מפעילות חגיגל',
        aspect: 'portrait',
        isPlaceholder: false,
      },
    ],

    testimonials: {
      // Genuine mothers' testimonials
      publishMode: 'live', // 'dev-placeholder' | 'live' | 'hidden'
      items: [
        {
          id: 'review-1',
          parentName: 'שירי',
          city: 'קריית מוצקין',
          quote:
            'גל האלוף! תודה רבה רבה על יום ההולדת הכי כיף, מאתגר ושמח שיכול להיות! מעבר למצופה! תודה על הסבלנות והיכולת להחזיק את הבנים בהפעלה כל כך הרבה זמן — זה נדיר, ועל היחס לכל ילד וילד, פשוט וואו! כולם עפו! תודה רבה.',
        },
        {
          id: 'review-2',
          parentName: 'דנה',
          city: 'חיפה',
          quote:
            'רציתי לומר לך תודה רבה רבה! אימרי נהנה ברמות. קיבלנו מלא מחמאות, כל הילדים נהנו מאוד!',
        },
        {
          id: 'review-3',
          parentName: 'הילה',
          city: 'נתניה',
          quote:
            'קודם כל תודה רבה על היום, הילדים נהנו ממש! אנחנו לגמרי ממליצים עליך!',
        },
        {
          id: 'review-4',
          parentName: 'מיכל',
          city: 'כפר סבא',
          quote:
            'גל בוקר טוב, רציתי לומר לך תודה על יום הולדת מושלמת! רום נהנה ברמות מכל רגע ולא הפסיק להגיד שזאת יום ההולדת הכי שווה וכיפית. תודה על תשומת הלב לרום ולכולם מסביב. הילדים המוזמנים שיתפו פעולה והיו בעננים. תודה על פעילות חווייתית ומהנה, נהנינו מכל רגע.',
        },
        {
          id: 'review-5',
          parentName: 'נועה',
          city: 'הרצליה',
          quote:
            'בהזדמנות זו אגיד לך תודה על הפעלה מהממת שזרמת עם הילדים בצורה מדהימה! אוראל ממש נהנה.',
        },
        {
          id: 'review-6',
          parentName: 'עדי',
          city: 'פתח תקווה',
          quote:
            'היי גל, רצינו להגיד לך תודה ענקית! היה ללירוי כל כך כיף, הוא היה בעננים. הפעילות הייתה מעולה ומתאימה כל כך, ואתה היית כל כך נעים וקשוב לילדים והם פשוט היו ממוגנטים אליך! תודה רבה.',
        },
        {
          id: 'review-7',
          parentName: 'רונית',
          city: 'ראשון לציון',
          quote:
            'היה מהמם! פעילות מדהימה לילדים, מאורי נהנה מאוד, כל ההורים אמרו שהיה מקסים ואני רוצה לאחל לך המון בהצלחה בהמשך, אתה עושה עבודת קודש לשמח ילדים בטוחה שניפגש גם שנה הבאה או אצל חברים של מאור אפילו לפני.',
        },
        {
          id: 'review-8',
          parentName: 'קרן',
          city: 'רחובות',
          quote:
            'היי גל, תודה רבה רבה על הפעלה מושלמת, דגש על כל ילד וילדה ברמה שזכרת את השמות כל כך מהר! העצמה לילד יום ההולדת הבן שלי, פעילויות מעשירות, ספורטיביות ומעניינות! שולחת את המספר שלך בקבוצה של ההורים, כל ההורים פרגנו לך!',
        },
        {
          id: 'review-9',
          parentName: 'ליאת',
          city: 'קריית מלאכי',
          quote:
            'גל איזה אלוף אתה! תודה רבה לך על ההפעלה, ליאם ממש נהנה ואמר לי \'אני אוהב את גל\' — אז נראה לי שזה מסכם הכל. יש לך משהו מיוחד עם ילדים וזה ממש כיף לראות מהצד. וכהורה היה לי מאוד כיף לראות איך אתה מדבר בכבוד, באהבה, בכיפיות וברגישות לכל ילד וילד. הילדים מהופנטים ממך. בקיצור אנחנו נהנינו מאוד! תודה רבה רבה!',
        },
      ],
    },
  };

  global.HAGIGAL_CONTENT = HAGIGAL_CONTENT;
})(window);
