interface StoredPhoto {
  httpEtag: string;
  body?: ReadableStream;
}

interface Env {
  PHOTOS: {
    get(
      key: string,
      options: { onlyIf?: { etagDoesNotMatch: string } },
    ): Promise<StoredPhoto | null>;
  };
}

const photoPath =
  /^\/photos\/[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}\.webp$/;

const cacheControl = `public, max-age=${30 * 24 * 60 * 60}, immutable`;

function getKnownEtag(request: Request) {
  const header = request.headers.get("If-None-Match");

  return header?.match(/^(?:W\/)?"([^"]+)"$/)?.[1];
}

const refuse = (status: number, headers?: HeadersInit) =>
  new Response(null, {
    status,
    headers: { "Cache-Control": "no-store", ...headers },
  });

const worker = {
  async fetch(request: Request, env: Env) {
    const { pathname } = new URL(request.url);

    if (!photoPath.test(pathname)) return refuse(404);
    if (request.method !== "GET") return refuse(405, { Allow: "GET" });

    const knownEtag = getKnownEtag(request);

    const photo = await env.PHOTOS.get(pathname.slice(1), {
      onlyIf: knownEtag ? { etagDoesNotMatch: knownEtag } : undefined,
    });

    if (!photo) return refuse(404);

    return new Response(photo.body ?? null, {
      status: photo.body ? 200 : 304,
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": cacheControl,
        ETag: photo.httpEtag,
        "X-Content-Type-Options": "nosniff",
      },
    });
  },
};

export default worker;
