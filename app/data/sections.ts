import type { ComponentType } from "react";
import Home from "@/app/components/Home";
import MyPc from "@/app/components/MyPc";
import Donate from "@/app/components/Donate";

export interface SectionCard {
    title: string;
    description: string;
    image: string;
    targetAmount: number;
    currentAmount: number;
}

export interface Section {
    id: string;
    label: string;
    icon: string;
    content?: ComponentType;
    bg?: string;
    gradient?: string;
    cards?: SectionCard[];
}

export const sections: Section[] = [
    { id: "home", label: "Главная", icon: "🏠", content: Home },
    { id: "support", label: "Поддержка", icon: "🎁", content: Donate },
    // {
    //     id: "wishes",
    //     label: "Поддержка",
    //     icon: "🎂",
    //     bg: "/images/wishes-bg.jpg",
    //     gradient: "from-blue-500/60 to-purple-500/60",
    //     cards: [
    //         { title: "Birthday Wishes", description: "Мини отдых", image: "/images/wishes-bg.jpg", targetAmount: 10000, currentAmount: 3333 },
    //     ],
    // },
    // { id: "games", label: "Games", icon: "🎮" },
    // { id: "movies", label: "Movies", icon: "🎬" },
    { id: "mypc", label: "Мой ПК", icon: "💻", content: MyPc },

];