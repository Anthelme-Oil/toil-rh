"use client";

/**
 * SafetyDayHero
 * -----------------------------------------------------------------------------
 * Hero « Safety Day » (Compel · STSL · T-Oil) — Next.js (App ou Pages Router) + Tailwind CSS.
 * Pas de navbar, pas de footer : uniquement la section hero.
 *
 * Utilisation :
 *   <SafetyDayHero day={22} month={12} year={2026} />
 *
 * Prérequis : placer safety.png (ou l'image indiquée via imageSrc) dans /public/images/.
 * Aucune dépendance en plus de next, react et tailwindcss. Aucune config Tailwind à modifier.
 */

import { useEffect, useMemo, useState, type ComponentType, type SVGProps } from "react";
import Image from "next/image";
import { Poppins } from "next/font/google";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export interface SafetyDayDateInput {
  day: number;
  month: number; // 1 - 12
  year: number;
}

export interface SafetyDayHeroProps extends SafetyDayDateInput {
  imageSrc?: string;
  campaignDays?: number;
  startDate?: SafetyDayDateInput;
  ctaLabel?: string;
  ctaHref?: string;
}

interface CommitmentItem {
  label: string;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
}

interface CountdownStat {
  label: string;
  value: string;
}

interface ProgressRingProps {
  pct: number;
  centerTop: string;
  centerBottom: string;
  ready: boolean;
}

const DAY_MS = 86_400_000;

const startOfDay = (date: Date): Date =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

const daysBetween = (from: Date, to: Date): number =>
  Math.round((startOfDay(to).getTime() - startOfDay(from).getTime()) / DAY_MS);

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

const capitalize = (text: string): string =>
  text.length > 0 ? text.charAt(0).toUpperCase() + text.slice(1) : text;

function countBusinessDays(from: Date, to: Date): number {
  // Jours ouvrés (lun-ven) entre aujourd'hui inclus et la date cible exclue
  let count = 0;
  const cursor = startOfDay(from);
  const end = startOfDay(to);

  for (let i = 0; cursor < end && i < 800; i++) {
    const dayOfWeek = cursor.getDay();
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      count++;
    }
    cursor.setDate(cursor.getDate() + 1);
  }

  return count;
}

/* ------------------------------------------------------------------ icônes */

const IconFlame = (props: SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    {...props}
  >
    <path d="M12 2.8c.3 2.6 2.8 4.1 4.3 6.3 1.6 2.3 1.5 5-.1 7.1A5.6 5.6 0 0 1 12 18.4a5.6 5.6 0 0 1-4.2-2.2c-1.3-1.8-1.4-4.2-.2-6 .5 1 1.3 1.6 2.2 1.8-.5-3.3.4-6.3 2.2-9.2Z" />
  </svg>
);

const IconSmoke = (props: SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    {...props}
  >
    <circle cx="12" cy="12" r="9" />
    <path d="m5.6 5.6 12.8 12.8" />
  </svg>
);

const IconDrop = (props: SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    {...props}
  >
    <path d="M12 3s6 6.2 6 10.5A6 6 0 0 1 6 13.5C6 9.2 12 3 12 3Z" />
  </svg>
);

const IconCalendar = (props: SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    {...props}
  >
    <rect x="3" y="4.5" width="18" height="16" rx="3" />
    <path d="M3 9.5h18M8 3v3M16 3v3" />
  </svg>
);

const COMMITMENTS: CommitmentItem[] = [
  { label: "Interdiction de fumer", Icon: IconSmoke },
  { label: "Pas de flamme nue", Icon: IconFlame },
  { label: "Prévenir les déversements", Icon: IconDrop },
];

/* ------------------------------------------------------------- cercle de progression */


const round = (value: number) => Number(value.toFixed(3));

function ProgressRing({
  pct,
  centerTop,
  centerBottom,
  ready,
}: ProgressRingProps) {
  const size = 172;
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - (ready ? pct : 0));

  return (
    <div
      className="relative shrink-0"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${centerTop} ${centerBottom}, ${Math.round(
        pct * 100
      )} % du décompte écoulé`}
    >
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
        <defs>
          <linearGradient id="sd-ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#03A0CF" />
            <stop offset="100%" stopColor="#0A2666" />
          </linearGradient>
        </defs>

        {Array.from({ length: 10 }).map((_, index) => {
          const angle = (index / 10) * 2 * Math.PI;

          const x1 = round(60 + Math.cos(angle) * 58);
          const y1 = round(60 + Math.sin(angle) * 58);

          const x2 = round(60 + Math.cos(angle) * 55.5);
          const y2 = round(60 + Math.sin(angle) * 55.5);

          return (
            <line
              key={index}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="#C9D6E8"
              strokeWidth="0.8"
              strokeLinecap="round"
            />
          );
        })}

        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke="#E4ECF7"
          strokeWidth="9"
        />

        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke="url(#sd-ring)"
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{
            transition: "stroke-dashoffset 1.6s cubic-bezier(.22,.8,.25,1)",
          }}
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center px-2 text-center">
        <span className="text-[2.45rem] font-extrabold leading-none tracking-tight text-[#0A2666] tabular-nums">
          {centerTop}
        </span>

        <span className="mt-1.5 text-[13px] font-medium text-slate-500">
          {centerBottom}
        </span>
      </div>
    </div>
  );
}


/* ------------------------------------------------------------------ composant */

export default function SafetyDayHero({
  day,
  month,
  year,
  imageSrc = "/images/safety.png",
  campaignDays = 60,
  startDate,
  ctaLabel = "Voir le programme",
  ctaHref,
}: SafetyDayHeroProps) {
  const [now, setNow] = useState<Date | null>(null);
  const [ready, setReady] = useState<boolean>(false);

  useEffect(() => {
    setNow(new Date());
    const raf = requestAnimationFrame(() => setReady(true));
    const timer = setInterval(() => setNow(new Date()), 60_000);

    return () => {
      cancelAnimationFrame(raf);
      clearInterval(timer);
    };
  }, []);

  const target = useMemo(() => new Date(year, month - 1, day), [day, month, year]);
  const validDate = !Number.isNaN(target.getTime()) && target.getMonth() === month - 1;

  const start = useMemo(() => {
    if (startDate) {
      return new Date(startDate.year, startDate.month - 1, startDate.day);
    }
    const computedStart = new Date(target);
    computedStart.setDate(computedStart.getDate() - campaignDays);
    return computedStart;
  }, [startDate, target, campaignDays]);

  const remaining = now && validDate ? daysBetween(now, target) : null;
  const totalSpan = Math.max(1, daysBetween(start, target));
  const elapsed = now ? daysBetween(start, now) : 0;
  const pct = remaining === null ? 0 : clamp(elapsed / totalSpan, 0, 1);

  const fmtLong = new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const fmtShort = new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
  });

  const dateLabel = validDate ? capitalize(fmtLong.format(target)) : "Date à confirmer";
  const startLabel = fmtShort.format(start);
  const businessDays = now && validDate && remaining !== null && remaining > 0
    ? countBusinessDays(now, target)
    : 0;
  const weeks = remaining !== null && remaining > 0 ? Math.floor(remaining / 7) : 0;
  const restDays = remaining !== null && remaining > 0 ? remaining % 7 : 0;

  let ringTop = "--";
  let ringBottom = "jours restants";
  let badge = "J-–";

  if (remaining !== null) {
    if (remaining > 1) {
      ringTop = String(remaining);
      ringBottom = "jours restants";
      badge = `J-${remaining}`;
    } else if (remaining === 1) {
      ringTop = "1";
      ringBottom = "jour restant";
      badge = "J-1";
    } else if (remaining === 0) {
      ringTop = "Jour J";
      ringBottom = "C’est aujourd’hui";
      badge = "Jour J";
    } else {
      ringTop = "Terminé";
      ringBottom = "Safety Day passé";
      badge = `J+${Math.abs(remaining)}`;
    }
  }

  const stats: CountdownStat[] = [
    { label: "Début (Lancement)", value: startLabel },
    {
      label: "Restant",
      value:
        remaining === null || remaining <= 0
          ? "—"
          : weeks > 0
          ? `${weeks} sem.${restDays ? ` et ${restDays} j` : ""}`
          : `${remaining} j`,
    },
    {
      label: "Jours ouvrés",
      value: remaining === null || remaining <= 0 ? "—" : String(businessDays),
    },
  ];

  return (
    <section
      className={`${poppins.className} relative isolate w-full overflow-hidden bg-[#F4F8FD] text-[#0A2666]`}
      aria-labelledby="sd-title"
    >
      <style>{`
        @keyframes sd-red-pulse {
          0%, 100% {
            opacity: 1;
            transform: scale(1);
            box-shadow: 0 12px 28px -8px rgba(220, 38, 38, 0.75);
          }
          50% {
            opacity: 0.22;
            transform: scale(0.97);
            box-shadow: 0 4px 12px -4px rgba(220, 38, 38, 0.25);
          }
        }
        .sd-red-pulse {
          animation: sd-red-pulse 1.25s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .sd-red-pulse {
            animation: none;
            opacity: 1;
          }
        }
      `}</style>

      {/* Halos d'ambiance aux couleurs Compel · STSL · T-Oil */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -right-40 -top-40 h-[34rem] w-[34rem] rounded-full bg-[#03A0CF]/15 blur-3xl" />
        <div className="absolute -bottom-52 -left-40 h-[30rem] w-[30rem] rounded-full bg-[#F4B000]/15 blur-3xl" />
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(255,255,255,.72),rgba(244,248,253,0))]" />
      </div>

      <div className="mx-auto grid min-h-[50svh] w-full max-w-[1636px] items-center gap-10 px-8 py-12 sm:px-8 lg:grid-cols-[1.05fr_.95fr] lg:gap-10 lg:py-12 xl:px-12">
        {/* ------------------------------------------------------------ gauche */}
        <div className="order-2 w-full min-w-0 lg:order-1">
          <p className="inline-flex w-full max-w-fit items-center gap-2.5 rounded-full border border-[#0A2666]/10 bg-white/85 px-4 py-2 text-sm font-medium text-[#0A2666] shadow-sm backdrop-blur">
            <span className="relative flex h-2.5 w-2.5 shrink-0">
              <span className="absolute inline-flex h-full w-full rounded-full bg-[#03A0CF] opacity-60 motion-safe:animate-ping" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#03A0CF]" />
            </span>
            <span>Safety Day {validDate ? year : ""}</span>
            <span className="hidden text-slate-500 sm:inline">chez Compel, STSL et T‑Oil</span>
          </p>

          <h1
            id="sd-title"
            className="mt-6 w-full text-[2.5rem] font-extrabold leading-[1.06] tracking-tight sm:text-6xl xl:text-[4rem]"
          >
            La sécurité
            <br />
            est l’affaire
            <br />
            <span className="relative mt-2 inline-block -rotate-1 rounded-xl bg-[#F4B000] px-4 pb-1 pt-0.5 shadow-[0_10px_30px_-12px_rgba(244,176,0,.9)]">
              de tous
            </span>
          </h1>

          <p className="mt-6 w-full text-base leading-relaxed text-slate-600 sm:text-lg">
            La sécurité commence par moi, se poursuit avec toi et nous protège tous. Une journée pour
            partager les bons gestes sur nos sites, dans les dépôts et au quotidien.
          </p>

          <ul
            className="mt-5 grid w-full grid-cols-1 gap-2.5 sm:grid-cols-3"
            aria-label="Rappels de sécurité"
          >
            {COMMITMENTS.map(({ label, Icon }) => (
              <li
                key={label}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#0A2666]/10 bg-white px-3.5 py-2.5 text-center text-[13px] font-semibold text-[#0A2666] shadow-[0_2px_6px_rgba(10,38,102,.06)]"
              >
                <Icon className="h-4 w-4 shrink-0 text-[#03A0CF]" />
                <span className="truncate">{label}</span>
              </li>
            ))}
          </ul>

          {/* Carte décompte pleine largeur */}
          <div className="mt-7 w-full rounded-[1.75rem] border border-white bg-white/95 p-5 shadow-[0_30px_60px_-30px_rgba(10,38,102,.35)] ring-1 ring-[#0A2666]/5 backdrop-blur sm:p-6">
            <div className="flex w-full flex-col items-center gap-6 sm:flex-row sm:items-center sm:gap-8">
              <ProgressRing
                pct={pct}
                centerTop={ringTop}
                centerBottom={ringBottom}
                ready={ready}
              />

              <div className="w-full min-w-0 flex-1">
                <div className="flex w-full items-start gap-3">
                  <span className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#03A0CF]/12 text-[#0A2666]">
                    <IconCalendar className="h-5 w-5" />
                  </span>
                  <div className="w-full min-w-0">
                    <p className="text-sm text-slate-500">Rendez-vous le</p>
                    <p className="w-full text-lg font-bold leading-snug sm:text-xl">
                      {dateLabel}
                    </p>
                  </div>
                </div>

                <div className="mt-3.5 flex w-full items-baseline justify-between text-sm">
                  <span className="text-slate-500">Avancement du décompte</span>
                  <span className="font-bold tabular-nums">{Math.round(pct * 100)} %</span>
                </div>

                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#E4ECF7]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#03A0CF] to-[#0A2666]"
                    style={{
                      width: `${ready ? pct * 100 : 0}%`,
                      transition: "width 1.6s cubic-bezier(.22,.8,.25,1)",
                    }}
                  />
                </div>

                <dl className="mt-4 grid w-full grid-cols-3 gap-3 border-t border-[#0A2666]/10 pt-3.5">
                  {stats.map((item) => (
                    <div key={item.label} className="w-full min-w-0">
                      <dt className="text-xs leading-tight text-slate-500">{item.label}</dt>
                      <dd className="mt-1 w-full truncate text-sm font-bold tabular-nums">
                        {item.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>

          {ctaHref && (
            <a
              href={ctaHref}
              className="mt-8 inline-flex w-full items-center justify-center rounded-xl bg-[#0A2666] px-6 py-3.5 text-base font-semibold text-white shadow-[0_14px_30px_-12px_rgba(10,38,102,.7)] transition hover:bg-[#0d3187] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#03A0CF] sm:w-auto"
            >
              {ctaLabel}
            </a>
          )}
        </div>

        {/* ------------------------------------------------------------ droite */}
        <div className="order-1 w-full lg:order-2">
          <div className="relative w-full">
            <div
              aria-hidden="true"
              className="absolute inset-0 translate-x-3 translate-y-4 rotate-3 rounded-0 bg-gradient-to-br from-[#03A0CF]/35 to-[#0A2666]/20 sm:translate-x-5"
            />

            <div className="relative w-full overflow-hidden rounded-0 bg-white shadow-[0_50px_90px_-35px_rgba(10,38,102,.55)] ring-1 ring-[#0A2666]/10 [container-type:inline-size]">
              <Image
                src={imageSrc}
                alt="Équipe Compel, STSL et T-Oil réunie : la sécurité est l’affaire de tous"
                width={1000}
                height={1000}
                priority
                sizes="(min-width: 1024px) 46vw, 100vw"
                className="block h-auto w-full object-cover"
              />

              {/* Badge J-XX : fond rouge vif, texte blanc, clignotement fade in / fade out */}
              <div
                className="pointer-events-none absolute right-[3.4%] top-[4%] flex flex-col items-end"
                role="status"
                aria-label={
                  remaining === null
                    ? "Chargement du décompte"
                    : remaining > 0
                    ? `Plus que ${remaining} jours`
                    : badge
                }
              >
                <div className="sd-red-pulse rounded-2xl border-2 border-white/90 bg-[#DC2626] px-[3.2cqw] py-[1.8cqw] text-white">
                  <span
                    className="block font-extrabold leading-none tracking-tight text-white tabular-nums"
                    style={{
                      fontSize: "clamp(1.45rem, 7.6cqw, 3.8rem)",
                    }}
                  >
                    {badge}
                  </span>
                </div>
                <span className="mt-[2cqw] block h-[0.7cqw] min-h-[3px] w-full rounded-full bg-[#F4B000]" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}