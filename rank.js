// 온라인 순위 (Firebase scard-1528c · Firestore REST). 인터넷이 없거나 규칙 게시 전이면 조용히 "연결 안 됨"
window.SCARD_RANK = (() => {
  const ROOT = "projects/scard-1528c/databases/(default)/documents";
  const URL_ = "https://firestore.googleapis.com/v1/" + ROOT;
  const go = async (path, body) => {
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), 8000);
    try {
      const r = await fetch(URL_ + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: ac.signal });
      if (!r.ok) throw new Error("HTTP " + r.status);
      return await r.json();
    } finally { clearTimeout(t); }
  };
  return {
    board: (daily) => { if (!daily) return "all"; const d = new Date(); return "day" + String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0"); },
    async top(board, n = 20) {
      const j = await go(`/rk/${board}:runQuery`, { structuredQuery: { from: [{ collectionId: "s" }], orderBy: [{ field: { fieldPath: "s" }, direction: "DESCENDING" }], limit: n } });
      return j.filter((x) => x.document).map(({ document: { fields: f } }) => ({ n: f.n.stringValue, s: +f.s.integerValue, r: +f.r.integerValue, h: f.h.stringValue }));
    },
    post: (board, { n, s, r, h }) => go(`/rk/${board}/s`, { fields: { n: { stringValue: n }, s: { integerValue: String(s) }, r: { integerValue: String(r) }, h: { stringValue: h } } })
  };
})();
