export const handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: "Method not allowed" }),
    };
  }

  const { urls } = JSON.parse(event.body);

  if (!Array.isArray(urls) || urls.length === 0) {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: "No URLs provided" }),
    };
  }

  const results = await Promise.all(
    urls.map(async (original) => {
      try {
        const url = original.startsWith("http") ? original : `https://${original}`;
        const response = await fetch(url, {
          redirect: "follow",
          signal: AbortSignal.timeout(10000),
        });
        return { original, resolved: response.url };
      } catch (err) {
        return { original, resolved: original, error: err.message };
      }
    })
  );

  return {
    statusCode: 200,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ results }),
  };
};
