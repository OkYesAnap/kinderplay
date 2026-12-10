import Image from "next/image";

export default function Home() {
    return (
        <section
            id="home"
            className="min-h-screen relative flex items-center justify-center snap-start"
            style={{
                backgroundImage: `url(/images/main-bg.jpg)`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                backgroundRepeat: "no-repeat",
            }}
        >
            {/* overlay gradient */}
            <div className="absolute inset-0 bg-gradient-to-tl from-emerald-500/60 to-teal-400/10"/>

            <div className="relative z-10 text-center px-6 max-w-3xl z-9999">
                {/* Branding */}
                <h1
                    className="text-6xl md:text-7xl font-extrabold text-white mb-4 tracking-tight"
                    style={{
                        textShadow:
                            "0 0 10px #a855f7, 0 0 20px #a855f7f2, 0 0 40px #a855f7cc, 0 0 70px #ec4899a6, 0 0 100px #ec489973, 0 6px 12px #000000b3, 0 10px 30px #00000073",
                    }}
                >
                    KinderPlay
                </h1>
                <p
                    className="text-xl md:text-2xl text-white/90 mb-10"
                    style={{
                        textShadow:
                            "0 0 8px #a855f7e6, 0 0 16px #a855f7b3, 0 0 30px #ec48998c, 0 0 50px #ec489959, 0 4px 8px #00000080, 0 8px 20px #00000059",
                    }}
                >
                    Смотри меня на любимой платформе.
                </p>

                {/* Streaming service links */}
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <a
                        href="https://www.twitch.tv/kinderplaay"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex items-center gap-3 px-8 py-4 rounded-full bg-purple-700/80 backdrop-blur text-white text-lg font-semibold hover:bg-purple-600 transition-all active:scale-95"
                        style={{
                            boxShadow:
                                "0 0 20px #9333eacc, 0 0 40px #9333ea80, 0 0 60px #9333ea4c, 0 10px 25px #00000080, inset 0 1px 0 #ffffff33",
                            textShadow:
                                "0 0 8px #9333eacc, 0 2px 4px #00000080",
                        }}
                    >
                        <Image src="/logo/Twitch_logo.svg" alt="Twitch" width={35} height={35}/>
                        Twitch
                    </a>

                    <a
                        href="https://www.youtube.com/@KinderPlay"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex items-center gap-3 px-8 py-4 rounded-full bg-red-600/80 backdrop-blur text-white text-lg font-semibold hover:bg-red-600 transition-all active:scale-95"
                        style={{
                            boxShadow:
                                "0 0 20px #dc2626cc, 0 0 40px #dc262680, 0 0 60px #dc26264c, 0 10px 25px #00000080, inset 0 1px 0 #ffffff33",
                            textShadow:
                                "0 0 8px #dc2626cc, 0 2px 4px #00000080",
                        }}
                    >
                        <Image src="/logo/YouTube_logo.svg" alt="YouTube" width={40} height={40}/>
                        YouTube
                    </a>

                    <a
                        href="https://vkplay.live/kinderplay"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex items-center gap-3 px-8 py-4 rounded-full bg-blue-700/80 backdrop-blur text-white text-lg font-semibold hover:bg-blue-500 transition-all active:scale-95"
                        style={{
                            boxShadow:
                                "0 0 20px #0077ffcc, 0 0 40px #0077ff80, 0 0 60px #0077ff4c, 0 10px 25px #00000080, inset 0 1px 0 #ffffff33",
                            textShadow:
                                "0 0 8px #0077ffcc, 0 2px 4px #00000080",
                        }}
                    >
                        <Image src="/logo/VK_Play_logo.svg" alt="VK Play" width={35} height={35}/>
                        VK Play
                    </a>
                </div>
            </div>
        </section>
    );
}
