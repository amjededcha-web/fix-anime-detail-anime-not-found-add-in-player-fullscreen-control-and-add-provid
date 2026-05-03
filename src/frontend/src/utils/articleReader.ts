// Utility to fetch and extract readable article content from URLs

export async function fetchArticleContent(url: string): Promise<string> {
  try {
    // Use CORS proxy to fetch the article
    const proxyUrl = "https://api.allorigins.win/raw?url=";
    const response = await fetch(proxyUrl + encodeURIComponent(url));

    if (!response.ok) {
      throw new Error("فشل جلب المقال من المصدر");
    }

    const html = await response.text();
    return extractReadableContent(html);
  } catch (error: any) {
    console.error("Article fetch error:", error);
    if (error.message.includes("Failed to fetch")) {
      throw new Error(
        "فشل الاتصال بالمصدر. قد يكون المحتوى محظوراً أو غير متاح.",
      );
    }
    throw new Error(error.message || "حدث خطأ أثناء جلب المقال");
  }
}

function extractReadableContent(html: string): string {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");

  // Remove unwanted elements
  const unwantedSelectors = [
    "script",
    "style",
    "nav",
    "header",
    "footer",
    "aside",
    "iframe",
    "noscript",
    ".advertisement",
    ".ads",
    ".social-share",
    ".comments",
  ];

  for (const selector of unwantedSelectors) {
    for (const el of doc.querySelectorAll(selector)) el.remove();
  }

  // Try to find main content
  let content: HTMLElement | null = null;

  // Try common article selectors
  const contentSelectors = [
    "article",
    '[role="main"]',
    "main",
    ".article-content",
    ".post-content",
    ".entry-content",
    ".content",
  ];

  for (const selector of contentSelectors) {
    content = doc.querySelector(selector);
    if (content?.textContent && content.textContent.trim().length > 200) {
      break;
    }
  }

  // Fallback to body if no article found
  if (
    !content ||
    !content.textContent ||
    content.textContent.trim().length < 200
  ) {
    content = doc.body;
  }

  if (!content) {
    throw new Error("لم يتم العثور على محتوى المقال");
  }

  // Clean up and return HTML
  const cleanedHtml = content.innerHTML
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, "")
    .trim();

  if (!cleanedHtml || cleanedHtml.length < 100) {
    throw new Error("المحتوى المستخرج قصير جداً أو فارغ");
  }

  return cleanedHtml;
}
