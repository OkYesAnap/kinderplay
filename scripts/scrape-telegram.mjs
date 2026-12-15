/**
 * Scrapes Telegram channel https://t.me/s/KinderLovePlay
 * Extracts all .tgme_widget_message_wrap elements into a parsed array
 * Saves the result to data/telegram-messages.json for the app to consume
 */

import cheerio from "cheerio";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const TARGET_URL = "https://t.me/s/KinderLovePlay";
const OUTPUT_FILE = path.join(__dirname, "..", "data", "telegram-messages.json");

async function scrapeTelegramChannel() {
  console.log(`Fetching ${TARGET_URL}...`);

  const response = await fetch(TARGET_URL, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    },
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }

  const html = await response.text();
  console.log(`Fetched ${html.length} bytes of HTML.`);

  const $ = cheerio.load(html);
  const messages = [];

  $(".tgme_widget_message_wrap").each((index, element) => {
    const $el = $(element);

    // Extract message date/time
    const dateText = $el
      .find(".tgme_widget_message_date")
      .first()
      .text()
      .trim();

    // Extract message content (text) — preserve <br> line breaks
    const $content = $el.find(".tgme_widget_message_text");
    const contentHtml = $content.html() || "";
    // Convert <br> tags to \n so line breaks survive JSON serialisation
    const textContent = contentHtml
        .replace(/<br\s*\/?>/gi, "\n")
        .replace(/<[^>]+>/g, "")   // strip remaining HTML tags
        .replace(/&nbsp;/g, " ")
        .replace(/&amp;/g, "&")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .trim();

    // Extract media (images/videos)
    const mediaUrls = [];
    $el
      .find(
        ".tgme_widget_message_photo_wrap img, .tgme_widget_message_video img, .tgme_widget_message_voice, .tgme_widget_message_poll"
      )
      .each((_, mediaEl) => {
        const $media = $(mediaEl);
        const src =
          $media.attr("src") || $media.attr("data-src") || $media.attr("href");
        if (src) {
          mediaUrls.push(src);
        }
      });

    // Extract links
    const links = [];
    $el
      .find("a")
      .each((_, aEl) => {
        const $a = $(aEl);
        const href = $a.attr("href");
        const linkText = $a.text().trim();
        if (href) {
          links.push({ href, text: linkText });
        }
      });

    // Extract reply info if present
    const replyText = $el
      .find(".tgme_widget_message_text .message")
      .first()
      .text()
      .trim();

    // Extract message ID from data-post attribute
    const postId = $el.attr("data-post");

    messages.push({
      index,
      postId: postId ? parseInt(postId, 10) : null,
      date: dateText,
      text: textContent,
      media: mediaUrls,
      links,
      replyTo: replyText || null,
    });
  });

  console.log(`\nFound ${messages.length} messages.`);
  console.log("=".repeat(80));
  console.log(JSON.stringify(messages, null, 2));

  // Save to JSON file for the app to consume
  const dataDir = path.dirname(OUTPUT_FILE);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  const output = {
    scrapedAt: new Date().toISOString(),
    channel: TARGET_URL,
    totalMessages: messages.length,
    messages,
  };

  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(output, null, 2), "utf-8");
  console.log(`\nSaved to ${OUTPUT_FILE}`);

  return messages;
}

scrapeTelegramChannel().catch((error) => {
  console.error("Scraping failed:", error.message);
  process.exit(1);
});
