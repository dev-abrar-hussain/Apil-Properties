import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
const MAX_CACHE_SECONDS = 60 * 60 * 2;

type GooglePlaceDetailsResponse = {
  result?: {
    rating?: number;
    user_ratings_total?: number;
    url?: string;
    reviews?: Array<{
      author_name?: string;
      author_url?: string;
      language?: string;
      original_language?: string;
      profile_photo_url?: string;
      rating?: number;
      relative_time_description?: string;
      text?: string;
      time?: number;
      translated?: boolean;
    }>;
  };
  status?: string;
  error_message?: string;
};

type GoogleReview = {
  authorName: string;
  authorUrl: string | null;
  profilePhotoUrl: string | null;
  rating: number;
  text: string;
  relativeTimeDescription: string;
  time: number | null;
};

type GoogleRatingPayload = {
  rating: number | null;
  reviews: number | null;
  reviewUrl?: string | null;
  googleReviews?: GoogleReview[];
  error?: string;
};

function googleRatingError(message: string, status = 502) {
  return NextResponse.json<GoogleRatingPayload>(
    {
      rating: null,
      reviews: null,
      error: message,
    },
    {
      status,
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}

function isValidRatingData(data: { rating: number; reviews: number }) {
  return (
    Number.isFinite(data.rating) &&
    data.rating > 0 &&
    data.rating <= 5 &&
    Number.isFinite(data.reviews) &&
    data.reviews >= 0
  );
}

function mapGoogleReviews(
  reviews: NonNullable<GooglePlaceDetailsResponse["result"]>["reviews"],
) {
  if (!Array.isArray(reviews)) return [];

  return reviews
    .filter(
      (review) =>
        review?.author_name &&
        review?.text &&
        Number.isFinite(review.rating) &&
        Number(review.rating) >= 4,
    )
    .map((review) => ({
      authorName: String(review.author_name || "Google reviewer"),
      authorUrl: review.author_url || null,
      profilePhotoUrl: review.profile_photo_url || null,
      rating: Number.isFinite(review.rating) ? Number(review.rating) : 5,
      text: String(review.text || ""),
      relativeTimeDescription: review.relative_time_description || "",
      time: Number.isFinite(review.time) ? Number(review.time) : null,
    }));
}

export async function GET() {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim();
  const placeId = process.env.GOOGLE_PLACE_ID?.trim();

  if (!apiKey || !placeId) {
    return googleRatingError(
      "NEXT_PUBLIC_GOOGLE_MAPS_API_KEY and GOOGLE_PLACE_ID are required.",
      503,
    );
  }

  try {
    const url = new URL(
      "https://maps.googleapis.com/maps/api/place/details/json",
    );
    url.searchParams.set("place_id", placeId);
    url.searchParams.set("fields", "rating,user_ratings_total,reviews,url");
    url.searchParams.set("key", apiKey);

    const response = await fetch(url, {
      cache: "no-store",
    });

    if (!response.ok) {
      return googleRatingError(
        `Google Places request failed with status ${response.status}.`,
        502,
      );
    }

    const payload = (await response.json()) as GooglePlaceDetailsResponse;

    if (payload.status && payload.status !== "OK") {
      return googleRatingError(
        payload.error_message || `Google Places status: ${payload.status}`,
        502,
      );
    }

    const data = {
      rating: Number(payload.result?.rating),
      reviews: Number(payload.result?.user_ratings_total),
    };

    if (!isValidRatingData(data)) {
      return googleRatingError("Google Places returned no rating data.", 502);
    }

    return NextResponse.json<GoogleRatingPayload>(
      {
        rating: data.rating,
        reviews: data.reviews,
        reviewUrl: payload.result?.url || null,
        googleReviews: mapGoogleReviews(payload.result?.reviews),
      },
      {
        headers: {
          "Cache-Control":
            `public, s-maxage=${MAX_CACHE_SECONDS}, max-age=${MAX_CACHE_SECONDS}, must-revalidate`,
        },
      },
    );
  } catch (error) {
    return googleRatingError(
      error instanceof Error
        ? error.message
        : "Google Places rating lookup failed.",
      502,
    );
  }
}
