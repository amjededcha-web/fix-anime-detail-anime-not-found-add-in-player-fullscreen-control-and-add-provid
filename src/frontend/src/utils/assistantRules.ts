interface Intent {
  keywords: string[];
  response: string;
}

const intents: Intent[] = [
  {
    keywords: ["مرحبا", "السلام", "أهلا", "هلا", "صباح", "مساء"],
    response:
      "مرحباً بك في ZanxAnime! كيف يمكنني مساعدتك اليوم؟ يمكنني الإجابة عن أسئلتك حول الأنمي والحلقات والشخصيات.",
  },
  {
    keywords: ["شكرا", "شكراً", "ممتاز", "رائع"],
    response:
      "العفو! سعيد بمساعدتك. إذا كان لديك أي سؤال آخر، لا تتردد في طرحه.",
  },
  {
    keywords: ["ما هو", "ماهو", "عرف", "اشرح"],
    response:
      "ZanxAnime هو تطبيق لمشاهدة ومتابعة الأنمي. يمكنك تصفح الأنميات، إضافتها للمفضلة، ومتابعة الحلقات الجديدة، واستكشاف الشخصيات.",
  },
  {
    keywords: ["حلقة", "حلقات", "episode"],
    response:
      "يمكنك مشاهدة الحلقات من صفحة تفاصيل الأنمي. اضغط على أي أنمي لعرض قائمة الحلقات المتاحة.",
  },
  {
    keywords: ["مفضلة", "المفضلة", "favorite"],
    response:
      "لإضافة أنمي للمفضلة، اذهب إلى صفحة تفاصيل الأنمي واضغط على أيقونة القلب. يمكنك عرض جميع المفضلات من القائمة الرئيسية.",
  },
  {
    keywords: ["شخصية", "شخصيات", "character", "بطل", "أبطال"],
    response:
      'يمكنك تصفح الشخصيات من قسم "الشخصيات" في القائمة. يمكنك البحث عن شخصيات معينة وإضافتها للمفضلة.',
  },
  {
    keywords: ["بحث", "ابحث", "search"],
    response:
      "استخدم أيقونة البحث في الأعلى للبحث عن أي أنمي أو شخصية بالاسم. يمكنك أيضاً تصفح الأنميات حسب التصنيف.",
  },
  {
    keywords: ["تحميل", "download", "رابط", "link"],
    response:
      "عذراً، لا يمكنني توفير روابط تحميل مباشرة. التطبيق يوفر مصادر خارجية قانونية فقط.",
  },
  {
    keywords: ["قرصنة", "pirate", "مقرصن", "غير قانوني"],
    response:
      "نحن لا ندعم القرصنة أو المحتوى غير القانوني. جميع المصادر المتاحة في التطبيق هي روابط خارجية قانونية.",
  },
  {
    keywords: ["موسم", "مواسم", "season"],
    response:
      'يمكنك تصفح الأنميات حسب الموسم من قسم "جميع المواسم" في القائمة. اختر السنة والموسم لعرض الأنميات المتاحة.',
  },
  {
    keywords: ["جدول", "schedule", "أسبوعي"],
    response:
      "يمكنك عرض جدول الأنميات الأسبوعي من أيقونة التقويم في الأعلى. يعرض الجدول مواعيد عرض الحلقات الجديدة.",
  },
  {
    keywords: ["تقييم", "rating", "نجوم"],
    response:
      "يمكنك تقييم التطبيق من صفحة الإعدادات. تقييمك يساعدنا على تحسين التطبيق.",
  },
  {
    keywords: ["مشكلة", "خطأ", "error", "bug"],
    response:
      "إذا واجهت مشكلة، يمكنك التواصل معنا من صفحة الإعدادات > اتصل بنا. سنكون سعداء بمساعدتك.",
  },
];

export function getAssistantResponse(userMessage: string): string {
  const normalizedMessage = userMessage.toLowerCase().trim();

  // Check for download/piracy requests
  if (
    normalizedMessage.includes("تحميل") ||
    normalizedMessage.includes("download") ||
    normalizedMessage.includes("رابط مباشر") ||
    normalizedMessage.includes("direct link") ||
    normalizedMessage.includes("قرصنة") ||
    normalizedMessage.includes("pirate")
  ) {
    return "عذراً، لا يمكنني توفير روابط تحميل مباشرة أو محتوى محمي بحقوق النشر. التطبيق يوفر مصادر خارجية قانونية فقط للمشاهدة.";
  }

  // Match intents
  for (const intent of intents) {
    for (const keyword of intent.keywords) {
      if (normalizedMessage.includes(keyword)) {
        return intent.response;
      }
    }
  }

  // Default fallback
  return "عذراً، لم أفهم سؤالك. يمكنني مساعدتك في:\n• البحث عن الأنميات والشخصيات\n• إضافة المفضلات\n• متابعة الحلقات\n• تصفح المواسم\n• عرض الجدول الأسبوعي\n\nما الذي تريد معرفته؟";
}

// Safety filter to remove any URLs from responses
export function sanitizeResponse(response: string): string {
  // Remove URLs
  const urlPattern = /(https?:\/\/[^\s]+)/g;
  return response.replace(urlPattern, "[رابط محذوف]");
}
