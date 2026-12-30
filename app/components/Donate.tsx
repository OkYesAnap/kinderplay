import Image from "next/image";

const donationLinks = [
    {
        label: "DonationAlerts",
        description: "Побаловать стримера",
        href: "https://www.donationalerts.com/r/kinderplay",
        logo: "/logo/Donation_Alerts_logo.svg",
    },
    {
        label: "MemeAlerts",
        description: "Отправить мем на стрим",
        href: "https://www.memealerts.net/kinderplay",
        logo: "/logo/Meme_Alerts_logo.svg",
    },
    {
        label: "DonatePay",
        description: "Если на алертс не получилось 😁",
        href: "https://donatepay.io/kinderplay",
        logo: "/logo/Donate_Pay_logo.svg",
    },
];

export default function Donate() {
    return (
        <section
            id="support"
            className={`min-h-screen relative flex items-center justify-center snap-start transition-[align-items] duration-500 ease-in-out overflow-hidden`}
            style={{
                backgroundImage: `url(/images/wishes-bg.jpg)`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                backgroundRepeat: "no-repeat",
            }}>
            <div className="z-10 flex flex-col items-center justify-center text-center gap-4 w-full max-w-3xl mx-auto px-4">
                {donationLinks.map((link) => (
                    <div key={link.label}>
                        <p className="text-white pt-2 text-lg sm:text-4xl mb-2 font-semibold text-fade-in text-shadow-[0_2px_4px_rgb(0_0_0/1),0_0_10px_rgb(0_0_0/1),0_0_10px_rgb(0_0_0/1),0_0_25px_rgb(0_0_0/1)]">
                            {link.description}
                        </p>

                        <a
                            key={link.label}
                            href={link.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group inline-flex items-center gap-1.5 sm:gap-2 md:gap-3 px-2 sm:px-4 md:px-8 lg:px-10 py-1.5 sm:py-2.5 md:py-4 lg:py-5 rounded-full bg-blue-700/80 backdrop-blur text-white text-[10px] sm:text-xs md:text-lg lg:text-xl font-semibold hover:bg-blue-500 transition-all active:scale-95"
                            style={{
                                boxShadow:
                                    "0 0 20px #000000cc, 0 0 40px #00000080, 0 0 60px #0000004c, 0 10px 25px #00000080, inset 0 1px 0 #ffffff33",
                            }}
                        >
                            <div className="relative w-8 h-8">
                                <Image
                                    src={link.logo}
                                    alt={link.label}
                                    fill
                                    className="object-contain"
                                    unoptimized
                                />
                            </div>
                            {link.label}
                        </a>
                    </div>
                ))}
            </div>
        </section>
    );
}
