export async function api(action, fields = {}, signal) {
  const res = await fetch("/api/creator", {
    signal,
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, ...fields }),
  });
  const data = await res.json();
  if (!res.ok) throw Error(data.error || "Please retry.");
  if (!data && action !== "me") throw Error("Please sign in again.");
  return data;
}
