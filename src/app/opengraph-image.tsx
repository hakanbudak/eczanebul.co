import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

// The link preview (WhatsApp, X, Facebook) for every page that has no image of its own.
export const alt = "Nöbetçi Eczane — bugün nöbetçi eczaneler haritada";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
    const logo = await readFile(join(process.cwd(), "public", "eczanebul.png"));
    const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;

    return new ImageResponse(
        (
            <div
                style={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    padding: "72px 88px",
                    background: "linear-gradient(135deg, #0b1220 0%, #10203f 100%)",
                    color: "#f8fafc",
                    fontFamily: "sans-serif",
                }}
            >
                <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={logoSrc} width={132} height={132} alt="" style={{ borderRadius: 28 }} />
                    <div style={{ display: "flex", fontSize: 44, fontWeight: 700, color: "#93c5fd" }}>eczanebul.co</div>
                </div>
                <div style={{ display: "flex", fontSize: 76, fontWeight: 800, marginTop: 48, lineHeight: 1.1 }}>
                    Nöbetçi Eczane
                </div>
                <div style={{ display: "flex", fontSize: 38, marginTop: 20, color: "#cbd5e1", lineHeight: 1.3 }}>
                    Bugün açık eczaneler · nöbet saatleri · yol tarifi
                </div>
            </div>
        ),
        size
    );
}
