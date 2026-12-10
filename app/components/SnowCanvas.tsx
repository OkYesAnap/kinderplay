'use client';

import { useEffect, useRef, useCallback } from "react";
import {
    resumeAudioContext,
    playRocketLaunch,
    playRocketFly,
    playExplosion,
} from "../utils/fireworkSounds";

interface Snowflake {
    x: number;
    y: number;
    vx: number;
    vy: number;
    radius: number;
    speed: number;
    wind: number;
    opacity: number;
    oscillationAmplitude: number;
    oscillationSpeed: number;
    phase: number;
}

interface Rocket {
    x: number;
    y: number;
    targetX: number;
    targetY: number;
    vx: number;
    vy: number;
    hue: number;
    trail: { x: number; y: number }[];
    soundHandle: { stop: () => void } | null;
}

interface Particle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    hue: number;
    alpha: number;
    decay: number;
    size: number;
    gravity: number;
    drag: number;
}

type FireworkShape = 'sphere' | 'ring' | 'heart' | 'starburst';

export default function SnowCanvas() {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const snowflakesRef = useRef<Snowflake[]>([]);
    const rocketsRef = useRef<Rocket[]>([]);
    const particlesRef = useRef<Particle[]>([]);
    const animationRef = useRef<number>(0);

    const initSnowflakes = useCallback((width: number, height: number) => {
        const count = Math.floor((width * height) / 500);
        const flakes: Snowflake[] = [];
        for (let i = 0; i < count; i++) {
            flakes.push({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: 0,
                vy: 0,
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

    const explode = useCallback((x: number, y: number, baseHue: number) => {
        const shapes: FireworkShape[] = ['sphere', 'ring', 'heart', 'starburst'];
        const shape = shapes[Math.floor(Math.random() * shapes.length)];
        const isMultiColor = Math.random() > 0.5;
        const particleCount = shape === 'heart' ? 90 : shape === 'ring' ? 75 : 110;

        for (let i = 0; i < particleCount; i++) {
            let vx = 0;
            let vy = 0;
            const hue = isMultiColor ? (baseHue + Math.random() * 90 - 45) % 360 : baseHue;

            if (shape === 'sphere') {
                const angle = Math.random() * Math.PI * 2;
                const speed = Math.random() * 6 + 1;
                vx = Math.cos(angle) * speed;
                vy = Math.sin(angle) * speed;
            } else if (shape === 'ring') {
                const angle = (i / particleCount) * Math.PI * 2;
                const speed = 4.5 + (Math.random() - 0.5) * 0.6;
                vx = Math.cos(angle) * speed;
                vy = Math.sin(angle) * speed;
            } else if (shape === 'heart') {
                const t = (i / particleCount) * Math.PI * 2;
                const scale = 0.28 + Math.random() * 0.04;
                // Parametric heart formula
                vx = 16 * Math.pow(Math.sin(t), 3) * scale;
                vy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * scale;
            } else if (shape === 'starburst') {
                const points = 5;
                const angle = (i / particleCount) * Math.PI * 2;
                const starRadius = 2.5 + 3.5 * Math.abs(Math.cos((points * angle) / 2));
                vx = Math.cos(angle) * starRadius;
                vy = Math.sin(angle) * starRadius;
            }

            particlesRef.current.push({
                x,
                y,
                vx,
                vy,
                hue,
                alpha: 1,
                decay: Math.random() * 0.015 + 0.012,
                size: Math.random() * 2.5 + 1.5,
                gravity: 0.06,
                drag: 0.96,
            });
        }

        // Shockwave effect on nearby snowflakes
        const blastRadius = 200;
        const maxForce = 10;
        for (const flake of snowflakesRef.current) {
            const dx = flake.x - x;
            const dy = flake.y - y;
            const dist = Math.hypot(dx, dy);

            if (dist < blastRadius && dist > 0.1) {
                const force = (1 - dist / blastRadius) * maxForce;
                flake.vx += (dx / dist) * force; // eslint-disable-line react-hooks/immutability
                flake.vy += (dy / dist) * force;
            }
        }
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

        const handleClick = (e: MouseEvent) => {
            const startX = Math.random() * canvas.width;
            const startY = canvas.height;
            const targetX = e.clientX;
            const targetY = e.clientY;

            const dx = targetX - startX;
            const dy = targetY - startY;
            const dist = Math.hypot(dx, dy);
            const speed = 10;

            // Resume audio context and play launch sound
            void resumeAudioContext();
            playRocketLaunch();

            rocketsRef.current.push({
                x: startX,
                y: startY,
                targetX,
                targetY,
                vx: (dx / dist) * speed,
                vy: (dy / dist) * speed,
                hue: Math.floor(Math.random() * 360),
                trail: [],
                soundHandle: null,
            });
        };

        window.addEventListener("mousedown", handleClick);

        const animate = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            const width = canvas.width;
            const height = canvas.height;

            // 1. Update & Draw Snowflakes
            for (const flake of snowflakesRef.current) {
                flake.phase += flake.oscillationSpeed;

                // Apply blast velocity and smoothly dampen it
                flake.x += flake.vx + flake.wind + Math.sin(flake.phase) * flake.oscillationAmplitude * 0.3;
                flake.y += flake.vy + flake.speed;

                flake.vx *= 0.92;
                flake.vy *= 0.92;

                if (flake.y > height + flake.radius) {
                    flake.y = -flake.radius;
                    flake.x = Math.random() * width;
                    flake.vx = 0;
                    flake.vy = 0;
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

            // 2. Update & Draw Rockets
            for (let i = rocketsRef.current.length - 1; i >= 0; i--) {
                const rocket = rocketsRef.current[i];
                rocket.trail.push({ x: rocket.x, y: rocket.y });
                if (rocket.trail.length > 8) rocket.trail.shift();

                // Start fly sound when rocket is first moving upward
                if (rocket.y < rocket.targetY && !rocket.soundHandle) {
                    rocket.soundHandle = playRocketFly();
                }

                rocket.x += rocket.vx;
                rocket.y += rocket.vy;

                // Draw glowing trail
                if (rocket.trail.length > 1) {
                    ctx.beginPath();
                    ctx.moveTo(rocket.trail[0].x, rocket.trail[0].y);
                    for (const point of rocket.trail) {
                        ctx.lineTo(point.x, point.y);
                    }
                    ctx.strokeStyle = `hsla(${rocket.hue}, 100%, 70%, 0.6)`;
                    ctx.lineWidth = 2.5;
                    ctx.stroke();
                }

                // Draw rocket head
                ctx.beginPath();
                ctx.arc(rocket.x, rocket.y, 10, 0, Math.PI * 2);
                ctx.fillStyle = `hsl(${rocket.hue}, 100%, 80%)`;
                ctx.fill();

                // Check if rocket reached or passed target
                const distToTarget = Math.hypot(rocket.targetX - rocket.x, rocket.targetY - rocket.y);
                if (distToTarget < 15 || rocket.y <= rocket.targetY) {
                    rocket.soundHandle?.stop();
                    rocket.soundHandle = null;
                    playExplosion();
                    explode(rocket.targetX, rocket.targetY, rocket.hue);
                    rocketsRef.current.splice(i, 1);
                }
            }

            // 3. Update & Draw Explosion Particles
            ctx.save();
            ctx.globalCompositeOperation = "lighter";
            for (let i = particlesRef.current.length - 1; i >= 0; i--) {
                const p = particlesRef.current[i];
                p.vx *= p.drag;
                p.vy *= p.drag;
                p.vy += p.gravity;

                p.x += p.vx;
                p.y += p.vy;
                p.alpha -= p.decay;

                if (p.alpha <= 0) {
                    particlesRef.current.splice(i, 1);
                    continue;
                }

                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fillStyle = `hsla(${p.hue}, 100%, 65%, ${p.alpha})`;
                ctx.fill();
            }
            ctx.restore();

            animationRef.current = requestAnimationFrame(animate);
        };

        animationRef.current = requestAnimationFrame(animate);

        return () => {
            cancelAnimationFrame(animationRef.current);
            window.removeEventListener("resize", resize);
            window.removeEventListener("mousedown", handleClick);
            // Stop any active flight sounds
            // eslint-disable-next-line react-hooks/exhaustive-deps
            const activeRockets = rocketsRef.current;
            for (const rocket of activeRockets) {
                rocket.soundHandle?.stop();
            }
        };
    }, [initSnowflakes, explode]);

    return (
        <canvas
            ref={canvasRef}
            className="fixed inset-0 w-full h-full pointer-events-none z-10"
        />
    );
}
