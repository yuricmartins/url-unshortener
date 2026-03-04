const inputEl = document.getElementById("input");
const outputEl = document.getElementById("output");
const convertBtn = document.getElementById("convert-btn");
const copyBtn = document.getElementById("copy-btn");

convertBtn.addEventListener("click", async () => {
  const text = inputEl.value.trim();
  if (!text) return;

  const urls = text.split("\n").map((l) => l.trim()).filter(Boolean);
  if (urls.length === 0) return;

  convertBtn.disabled = true;
  convertBtn.textContent = "Resolving...";
  outputEl.value = "";
  copyBtn.disabled = true;

  try {
    const response = await fetch("/.netlify/functions/resolve-url", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ urls }),
    });

    const data = await response.json();

    if (data.error) {
      outputEl.value = `Error: ${data.error}`;
      return;
    }

    outputEl.value = data.results.map((r) => r.resolved).join("\n");
    copyBtn.disabled = false;
  } catch (err) {
    outputEl.value = `Error: ${err.message}`;
  } finally {
    convertBtn.disabled = false;
    convertBtn.textContent = "Convert";
  }
});

copyBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(outputEl.value);
    const original = copyBtn.textContent;
    copyBtn.textContent = "Copied!";
    setTimeout(() => {
      copyBtn.textContent = original;
    }, 1500);
  } catch {
    outputEl.select();
    document.execCommand("copy");
  }
});
