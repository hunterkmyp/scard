// 온라인 순위 (Firebase scard-1528c · Firestore REST)
// KEY 가 비어 있으면 로그인 없이 올림(firestore.rules).
// KEY(웹 API 키)를 넣으면 익명 로그인 + 한 브라우저에 기록 하나(firestore.secure.rules).
window.SCARD_RANK = (() => {
  const KEY = "";
  const ROOT = "projects/scard-1528c/databases/(default)/documents";
  const DB = "https://firestore.googleapis.com/v1/" + ROOT, AUTH_KEY = "melis_scard_auth_v1";
  async function call(url, opt = {}) {
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), 8000);
    try {
      const r = await fetch(url, { ...opt, signal: ac.signal });
      if (!r.ok) throw Object.assign(new Error("HTTP " + r.status), { status: r.status });
      return await r.json();
    } finally { clearTimeout(t); }
  }
  const json = (body, token) => ({ method: "POST", headers: { "Content-Type": "application/json", ...(token ? { Authorization: "Bearer " + token } : {}) }, body: JSON.stringify(body) });

  // ---- 익명 로그인: 이름 · 메일 없이 이 브라우저만 구분 ----
  let me = null;
  async function login() {
    if (me && me.until > Date.now()) return me;
    const keep = (id, token, refresh, sec) => {
      me = { id, token, until: Date.now() + (sec - 120) * 1000 };
      try { localStorage.setItem(AUTH_KEY, refresh); } catch (_) {}
      return me;
    };
    let old = null; try { old = localStorage.getItem(AUTH_KEY); } catch (_) {}
    if (old) {
      try {
        const j = await call("https://securetoken.googleapis.com/v1/token?key=" + KEY, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: "grant_type=refresh_token&refresh_token=" + encodeURIComponent(old) });
        return keep(j.user_id, j.id_token, j.refresh_token, +j.expires_in);
      } catch (e) { if (e.status !== 400) throw e; } // 400 = 지워진 로그인 → 새로 만듦
    }
    const j = await call("https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=" + KEY, json({ returnSecureToken: true }));
    return keep(j.localId, j.idToken, j.refreshToken, +j.expiresIn);
  }

  return {
    secure: !!KEY,
    dayBoard: (ymd) => "day" + ymd.slice(2).replace(/-/g, ""), // 2027-01-01 → day270101
    async top(board, n = 20) {
      const j = await call(`${DB}/rk/${board}:runQuery`, json({ structuredQuery: { from: [{ collectionId: "s" }], orderBy: [{ field: { fieldPath: "s" }, direction: "DESCENDING" }], limit: n } }));
      return j.filter((x) => x.document).map(({ document: { fields: f } }) => ({ n: f.n.stringValue, s: +f.s.integerValue, r: +f.r.integerValue, h: f.h.stringValue }));
    },
    // "ok" = 올림, "kept" = 이미 더 높은(또는 오늘 첫 판) 기록이 있어 그대로 둠
    async post(board, { n, s, r, h }) {
      const fields = { n: { stringValue: n }, s: { integerValue: String(s) }, r: { integerValue: String(r) }, h: { stringValue: h } };
      if (!KEY) { await call(`${DB}/rk/${board}/s`, json({ fields })); return "ok"; }
      const u = await login(), path = `rk/${board}/s/${u.id}`;
      const had = await call(`${DB}/${path}`, { headers: { Authorization: "Bearer " + u.token } }).catch((e) => { if (e.status === 404) return null; throw e; });
      if (had && (board.startsWith("day") || +had.fields.s.integerValue >= s)) return "kept";
      await call(`${DB}:commit`, json({ writes: [{ update: { name: `${ROOT}/${path}`, fields }, updateTransforms: [{ fieldPath: "t", setToServerValue: "REQUEST_TIME" }] }] }, u.token));
      return "ok";
    }
  };
})();
