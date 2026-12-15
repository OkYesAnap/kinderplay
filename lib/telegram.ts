import fs from "node:fs";
import path from "node:path";

interface RawMessage {
  index: number;
  postId: string | null;
  date: string;
  text: string;
  media?: string[];
  links?: Array<{ href: string; text: string }>;
  replyTo?: string | null;
}

interface TelegramData {
  scrapedAt?: string;
  channel?: string;
  totalMessages?: number;
  messages: RawMessage[];
}

interface ParsedTelegramMessage {
  date: string;
  text: string;
  dateDisplay: string;
}

const TELEGRAM_MESSAGES_PATH = path.join(
  process.cwd(),
  "data",
  "telegram-messages.json",
);

export function getLatestTelegramMessage(): ParsedTelegramMessage | null {
  try {
    const raw = fs.readFileSync(TELEGRAM_MESSAGES_PATH, "utf-8");
    const data: TelegramData = JSON.parse(raw);

    const messages = data?.messages;
    if (!Array.isArray(messages) || messages.length === 0) {
      return null;
    }

    // The latest message is the last item in the array
    const latest = messages[messages.length - 1];

    if (!latest || !latest.date) {
      return null;
    }

    return {
      date: latest.date,
      text: latest.text,
      dateDisplay: latest.date,
    };
  } catch {
    return null;
  }
}
