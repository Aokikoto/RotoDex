#!/usr/bin/env bash
set -euo pipefail
umask 077

ref=${1:-}
if [[ ! $ref =~ ^[0-9a-f]{40}$ || $EUID != 0 ]]; then
  printf 'Run as root with the tested RotoDex commit SHA.\n' >&2
  exit 2
fi
case "$(uname -m)" in
  x86_64) platform=linux-x64 ;;
  aarch64) platform=linux-arm64 ;;
  *) printf 'Unsupported server architecture.\n' >&2; exit 2 ;;
esac

export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
apt-get install -y -qq ca-certificates curl ffmpeg openssl xz-utils

if ! id rotodex-voice >/dev/null 2>&1; then
  useradd --system --home-dir /var/lib/rotodex-voice --shell /usr/sbin/nologin rotodex-voice
fi
install -d -m 755 /opt/rotodex-voice /opt/rotodex-voice/node
install -d -m 750 -o rotodex-voice -g rotodex-voice /etc/rotodex-voice /var/lib/rotodex-voice /var/lib/rotodex-voice/audio
if [[ ! -f /etc/rotodex-voice/voice.pem ]]; then
  openssl genpkey -algorithm ED25519 -out /etc/rotodex-voice/voice.pem
  chown rotodex-voice:rotodex-voice /etc/rotodex-voice/voice.pem
  chmod 600 /etc/rotodex-voice/voice.pem
fi

temp=$(mktemp -d)
trap 'rm -rf "$temp"' EXIT
cd "$temp"
node_base=https://nodejs.org/dist/latest-v22.x
curl -fsS --retry 3 "$node_base/SHASUMS256.txt" -o checksums
awk -v platform="$platform" '$2 ~ ("^node-v22[.][0-9.]+-" platform "[.]tar[.]xz$") {print}' checksums > check
archive=$(awk '{print $2}' check)
[[ $archive =~ ^node-v22\.[0-9.]+-linux-(x64|arm64)\.tar\.xz$ ]]
curl -fsS --retry 3 "$node_base/$archive" -o "$archive"
sha256sum -c check
tar -xJf "$archive" -C /opt/rotodex-voice/node --strip-components=1

base="https://raw.githubusercontent.com/Aokikoto/RotoDex/$ref/voice-player"
for file in index.mjs playlist.mjs selection.mjs package.json package-lock.json; do
  curl -fsS --retry 3 "$base/$file" -o "$file"
  install -m 644 "$file" "/opt/rotodex-voice/$file"
done
PATH="/opt/rotodex-voice/node/bin:$PATH" npm ci --prefix /opt/rotodex-voice --omit=dev --ignore-scripts
chmod -R a+rX /opt/rotodex-voice/node_modules
install -m 644 /dev/stdin /etc/systemd/system/rotodex-voice.service <<'UNIT'
[Unit]
Description=RotoDex Radio Discord voice player
After=network-online.target
Wants=network-online.target

[Service]
User=rotodex-voice
Group=rotodex-voice
WorkingDirectory=/opt/rotodex-voice
ExecStart=/opt/rotodex-voice/node/bin/node /opt/rotodex-voice/index.mjs
Restart=on-failure
RestartSec=5
NoNewPrivileges=true
PrivateTmp=true
ProtectHome=true
ProtectSystem=strict

[Install]
WantedBy=multi-user.target
UNIT

systemctl daemon-reload
systemctl enable rotodex-voice.service
systemctl restart rotodex-voice.service

printf '\nRADIO_VOICE_PUBLIC_KEY\n'
openssl pkey -in /etc/rotodex-voice/voice.pem -pubout -outform DER | tail -c 32 | od -An -v -tx1 | tr -d ' \n'
printf '\n'
