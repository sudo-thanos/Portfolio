/**
 * Footer, a Server Component: a colophon block. The hit total is fetched
 * server-side so it is in the initial HTML rather than popping in after
 * hydration.
 */

import Link from "next/link";
import Logo from "@/components/Logo";
import { getHitTotals } from "@/lib/api";

export default async function Footer() {
    const year = new Date().getFullYear();
    const totals = await getHitTotals();

    return (
        <footer className="colophon proof proof--foot">
            <div className="container">
                <div className="colophon__top">
                    <Link href="/" className="colophon__mark nav__home" aria-label="Daniel Udechukwu, home">
                        <Logo />
                    </Link>
                    <p className="colophon__text">
                        Built by Daniel Udechukwu in Abuja, Nigeria. Set in
                        Hedvig Letters Serif and Geist, on Next.js, with the
                        projects, roles and skills served from Supabase.
                    </p>
                </div>

                <div className="colophon__bottom">
                    <p className="label">© {year} Daniel Udechukwu</p>
                    <ul className="colophon__links">
                        <li>
                            <Link href="/projects" className="link">
                                Projects
                            </Link>
                        </li>
                        <li>
                            <Link href="/resume" className="link">
                                Tech stack
                            </Link>
                        </li>
                        <li>
                            <Link href="/contact" className="link">
                                Contact
                            </Link>
                        </li>
                    </ul>
                    {typeof totals?.total === "number" && (
                        <p className="label num">
                            {totals.total.toLocaleString()} hits
                        </p>
                    )}
                </div>
            </div>
        </footer>
    );
}
