import * as cheerio from "cheerio";

interface ParsedTelegramMessage {
  date: string;
  text: string;
  image?: string;
}

const TELEGRAM_CHANNEL_URL = "https://t.me/s/KinderLovePlay";

/**
 * Cleans HTML content from a Telegram message element into plain text,
 * preserving line breaks as `\n`.
 */
function cleanMessageText(contentHtml: string): string {
  return (
    contentHtml
      .replace(/<br\s*\/?>/gi, "\n")        // convert <br> to newlines
      .replace(/<[^>]+>/g, "")              // strip remaining HTML tags
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .trim()
  );
}

async function fetchImageAsDataUrl(imageUrl: string): Promise<string | undefined> {
  try {
    const res = await fetch(imageUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      },
    });
    if (!res.ok) return undefined;
    const contentType = res.headers.get("content-type") || "image/jpeg";
    const buffer = Buffer.from(await res.arrayBuffer());
    return `data:${contentType};base64,${buffer.toString("base64")}`;
  } catch {
    return undefined;
  }
}

/**
 * Fetches the latest message from the Telegram channel by live-scraping
 * https://t.me/s/KinderLovePlay.
 */
export async function getLatestTelegramMessage(): Promise<ParsedTelegramMessage | null> {
  try {
    const response = await fetch(TELEGRAM_CHANNEL_URL, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      },
    });

    if (!response.ok) {
      console.error(`Telegram fetch failed: HTTP ${response.status} ${response.statusText}`);
      return null;
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    // Find all message wrappers — the last one is the latest message
    let latestDate = "";
    let latestText = "";
    let latestImage: string | undefined;
    let found = false;

    $(".tgme_widget_message_wrap").each((_index, element) => {
      const $el = $(element);
      const $content = $el.find(".tgme_widget_message_text");

      if ($content.length > 0) {
        const contentHtml = $content.html() || "";
        const textContent = cleanMessageText(contentHtml);

        if (textContent) {
          latestText = textContent;
          latestDate = $el.find("time[datetime]").attr("datetime") || "";
          found = true;

          latestImage = undefined;

          const photoStyle = $el.find(".tgme_widget_message_photo_wrap").attr("style");
          if (photoStyle) {
              const match = photoStyle.match(/background-image:\s*url\(['"]?(.*?)['"]?\)/i);
              if (match && match[1]) {
                latestImage = match[1];
            }
          }
        }
      }
    });

    if (!found) {
      return null;
    }
    const imageDataUrl = latestImage ? await fetchImageAsDataUrl(latestImage) : undefined;
    return {
      date: latestDate,
      text: latestText,
      image: imageDataUrl,
    };
  } catch (error) {
    console.error("Telegram scrape error:", error);
    return null;
  }
}
