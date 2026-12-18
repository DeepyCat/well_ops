#!/usr/bin/env bash
set -euo pipefail

if [ "$(id -u)" -ne 0 ]; then
  echo "Spust tento skript pres sudo: sudo bash $0"
  exit 1
fi

cat <<'EOF' > /etc/systemd/system/well-ops.service
[Unit]
Description=WELL_OPS Local Web & Stream Server
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
User=ubuntu
Group=ubuntu
WorkingDirectory=/home/ubuntu/well_ops/server
ExecStart=/usr/bin/node /home/ubuntu/well_ops/server/index.js
Restart=always
RestartSec=3
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
EOF

cat <<'EOF' > /etc/update-motd.d/99-well-ops
#!/usr/bin/env bash

GREEN="\033[1;32m"
RED="\033[1;31m"
YELLOW="\033[1;33m"
CYAN="\033[1;36m"
DIM="\033[2m"
RESET="\033[0m"

fmt_service() {
  local svc="$1"
  local state
  state=$(systemctl is-active "$svc" 2>/dev/null || true)
  if [ "$state" = "active" ]; then
    local pid
    pid=$(systemctl show -p MainPID --value "$svc" 2>/dev/null || echo "-")
    printf "${GREEN}BEZI${RESET} ${DIM}(PID: %s)${RESET}" "$pid"
  elif systemctl list-unit-files "$svc" --no-legend 2>/dev/null | grep -q "$svc"; then
    printf "${RED}NEBEZI${RESET} ${DIM}(stav: %s)${RESET}" "${state:-inactive}"
  else
    printf "${YELLOW}NENASTAVENO${RESET}"
  fi
}

HEALTH_TEXT="${RED}NEDOSTUPNE${RESET}"
if curl -fsS --max-time 1 http://127.0.0.1:3000/health >/dev/null 2>&1; then
  HEALTH_TEXT="${GREEN}OK (http://localhost:3000)${RESET}"
fi

GIT_INFO=$(sudo -u ubuntu git -C /home/ubuntu/well_ops log -1 --format="%h - %s (%cr)" 2>/dev/null || echo "neznamy")
GIT_BRANCH=$(sudo -u ubuntu git -C /home/ubuntu/well_ops rev-parse --abbrev-ref HEAD 2>/dev/null || echo "?")

DEPLOY_INFO="${DIM}zatim zadny auto-rebuild${RESET}"
if [ -f /tmp/well-ops-last-deploy.json ]; then
  DEPLOY_INFO=$(node -e '
    const fs = require("fs");
    try {
      const d = JSON.parse(fs.readFileSync("/tmp/well-ops-last-deploy.json", "utf8"));
      if (d.status === "ok") console.log("OK (" + (d.commit || "?") + " @ " + (d.finishedAt || "") + ")");
      else console.log("CHYBA (" + (d.error || "neznama") + ")");
    } catch { console.log("neznamy"); }
  ' 2>/dev/null || echo "neznamy")
fi

echo ""
echo -e "${CYAN}============================================================${RESET}"
echo -e "${CYAN}  WELL_OPS SERVER DASHBOARD${RESET}"
echo -e "${CYAN}============================================================${RESET}"
echo -e "  Web & Stream (well-ops) : $(fmt_service well-ops.service)"
echo -e "  Cloudflare Tunnel       : $(fmt_service cloudflared.service)"
echo -e "  Lokalni HTTP /health    : ${HEALTH_TEXT}"
echo -e "  Git (${GIT_BRANCH})              : ${GIT_INFO}"
echo -e "  Posledni auto-rebuild   : ${DEPLOY_INFO}"
echo -e "${CYAN}------------------------------------------------------------${RESET}"
echo -e "  ${DIM}Prikazy pro spravu:${RESET}"
echo -e "    Start webu     : ${YELLOW}sudo systemctl start well-ops${RESET}"
echo -e "    Stop webu      : ${YELLOW}sudo systemctl stop well-ops${RESET}"
echo -e "    Restart webu   : ${YELLOW}sudo systemctl restart well-ops${RESET}"
echo -e "    Logy webu      : ${YELLOW}journalctl -u well-ops -f${RESET}"
echo -e "    Tunel (CF)     : ${YELLOW}sudo systemctl start|stop|restart cloudflared${RESET}"
echo -e "    Logy tunelu    : ${YELLOW}journalctl -u cloudflared -f${RESET}"
echo -e "    Rucni rebuild  : ${YELLOW}cd ~/well_ops && git pull && node pos/md-index.js && node kyber/otahalik/md-index.js && sudo systemctl restart well-ops${RESET}"
echo -e "${CYAN}============================================================${RESET}"
echo ""
EOF

chmod +x /etc/update-motd.d/99-well-ops
systemctl daemon-reload
systemctl enable --now well-ops.service
systemctl status well-ops.service --no-pager -l | head -n 15
