# CallInsight - Návod k nasazení (Bez Dockeru)

Tento návod popisuje nasazení aplikace CallInsight na čistý Ubuntu server.

## 1. Příprava Serveru

Aktualizujte systém a nainstalujte potřebné balíčky:
```bash
sudo apt update && sudo apt upgrade -y
sudo apt install python3 python3-pip python3-venv nodejs npm nginx ffmpeg -y
sudo npm install -g pm2
```

## 2. Instalace Backend (Python)

Nahrajte složku `backend` na server (např. do `/opt/callinsight/backend`).

```bash
cd /opt/callinsight/backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

Vytvořte soubor `.env` v `backend/` složce a vložte svůj OpenAI klíč:
```
OPENAI_API_KEY=sk-....
DATABASE_URL=sqlite:///./callinsight.db 
# Pro produkci doporučuji PostgreSQL
```

Spuštění testu:
```bash
uvicorn main:app --host 0.0.0.0 --port 8000
```

**Nastavení jako systémová služba (Systemd):**
Vytvořte soubor `/etc/systemd/system/callinsight-backend.service`:
```ini
[Unit]
Description=CallInsight Backend
After=network.target

[Service]
User=root
WorkingDirectory=/opt/callinsight/backend
ExecStart=/opt/callinsight/backend/venv/bin/uvicorn main:app --host 0.0.0.0 --port 8000 --workers 4
Restart=always

[Install]
WantedBy=multi-user.target
```

Aktivace služby:
```bash
sudo systemctl enable callinsight-backend
sudo systemctl start callinsight-backend
```

## 3. Instalace Frontend (Next.js)

Nahrajte složku `frontend` na server (např. do `/opt/callinsight/frontend`).

```bash
cd /opt/callinsight/frontend
npm install
npm run build
```

**Spuštění přes PM2:**
```bash
pm2 start npm --name "callinsight-frontend" -- start
pm2 save
pm2 startup
```
Aplikace poběží na portu 3000.

## 4. Nastavení Nginx (Proxy)

Pokud chcete aplikaci na portu 80 (http://vaše-ip), nastavte Nginx.

`/etc/nginx/sites-available/default`:
```nginx
server {
    listen 80;
    server_name _;

    # Frontend
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:8000;
        proxy_set_header Host $host;
        client_max_body_size 50M; # Povolit větší uploady pro audio
    }
}
```
Restart Nginx: `sudo systemctl restart nginx`

## 5. Integrace s FreePBX

1. Zkopírujte skript `freepbx_post_recording.sh` na server s FreePBX (např. do `/var/lib/asterisk/bin/`).
2. Nastavte práva: `chmod +x /var/lib/asterisk/bin/freepbx_post_recording.sh`.
3. Upravte ve skriptu `API_URL` na IP adresu tohoto Ubuntu serveru.
4. V administraci FreePBX jděte do **Settings -> Advanced Settings**.
5. Najděte sekci **Post Call Recording Script**.
6. Vložte: `/var/lib/asterisk/bin/freepbx_post_recording.sh ^{YEAR} ^{MONTH} ^{DAY} ^{TIMESTRP} ^{FROMEXTEN} ^{CALLFILENAME} ^{UNIQUEID}`
7. Uložte a aplikujte změny.

## Data Flow
1. Hovor skončí na FreePBX.
2. FreePBX spustí skript.
3. Skript pošle nahrávku na Ubuntu server (/api/calls/upload).
4. Backend uloží soubor, pošle ho do OpenAI a uloží výsledek do DB.
5. Frontend si stáhne nová data.
