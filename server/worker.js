// 城市微光・心情牆：匿名分享今晚的心情、互相打氣
const H = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', 'Content-Type': 'application/json; charset=utf-8' };
const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: H });
export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: H });
    const st = env.WALL.get(env.WALL.idFromName('wall'));
    const u = new URL(req.url);
    const ip = req.headers.get('CF-Connecting-IP') || '0';
    return st.fetch('https://do' + u.pathname + u.search, { method: req.method, headers: { 'x-ip': ip, 'x-adm': req.headers.get('x-admin') === env.ADMIN && env.ADMIN ? '1' : '', 'Content-Type': 'application/json' }, body: req.method === 'POST' ? await req.text() : undefined });
  }
};
const CHEERS = ['hug', 'brave', 'rest', 'same', 'tea', 'tmr'];
const MOODS = ['tired', 'lonely', 'calm', 'warm', 'down', 'hope'];
const WHO = ['renter', 'couple', 'family', 'migrant', 'rookie', 'self', ''];
const DAY = () => new Date(Date.now() + 8 * 36e5).toISOString().slice(0, 10);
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
      CREATE TABLE IF NOT EXISTS lim(k TEXT PRIMARY KEY, t INTEGER);
      CREATE TABLE IF NOT EXISTS p(id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, text TEXT, hug INTEGER DEFAULT 0, rep INTEGER DEFAULT 0, ip TEXT);
      CREATE TABLE IF NOT EXISTS kv(k TEXT PRIMARY KEY, v INTEGER);`);
    for (const c of ['tea INTEGER DEFAULT 0', 'tmr INTEGER DEFAULT 0', "nm TEXT DEFAULT ''"]) try { this.sql.exec('ALTER TABLE m ADD COLUMN ' + c) } catch (e) {}
  }
  hit(k, ms) {
    if (this.adm) return true;
    const now = Date.now(), row = [...this.sql.exec('SELECT t FROM lim WHERE k=?', k)][0];
    if (row && now - row.t < ms) return false;
    this.sql.exec('INSERT OR REPLACE INTO lim(k,t) VALUES(?,?)', k, now);
    if (Math.random() < .02) this.sql.exec('DELETE FROM lim WHERE t<?', now - 864e5);
    return true;
  }
  list() {
    const ms = [...this.sql.exec('SELECT id,t,mood,who,nm,text,hug,brave,rest,same,tea,tmr FROM m WHERE rep<3 ORDER BY id DESC LIMIT 40')];
    if (ms.length) {
      const ids = ms.map(x => x.id), rs = [...this.sql.exec(`SELECT id,mid,t,text FROM r WHERE rep<3 AND mid IN (${ids.map(() => '?').join(',')}) ORDER BY id`, ...ids)];
      for (const m of ms) m.re = rs.filter(r => r.mid === m.id).slice(-6).map(({ id, t, text }) => ({ id, t, text }));
    }
    const total = [...this.sql.exec('SELECT COUNT(*) c FROM m')][0].c;
    const lamps = ([...this.sql.exec('SELECT v FROM kv WHERE k=?', 'lamp:' + DAY())][0] || { v: 0 }).v;
    const planes = [...this.sql.exec('SELECT COUNT(*) c FROM p WHERE rep<3')][0].c;
    return J({ ok: 1, total, lamps, planes, moods: ms });
  }
  async fetch(req) {
    const p = new URL(req.url).pathname, ip = req.headers.get('x-ip');
    this.adm = req.headers.get('x-adm') === '1';
    if (req.method === 'GET' && p === '/moods') return this.list();
    const q = new URL(req.url).searchParams, ids = k => (q.get(k) || '').split(',').map(x => +x | 0).filter(x => x > 0).slice(0, 60);
    if (req.method === 'GET' && p === '/mine') {
      const mi = ids('m'), pi = ids('p'), ph = a => a.map(() => '?').join(',');
      const m = mi.length ? [...this.sql.exec(`SELECT id,hug+brave+rest+same+tea+tmr c,(SELECT COUNT(*) FROM r WHERE r.mid=m.id AND r.rep<3) n FROM m WHERE id IN (${ph(mi)})`, ...mi)] : [];
      const pl = pi.length ? [...this.sql.exec(`SELECT id,hug c FROM p WHERE id IN (${ph(pi)})`, ...pi)] : [];
      return J({ ok: 1, m, p: pl });
    }
    if (req.method === 'GET' && p === '/plane') {
      const ex = ids('x'), rows = [...this.sql.exec('SELECT id,t,text,hug FROM p WHERE rep<3 ORDER BY id DESC LIMIT 300')].filter(x => !ex.includes(x.id));
      return J({ ok: 1, plane: rows.length ? rows[Math.random() * rows.length | 0] : null });
    }
    if (req.method !== 'POST') return J({ ok: 1, name: 'city-glimmer-wall' });
    let b; try { b = await req.json() } catch { return J({ ok: 0, err: 'bad' }, 400) }
    if (p === '/moods') {
      const text = clean(b.text, 80);
      if (text.length < 2) return J({ ok: 0, err: '再多寫幾個字吧' }, 400);
      if (BAD.test(text)) return J({ ok: 0, err: '這句話好像有點刺，換個說法好嗎？' }, 400);
      if (!this.hit('p:' + ip, 60e3)) return J({ ok: 0, err: '慢慢來，一分鐘後再分享吧' }, 429);
      let nm = b.who === 'self' ? clean(b.nm, 10) : ''; if (BAD.test(nm)) nm = '';
      this.sql.exec('INSERT INTO m(t,mood,who,nm,text,ip) VALUES(?,?,?,?,?,?)', Date.now(), MOODS.includes(b.mood) ? b.mood : 'calm', WHO.includes(b.who) ? b.who : '', nm, text, ip);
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
    if (p === '/lamp') {
      if (this.hit(`l:${ip}:${DAY()}`, 864e5)) this.sql.exec("INSERT INTO kv(k,v) VALUES(?,1) ON CONFLICT(k) DO UPDATE SET v=v+1", 'lamp:' + DAY());
      return this.list();
    }
    if (p === '/plane') {
      const text = clean(b.text, 50);
      if (text.length < 2) return J({ ok: 0, err: '再多寫幾個字吧' }, 400);
      if (BAD.test(text)) return J({ ok: 0, err: '換句溫柔一點的話吧' }, 400);
      if (!this.hit('f:' + ip, 60e3)) return J({ ok: 0, err: '慢慢來，一分鐘後再摺一架吧' }, 429);
      this.sql.exec('INSERT INTO p(t,text,ip) VALUES(?,?,?)', Date.now(), text, ip);
      this.sql.exec('DELETE FROM p WHERE id <= (SELECT id FROM p ORDER BY id DESC LIMIT 1 OFFSET 1000)');
      return J({ ok: 1, id: [...this.sql.exec('SELECT MAX(id) i FROM p')][0].i });
    }
    if (p === '/phug') {
      if (this.hit(`h:${ip}:${id}`, 864e5 * 30)) this.sql.exec('UPDATE p SET hug=hug+1 WHERE id=?', id);
      return J({ ok: 1 });
    }
    const T = b.k === 'p' ? 'p' : b.r ? 'r' : 'm';
    if (p === '/del' && req.headers.get('x-adm') === '1') {
      this.sql.exec(`DELETE FROM ${T} WHERE id=?`, id);
      if (!b.r) this.sql.exec('DELETE FROM r WHERE mid=?', id);
      return J({ ok: 1 });
    }
    if (p === '/report') {
      if (!this.hit(`x:${ip}:${T}${id}`, 864e5 * 30)) return J({ ok: 1 });
      this.sql.exec(`UPDATE ${T} SET rep=rep+1 WHERE id=?`, id);
      return J({ ok: 1 });
    }
    return J({ ok: 0 }, 404);
  }
}
