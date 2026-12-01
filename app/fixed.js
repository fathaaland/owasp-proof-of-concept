// Opravená verze pro scénáře v test/security.test.js. Není to produkční šablona.
import { createServer } from 'node:http';
import { createDb, users, permissions } from './db.js';

export function createApp({ log = () => {} } = {}) {
  const db = createDb();
  return createServer((req, res) => {
    const send = (status, body) => {
      res.writeHead(status, { 'content-type': 'application/json' });
      res.end(JSON.stringify(body));
    };
    try {
      const url = new URL(req.url, 'http://localhost');
      const user = users[req.headers.authorization?.replace('Bearer ', '')];
      if (!user) return send(401, { error: 'unauthorized' });

      const detail = url.pathname.match(/^\/api\/invoices\/(\d+)$/);
      if (detail) {
        // A01: tenant je součástí dotazu. Cizí i neexistující záznam vrací 404.
        const row = db
          .prepare('SELECT * FROM invoices WHERE id = ? AND tenant = ?')
          .get(Number(detail[1]), user.tenant);
        return row ? send(200, row) : send(404, { error: 'not found' });
      }

      if (url.pathname === '/api/invoices') {
        // A05: parametrizovaný dotaz.
        const q = url.searchParams.get('q') ?? '';
        const rows = db
          .prepare("SELECT * FROM invoices WHERE tenant = ? AND title LIKE '%' || ? || '%'")
          .all(user.tenant, q);
        return send(200, rows);
      }

      if (url.pathname === '/api/export') {
        // A10: přístup jen při výslovném povolení.
        if (permissions[user.role]?.export !== true) {
          // A09: odmítnutí se loguje bez tokenu.
          log({ event: 'access_denied', user: user.name, path: url.pathname });
          return send(403, { error: 'forbidden' });
        }
        return send(200, db.prepare('SELECT * FROM invoices WHERE tenant = ?').all(user.tenant));
      }

      return send(404, { error: 'not found' });
    } catch (err) {
      log({ event: 'internal_error', message: err.message });
      return send(500, { error: 'internal error' });
    }
  });
}
