import type { ReactNode } from "react";
import type { OgCard } from "@/utils/og-card";
import { ogImageSize } from "@/utils/og-card";

const ink = "#0A0A0A";
const muted = "#6E6B63";
const rule = "#E4E1D9";
const cream = "#F2F0EA";
const posterWidth = 420;

function Drape({ width, color }: { width: number; color: string }) {
  return (
    <svg width={width} height={width * 1.5} viewBox="0 0 32 48" fill={color}>
      <path d="M0 0H32Q32 36 8 48H0Z" />
    </svg>
  );
}

function Mono({ size, children }: { size: number; children: ReactNode }) {
  return (
    <span
      style={{
        fontFamily: "ABC Areal Mono",
        fontSize: size,
        lineHeight: 1,
        letterSpacing: size * 0.06,
        textTransform: "uppercase",
        color: muted,
      }}
    >
      {children}
    </span>
  );
}

type OgFilmCardProps = {
  card: OgCard;
  poster: string | null;
};

export function OgFilmCard({ card, poster }: OgFilmCardProps) {
  return (
    <div
      style={{
        display: "flex",
        width: ogImageSize.width,
        height: ogImageSize.height,
        background: "#FFFFFF",
        color: ink,
        fontFamily: "ABC Areal",
      }}
    >
      {poster !== null ? (
        <img
          alt=""
          src={poster}
          width={posterWidth}
          height={ogImageSize.height}
          style={{ objectFit: "cover" }}
        />
      ) : (
        <div
          style={{
            display: "flex",
            width: posterWidth,
            height: ogImageSize.height,
            alignItems: "center",
            justifyContent: "center",
            background: cream,
          }}
        >
          <Drape width={93} color={ink} />
        </div>
      )}
      <div
        style={{
          display: "flex",
          flex: 1,
          minWidth: 0,
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "48px 56px 48px 48px",
        }}
      >
        <div style={{ display: "flex", alignItems: "flex-start", gap: 32 }}>
          <div style={{ display: "flex", flex: 1, minWidth: 0, flexDirection: "column", gap: 12 }}>
            {card.caption !== "" && <Mono size={14}>{card.caption}</Mono>}
            <div
              style={{
                display: "block",
                marginLeft: -4,
                fontSize: card.titleSize,
                lineHeight: 0.95,
                letterSpacing: card.titleSize * -0.05,
                lineClamp: 2,
              }}
            >
              {card.title}
            </div>
          </div>
          {card.score !== null && (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
              <Mono size={13}>TMDB</Mono>
              <span style={{ fontSize: 64, lineHeight: 1.05, letterSpacing: -1.92, color: muted }}>
                {card.score}
              </span>
            </div>
          )}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 36 }}>
          {card.facts.length > 0 && (
            <div
              style={{ display: "flex", gap: 24, borderTop: `1px solid ${rule}`, paddingTop: 10 }}
            >
              {card.facts.map((fact, index) => (
                <div
                  key={fact.label}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    flexGrow: index === 0 ? 1.4 : 1,
                    flexBasis: 0,
                    gap: 8,
                  }}
                >
                  <Mono size={12}>{fact.label}</Mono>
                  <div style={{ display: "flex", flexDirection: "column", fontSize: 22 }}>
                    {fact.lines.map((line) => (
                      <span key={line} style={{ lineHeight: 1.2, letterSpacing: -0.22 }}>
                        {line}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Drape width={20} color={ink} />
            <span style={{ fontSize: 32, fontWeight: 500, lineHeight: 1, letterSpacing: -1.12 }}>
              paradiso
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function OgHomeCard() {
  return (
    <div
      style={{
        display: "flex",
        width: ogImageSize.width,
        height: ogImageSize.height,
        background: ink,
        color: cream,
        fontFamily: "ABC Areal",
      }}
    >
      <Drape width={posterWidth} color={cream} />
      <div
        style={{
          display: "flex",
          flex: 1,
          flexDirection: "column",
          justifyContent: "flex-end",
          gap: 28,
          padding: "64px 64px 64px 80px",
        }}
      >
        <span style={{ fontSize: 148, lineHeight: 0.9, fontWeight: 500, letterSpacing: -5.92 }}>
          paradiso
        </span>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontFamily: "ABC Areal Mono",
            fontSize: 18,
            lineHeight: 1.5,
            letterSpacing: 1.08,
            textTransform: "uppercase",
            color: "rgba(242,240,234,0.65)",
          }}
        >
          <span>Filmes em cartaz</span>
          <span>Notas do TMDB</span>
        </div>
      </div>
    </div>
  );
}
