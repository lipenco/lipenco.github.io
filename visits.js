(() => {
  const page = new URL(location.href);
  const preference = page.searchParams.get("visit-notifications");
  const storageKey = "lipenco.visit-notifications";

  try {
    if (preference === "off") localStorage.setItem(storageKey, "off");
    if (preference === "on") localStorage.removeItem(storageKey);
    if (preference === "off" || preference === "on") {
      page.searchParams.delete("visit-notifications");
      history.replaceState(history.state, "", page);
      return;
    }
    if (localStorage.getItem(storageKey) === "off") return;
  } catch {
    // Still honor the exclusion link for this load if storage is unavailable.
    if (preference === "off" || preference === "on") return;
  }

  const endpoint = window.STUDIO?.visitEndpoint;
  if (!endpoint) return;

  const notify = () => {
    if (document.visibilityState !== "visible") return;
    document.removeEventListener("visibilitychange", notify);

    const referrer = document.referrer ? new URL(document.referrer) : null;
    fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "omit",
      keepalive: true,
      body: JSON.stringify({
        path: page.pathname,
        section: page.hash.slice(1),
        referrer: referrer?.hostname ?? "",
      }),
    }).catch(() => {});
  };

  document.addEventListener("visibilitychange", notify);
  notify();
})();
