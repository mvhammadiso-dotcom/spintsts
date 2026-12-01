#!/usr/bin/env bash
# Lokal ishga tushirish (tunnelsiz):  bash run.sh
# Internetga chiqarish uchun Render ishlatiladi — README.md dagi "Render" bo'limiga qarang.
cd "$(dirname "$0")"
G='\033[0;32m'; Y='\033[1;33m'; R='\033[0;31m'; N='\033[0m'
command -v node >/dev/null || { echo -e "${R}Node.js topilmadi.${N} Termux: pkg install nodejs  |  Linux: apt install nodejs npm"; exit 1; }
NODEMAJ=$(node -p "process.versions.node.split('.')[0]")
[ "$NODEMAJ" -ge 18 ] || { echo -e "${R}Node 18+ kerak (hozir $NODEMAJ)${N}"; exit 1; }
touch .env
getv(){ grep -E "^$1=" .env | head -1 | cut -d= -f2-; }
setv(){ grep -vE "^$1=" .env > .env.tmp; echo "$1=$2" >> .env.tmp; mv .env.tmp .env; }
[ -z "$(getv BOT_TOKEN)" ] && { read -rp "BOT_TOKEN (@BotFather): " v; setv BOT_TOKEN "$v"; }
[ -z "$(getv CREATOR_ID)" ] && { read -rp "CREATOR_ID (sizning Telegram ID, @userinfobot): " v; setv CREATOR_ID "$v"; }
[ -z "$(getv PORT)" ] && setv PORT 3000
[ -d node_modules/ws ] || { echo "ws o'rnatilmoqda..."; npm install --omit=dev --no-audit --no-fund || exit 1; }
mkdir -p data
echo -e "${G}Server: http://localhost:$(getv PORT)${N}"
[ -z "$(getv PUBLIC_URL)" ] && echo -e "${Y}PUBLIC_URL yo'q: bot long polling rejimida ishlaydi, lekin Telegram WebApp faqat https manzilda ochiladi.\nInternetga chiqarish uchun Render'ga joylang (README.md).${N}"
exec node server/index.js
