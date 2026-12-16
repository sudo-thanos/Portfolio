/**
 * The ~/daniel wordmark from the logo kit, in both inks: the navy file for
 * the light theme and the pale file for the dark theme. CSS shows one of the
 * two (see .logo--light / .logo--dark in globals.css), so no script is needed.
 * The animated pair blinks the cursor and holds still under reduced motion
 * (the rule lives inside the SVG files).
 */
const FILES = {
    wordmark: { light: "/brand/wordmark.svg", dark: "/brand/wordmark-on-dark.svg", w: 535, h: 86 },
    animated: {
        light: "/brand/wordmark-animated.svg",
        dark: "/brand/wordmark-animated-on-dark.svg",
        w: 535,
        h: 86,
    },
} as const;

export default function Logo({
    variant = "wordmark",
    className = "",
}: {
    variant?: keyof typeof FILES;
    className?: string;
}) {
    const f = FILES[variant];
    return (
        <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={f.light} width={f.w} height={f.h} alt="" className={`${className} logo--light`.trim()} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={f.dark} width={f.w} height={f.h} alt="" className={`${className} logo--dark`.trim()} />
        </>
    );
}
