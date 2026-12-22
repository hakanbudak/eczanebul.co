const TZ = "Europe/Istanbul";

/** Today in Istanbul, as shown in titles and on the page: "23 Aralık Çarşamba" and "23 Aralık 2026". */
export function istanbulDateLabels(now: Date = new Date()): { short: string; full: string } {
    const part = (options: Intl.DateTimeFormatOptions) =>
        new Intl.DateTimeFormat("tr-TR", { timeZone: TZ, ...options }).format(now);
    const dayMonth = part({ day: "numeric", month: "long" });
    return {
        short: `${dayMonth} ${part({ weekday: "long" })}`,
        full: `${dayMonth} ${part({ year: "numeric" })}`,
    };
}

/** "A, B ve C" from the first pharmacy names; empty when there are none. */
export function nameSample(names: string[], max = 3): string {
    const shown = names.slice(0, max);
    if (shown.length < 2) return shown.join("");
    return `${shown.slice(0, -1).join(", ")} ve ${shown[shown.length - 1]}`;
}

/** Cuts at a word boundary so a description stays within the length search results show. */
export function clip(text: string, max = 158): string {
    if (text.length <= max) return text;
    return `${text.slice(0, max - 1).replace(/\s+\S*$/, "").replace(/[,:;.]$/, "")}…`;
}
