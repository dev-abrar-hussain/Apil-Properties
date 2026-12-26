export interface JsonLdScriptProps {
  encodedJson: string;
  id?: string;
}

function decodeBase64Utf8(value: string) {
  try {
    if (typeof Buffer !== "undefined") {
      return Buffer.from(value, "base64").toString("utf-8");
    }
    const binary = atob(value);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  } catch {
    return "";
  }
}

export default function JsonLdScript({ encodedJson, id }: JsonLdScriptProps) {
  const json = decodeBase64Utf8(encodedJson);

  if (!json) return null;

  return (
    <script
      id={id}
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}
