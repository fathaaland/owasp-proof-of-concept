// ZÁMĚRNĚ ZRANITELNÉ. Jen pro demo, nikdy nenasazovat.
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
        // A01: chybí kontrola, komu faktura patří.
        const row = db.prepare('SELECT * FROM invoices WHERE id = ?').get(Number(detail[1]));
        return row ? send(200, row) : send(404, { error: 'not found' });
      }

      if (url.pathname === '/api/invoices') {
        // A05: vstup se skládá přímo do SQL.
        const q = url.searchParams.get('q') ?? '';
        const sql = `SELECT * FROM invoices WHERE tenant = '${user.tenant}' AND title LIKE '%${q}%'`;
        return send(200, db.prepare(sql).all());
      }

      if (url.pathname === '/api/export') {
        // A10: při chybě v kontrole oprávnění se přístup povolí.
        let allowed = true;
        try {
          allowed = permissions[user.role].export;
        } catch {}
        // A09: odmítnutý přístup se neloguje.
        if (!allowed) return send(403, { error: 'forbidden' });
        return send(200, db.prepare('SELECT * FROM invoices WHERE tenant = ?').all(user.tenant));
      }

      return send(404, { error: 'not found' });
    } catch (err) {
      // A10/A02: detail chyby jde ke klientovi.
      return send(500, { error: err.message });
    }
  });
}
