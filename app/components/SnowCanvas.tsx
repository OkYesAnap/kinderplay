'use client';

import {useEffect, useRef, useCallback} from "react";

interface Snowflake {
    x: number;
    y: number;
    radius: number;
    speed: number;
    wind: number;
    opacity: number;
    oscillationAmplitude: number;
    oscillationSpeed: number;
    phase: number;
}

export default function SnowCanvas() {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const snowflakesRef = useRef<Snowflake[]>([]);
    const animationRef = useRef<number>(0);

    const initSnowflakes = useCallback((width: number, height: number) => {
        const count = Math.floor((width * height) / 1000);
        const flakes: Snowflake[] = [];
        for (let i = 0; i < count; i++) {
            flakes.push({
                x: Math.random() * width,
                y: Math.random() * height,
                radius: Math.random() * 4 + 1,
                speed: Math.random() * 1.2 + 0.4,
                wind: (Math.random() - 0.5) * 0.6,
                opacity: Math.random() * 0.5 + 0.5,
                oscillationAmplitude: Math.random() * 1.5 + 0.5,
                oscillationSpeed: Math.random() * 0.02 + 0.005,
                phase: Math.random() * Math.PI * 2,
            });
        }
        snowflakesRef.current = flakes;
    }, []);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const resize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            initSnowflakes(canvas.width, canvas.height);
        };

        resize();
        window.addEventListener("resize", resize);

        const animate = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            const width = canvas.width;
            const height = canvas.height;

            for (const flake of snowflakesRef.current) {
                flake.phase += flake.oscillationSpeed;
                flake.y += flake.speed;
                flake.x += flake.wind + Math.sin(flake.phase) * flake.oscillationAmplitude * 0.3;

                if (flake.y > height + flake.radius) {
                    flake.y = -flake.radius;
                    flake.x = Math.random() * width;
                }
                if (flake.x > width + flake.radius) {
                    flake.x = -flake.radius;
                } else if (flake.x < -flake.radius) {
                    flake.x = width + flake.radius;
                }

                ctx.beginPath();
                ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(255, 255, 255, ${flake.opacity})`;
                ctx.fill();
            }

            animationRef.current = requestAnimationFrame(animate);
        };

        animationRef.current = requestAnimationFrame(animate);

        return () => {
            cancelAnimationFrame(animationRef.current);
            window.removeEventListener("resize", resize);
        };
    }, [initSnowflakes]);

    return (
        <canvas
            ref={canvasRef}
            className="fixed inset-0 w-full h-full pointer-events-none"
            style={{ zIndex: 9999 }}
        />
    );
}
