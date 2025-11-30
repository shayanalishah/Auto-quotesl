export default function handler(req, res) {
  // Map of offer ids -> destination affiliate URLs (with placeholder)
  const map = {
    "go-car-quote-auto-insurance":
      "https://adswinleads.o18.link/c?o=21843210&m=21935&a=721565&aff_click_id={replace_it}&sub_aff_id={replace_it}",

    "super-auto-budget":
      "https://adswinleads.o18.link/c?o=21812552&m=21935&a=721565&aff_click_id={replace_it}&sub_aff_id={replace_it}",

    "auto-quote-hub":
      "https://adswinleads.o18.link/c?o=21852507&m=21935&a=721565&aff_click_id={replace_it}&sub_aff_id={replace_it}"
  };

  const id = req.query.id;
  const dest = map[id];

  if (!dest) {
    return res.status(404).json({ error: "Unknown link id" });
  }

  // Build click IDs (use provided ones if present)
  const clickId = req.query.aff_click_id || req.query.ad_id || ("r" + Date.now().toString(36));
  const subId = req.query.sub_aff_id || req.query.adset_id || req.query.campaign_id || clickId;

  // Replace placeholders for aff_click_id / sub_aff_id
  let final = dest.replace(/{replace_it}/g, encodeURIComponent(clickId));

  // UTM and tracking keys we want to pass forward
  const UTM_KEYS = [
    "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term",
    "fbclid", "gclid", "msclkid", "campaign_id", "adset_id", "ad_id", "src"
  ];

  const u = new URL(final);

  // ensure click ids are present as params
  u.searchParams.set("aff_click_id", clickId);
  u.searchParams.set("sub_aff_id", subId);

  for (const k of UTM_KEYS) {
    if (req.query[k] && !u.searchParams.has(k)) {
      u.searchParams.set(k, req.query[k]);
    }
  }

  // optional headers for privacy & disable cache
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Referrer-Policy", "no-referrer");

  // Temporary redirect
  return res.redirect(302, u.toString());
}
