/**
 * 404 page
 */

import Link from "next/link";

export default function NotFound() {
    return (
        <main id="main" tabIndex={-1} className="grow">
            <section className="page-hero proof section--l" aria-labelledby="nf-head">
                <div className="container">
                    <div className="corridor">
                        <h1 id="nf-head">Page not found</h1>
                        <p className="lead">
                            Sorry, the page you are looking for doesn&apos;t
                            exist.
                        </p>
                        <p style={{ marginTop: "var(--space-xl)" }}>
                            <Link href="/" className="btn btn--primary">
                                Back to the home page
                            </Link>
                        </p>
                    </div>
                </div>
            </section>
        </main>
    );
}
