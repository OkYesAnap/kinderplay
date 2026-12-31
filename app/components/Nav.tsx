'use client';

import { useEffect, useState } from "react";
import LoginButton from "@/app/components/LoginButton";
import { useAuth } from "@/app/components/AuthProvider";
import { sections } from "@/app/data/sections";

export default function Nav() {
  useAuth();
  const [selectedId, setSelectedId] = useState<string>("");

  useEffect(() => {
    const handleHashChange = () => {
      setSelectedId(window.location.hash.replace("#", "") || "");
    };
    handleHashChange();

    window.addEventListener("hashchange", handleHashChange);
    return () => {
      window.removeEventListener("hashchange", handleHashChange);
    };
  }, []);

  return (
      <nav className="fixed top-0 left-0 z-50 w-full bg-transparent backdrop-blur-xl border-b border-white/20">
        <div className="max-w-6xl mx-auto flex items-center justify-between px-4 sm:px-6 h-14 sm:h-16 md:h-[72px]">
        <span className="text-lg sm:text-xl md:text-2xl font-bold tracking-tight text-shadow-[0_0_12px_rgb(0_0_0/1),0_0_25px_rgb(0_0_0/1)]">
          <span className="sm:hidden">KP</span>
          <span className="hidden sm:inline">KinderPlay</span>
        </span>
          <ul className="flex gap-2 sm:gap-4 md:gap-6 items-center">
            {sections.map((s) => {
              const isSelected = s.id === selectedId;
              return (
                  <li key={s.id} className={"text-shadow-[0_0_5px_rgb(0_0_0/1),0_0_15px_rgb(0_0_0/1)]"}>
                    <a
                        href={`#${s.id}`}
                        className={`flex items-center gap-1 sm:gap-2 md:gap-3 px-3 sm:px-4 md:px-5 py-1.5 sm:py-2 md:py-2.5 rounded-full bg-white/20 text-white text-xs sm:text-sm md:text-base font-bold hover:bg-white/30 transition-all active:scale-95 ${
                            isSelected ? "ring-2 ring-inset ring-white" : ""
                        }`}
                    >
                      <span>{s.icon}</span>
                      {isSelected && <span >{s.label}</span>}
                    </a>
                  </li>
              );
            })}
            <li>
              <LoginButton />
            </li>
          </ul>
        </div>
      </nav>
  );
}
