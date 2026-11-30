const DAY_LIMIT = 75;
const MONTH_LIMIT = 2250;
const SECTIONS = new Set(["main", "home", "works", "about", "contact"]);

export class VisitBudget {
  constructor(state) {
    this.sql = state.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS budget (
      id INTEGER PRIMARY KEY,
      day TEXT NOT NULL,
      month TEXT NOT NULL,
      daily INTEGER NOT NULL,
      monthly INTEGER NOT NULL
    )`);
  }

  async fetch() {
    const day = new Date().toISOString().slice(0, 10);
    const month = day.slice(0, 7);
    const result = this.sql.exec(`
      INSERT INTO budget (id, day, month, daily, monthly) VALUES (1, ?, ?, 1, 1)
      ON CONFLICT(id) DO UPDATE SET
        daily = CASE WHEN budget.day = excluded.day THEN budget.daily + 1 ELSE 1 END,
        monthly = CASE WHEN budget.month = excluded.month THEN budget.monthly + 1 ELSE 1 END,
        day = excluded.day,
        month = excluded.month
      WHERE (budget.day != excluded.day OR budget.daily < ?)
        AND (budget.month != excluded.month OR budget.monthly < ?)
      RETURNING id
    `, day, month, DAY_LIMIT, MONTH_LIMIT).toArray();
    return new Response(null, { status: result.length ? 204 : 429 });
  }
}

function deviceSummary(agent) {
  const browsers = [
    [/Edg(?:A|iOS)?\//, "Edge"],
    [/OPR\//, "Opera"],
    [/SamsungBrowser\//, "Samsung Internet"],
    [/(Firefox|FxiOS)\//, "Firefox"],
    [/(Chrome|CriOS)\//, "Chrome"],
    [/Safari\//, "Safari"],
  ];
  const browser = browsers.find(([pattern]) => pattern.test(agent))?.[1];
  const os = agent.match(/Android|iPhone|iPad|Windows|Macintosh|CrOS|Linux/)?.[0];
  return [
    browser || "Unknown browser",
    os || "Unknown platform",
  ].join(" / ");
}

export async function visit(request, env, data, reply, sendEmail) {
  const path = data?.path;
  if (path !== "/" && path !== "/index.html") {
    return reply({ error: "Unknown page." }, 400);
  }
  const suffix = SECTIONS.has(data?.section) ? `#${data.section}` : "";
  const from = typeof data?.referrer === "string" && /^[a-z0-9.-]{1,253}$/i.test(data.referrer)
    ? data.referrer : "Direct or unavailable";
  const cf = request.cf ?? {};
  const location = [cf.city, cf.region, cf.country].filter(Boolean).join(", ");
  const language = request.headers.get("Accept-Language")?.match(/^[a-z]{2,8}(?:-[a-z0-9]{1,8})*/i)?.[0];

  const budget = env.VISIT_BUDGET.get(env.VISIT_BUDGET.idFromName("site"));
  const slot = await budget.fetch("https://budget.internal/reserve", { method: "POST" });
  if (slot.status !== 204) return reply({ error: "Visit notification limit reached." }, 429);

  const sent = await sendEmail(env, {
    subject: "New visit to lipen.co",
    text: [
      `Time (UTC): ${new Date().toISOString()}`,
      `Page: ${request.headers.get("Origin")}${path}${suffix}`,
      `Approximate location: ${location || "Unavailable"}`,
      `Network time zone: ${cf.timezone || "Unavailable"}`,
      `Device: ${deviceSummary(request.headers.get("User-Agent") || "")}`,
      `Browser language: ${language || "Unavailable"}`,
      `Referrer: ${from}`,
    ].join("\n"),
  });
  return sent ? reply({ ok: true }, 200) : reply({ error: "Email service unavailable." }, 502);
}
