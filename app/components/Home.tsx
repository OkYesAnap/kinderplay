"use client";

import { useEffect, useState, Fragment, useRef } from "react";
import Image from "next/image";

interface TelegramMessage {
  date: string;
  text: string;
  image: string;
}

/**
 * Splits text by `<br>` tags and `\n` characters, rendering each segment
 * with a `<br>` element between them so all original line breaks are preserved.
 */
function renderTextWithLineBreaks(text: string) {
    const segments = text.split(/<br\s*\/?>/gi).join("\n").split("\n");
    const filtered = segments.filter(
        (segment) =>
            !segment.includes("Twitch") &&
            !segment.includes("Vk") &&
            !segment.includes("YouTube")
    );
    return filtered.map((segment, i) => (
        <Fragment key={i}>
            {segment}
            {i < filtered.length - 1 && <br />}
        </Fragment>
    ));
}

/**
 * Returns today's UTC date as `{ day, month }` (1-based month).
 */
function getDayAndMothUTC(date = new Date()) {
    return {
        day: date.getUTCDate(),
        month: date.getUTCMonth() + 1,
        year: date.getUTCFullYear(),
        hour: date.getUTCHours(),
        minute: date.getUTCMinutes(),
    };
}

/**
 * Checks whether the message date string matches today's UTC day/month.
 * Supports both `DD.MM.YYYY` and ISO datetime formats.
 */
function isSameDayAsTodayUTC(dateStr: string): boolean {
    const today = getDayAndMothUTC();
    const parsed = getDayAndMothUTC(new Date(dateStr));
    return parsed.day === today.day && parsed.month === today.month;
}

/**
 * Formats a date string as `DD.MM` for display.
 * Supports both `DD.MM.YYYY` and ISO datetime formats.
 */
function formatDateDDMM(dateStr: string): string {

    const parsed = new Date(dateStr);
    if (!isNaN(parsed.getTime())) {
        // Convert to Moscow time (GMT+3) by shifting the timestamp before reading UTC parts
        const moscowDate = new Date(parsed.getTime() + 3 * 60 * 60 * 1000);
        const date = getDayAndMothUTC(moscowDate);
        return `${date.day}.${date.month}.${date.year} - ${date.hour}:${date.minute < 10 ? `0${date.minute}` : date.minute} МСК`;
    }
    return "";
}

/**
 * Background fade timing constants (ms)
 */
const BG_FADE_DELAY    = 500;   // wait before starting fade-out
const BG_FADE_DURATION = 4000;  // 4 sec fade-out

export default function Home() {
    const [telegramMsg, setTelegramMsg] = useState<TelegramMessage | null>(null);
    const [loading, setLoading] = useState(true);
    const [bgOpacity, setBgOpacity] = useState(0);          // 1 → 0 during fade-out
    const [currentImage, setCurrentImage] = useState<string | null>(null);
    const fadeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        fetch("/api/telegram-message")
            .then((res) => res.json())
            .then((data) => {
                if (data && data.text !== undefined) {
                    setTelegramMsg(data);
                    // When a new image arrives, show it fully then fade out
                    if (data.image) {
                        // Cancel any previous fade so we can restart
                        if (fadeTimeoutRef.current) {
                            clearTimeout(fadeTimeoutRef.current);
                        }
                        setCurrentImage(data.image);
                        setBgOpacity(0);

                        // Start fade-out after a short delay
                        fadeTimeoutRef.current = setTimeout(() => {
                            setBgOpacity(1);
                        }, BG_FADE_DELAY);
                    }
                }
            })
            .catch(() => {
                // silently ignore — card stays hidden
            })
            .finally(() => {
                setLoading(false);
            });
    }, []);

    // Cleanup timeout on unmount
    useEffect(() => {
        return () => {
            if (fadeTimeoutRef.current) clearTimeout(fadeTimeoutRef.current);
        };
    }, []);

    const hasMessage = (telegramMsg && telegramMsg.text !== undefined) && isSameDayAsTodayUTC(telegramMsg.date);

    return (
        <section
            id="home"
            className={`min-h-screen relative flex items-center justify-center snap-start transition-[align-items] duration-500 ease-in-out overflow-hidden`}
            style={{
                backgroundImage: `url(/images/main-bg-2027.jpg)`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                backgroundRepeat: "no-repeat",
            }}
        >
            {/* Telegram image overlay — fades from opacity 1 → 0 */}
            {hasMessage && currentImage && (
                <div
                    className="absolute inset-0 bg-cover bg-center bg-no-repeat will-change-opacity"
                    style={{
                        backgroundImage: `url(${currentImage})`,
                        opacity: bgOpacity,
                        transition: `opacity ${BG_FADE_DURATION}ms ease-in-out`,
                        zIndex: 1,
                    }}
                />
            )}

            {/* overlay gradient */}
            {/*<div className="absolute inset-0 bg-linear-to-tl from-emerald-500/60 to-teal-400/10" style={{ zIndex: 2 }} />*/}

            <div className="relative z-10 text-center px-4 w-full select-none">
                {/* Telegram announcement — text only */}
                {/* Always render to reserve layout space; hide content while loading */}
                <div
                    className={`announcement-container mb-2 max-w-4xl mx-auto ${hasMessage ? 'open' : ''}`}
                >
                            {/* Show date only for today's messages */}
                            <p
                                className="text-white pt-2 text-lg sm:text-4xl mb-2 font-semibold text-fade-in text-shadow-[0_0_12px_rgb(0_0_0/1),0_0_25px_rgb(0_0_0/1)]"
                            >
                                {telegramMsg && formatDateDDMM(telegramMsg.date)}
                            </p>
                            <p
                                className="text-white text-lg sm:text-2xl leading-relaxed font-bold text-fade-in text-shadow-[0_0_12px_rgb(0_0_0/1),0_0_25px_rgb(0_0_0/1)]"
                            >
                                <span key={telegramMsg && telegramMsg.text}>
                                    {telegramMsg && renderTextWithLineBreaks(telegramMsg.text)}
                                </span>
                            </p>
                </div>

                {/* When loading: reserve space so h1 doesn't jump */}
                {!hasMessage && !loading && (
                    <div className="mb-2 max-w-4xl mx-auto h-px" />
                )}

                {/* Branding */}
                <h1
                    className="text-4xl sm:text-6xl md:text-7xl font-extrabold text-white mb-4 tracking-tight animate-fade-in"
                    style={{
                        textShadow:
                            "0 0 10px #000000cc, 0 0 20px #000000b3, 0 0 40px #00000099, 0 0 70px #00000080, 0 0 100px #00000066, 0 6px 12px #000000b3, 0 10px 30px #00000073",
                    }}
                >
                    KinderPlay
                </h1>
                <p
                    className="text-white text-xl sm:text-2xl md:text-3xl leading-relaxed font-bold mb-10 animate-fade-in"
                    style={{
                        textShadow:
                            "0 0 8px #000000e6, 0 0 16px #000000b3, 0 0 30px #0000008c, 0 0 50px #00000059, 0 4px 8px #00000080, 0 8px 20px #00000059",
                    }}
                >
                </p>

                {/* Streaming service links */}
                <div className="grid grid-cols-2 gap-2 sm:gap-3 md:gap-4 sm:flex sm:justify-center animate-fade-in">
                    <a
                        href="https://t.me/KinderLovePlay"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex items-center gap-1.5 sm:gap-2 md:gap-3 px-2 sm:px-4 md:px-8 lg:px-10 py-1.5 sm:py-2.5 md:py-4 lg:py-5 rounded-full bg-blue-700/80 backdrop-blur text-white text-[10px] sm:text-xs md:text-lg lg:text-xl font-semibold hover:bg-blue-500 transition-all active:scale-95"
                        style={{
                            boxShadow:
                                "0 0 20px #000000cc, 0 0 40px #00000080, 0 0 60px #0000004c, 0 10px 25px #00000080, inset 0 1px 0 #ffffff33",
                        }}
                    >
                        <Image src="/logo/Telegram_logo.svg" alt="VK Play" width={18} height={18} className="sm:w-[22px] sm:h-[22px] md:w-[35px] md:h-[35px]" />
                        Telegram
                    </a>
                    <a
                        href="https://www.twitch.tv/kinderplaay"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex items-center gap-1.5 sm:gap-2 md:gap-3 px-2 sm:px-4 md:px-8 lg:px-10 py-1.5 sm:py-2.5 md:py-4 lg:py-5 rounded-full bg-purple-700/80 backdrop-blur text-white text-[10px] sm:text-xs md:text-lg lg:text-xl font-semibold hover:bg-purple-600 transition-all active:scale-95"
                        style={{
                            boxShadow:
                                "0 0 20px #000000cc, 0 0 40px #00000080, 0 0 60px #0000004c, 0 10px 25px #00000080, inset 0 1px 0 #ffffff33",
                        }}
                    >
                        <Image src="/logo/Twitch_logo.svg" alt="Twitch" width={18} height={18} className="sm:w-[22px] sm:h-[22px] md:w-[35px] md:h-[35px]" />
                        Twitch
                    </a>

                    <a
                        href="https://www.youtube.com/@KinderPlay"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex items-center gap-1.5 sm:gap-2 md:gap-3 px-2 sm:px-4 md:px-8 lg:px-10 py-1.5 sm:py-2.5 md:py-4 lg:py-5 rounded-full bg-red-600/80 backdrop-blur text-white text-[10px] sm:text-xs md:text-lg lg:text-xl font-semibold hover:bg-red-600 transition-all active:scale-95"
                        style={{
                            boxShadow:
                                "0 0 20px #000000cc, 0 0 40px #00000080, 0 0 60px #0000004c, 0 10px 25px #00000080, inset 0 1px 0 #ffffff33",
                        }}
                    >
                        <Image src="/logo/YouTube_logo.svg" alt="YouTube" width={20} height={20} className="sm:w-[24px] sm:h-[24px] md:w-[40px] md:h-[40px]" />
                        YouTube
                    </a>

                    <a
                        href="https://vkplay.live/kinderplay"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex items-center gap-1.5 sm:gap-2 md:gap-3 px-2 sm:px-4 md:px-8 lg:px-10 py-1.5 sm:py-2.5 md:py-4 lg:py-5 rounded-full bg-blue-700/80 backdrop-blur text-white text-[10px] sm:text-xs md:text-lg lg:text-xl font-semibold hover:bg-blue-500 transition-all active:scale-95"
                        style={{
                            boxShadow:
                                "0 0 20px #000000cc, 0 0 40px #00000080, 0 0 60px #0000004c, 0 10px 25px #00000080, inset 0 1px 0 #ffffff33",
                        }}
                    >
                        <Image src="/logo/VK_Play_logo.svg" alt="VK Play" width={18} height={18} className="sm:w-[22px] sm:h-[22px] md:w-[35px] md:h-[35px]" />
                        VK Play
                    </a>
                </div>
            </div>
        </section>
    );
}
