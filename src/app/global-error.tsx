"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  console.error("FULL ERROR:", error);

  return (
    <html>
      <body style={{ padding: 20, fontFamily: "sans-serif" }}>
        <h1>Server Error</h1>

        <p>
          <b>Message:</b> {String(error.message)}
        </p>
        <p>
          <b>Digest:</b> {error.digest ?? "—"}
        </p>

        <pre style={{ whiteSpace: "pre-wrap", color: "red" }}>
          {JSON.stringify(error, null, 2)}
        </pre>

        <button onClick={() => reset()}>Retry</button>
      </body>
    </html>
  );
}
