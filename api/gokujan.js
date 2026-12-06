// 極雀（Gokujan）レビュー取得API（Vercel Serverless Function）
//
// ブラウザはCORSのため gokujan.com へ直接アクセスできないので、
// この関数が代わりに取得し、解析データJSONをそのまま返す。
// 変換はフロント側（index.html内の convertGokujan）が行う。
//
// 注意: result APIが返す jsonUrl にはトークンが含まれるため、
// jsonUrl 自体はクライアントへ返さない。取得した解析データJSONには
// トークンは含まれていない（検証済み）。

const BASE = "https://gokujan.com";
const UA = { "User-Agent": "Mozilla/5.0 (personal review tool)" };

async function fetchJson(url) {
  const r = await fetch(url, { headers: UA, redirect: "manual" });
  if (r.status >= 300 && r.status < 400) {
    throw new Error("予期しないリダイレクトが発生しました");
  }
  if (!r.ok) throw new Error("取得に失敗しました（HTTP " + r.status + "）");
  return r.json();
}

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  if (req.method === "OPTIONS") {
    res.status(204).end();
    return;
  }
  try {
    const url = new URL(req.url, "http://localhost");
    const id = (url.searchParams.get("id") || "").trim();
    if (!/^[0-9a-fA-F]{16,32}$/.test(id)) {
      res.status(400).json({ error: "レビューIDの形式が正しくありません" });
      return;
    }
    const meta = await fetchJson(BASE + "/api/v2/tasks/" + id + "/result");
    if (!meta || !meta.success || !meta.data) {
      res.status(404).json({ error: "レビューが見つかりませんでした" });
      return;
    }
    let jsonUrl = meta.data.jsonUrl;
    if (!jsonUrl) {
      res.status(422).json({ error: "このレビューは旧形式のため自動抽出に未対応です" });
      return;
    }
    if (jsonUrl.startsWith("/")) jsonUrl = BASE + jsonUrl;
    const u = new URL(jsonUrl);
    if (u.protocol !== "https:" || u.host !== "gokujan.com") {
      res.status(502).json({ error: "解析データの取得先が想定外でした" });
      return;
    }
    const data = await fetchJson(jsonUrl);
    // レビューは不変なので少しキャッシュして極雀側への負荷を抑える
    res.setHeader("Cache-Control", "public, max-age=300");
    res.status(200).json(data);
  } catch (e) {
    res.status(502).json({ error: "極雀の解析データを取得できませんでした：" + (e && e.message ? e.message : "通信エラー") });
  }
};
