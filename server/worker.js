// 城市微光・心情牆：匿名分享今晚的心情、互相打氣
const H = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', 'Content-Type': 'application/json; charset=utf-8' };
const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: H });
export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: H });
    const st = env.WALL.get(env.WALL.idFromName('wall'));
    const u = new URL(req.url);
    const ip = req.headers.get('CF-Connecting-IP') || '0';
    return st.fetch('https://do' + u.pathname, { method: req.method, headers: { 'x-ip': ip, 'x-adm': req.headers.get('x-admin') === env.ADMIN && env.ADMIN ? '1' : '', 'Content-Type': 'application/json' }, body: req.method === 'POST' ? await req.text() : undefined });
  }
};
const CHEERS = ['hug', 'brave', 'rest', 'same'];
const MOODS = ['tired', 'lonely', 'calm', 'warm', 'down', 'hope'];
const WHO = ['renter', 'couple', 'family', 'migrant', ''];
const BAD = /幹你|靠北|靠杯|操你|雞掰|機掰|垃圾人|去死|白癡|智障|腦殘|婊|屌|fuck|shit|bitch|色情|約砲|賭場|博弈|加賴|加line|私訊我|line\s*id/i;
function clean(s, max) {
  s = String(s || '').replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
  s = s.replace(/https?:\/\/\S+|www\.\S+|\S+\.(com|tw|net|org|io|cc|me)\S*/gi, '…')
       .replace(/\S+@\S+/g, '…').replace(/\d[\d\s-]{6,}\d/g, '…');
  return s;
}
export class Wall {
  constructor(state) {
    this.sql = state.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS m(id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, mood TEXT, who TEXT, text TEXT, hug INTEGER DEFAULT 0, brave INTEGER DEFAULT 0, rest INTEGER DEFAULT 0, same INTEGER DEFAULT 0, rep INTEGER DEFAULT 0, ip TEXT);
      CREATE TABLE IF NOT EXISTS r(id INTEGER PRIMARY KEY AUTOINCREMENT, mid INTEGER, t INTEGER, text TEXT, rep INTEGER DEFAULT 0, ip TEXT);
      CREATE TABLE IF NOT EXISTS lim(k TEXT PRIMARY KEY, t INTEGER);`);
  }
  hit(k, ms) {
    const now = Date.now(), row = [...this.sql.exec('SELECT t FROM lim WHERE k=?', k)][0];
    if (row && now - row.t < ms) return false;
    this.sql.exec('INSERT OR REPLACE INTO lim(k,t) VALUES(?,?)', k, now);
    if (Math.random() < .02) this.sql.exec('DELETE FROM lim WHERE t<?', now - 864e5);
    return true;
  }
  list() {
    const ms = [...this.sql.exec('SELECT id,t,mood,who,text,hug,brave,rest,same FROM m WHERE rep<3 ORDER BY id DESC LIMIT 40')];
    if (ms.length) {
      const ids = ms.map(x => x.id), rs = [...this.sql.exec(`SELECT id,mid,t,text FROM r WHERE rep<3 AND mid IN (${ids.map(() => '?').join(',')}) ORDER BY id`, ...ids)];
      for (const m of ms) m.re = rs.filter(r => r.mid === m.id).slice(-6).map(({ id, t, text }) => ({ id, t, text }));
    }
    const total = [...this.sql.exec('SELECT COUNT(*) c FROM m')][0].c;
    return J({ ok: 1, total, moods: ms });
  }
  async fetch(req) {
    const p = new URL(req.url).pathname, ip = req.headers.get('x-ip');
    if (req.method === 'GET' && p === '/moods') return this.list();
    if (req.method !== 'POST') return J({ ok: 1, name: 'city-glimmer-wall' });
    let b; try { b = await req.json() } catch { return J({ ok: 0, err: 'bad' }, 400) }
    if (p === '/moods') {
      const text = clean(b.text, 80);
      if (text.length < 2) return J({ ok: 0, err: '再多寫幾個字吧' }, 400);
      if (BAD.test(text)) return J({ ok: 0, err: '這句話好像有點刺，換個說法好嗎？' }, 400);
      if (!this.hit('p:' + ip, 60e3)) return J({ ok: 0, err: '慢慢來，一分鐘後再分享吧' }, 429);
      this.sql.exec('INSERT INTO m(t,mood,who,text,ip) VALUES(?,?,?,?,?)', Date.now(), MOODS.includes(b.mood) ? b.mood : 'calm', WHO.includes(b.who) ? b.who : '', text, ip);
      this.sql.exec('DELETE FROM m WHERE id <= (SELECT id FROM m ORDER BY id DESC LIMIT 1 OFFSET 500)');
      return this.list();
    }
    const id = +b.id | 0;
    if (p === '/cheer') {
      if (!CHEERS.includes(b.kind)) return J({ ok: 0 }, 400);
      if (!this.hit(`c:${ip}:${id}:${b.kind}`, 864e5)) return J({ ok: 0, err: '已經送過囉' }, 429);
      this.sql.exec(`UPDATE m SET ${b.kind}=${b.kind}+1 WHERE id=?`, id);
      return J({ ok: 1 });
    }
    if (p === '/reply') {
      const text = clean(b.text, 40);
      if (text.length < 2 || BAD.test(text)) return J({ ok: 0, err: '換句溫柔一點的話吧' }, 400);
      if (!this.hit('r:' + ip, 20e3)) return J({ ok: 0, err: '慢慢來，稍等一下再留言' }, 429);
      this.sql.exec('INSERT INTO r(mid,t,text,ip) VALUES(?,?,?,?)', id, Date.now(), text, ip);
      return this.list();
    }
    if (p === '/del' && req.headers.get('x-adm') === '1') {
      this.sql.exec(`DELETE FROM ${b.r ? 'r' : 'm'} WHERE id=?`, id);
      if (!b.r) this.sql.exec('DELETE FROM r WHERE mid=?', id);
      return J({ ok: 1 });
    }
    if (p === '/report') {
      if (!this.hit(`x:${ip}:${b.r ? 'r' : 'm'}${id}`, 864e5 * 30)) return J({ ok: 1 });
      this.sql.exec(`UPDATE ${b.r ? 'r' : 'm'} SET rep=rep+1 WHERE id=?`, id);
      return J({ ok: 1 });
    }
    return J({ ok: 0 }, 404);
  }
}
