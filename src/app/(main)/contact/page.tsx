/**
 * Contact page: one column, the address set large.
 */

import type { Metadata } from "next";
import Link from "next/link";
import { BreadcrumbJsonLd } from "@/components/JsonLd";
import { ogImages } from "@/lib/site";

export const metadata: Metadata = {
    title: "Contact",
    description:
        "Get in touch with Daniel Udechukwu, a full-stack engineer in Abuja, Nigeria, about freelance work, roles or collaboration.",
    alternates: { canonical: "/contact" },
    openGraph: {
        title: "Contact, Daniel Udechukwu",
        description: "Get in touch about freelance work, roles or collaboration.",
        url: "/contact",
        type: "website",
        images: ogImages,
    },
};

export default function Contact() {
    return (
        <>
            <BreadcrumbJsonLd
                items={[
                    { name: "Home", path: "/" },
                    { name: "Contact", path: "/contact" },
                ]}
            />
            <section className="page-hero page-hero--fill proof" aria-labelledby="contact-head">
                <div className="container">
                    <div className="corridor">
                        <h1 id="contact-head">Get in touch</h1>
                        <p className="lead">
                            Have a project in mind? Let&apos;s talk.
                        </p>

                        <a
                            href="mailto:danieludechukwu117@gmail.com"
                            className="contact__email link"
                        >
                            danieludechukwu117@gmail.com
                        </a>

                        <ul className="contact__more set">
                            <li className="note">
                                As a backup option, you can{" "}
                                <Link
                                    href="https://x.com/ChumaUdechukwu"
                                    className="link"
                                >
                                    DM me on X
                                </Link>
                                .
                            </li>
                            <li className="note">
                                I usually respond right away on business days.
                            </li>
                        </ul>
                    </div>
                </div>
            </section>
        </>
    );
}
