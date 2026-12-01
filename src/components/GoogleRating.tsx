import { site } from "@/config/site";

type Props = {
  /** "navy" on dark heroes, "light" on cream and white sections. */
  tone?: "navy" | "light";
  className?: string;
};

const { rating, count, url } = site.googleReviews;
const ratingText = rating.toLocaleString("uk-UA", { minimumFractionDigits: 1 });

/** "відгук / відгуки / відгуків" for a count. */
function reviewsWord(n: number) {
  const ten = n % 10;
  const hundred = n % 100;
  if (ten === 1 && hundred !== 11) return "відгук";
  if (ten >= 2 && ten <= 4 && (hundred < 12 || hundred > 14)) return "відгуки";
  return "відгуків";
}

/** Google rating badge: "★ 4,7 у Google · 33 відгуки", linking to the reviews. */
export function GoogleRating({ tone = "light", className = "" }: Props) {
  const colors =
    tone === "navy"
      ? "bg-white/10 text-cream-50 ring-white/15 hover:bg-white/15 focus-visible:outline-gold-300"
      : "bg-white text-navy-800 ring-navy-900/10 shadow-card hover:ring-navy-900/25 focus-visible:outline-navy-500";
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener"
      className={`inline-flex min-h-11 items-center gap-2.5 rounded-full px-4 py-2 text-sm ring-1 transition focus-visible:outline-2 focus-visible:outline-offset-2 ${colors} ${className}`}
    >
      <span aria-hidden className="text-base leading-none text-gold-500">
        ★
      </span>
      <span>
        <b className="font-bold">{ratingText}</b> у Google · {count} {reviewsWord(count)}
      </span>
      <span className="sr-only">(відкриється в новій вкладці)</span>
    </a>
  );
}
