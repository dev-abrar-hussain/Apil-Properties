"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Quote, Star } from "lucide-react";

type GoogleReview = {
  authorName: string;
  authorUrl: string | null;
  profilePhotoUrl: string | null;
  rating: number;
  text: string;
  relativeTimeDescription: string;
  time: number | null;
};

type GoogleReviewsPayload = {
  rating: number | null;
  reviews: number | null;
  reviewUrl?: string | null;
  googleReviews?: GoogleReview[];
};

type GoogleReviewsState = {
  data: GoogleReviewsPayload | null;
  loading: boolean;
};

function isValidGoogleReviewsPayload(
  data: Partial<GoogleReviewsPayload> | null,
) {
  return (
    Number.isFinite(data?.rating) &&
    Number(data?.rating) > 0 &&
    Number(data?.rating) <= 5 &&
    Number.isFinite(data?.reviews) &&
    Number(data?.reviews) >= 0
  );
}

function formatReviewCount(reviews: number | null | undefined) {
  if (!Number.isFinite(reviews)) return "0";
  return String(Math.trunc(Number(reviews))).replace(
    /\B(?=(\d{3})+(?!\d))/g,
    ",",
  );
}

function buildGoogleReviewLink(
  reviewUrl: string | null | undefined,
  fallbackUrl: string,
) {
  return reviewUrl || fallbackUrl;
}

function useGoogleReviews() {
  const [state, setState] = useState<GoogleReviewsState>({
    data: null,
    loading: true,
  });

  useEffect(() => {
    let isMounted = true;

    async function loadGoogleReviews() {
      try {
        const response = await fetch("/api/google-rating", {
          cache: "no-store",
        });

        if (!response.ok) {
          if (isMounted) setState({ data: null, loading: false });
          return;
        }

        const data = (await response.json()) as GoogleReviewsPayload;

        if (isMounted) {
          setState({
            data: isValidGoogleReviewsPayload(data) ? data : null,
            loading: false,
          });
        }
      } catch (error) {
        console.error("Failed to load Google reviews", error);
        if (isMounted) setState({ data: null, loading: false });
      }
    }

    loadGoogleReviews();

    return () => {
      isMounted = false;
    };
  }, []);

  return state;
}

function StarRow({ rating }: { rating: number }) {
  const normalizedRating = Math.max(0, Math.min(5, Math.round(rating)));

  return (
    <span
      className="inline-flex shrink-0 flex-nowrap gap-0.5 text-[#F6B40E]"
      aria-hidden="true"
    >
      {Array.from({ length: 5 }).map((_, index) => (
        <Star
          key={index}
          className={`h-3.5 w-3.5 shrink-0 ${
            index < normalizedRating
              ? "fill-current"
              : "fill-transparent text-white/35"
          }`}
          strokeWidth={1.7}
        />
      ))}
    </span>
  );
}

function GoogleWordmark() {
  return (
    <span className="text-[22px] font-bold tracking-tight">
      <span className="text-[#4285F4]">G</span>
      <span className="text-[#EA4335]">o</span>
      <span className="text-[#FBBC05]">o</span>
      <span className="text-[#4285F4]">g</span>
      <span className="text-[#34A853]">l</span>
      <span className="text-[#EA4335]">e</span>
    </span>
  );
}

export function GoogleRatingTrustCard({
  fallbackReviewUrl,
}: {
  fallbackReviewUrl: string;
}) {
  const { data, loading } = useGoogleReviews();
  const reviewUrl = buildGoogleReviewLink(data?.reviewUrl, fallbackReviewUrl);
  const rating = data?.rating ? data.rating.toFixed(1) : "";
  const reviews = formatReviewCount(data?.reviews);

  return (
    <a
      href={reviewUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="View APIL Properties Google reviews"
      className="flex min-h-[118px] flex-col justify-center rounded-lg border border-white/12 bg-white/[0.04] px-4 py-4 text-left transition hover:border-[#D3A63C]/60 hover:bg-white/[0.08]"
    >
      <GoogleWordmark />
      {data ? (
        <>
          <div className="mt-3 flex items-center gap-1.5 whitespace-nowrap">
            <span className="text-[18px] font-bold text-[#D3A63C]">
              {rating}
            </span>
            <StarRow rating={data.rating || 5} />
          </div>
          <span className="mt-1 text-[12px] font-semibold text-white/72">
            {reviews} verified reviews
          </span>
        </>
      ) : (
        <span className="mt-3 text-[12px] font-semibold text-white/72">
          {loading ? "Loading verified reviews" : "View verified reviews"}
        </span>
      )}
    </a>
  );
}

function GoogleReviewCard({
  review,
  placeReviewUrl,
}: {
  review: GoogleReview;
  placeReviewUrl: string;
}) {
  const reviewLink = review.authorUrl || placeReviewUrl;
  const photoUrl = review.profilePhotoUrl || "/assets/images/logo.png";

  return (
    <a
      href={reviewLink}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Open ${review.authorName} Google review`}
      className="group relative min-h-[236px] rounded-lg border border-[#E7E9EE] bg-white p-6 shadow-[0_12px_26px_rgba(17,53,100,0.08)] transition hover:-translate-y-0.5 hover:border-[#D3A63C]/55 hover:shadow-[0_16px_34px_rgba(17,53,100,0.12)]"
    >
      <Quote className="absolute right-4 top-4 h-5 w-5 text-[#DDE4EE]" />
      <div className="flex items-center justify-between gap-3">
        <StarRow rating={review.rating} />
        <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#4285F4]">
          Google
        </span>
      </div>
      <p className="mt-4 line-clamp-4 text-[14px] font-semibold leading-[22px] text-[#334155]">
        {review.text}
      </p>
      <div className="mt-5 flex items-center gap-3">
        <img
          src={photoUrl}
          alt={review.authorName}
          loading="lazy"
          className="h-10 w-10 rounded-full object-cover"
        />
        <div className="min-w-0">
          <h3 className="truncate text-[14px] font-bold leading-[18px] text-[#15233B]">
            {review.authorName}
          </h3>
          <p className="truncate text-[12px] font-medium leading-[16px] text-[#6B7280]">
            {review.relativeTimeDescription || "Google review"}
          </p>
        </div>
      </div>
    </a>
  );
}

export function GoogleReviewsTestimonialsSection({
  fallbackReviewUrl,
}: {
  fallbackReviewUrl: string;
}) {
  const { data, loading } = useGoogleReviews();
  const reviewUrl = buildGoogleReviewLink(data?.reviewUrl, fallbackReviewUrl);
  const googleReviews = Array.isArray(data?.googleReviews)
    ? data.googleReviews.slice(0, 4)
    : [];

  if (!loading && !googleReviews.length) return null;

  return (
    <section
      className="bg-white py-10 md:py-14"
      aria-labelledby="clients-say-heading"
    >
      <div className="custom-container">
        <div className="flex items-center justify-between gap-4">
          <h2
            id="clients-say-heading"
            className="text-[20px] font-bold leading-[28px] text-[#111827] md:text-[24px] md:leading-[32px]"
          >
            What Our Clients Say
          </h2>
          <a
            href={reviewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1 text-[13px] font-bold text-[#113564] transition hover:text-[#E7632B]"
          >
            View All
            <ArrowRight className="h-4 w-4" strokeWidth={2.1} />
          </a>
        </div>

        {googleReviews.length ? (
          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {googleReviews.map((review) => (
              <GoogleReviewCard
                key={`${review.authorName}-${review.time || review.text}`}
                review={review}
                placeReviewUrl={reviewUrl}
              />
            ))}
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="min-h-[236px] rounded-lg border border-[#E7E9EE] bg-white p-6 shadow-[0_12px_26px_rgba(17,53,100,0.08)]"
              >
                <div className="h-4 w-28 rounded bg-slate-100" />
                <div className="mt-5 h-4 w-full rounded bg-slate-100" />
                <div className="mt-3 h-4 w-5/6 rounded bg-slate-100" />
                <div className="mt-3 h-4 w-3/4 rounded bg-slate-100" />
                <div className="mt-6 flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-slate-100" />
                  <div className="flex-1">
                    <div className="h-4 w-24 rounded bg-slate-100" />
                    <div className="mt-2 h-3 w-20 rounded bg-slate-100" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
