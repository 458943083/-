// 装修管理工作台 v4 —— 共享后端（零依赖，仅用 Node 内置模块）
// 功能：整库 GET / POST，Bearer Token 鉴权，CORS 开放。数据存 data.json。
const http = require('http');
const fs = require('fs');
const path = require('path');

const FILE = path.join(__dirname, 'data.json');
const TOKEN = process.env.TOKEN || 'renovate2026';
const PORT = process.env.PORT || 3000;

let data = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : {};

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }

  const auth = req.headers['authorization'] || '';
  if (auth !== 'Bearer ' + TOKEN) { res.writeHead(401, {'Content-Type':'application/json'}); return res.end('{"err":"unauthorized"}'); }

  if (req.method === 'GET') {
    res.writeHead(200, {'Content-Type': 'application/json'});
    return res.end(JSON.stringify(data));
  }
  if (req.method === 'POST') {
    let body = '';
    req.on('data', c => body += c);
    req.on('end', () => {
      try {
        const d = JSON.parse(body);
        data = d;
        fs.writeFileSync(FILE, JSON.stringify(data));
        res.writeHead(200, {'Content-Type': 'application/json'});
        res.end('{"ok":true}');
      } catch (e) {
        res.writeHead(400, {'Content-Type': 'application/json'});
        res.end('{"err":"bad json"}');
      }
    });
    return;
  }
  res.writeHead(405); res.end();
});

server.listen(PORT, () => console.log('装修共享后端已启动: http://localhost:' + PORT));
