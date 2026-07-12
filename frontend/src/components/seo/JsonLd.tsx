/**
 * Renders a JSON-LD structured-data <script> for rich search snippets.
 * Server component — safe to embed the serialized schema directly.
 */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
