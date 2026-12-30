/* Lilac Boutique (ليلاك بوتيك) — Product Catalog & Boutique Data */

window.LILAC_DATA = {
  brand: {
    name: "ليلاك بوتيك",
    tagline: "أناقتكِ في كل تفصيل",
    whatsapp: "967770000000",
    phoneDisplay: "+967 770 000 000",
    freeShippingSar: 250,
    shippingFeeSar: 20,
    giftWrapFeeSar: 12,
    rates: {
      SAR: { symbol: "ر.س", label: "ريال سعودي", factor: 1, decimals: 0 },
      YER: { symbol: "ر.ي", label: "ريال يمني", factor: 140, decimals: 0 },
      USD: { symbol: "$", label: "دولار أمريكي", factor: 0.2667, decimals: 1 }
    }
  },

  categories: [
    { id: "all", label: "الكل", image: "./assets/images/hero-banner.jpg" },
    { id: "perfumes", label: "عطور", image: "./assets/images/prod-perfume.jpg" },
    { id: "skincare", label: "عناية بالبشرة", image: "./assets/images/prod-serum.jpg" },
    { id: "makeup", label: "تجميل", image: "./assets/images/prod-palette.jpg" },
    { id: "abayas", label: "عبايات", image: "./assets/images/prod-abaya-lilac.jpg" },
    { id: "accessories", label: "إكسسوارات وحقائب", image: "./assets/images/prod-bag.jpg" }
  ],

  products: [
    {
      id: "perfume-lilac",
      title: "عطر همس الليلاك أو دو بارفان",
      subtitle: "ثبات فاخر حتى 12 ساعة",
      category: "perfumes",
      priceSar: 210,
      oldPriceSar: 245,
      rating: 4.9,
      reviewsCount: 84,
      badge: "الأكثر مبيعاً",
      badgeType: "sale",
      stock: 14,
      image: "./assets/images/prod-perfume.jpg",
      tags: ["perfume", "fragrance", "edp", "lilac", "عطر", "برفان", "مسك", "لافندر", "زهور", "هدية"],
      notes: ["زهر الليلاك", "فانيلا ناعمة", "مسك أبيض", "كمثرى"],
      optionLabel: "الحجم",
      options: [
        { label: "50 مل", deltaSar: -45 },
        { label: "100 مل", deltaSar: 0 }
      ],
      pairWith: "mist-lavender",
      description: "تركيبة أنثوية هادئة تفتتح بنسمات الكمثرى وزهر الليلاك، وتستقر على قاعدة دافئة من المسك الأبيض والفانيلا المخملية. مثالي للاستخدام اليومي والمناسبات الخاصة."
    },
    {
      id: "mist-lavender",
      title: "معطّر شعر وجسم ندى اللافندر",
      subtitle: "ترطيب خفيف بدون كحول قاسٍ",
      category: "perfumes",
      priceSar: 85,
      oldPriceSar: null,
      rating: 4.8,
      reviewsCount: 52,
      badge: "جديد",
      badgeType: "new",
      stock: 22,
      image: "./assets/images/prod-mist.jpg",
      tags: ["mist", "hair", "body", "spray", "lavender", "معطر", "شعر", "جسم", "لافندر", "رذاذ"],
      notes: ["لافندر فرنسي", "ألوفيرا", "ياسمين أبيض"],
      optionLabel: "الحجم",
      options: [
        { label: "100 مل", deltaSar: -20 },
        { label: "150 مل", deltaSar: 0 }
      ],
      pairWith: "perfume-lilac",
      description: "رذاذ حريري يمنح شعركِ وبشرتكِ انتعاشاً ناعماً يدوم لساعات برائحة اللافندر والياسمين، مع خلاصة الألوفيرا للحفاظ على نعومة الشعر."
    },
    {
      id: "serum-pearl",
      title: "سيروم إشراقة اللؤلؤ بالنياسيناميد",
      subtitle: "توحيد لون البشرة وإضاءة فورية",
      category: "skincare",
      priceSar: 135,
      oldPriceSar: 160,
      rating: 4.9,
      reviewsCount: 119,
      badge: "خصم 15%",
      badgeType: "sale",
      stock: 9,
      image: "./assets/images/prod-serum.jpg",
      tags: ["serum", "skincare", "niacinamide", "glow", "سيروم", "بشرة", "نضارة", "تفتيح", "ترطيب", "لؤلؤ"],
      notes: ["نياسيناميد 10%", "هيالورونيك", "خلاصة اللؤلؤ"],
      optionLabel: "الحجم",
      options: [
        { label: "30 مل", deltaSar: 0 },
        { label: "50 مل", deltaSar: 45 }
      ],
      pairWith: "cream-lavender",
      description: "سيروم خفيف سريع الامتصاص غني بحبيبات اللؤلؤ الدقيقة والنياسيناميد لتقليص المسام ومنح البشرة إشراقة صحية وملمساً ناعماً كالحرير."
    },
    {
      id: "cream-lavender",
      title: "كريم مخملي ليلي بخلاصة اللافندر",
      subtitle: "ترميم وتهدئة عميقة أثناء النوم",
      category: "skincare",
      priceSar: 115,
      oldPriceSar: null,
      rating: 4.8,
      reviewsCount: 63,
      badge: "موصى به",
      badgeType: "new",
      stock: 16,
      image: "./assets/images/prod-cream.jpg",
      tags: ["cream", "moisturizer", "night", "skincare", "كريم", "مرطب", "ليلي", "بشرة", "لافندر", "عناية"],
      notes: ["سيراميد", "لافندر مهدّئ", "زبدة الشيا"],
      optionLabel: "الحجم",
      options: [
        { label: "50 مل", deltaSar: 0 },
        { label: "100 مل", deltaSar: 60 }
      ],
      pairWith: "serum-pearl",
      description: "تركيبة مخملية غنية بالسيراميد ومهدّئات اللافندر الطبيعية، تعيد للبشرة مرونتها ورطوبتها طوال الليل لتستيقظي ببشرة مرتاحة ومشرقة."
    },
    {
      id: "lipstick-mauve",
      title: "أحمر شفاه مخملي مطفي",
      subtitle: "لون غني دون جفاف طوال اليوم",
      category: "makeup",
      priceSar: 68,
      oldPriceSar: 82,
      rating: 4.9,
      reviewsCount: 97,
      badge: "الأكثر مبيعاً",
      badgeType: "sale",
      stock: 30,
      image: "./assets/images/prod-lipstick.jpg",
      tags: ["lipstick", "makeup", "matte", "mauve", "روج", "مكياج", "شفاه", "موف", "وردي", "تجميل"],
      notes: ["فيتامين E", "زيت اللوز", "لمسة مخملية"],
      optionLabel: "الدرجة",
      options: [
        { label: "موف ناعم", color: "#B87E91", deltaSar: 0 },
        { label: "وردي لؤلؤي", color: "#DFA7B7", deltaSar: 0 },
        { label: "نود خوخي", color: "#D69E8E", deltaSar: 0 },
        { label: "توتي هادئ", color: "#8F4F6D", deltaSar: 0 }
      ],
      pairWith: "palette-garden",
      description: "أحمر شفاه بقوام كريمي يتحوّل إلى مطفي مخملي ناعم، ينساب بسلاسة بفضل فيتامين E ويحافظ على ترطيب الشفاه دون تكتل."
    },
    {
      id: "palette-garden",
      title: "باليت ظلال عيون حديقة الليلاك",
      subtitle: "9 درجات مات وشيمر قابلة للدمج",
      category: "makeup",
      priceSar: 129,
      oldPriceSar: 155,
      rating: 4.9,
      reviewsCount: 71,
      badge: "إصدار خاص",
      badgeType: "luxury",
      stock: 11,
      image: "./assets/images/prod-palette.jpg",
      tags: ["eyeshadow", "palette", "makeup", "lilac", "باليت", "ظلال", "مكياج", "عيون", "ليلاك", "شيمر"],
      notes: ["9 درجات متناغمة", "مرآة مدمجة", "صبغة عالية"],
      optionLabel: "الإصدار",
      options: [
        { label: "درجات الليلاك واللؤلؤ", color: "#C9B6E4", deltaSar: 0 },
        { label: "درجات الموف الدافئ", color: "#B894A8", deltaSar: 0 }
      ],
      pairWith: "brushes-pearl",
      description: "توليفة رومانسية من درجات اللؤلؤي اللامع، الشامبين، الليلاك الباستيل والموف المخملي. تنسجم بسهولة لإطلالة نهارية ناعمة أو سهرة راقية."
    },
    {
      id: "brushes-pearl",
      title: "طقم فرش مكياج لؤلؤي ناعم (7 قطع)",
      subtitle: "مع حامل سيراميك مضلّع أنيق",
      category: "makeup",
      priceSar: 145,
      oldPriceSar: null,
      rating: 4.7,
      reviewsCount: 44,
      badge: "جديد",
      badgeType: "new",
      stock: 8,
      image: "./assets/images/prod-brushes.jpg",
      tags: ["brushes", "makeup", "tools", "pearl", "فرش", "مكياج", "أدوات", "تجميل", "حامل", "طقم"],
      notes: ["شعيرات نباتية فائقة النعومة", "حامل سيراميك", "مقابض لافندر"],
      optionLabel: "اللون",
      options: [
        { label: "لافندر × لؤلؤي", color: "#C7B2E2", deltaSar: 0 },
        { label: "أبيض عاجي × ذهبي", color: "#EFE8DC", deltaSar: 0 }
      ],
      pairWith: "palette-garden",
      description: "مجموعة متكاملة من 7 فرش عالية الكثافة لتوزيع البودرة والظلال والهايلايتر باحترافية، تأتي داخل كوب سيراميك فاخر يزيّن طاولة تسريحتكِ."
    },
    {
      id: "abaya-lilac",
      title: "عباية كريب حرير ليلاك باللؤلؤ",
      subtitle: "تطريز لؤلؤ ناعم على الأكمام + طرحة مطابقة",
      category: "abayas",
      priceSar: 295,
      oldPriceSar: 340,
      rating: 5.0,
      reviewsCount: 68,
      badge: "تصميم حصري",
      badgeType: "luxury",
      stock: 5,
      image: "./assets/images/prod-abaya-lilac.jpg",
      tags: ["abaya", "dress", "modest", "lilac", "pearl", "عباية", "عبايات", "حرير", "كريب", "لؤلؤ", "مناسبات"],
      notes: ["كريب حرير بارد", "شامل الطرحة", "تطريز يدوي"],
      optionLabel: "المقاس",
      options: [
        { label: "52", deltaSar: 0 },
        { label: "54", deltaSar: 0 },
        { label: "56", deltaSar: 0 },
        { label: "58", deltaSar: 0 },
        { label: "60", deltaSar: 0 }
      ],
      pairWith: "bag-lavender",
      description: "عباية فاخرة من الكريب الحريري الانسيابي بلون الليلاك الهادئ، مزدانة بخرز لؤلؤ ناعم على أطراف الأكمام الواسعة مع طرحة شيفون مطابقة."
    },
    {
      id: "abaya-pearl",
      title: "عباية كتان وحرير عاجية مطرّزة",
      subtitle: "تطريز زهور اللافندر الرقيق على الياقة والأكمام",
      category: "abayas",
      priceSar: 320,
      oldPriceSar: null,
      rating: 4.9,
      reviewsCount: 39,
      badge: "وصل حديثاً",
      badgeType: "new",
      stock: 3,
      image: "./assets/images/prod-abaya-pearl.jpg",
      tags: ["abaya", "linen", "ivory", "embroidery", "عباية", "كتان", "مطرزة", "عاجي", "بيج", "عيد", "سهرة"],
      notes: ["كتان حرير فاخر", "تطريز زهور ليلاك", "بقي 3 قطع"],
      optionLabel: "المقاس",
      options: [
        { label: "52", deltaSar: 0 },
        { label: "54", deltaSar: 0 },
        { label: "56", deltaSar: 0 },
        { label: "58", deltaSar: 0 }
      ],
      pairWith: "jewelry-pearl",
      description: "إطلالة نهارية راقية تجمع بين فخامة الكتان الحريري العاجي ودقة التطريز النباتي بألوان اللافندر، مثالية للزيارات الصباحية والمناسبات الهادئة."
    },
    {
      id: "jewelry-pearl",
      title: "طقم سلسال وأقراط لؤلؤ طبيعي وأماثيست",
      subtitle: "فضة عيار 925 مع علبة مخملية للإهداء",
      category: "accessories",
      priceSar: 175,
      oldPriceSar: 210,
      rating: 4.9,
      reviewsCount: 58,
      badge: "هدية مثالية",
      badgeType: "luxury",
      stock: 10,
      image: "./assets/images/prod-jewelry.jpg",
      tags: ["jewelry", "necklace", "earrings", "pearl", "silver", "سلسال", "أقراط", "لؤلؤ", "فضة", "اكسسوارات", "هدية"],
      notes: ["فضة 925", "لؤلؤ مياه عذبة", "حجر أماثيست طبيعي"],
      optionLabel: "طول السلسلة",
      options: [
        { label: "40 سم (تشوكر)", deltaSar: 0 },
        { label: "45 سم (كلاسيك)", deltaSar: 0 }
      ],
      pairWith: "abaya-pearl",
      description: "تصميم ناعم وخالد يجمع بين بريق لؤلؤ المياه العذبة ولمسة ساحرة من حجر الأماثيست الليلكي الصغير، مصاغ من الفضة الخالصة المقاومة لتغيّر اللون."
    },
    {
      id: "bag-lavender",
      title: "حقيبة يد بيرل بجلد لافندر ناعم",
      subtitle: "سلسلة ذهبية قابلة للفصل وتقسيم داخلي ذكي",
      category: "accessories",
      priceSar: 240,
      oldPriceSar: 280,
      rating: 4.8,
      reviewsCount: 47,
      badge: "خصم 14%",
      badgeType: "sale",
      stock: 7,
      image: "./assets/images/prod-bag.jpg",
      tags: ["bag", "handbag", "crossbody", "lavender", "حقيبة", "شنطة", "جلد", "لافندر", "ميني", "اكسسوارات"],
      notes: ["جلد فاخر ناعم", "سلسلة ذهبية مطفية", "جيب داخلي مخملي"],
      optionLabel: "اللون",
      options: [
        { label: "لافندر باستيل", color: "#C8B3D8", deltaSar: 0 },
        { label: "لؤلؤي أبيض", color: "#F4F0F7", deltaSar: 0 }
      ],
      pairWith: "abaya-lilac",
      description: "حقيبة ميني أنيقة بهيكل متماسك وملمس ناعم، بقفل معدني بلمسة ذهبية مطفية تتناغم مع العبايات والإطلالات العصرية في كل وقت."
    }
  ],

  bundles: [
    {
      id: "bundle-glow",
      title: "باقة الإشراقة اللؤلؤية",
      subtitle: "سيروم اللؤلؤ + كريم الليل باللافندر",
      discountPct: 18,
      itemIds: ["serum-pearl", "cream-lavender"],
      thumbs: ["./assets/images/prod-serum.jpg", "./assets/images/prod-cream.jpg"]
    },
    {
      id: "bundle-evening",
      title: "باقة السهرة الناعمة",
      subtitle: "عطر همس الليلاك + حقيبة بيرل",
      discountPct: 15,
      itemIds: ["perfume-lilac", "bag-lavender"],
      thumbs: ["./assets/images/prod-perfume.jpg", "./assets/images/prod-bag.jpg"]
    },
    {
      id: "bundle-makeup",
      title: "باقة المكياج المخملي",
      subtitle: "باليت الليلاك + روج موف + طقم الفرش",
      discountPct: 20,
      itemIds: ["palette-garden", "lipstick-mauve", "brushes-pearl"],
      thumbs: ["./assets/images/prod-palette.jpg", "./assets/images/prod-lipstick.jpg", "./assets/images/prod-brushes.jpg"]
    }
  ],

  coupons: {
    LILAC10: { pct: 10, minSar: 0, label: "خصم 10% على جميع المنتجات" },
    FIRST15: { pct: 15, minSar: 100, label: "خصم 15% للطلبات فوق 100 ر.س" },
    GIFT20: { pct: 20, minSar: 300, label: "خصم 20% للطلبات فوق 300 ر.س" }
  },

  initialReviews: {
    "perfume-lilac": [
      { author: "سارة م.", rating: 5, text: "ريحته هادية وأنثوية جداً وتثبت على العباية لثاني يوم!", date: "قبل يومين" },
      { author: "ريم ع.", rating: 5, text: "التغليف لوحده يجنن وكأنه هدية فاخرة.", date: "قبل أسبوع" }
    ],
    "abaya-lilac": [
      { author: "نورة ح.", rating: 5, text: "القماش بارد وانسيابي وتطريز اللؤلؤ أرقى من الصور.", date: "قبل 3 أيام" }
    ],
    "serum-pearl": [
      { author: "شهد خ.", rating: 5, text: "أعطاني نضارة من أول أسبوع وما يترك طبقة دهنية أبداً.", date: "قبل 5 أيام" }
    ]
  },

  notifications: [
    { id: "n1", title: "كود خصم خاص لكِ 💜", text: "استخدمي الكود LILAC10 واحصلي على خصم 10% فوري على حقيبتكِ.", time: "اليوم" },
    { id: "n2", title: "وصلت تشكيلة العبايات الجديدة", text: "اكتشفي عبايات الكريب والكتان المطرّزة بألوان الليلاك واللؤلؤي.", time: "أمس" },
    { id: "n3", title: "تغليف هدايا فاخر وشحن مجاني", text: "التوصيل مجاني لجميع الطلبات بقيمة 250 ر.س فأكثر.", time: "قبل يومين" }
  ],

  sampleOrders: [
    {
      id: "LB-1001",
      date: "2026-12-28",
      statusIndex: 2,
      statusLabel: "خرج مع المندوبة",
      isSample: true,
      customer: "طلب تجريبي (نموذج تتبع)",
      payment: "الدفع عند الاستلام",
      totalSar: 295,
      items: [
        { title: "عطر همس الليلاك أو دو بارفان (100 مل)", qty: 1, priceSar: 210 },
        { title: "معطّر شعر وجسم ندى اللافندر (150 مل)", qty: 1, priceSar: 85 }
      ]
    }
  ]
};
