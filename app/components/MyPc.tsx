'use client';

import pcSpecs from "../data/pcSpecs"
import SpriteAnimation from "./SpriteAnimation"
import SpecLink from "./SpecLink"
import {useDispatch, useSelector} from "react-redux";
import {
  selectDirection,
  setAnimationParams,
  setIsPlaying
} from "@/app/slices/spriteAnimationSlice";
import {useEffect, useState} from "react";
import {reverseDirection} from "@/app/utils/reverseDirection";

interface SpecLink {
  label: string,
  link: string
}

export default function MyPc() {
  const dispatch = useDispatch();
  const direction = useSelector(selectDirection);
  const [clicked, setClicked] = useState<number>(-1);
  const [specLincInfo, setSpecLincInfo] = useState<SpecLink | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  return (
    <section
      id="mypc"
      className="min-h-screen relative flex items-center snap-start"
      style={{
        backgroundImage: `url(/images/my-pc-bg.jpg)`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      {/* overlay gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-600/70 to-cyan-500/25" />

      <div className="relative z-10 max-w-7xl mx-auto w-full px-4 py-12 md:px-6 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Left: PC Specs */}
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 md:p-8 lg:p-10 shadow-xl border border-white/20">
            <ul className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="text-2xl md:text-4xl">🖥️</span>
                <h2 className="text-xl md:text-4xl lg:text-5xl font-bold text-white drop-shadow">Мой ПК</h2>
              </div>
              {pcSpecs.map((spec, i) => (
                <li onClick={() => {
                  if (clicked === i) {
                    dispatch(setAnimationParams({src: "/animations/sprite_open_box_8x6.webp", direction: reverseDirection(direction)}));
                    dispatch(setIsPlaying(true));
                    setSpecLincInfo(null);
                    setClicked(-1);
                  } else {
                    dispatch(setAnimationParams({src: spec.endAnimationPath || '', direction: direction}));
                    dispatch(setIsPlaying(true));
                    setSpecLincInfo({label: spec.label, link: spec.link})
                    setClicked(i);
                  }
                }}
                  key={i}
                    className={`flex items-start gap-4 p-3 rounded-xl transition-colors cursor-pointer ${
                        clicked === i
                            ? "bg-cyan-700 text-cyan-100"
                            : "bg-white/5 hover:bg-white/10"
                    }`}
                >
                  <span className="text-lg md:text-2xl shrink-0 mt-0.5 text-white">
                    <spec.icon className="w-4 h-4 md:w-6 md:h-6" />
                  </span>
                  <div className="min-w-0">
                     <p className="text-white text-sm md:text-lg lg:text-xl font-semibold truncate">{spec.label}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Right: Sprite Animation */}
          <div className="relative flex flex-col items-center justify-center">
            {specLincInfo && (
              <div className="absolute top-0 left-0 right-0 z-20">
                <SpecLink {...{...specLincInfo}}/>
              </div>
            )}
            <SpriteAnimation
              // src={endAnimationPath ? ["/animations/sprite_open_box_8x6.webp", endAnimationPath] : ["/animations/sprite_open_box_8x6.webp"]}
              cols={8}
              rows={6}
              fps={60}
              displayWidth={isMobile ? 320 : 640}
              displayHeight={isMobile ? 320 : 640}
              className="rounded-xl shadow-lg"
            />
          </div>
        </div>
      </div>
    </section>
  )
}
