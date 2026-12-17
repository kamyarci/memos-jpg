const pageSize = 25;

const isSigned = (request, url) =>
  request.headers.has("Authorization") ||
  url.searchParams.has("X-Amz-Signature");

function getCorsHeaders(request, env) {
  if (request.headers.get("Origin") !== env.SITE_ORIGIN) return {};

  return {
    "Access-Control-Allow-Origin": env.SITE_ORIGIN,
    "Access-Control-Allow-Methods": "PUT",
    "Access-Control-Allow-Headers": "content-type",
  };
}

async function listFiles(bucket, url) {
  const { objects, cursor } = await bucket.list({
    limit: pageSize,
    cursor: url.searchParams.get("continuation-token") ?? undefined,
  });

  const files = objects
    .map(
      ({ key, size }) =>
        `<Contents><Key>${key}</Key><Size>${size}</Size></Contents>`,
    )
    .join("");
  const next = cursor
    ? `<NextContinuationToken>${cursor}</NextContinuationToken>`
    : "";

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><ListBucketResult>${files}<IsTruncated>${Boolean(cursor)}</IsTruncated>${next}</ListBucketResult>`,
    { headers: { "Content-Type": "application/xml" } },
  );
}

async function handleFile(request, bucket, key) {
  if (request.method === "PUT") {
    await bucket.put(key, await request.arrayBuffer(), {
      httpMetadata: request.headers,
    });

    return new Response(null);
  }

  if (request.method === "DELETE") {
    await bucket.delete(key);

    return new Response(null, { status: 204 });
  }

  const file = await bucket.get(key);

  if (!file) {
    return new Response("<Error><Code>NoSuchKey</Code></Error>", {
      status: 404,
      headers: { "Content-Type": "application/xml" },
    });
  }

  return new Response(request.method === "HEAD" ? null : file.body, {
    headers: { "Content-Length": String(file.size), ETag: file.httpEtag },
  });
}

const storage = {
  async fetch(request, env) {
    const url = new URL(request.url);
    const [, bucketName, ...path] = url.pathname.split("/");
    const key = path.join("/");
    const bucket = {
      "memos-private": env.UPLOADS,
      "memos-public": env.PHOTOS,
    }[bucketName];

    if (url.pathname === "/ready") return new Response("ready");
    if (!bucket) return env.PHOTOS_WORKER.fetch(request);

    const headers = getCorsHeaders(request, env);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers });
    }

    if (!isSigned(request, url)) {
      return new Response(null, { status: 403, headers });
    }

    const response = key
      ? await handleFile(request, bucket, key)
      : await listFiles(bucket, url);

    for (const [name, value] of Object.entries(headers)) {
      response.headers.set(name, value);
    }

    return response;
  },
};

export default storage;
