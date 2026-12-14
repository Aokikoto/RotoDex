#!/usr/bin/env bash
set -euo pipefail
umask 077

ref=${1:-}
if [[ ! $ref =~ ^[0-9a-f]{40}$ || $EUID != 0 ]]; then
  printf 'Run as root with the tested RotoDex commit SHA.\n' >&2
  exit 2
fi
case "$(uname -m)" in
  x86_64)
    platform=linux-x64
    youtube_binary=yt-dlp_linux
    youtube_sha=57fb976d662123be366065e364f0f4a8924007c2988c7b1ca3b309201333cc7a
    ;;
  aarch64)
    platform=linux-arm64
    youtube_binary=yt-dlp_linux_aarch64
    youtube_sha=13bfe554bc33a4c476a57f95484ddc3003a67d57381002ce2193005b84cbb81a
    ;;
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

youtube_release=https://github.com/yt-dlp/yt-dlp/releases/download/2026.12.12
curl -fsSL --retry 3 "$youtube_release/$youtube_binary" -o "$youtube_binary"
printf '%s  %s\n' "$youtube_sha" "$youtube_binary" | sha256sum -c -
install -m 755 "$youtube_binary" /opt/rotodex-voice/yt-dlp

base="https://raw.githubusercontent.com/Aokikoto/RotoDex/$ref/voice-player"
for file in index.mjs playlist.mjs selection.mjs youtube.mjs package.json package-lock.json; do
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

cd /opt/rotodex-voice
runuser -u rotodex-voice -- /opt/rotodex-voice/node/bin/node --input-type=module <<'CHECK'
import {buildYoutubeQueue,resolveYoutubeAudio} from '/opt/rotodex-voice/youtube.mjs';
try {
  const signal = AbortSignal.timeout(42000);
  const queue = await buildYoutubeQueue(undefined,undefined,signal);
  for (const track of [...queue.values()].slice(0,2)) {
    const audio = await resolveYoutubeAudio(track,signal);
    if (!audio) continue;
    const headers = {Range:'bytes=0-1023',...(audio.userAgent ? {'User-Agent':audio.userAgent} : {})};
    const response = await fetch(audio.url,{signal,headers,redirect:'error'});
    if (!response.ok || !response.body) continue;
    const body = response.body.getReader();
    const {value} = await body.read();
    await body.cancel();
    if (value?.length) {
      console.log('YouTube audio check passed on this host.');
      process.exitCode = 0;
      break;
    }
  }
} catch {
  // Playback can still be retried through Discord.
}
if (process.exitCode !== 0) console.log('YouTube audio check could not open a stream on this host.');
CHECK

printf '\nRADIO_VOICE_PUBLIC_KEY\n'
openssl pkey -in /etc/rotodex-voice/voice.pem -pubout -outform DER | tail -c 32 | od -An -v -tx1 | tr -d ' \n'
printf '\n'
