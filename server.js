/**
 * Hola Mundo PaaS - AWS Elastic Beanstalk
 * Ioshua Rosero (igabrielrm) - GPWP-139 / ESPACIO
 *
 * Micro-API REST + Dashboard web en Node.js puro (sin dependencias).
 * Escucha en process.env.PORT || 8080
 */

const http = require('http');
const os = require('os');
const { URL } = require('url');

const PORT = process.env.PORT || 8080;
const APP_ENV = process.env.APP_ENV || 'QA/PROD';
const startedAt = Date.now();

// Bitácora en memoria (se reinicia al reiniciar el proceso/instancia)
let logs = [
  {
    id: 1,
    message: 'Despliegue inicial del Hola Mundo en Elastic Beanstalk',
    env: 'QA',
    at: new Date().toISOString()
  },
  {
    id: 2,
    message: 'Verificación de health check /health (200 OK)',
    env: APP_ENV.includes('PROD') ? 'PROD' : 'QA',
    at: new Date().toISOString()
  }
];
let nextId = 3;

function json(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  });
  res.end(body);
}

function html(res, status, body) {
  res.writeHead(status, {
    'Content-Type': 'text/html; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
      if (data.length > 1_000_000) {
        reject(new Error('Payload demasiado grande'));
        req.destroy();
      }
    });
    req.on('end', () => {
      if (!data) return resolve({});
      try {
        resolve(JSON.parse(data));
      } catch (e) {
        reject(new Error('JSON inválido'));
      }
    });
    req.on('error', reject);
  });
}

function getStatus() {
  const mem = process.memoryUsage();
  return {
    status: 'UP',
    app: 'hola-mundo-beanstalk',
    project: 'ESPACIO (GPWP-139)',
    author: 'Ioshua Rosero (igabrielrm)',
    environment: APP_ENV,
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor((Date.now() - startedAt) / 1000),
    nodeVersion: process.version,
    platform: process.platform,
    arch: process.arch,
    hostname: os.hostname(),
    pid: process.pid,
    memory: {
      rssMB: +(mem.rss / 1024 / 1024).toFixed(2),
      heapUsedMB: +(mem.heapUsed / 1024 / 1024).toFixed(2),
      heapTotalMB: +(mem.heapTotal / 1024 / 1024).toFixed(2)
    },
    port: String(PORT)
  };
}

function renderDashboard() {
  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Hola Mundo PaaS — AWS Elastic Beanstalk | Ioshua Rosero</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <style>
    :root {
      --bg:#0a0f1a; --bg2:#111827; --card:#141c2f; --card2:#18233a;
      --border:rgba(255,255,255,.08); --text:#e8edf7; --muted:#9aa7c2;
      --aws:#ff9900; --aws2:#ffb84d; --green:#22c55e; --red:#ef4444; --blue:#60a5fa;
      --radius:16px;
    }
    *{box-sizing:border-box}
    body{margin:0;font-family:'Inter',system-ui,sans-serif;background:radial-gradient(ellipse at top,#1a2238 0%,var(--bg) 50%);color:var(--text);min-height:100vh;line-height:1.5}
    .wrap{max-width:1200px;margin:0 auto;padding:24px 20px 40px}
    .top{display:flex;justify-content:space-between;gap:16px;align-items:center;flex-wrap:wrap;margin-bottom:22px}
    .brand{display:flex;gap:14px;align-items:center}
    .logo{width:52px;height:52px;border-radius:14px;background:linear-gradient(135deg,#2a1f0a,#3a2a0f);border:1px solid rgba(255,153,0,.35);display:grid;place-items:center;color:var(--aws);font-weight:800;font-size:1.1rem}
    .kicker{margin:0;color:var(--muted);font-size:.78rem;text-transform:uppercase;letter-spacing:.08em}
    h1{margin:2px 0 0;font-size:1.7rem}
    h1 span{color:var(--aws)}
    .env-pill{display:inline-flex;align-items:center;gap:10px;padding:12px 18px;border-radius:999px;background:rgba(255,153,0,.08);border:1px solid rgba(255,153,0,.25);font-size:.95rem}
    .dot{width:10px;height:10px;border-radius:50%;background:var(--green);box-shadow:0 0 0 4px rgba(34,197,94,.15);animation:pulse 2s infinite}
    @keyframes pulse{0%{box-shadow:0 0 0 0 rgba(34,197,94,.6)}70%{box-shadow:0 0 0 10px rgba(34,197,94,0)}100%{box-shadow:0 0 0 0 rgba(34,197,94,0)}}
    .hero{background:linear-gradient(180deg,rgba(255,153,0,.08),rgba(255,255,255,.02));border:1px solid rgba(255,153,0,.18);border-radius:var(--radius);padding:24px;margin-bottom:20px}
    .eyebrow{margin:0 0 8px;color:#f3c97a;font-size:.78rem;text-transform:uppercase;letter-spacing:.08em;font-weight:600}
    .hero h2{margin:0;font-size:2rem}
    .hero h2 .g{background:linear-gradient(90deg,#ffb84d,#ff9900);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text}
    .hero p{color:var(--muted);max-width:760px;margin:12px 0 16px}
    .pills{display:flex;gap:10px;flex-wrap:wrap}
    .pill{padding:8px 12px;border-radius:999px;background:rgba(255,255,255,.05);border:1px solid var(--border);font-size:.84rem;color:#dbe3f5}
    .grid{display:grid;grid-template-columns:1fr 1.2fr;gap:20px}
    .card{background:var(--card);border:1px solid var(--border);border-radius:var(--radius);padding:22px;min-width:0}
    .card-h{display:flex;justify-content:space-between;gap:10px;align-items:flex-start;margin-bottom:8px;flex-wrap:wrap}
    .card h3{margin:0;font-size:1.2rem}
    .muted{color:var(--muted);margin:0 0 16px;font-size:.92rem}
    .chip{padding:6px 10px;border-radius:999px;font-size:.72rem;font-weight:700;background:rgba(255,153,0,.12);color:#ffd28a;border:1px solid rgba(255,153,0,.25);white-space:nowrap}
    .chip.green{background:rgba(34,197,94,.12);color:#86efac;border-color:rgba(34,197,94,.25)}
    .stats{display:grid;grid-template-columns:1fr 1fr;gap:12px}
    .stat{background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.06);border-radius:12px;padding:14px;min-width:0}
    .stat .k{display:block;font-size:.72rem;color:var(--muted);text-transform:uppercase;letter-spacing:.04em;margin-bottom:4px}
    .stat .v{display:block;font-size:1rem;font-weight:700;word-break:break-word}
    .stat .v.good{color:#86efac}
    .stat .v.aws{color:#ffcc80}
    .refresh-row{margin-top:16px;display:flex;gap:10px;align-items:center;flex-wrap:wrap}
    .btn{border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.05);color:var(--text);padding:10px 14px;border-radius:10px;font:inherit;font-size:.86rem;cursor:pointer}
    .btn:hover{background:rgba(255,255,255,.1)}
    .btn-primary{background:rgba(255,153,0,.15);border-color:rgba(255,153,0,.35);color:#ffd28a}
    .btn-primary:hover{background:rgba(255,153,0,.22)}
    .btn-danger{background:rgba(239,68,68,.1);border-color:rgba(239,68,68,.25);color:#fca5a5;padding:7px 10px;font-size:.78rem}
    .small-note{font-size:.76rem;color:#7f8ba8}
    /* Logs */
    .form{display:grid;grid-template-columns:1fr 160px auto;gap:10px;margin-bottom:16px}
    input,select{width:100%;padding:12px 12px;border-radius:10px;border:1px solid rgba(255,255,255,.12);background:#0f1729;color:var(--text);font:inherit;font-size:.9rem}
    input:focus,select:focus{outline:2px solid rgba(255,153,0,.35);border-color:rgba(255,153,0,.4)}
    .log-list{display:flex;flex-direction:column;gap:10px;max-height:420px;overflow:auto;padding-right:4px}
    .log-item{display:flex;justify-content:space-between;gap:12px;align-items:flex-start;padding:14px;background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.06);border-radius:12px}
    .log-main{min-width:0}
    .log-msg{margin:0 0 6px;font-size:.92rem;word-break:break-word}
    .log-meta{display:flex;gap:8px;flex-wrap:wrap;align-items:center;font-size:.74rem;color:var(--muted)}
    .tag{padding:3px 8px;border-radius:999px;font-weight:700;font-size:.68rem}
    .tag.qa{background:rgba(96,165,250,.14);color:#93c5fd;border:1px solid rgba(96,165,250,.25)}
    .tag.prod{background:rgba(34,197,94,.12);color:#86efac;border:1px solid rgba(34,197,94,.25)}
    .empty{padding:24px;text-align:center;color:var(--muted);border:1px dashed rgba(255,255,255,.12);border-radius:12px}
    .footer{margin-top:20px;text-align:center;color:#7f8ba8;font-size:.82rem}
    .health-line{margin-top:16px;padding:12px 14px;background:rgba(34,197,94,.06);border:1px solid rgba(34,197,94,.18);border-radius:10px;font-size:.84rem;color:#cdebd7}
    .health-line code{background:rgba(255,255,255,.08);padding:2px 6px;border-radius:6px}
    @media (max-width:980px){.grid{grid-template-columns:1fr}}
    @media (max-width:700px){.form{grid-template-columns:1fr}.stats{grid-template-columns:1fr}h1{font-size:1.35rem}.hero h2{font-size:1.6rem}}
  </style>
</head>
<body>
  <div class="wrap">
    <header class="top">
      <div class="brand">
        <div class="logo">EB</div>
        <div>
          <p class="kicker">Despliegue PaaS</p>
          <h1>Hola Mundo en <span>AWS Elastic Beanstalk</span></h1>
        </div>
      </div>
      <div class="env-pill">
        <span class="dot"></span>
        <span style="color:#f3c97a">Ambiente:</span>
        <strong id="envBadge">${escapeHtml(APP_ENV)}</strong>
      </div>
    </header>

    <section class="hero">
      <p class="eyebrow">GPWP-139 · Investigación y despliegue práctico PaaS</p>
      <h2>Proyecto <span class="g">ESPACIO</span></h2>
      <p>Micro-API REST + dashboard en Node.js puro (módulo <code>http</code>, sin dependencias). Muestra estado real del proceso/instancia y una bitácora de despliegues funcional en memoria.</p>
      <div class="pills">
        <span class="pill">👤 Ioshua Rosero</span>
        <span class="pill">🐙 igabrielrm</span>
        <span class="pill">⚙️ Node.js <span id="nodeV">-</span></span>
        <span class="pill">🩺 <code>/health</code> para Health Check</span>
      </div>
    </section>

    <div class="grid">
      <section class="card">
        <div class="card-h">
          <div>
            <p class="eyebrow">Estado en tiempo real</p>
            <h3>Instancia / Contenedor</h3>
          </div>
          <span class="chip green" id="statusChip">UP</span>
        </div>
        <p class="muted">Datos consultados al servidor vía <code>GET /api/status</code>.</p>

        <div class="stats">
          <div class="stat"><span class="k">Ambiente (APP_ENV)</span><span class="v aws" id="sEnv">-</span></div>
          <div class="stat"><span class="k">Estado</span><span class="v good" id="sStatus">-</span></div>
          <div class="stat"><span class="k">Uptime</span><span class="v" id="sUptime">-</span></div>
          <div class="stat"><span class="k">Hora servidor</span><span class="v" id="sTime">-</span></div>
          <div class="stat"><span class="k">Memoria RSS</span><span class="v" id="sRss">-</span></div>
          <div class="stat"><span class="k">Heap usado</span><span class="v" id="sHeap">-</span></div>
          <div class="stat"><span class="k">Node.js</span><span class="v" id="sNode">-</span></div>
          <div class="stat"><span class="k">Plataforma / Arch</span><span class="v" id="sPlatform">-</span></div>
          <div class="stat"><span class="k">Hostname</span><span class="v" id="sHost">-</span></div>
          <div class="stat"><span class="k">PID / Puerto</span><span class="v" id="sPid">-</span></div>
        </div>

        <div class="refresh-row">
          <button class="btn" id="refreshStatus" type="button">Actualizar estado</button>
          <span class="small-note" id="statusNote">Auto-actualiza cada 5s</span>
        </div>
        <div class="health-line">Health check para EB: <code>GET /health</code> → <strong>200 OK</strong> (JSON). Úsalo al configurar el entorno.</div>
      </section>

      <section class="card">
        <div class="card-h">
          <div>
            <p class="eyebrow">Funcionalidad en vivo</p>
            <h3>Bitácora de despliegues</h3>
          </div>
          <span class="chip" id="logCount">0 registros</span>
        </div>
        <p class="muted">Agrega/elimina registros (almacenados en memoria RAM del proceso). Sirve para demostrar API + ambiente QA/PROD.</p>

        <form class="form" id="logForm">
          <input id="logMessage" type="text" maxlength="140" placeholder="Ej: Despliegue QA validado por Ioshua" required />
          <select id="logEnv">
            <option value="QA">QA</option>
            <option value="PROD">PROD</option>
          </select>
          <button class="btn btn-primary" type="submit">Agregar</button>
        </form>

        <div class="log-list" id="logList">
          <div class="empty">Cargando bitácora...</div>
        </div>
      </section>
    </div>

    <footer class="footer">ESPACIO (GPWP-139) · Ioshua Rosero (igabrielrm) · AWS Elastic Beanstalk · Node.js puro</footer>
  </div>

  <script>
    const $ = (id) => document.getElementById(id);

    function fmtUptime(seconds) {
      const h = Math.floor(seconds / 3600);
      const m = Math.floor((seconds % 3600) / 60);
      const s = seconds % 60;
      return h + 'h ' + m + 'm ' + s + 's';
    }

    function escapeHtml(str) {
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
    }

    async function loadStatus() {
      try {
        const res = await fetch('/api/status', { cache: 'no-store' });
        const data = await res.json();
        $('envBadge').textContent = data.environment;
        $('statusChip').textContent = data.status;
        $('sEnv').textContent = data.environment;
        $('sStatus').textContent = data.status;
        $('sUptime').textContent = fmtUptime(data.uptimeSeconds);
        $('sTime').textContent = new Date(data.timestamp).toLocaleString('es-EC');
        $('sRss').textContent = data.memory.rssMB + ' MB';
        $('sHeap').textContent = data.memory.heapUsedMB + ' / ' + data.memory.heapTotalMB + ' MB';
        $('sNode').textContent = data.nodeVersion;
        $('sPlatform').textContent = data.platform + ' / ' + data.arch;
        $('sHost').textContent = data.hostname;
        $('sPid').textContent = data.pid + ' / ' + data.port;
        $('nodeV').textContent = data.nodeVersion;
        $('statusNote').textContent = 'Actualizado: ' + new Date().toLocaleTimeString('es-EC');
      } catch (e) {
        $('statusNote').textContent = 'Error al consultar /api/status';
      }
    }

    async function loadLogs() {
      const list = $('logList');
      try {
        const res = await fetch('/api/logs', { cache: 'no-store' });
        const data = await res.json();
        $('logCount').textContent = data.length + ' registro' + (data.length === 1 ? '' : 's');
        if (!data.length) {
          list.innerHTML = '<div class="empty">No hay registros. Agrega uno para demostrar la API.</div>';
          return;
        }
        list.innerHTML = data.map(log => {
          const tagClass = log.env === 'PROD' ? 'prod' : 'qa';
          return '<div class="log-item">' +
            '<div class="log-main">' +
              '<p class="log-msg">' + escapeHtml(log.message) + '</p>' +
              '<div class="log-meta">' +
                '<span class="tag ' + tagClass + '">' + escapeHtml(log.env) + '</span>' +
                '<span>#' + log.id + '</span>' +
                '<span>' + new Date(log.at).toLocaleString('es-EC') + '</span>' +
              '</div>' +
            '</div>' +
            '<button class="btn btn-danger" data-id="' + log.id + '">Eliminar</button>' +
          '</div>';
        }).join('');

        list.querySelectorAll('[data-id]').forEach(btn => {
          btn.addEventListener('click', async () => {
            const id = btn.getAttribute('data-id');
            btn.disabled = true;
            await fetch('/api/logs/' + id, { method: 'DELETE' });
            loadLogs();
          });
        });
      } catch (e) {
        list.innerHTML = '<div class="empty">Error al cargar la bitácora.</div>';
      }
    }

    $('logForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const message = $('logMessage').value.trim();
      const env = $('logEnv').value;
      if (!message) return;
      const btn = e.target.querySelector('button[type="submit"]');
      btn.disabled = true;
      try {
        await fetch('/api/logs', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message, env })
        });
        $('logMessage').value = '';
        await loadLogs();
      } finally {
        btn.disabled = false;
      }
    });

    $('refreshStatus').addEventListener('click', loadStatus);
    loadStatus();
    loadLogs();
    setInterval(loadStatus, 5000);
  </script>
</body>
</html>`;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const path = url.pathname;
  const method = req.method.toUpperCase();

  // CORS preflight
  if (method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,DELETE,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
    return res.end();
  }

  try {
    // Health check para Elastic Beanstalk
    if (path === '/health' && method === 'GET') {
      return json(res, 200, {
        status: 'UP',
        environment: APP_ENV,
        timestamp: new Date().toISOString()
      });
    }

    // Estado del proceso/instancia
    if (path === '/api/status' && method === 'GET') {
      return json(res, 200, getStatus());
    }

    // Bitácora: listar
    if (path === '/api/logs' && method === 'GET') {
      return json(res, 200, logs);
    }

    // Bitácora: crear
    if (path === '/api/logs' && method === 'POST') {
      const body = await readBody(req);
      const message = String(body.message || '').trim();
      const env = String(body.env || 'QA').trim().toUpperCase();

      if (!message) return json(res, 400, { error: 'El campo "message" es obligatorio.' });
      if (message.length > 140) return json(res, 400, { error: 'El mensaje máximo es de 140 caracteres.' });
      if (!['QA', 'PROD'].includes(env)) return json(res, 400, { error: 'El ambiente debe ser QA o PROD.' });

      const entry = { id: nextId++, message, env, at: new Date().toISOString() };
      logs.unshift(entry);
      // Limitar memoria en demo
      if (logs.length > 50) logs = logs.slice(0, 50);
      return json(res, 201, entry);
    }

    // Bitácora: eliminar
    if (path.startsWith('/api/logs/') && method === 'DELETE') {
      const id = Number(path.split('/').pop());
      const before = logs.length;
      logs = logs.filter((l) => l.id !== id);
      if (logs.length === before) return json(res, 404, { error: 'Registro no encontrado.' });
      return json(res, 200, { ok: true, deletedId: id });
    }

    // Dashboard
    if ((path === '/' || path === '/index.html') && method === 'GET') {
      return html(res, 200, renderDashboard());
    }

    // 404
    return json(res, 404, { error: 'Ruta no encontrada', path, method });
  } catch (err) {
    const status = err.message === 'JSON inválido' ? 400 : 500;
    return json(res, status, { error: err.message || 'Error interno' });
  }
});

server.listen(PORT, () => {
  console.log(`[hola-mundo-beanstalk] Escuchando en puerto ${PORT} | APP_ENV=${APP_ENV}`);
  console.log(`[hola-mundo-beanstalk] Health check: http://localhost:${PORT}/health`);
});
