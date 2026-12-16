import Image from "next/image";
import Link from "next/link";
import ScreenStrip from "@/components/ScreenStrip";
import { isStoreLink, stripImages } from "@/lib/screens";
import type { Project } from "@/lib/types";

/**
 * One project, printed: the crop-marked screenshot, the name in Hedvig, what
 * it is, what it was built with, and the way to the live site. No card box:
 * a hairline opens the foot, the picture carries the weight.
 */
export default function ProjectCard({ project }: { project: Project }) {
    const {
        title,
        description,
        tech_stack,
        tag,
        live_url,
        thumbnail_url,
    } = project;
    // An app with extra screenshots shows them as a scrolling row of screens.
    const screens = stripImages(project);
    const store = isStoreLink(live_url);

    return (
        <article className="project">
            <figure className="shot crop" data-kind="product">
                {screens ? (
                    <ScreenStrip
                        images={screens}
                        title={title}
                        sizes="(min-width: 48rem) 200px, 40vw"
                    />
                ) : thumbnail_url ? (
                    <Image
                        src={thumbnail_url}
                        fill
                        sizes="(min-width: 48rem) 45vw, 88vw"
                        alt={`Screenshot of the ${title} project`}
                    />
                ) : null}
            </figure>

            <div className="project__title">
                <h3>{title}</h3>
                <span className="label">{tag}</span>
            </div>

            <p className="project__desc">{description}</p>

            <div className="project__foot">
                {tech_stack.length > 0 && (
                    <p className="label">
                        <span className="visually-hidden">Built with </span>
                        {tech_stack.join(", ")}
                    </p>
                )}
                {live_url && (
                    <Link
                        href={live_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={
                            store
                                ? `Get ${title} from the app store, opens in a new tab`
                                : `Visit the live ${title} site, opens in a new tab`
                        }
                        className="project__visit link"
                    >
                        {store ? "Get the app" : "Visit the site"}
                    </Link>
                )}
            </div>
        </article>
    );
}
