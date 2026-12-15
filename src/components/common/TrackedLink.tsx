"use client";

import type { ReactNode } from "react";
import { trackEvent, type ContactEvent, type EventParams } from "@/utils/analytics";

interface TrackedLinkProps {
    href: string;
    event: ContactEvent;
    params?: EventParams;
    className?: string;
    external?: boolean;
    /** Stop the click from reaching a clickable parent (a card). */
    stopPropagation?: boolean;
    children: ReactNode;
}

/** A plain link that also records a GA event; usable from server components. */
export default function TrackedLink({ href, event, params, className, external, stopPropagation, children }: TrackedLinkProps) {
    return (
        <a
            href={href}
            className={className}
            {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            onClick={(e) => {
                if (stopPropagation) e.stopPropagation();
                trackEvent(event, params);
            }}
        >
            {children}
        </a>
    );
}
