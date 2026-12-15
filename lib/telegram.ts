import * as cheerio from "cheerio";

interface ParsedTelegramMessage {
  date: string;
  text: string;
  dateDisplay: string;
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
    let found = false;

    $(".tgme_widget_message_wrap").each((_index, element) => {
      const $el = $(element);

      const serviceDate = $el
          .find(".tgme_widget_message_service_date")
          .first()
          .text()
          .trim();

      if (serviceDate) {
        latestDate = serviceDate;
      }

      const $content = $el.find(".tgme_widget_message_text");
      if ($content.length > 0) {
        const contentHtml = $content.html() || "";
        const textContent = cleanMessageText(contentHtml);

        if (textContent) {
          latestText = textContent;
          found = true;

          const timeAttr = $el.find(".tgme_widget_message_footer time").attr("datetime");
          if (!serviceDate && !latestDate && timeAttr) {
            latestDate = timeAttr;
          }
        }
      }
    });

    if (!found) {
      return null;
    }

    return {
      date: latestDate,
      text: latestText,
      dateDisplay: latestDate,
    };
  } catch (error) {
    console.error("Telegram scrape error:", error);
    return null;
  }
}
