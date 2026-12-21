#!/usr/bin/env bash
set -euo pipefail
umask 077

ref=${1:-}
backend=${2:-}
if [[ ! $ref =~ ^[0-9a-f]{40}$ || $EUID != 0 || ( -n $backend && $backend != --lavalink ) ]]; then
  printf 'Run as root with the tested RotoDex commit SHA and optional --lavalink.\n' >&2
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
packages=(ca-certificates curl ffmpeg openssl xz-utils)
if [[ $backend == --lavalink ]]; then
  packages+=(openjdk-21-jre-headless)
fi
apt-get install -y -qq "${packages[@]}"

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
if ! /opt/rotodex-voice/node/bin/node -e 'if (!process.version.startsWith("v22.")) process.exit(1)' 2>/dev/null; then
  curl -fsS --retry 3 "$node_base/SHASUMS256.txt" -o checksums
  awk -v platform="$platform" '$2 ~ ("^node-v22[.][0-9.]+-" platform "[.]tar[.]xz$") {print}' checksums > check
  archive=$(awk '{print $2}' check)
  [[ $archive =~ ^node-v22\.[0-9.]+-linux-(x64|arm64)\.tar\.xz$ ]]
  curl -fsS --retry 3 "$node_base/$archive" -o "$archive"
  sha256sum -c check
  tar -xJf "$archive" -C /opt/rotodex-voice/node --strip-components=1
fi

youtube_release=https://github.com/yt-dlp/yt-dlp/releases/download/2026.12.12
if ! printf '%s  %s\n' "$youtube_sha" /opt/rotodex-voice/yt-dlp | sha256sum -c --status - 2>/dev/null; then
  curl -fsSL --retry 3 "$youtube_release/$youtube_binary" -o "$youtube_binary"
  printf '%s  %s\n' "$youtube_sha" "$youtube_binary" | sha256sum -c -
  install -m 755 "$youtube_binary" /opt/rotodex-voice/yt-dlp
fi

base="https://raw.githubusercontent.com/Aokikoto/RotoDex/$ref/voice-player"
for file in index.mjs playlist.mjs selection.mjs soundtracks.mjs dashboard.mjs youtube.mjs lavalink.mjs package.json package-lock.json; do
  curl -fsS --retry 3 "$base/$file" -o "$file"
  install -m 644 "$file" "/opt/rotodex-voice/$file"
done
PATH="/opt/rotodex-voice/node/bin:$PATH" npm ci --prefix /opt/rotodex-voice --omit=dev --ignore-scripts
chmod -R a+rX /opt/rotodex-voice/node_modules

if [[ $backend == --lavalink ]]; then
  if ! id rotodex-lavalink >/dev/null 2>&1; then
    useradd --system --home-dir /var/lib/rotodex-lavalink --shell /usr/sbin/nologin rotodex-lavalink
  fi
  install -d -m 755 -o rotodex-lavalink -g rotodex-lavalink /var/lib/rotodex-lavalink
  install -d -m 755 /var/lib/rotodex-lavalink/plugins
  lavalink=https://github.com/lavalink-devs/Lavalink/releases/download/4.3.0/Lavalink.jar
  lavalink_sha=bb1f0deb2439fa61d13fd7ac2eaf30ce4efa1f4d8cc622d5cacebdae019219ca
  youtube_plugin=https://github.com/lavalink-devs/youtube-source/releases/download/1.18.2/youtube-plugin-1.18.2.jar
  youtube_plugin_sha=dd4b3bce50dbc7582c80776bad47bad87bef1dc683c69d66ab4a084aa3006238
  if [[ -f /etc/rotodex-lavalink-youtube.env && -f /etc/systemd/system/rotodex-lavalink.service.d/60-rotodex-youtube-auth.conf ]]; then
    # The signed-in Android VR client requires the pinned upstream build.
    youtube_ref=7e11ffa8e378047f92cf6f61306be769d3bddb80
    youtube_plugin=https://maven.lavalink.dev/snapshots/dev/lavalink/youtube/youtube-plugin/$youtube_ref/youtube-plugin-$youtube_ref.jar
    youtube_plugin_sha=47529702b4ea77fefc272ccfb2dfc698d42d0339fd0766505cd781adc0d3098a
  fi
  if ! printf '%s  %s\n' "$lavalink_sha" /opt/rotodex-voice/Lavalink.jar | sha256sum -c --status - 2>/dev/null; then
    curl -fsSL --retry 3 "$lavalink" -o Lavalink.jar
    printf '%s  %s\n' "$lavalink_sha" Lavalink.jar | sha256sum -c -
    install -m 644 Lavalink.jar /opt/rotodex-voice/Lavalink.jar
  fi
  if ! printf '%s  %s\n' "$youtube_plugin_sha" /var/lib/rotodex-lavalink/plugins/youtube-plugin.jar | sha256sum -c --status - 2>/dev/null; then
    curl -fsSL --retry 3 "$youtube_plugin" -o youtube-plugin.jar
    printf '%s  %s\n' "$youtube_plugin_sha" youtube-plugin.jar | sha256sum -c -
    install -m 644 youtube-plugin.jar /var/lib/rotodex-lavalink/plugins/youtube-plugin.jar
  fi
  if [[ ! -f /etc/rotodex-lavalink.env ]]; then
    printf 'RADIO_LAVALINK_PASSWORD=%s\n' "$(openssl rand -hex 32)" |
      install -m 640 -o root -g rotodex-voice /dev/stdin /etc/rotodex-lavalink.env
  fi
  if [[ ! -f /var/lib/rotodex-lavalink/application.yml ]]; then
    install -m 644 /dev/stdin /var/lib/rotodex-lavalink/application.yml <<'YAML'
server:
  address: 127.0.0.1
  port: 2333
  error:
    include-message: always
spring:
  mvc:
    async:
      request-timeout: 0
lavalink:
  server:
    password: ${RADIO_LAVALINK_PASSWORD}
    sources:
      youtube: false
      bandcamp: false
      soundcloud: false
      twitch: false
      vimeo: false
      nico: false
      http: false
      local: false
plugins:
  youtube:
    enabled: true
    allowSearch: true
    allowDirectVideoIds: true
    allowDirectPlaylistIds: true
YAML
  fi
  install -m 644 /dev/stdin /etc/systemd/system/rotodex-lavalink.service <<'UNIT'
[Unit]
Description=RotoDex local Lavalink audio source
After=network-online.target
Wants=network-online.target

[Service]
User=rotodex-lavalink
Group=rotodex-lavalink
EnvironmentFile=/etc/rotodex-lavalink.env
WorkingDirectory=/var/lib/rotodex-lavalink
ExecStart=/usr/bin/java -Xms64m -Xmx288m -XX:+UseSerialGC -jar /opt/rotodex-voice/Lavalink.jar
Restart=on-failure
RestartSec=5
NoNewPrivileges=true
PrivateTmp=true
ProtectHome=true
ProtectSystem=strict
ReadWritePaths=/var/lib/rotodex-lavalink

[Install]
WantedBy=multi-user.target
UNIT
  systemctl daemon-reload
  systemctl enable rotodex-lavalink.service
  systemctl restart rotodex-lavalink.service
  IFS= read -r lavalink_setting < /etc/rotodex-lavalink.env
  if [[ ! $lavalink_setting =~ ^RADIO_LAVALINK_PASSWORD=[0-9a-f]{64}$ ]]; then
    printf 'Invalid local Lavalink password setting.\n' >&2
    exit 1
  fi
  lavalink_probe=(--config - --silent --connect-timeout 2 --max-time 4
    --output lavalink-info.json --write-out '%{http_code}' http://127.0.0.1:2333/v4/info)
  deadline=$((SECONDS + 75))
  printf 'Waiting for Lavalink to start.\n'
  while true; do
    status=$(printf 'header = "Authorization: %s"\n' "${lavalink_setting#*=}" | curl "${lavalink_probe[@]}" || true)
    if [[ $status == 200 ]]; then
      break
    fi
    if [[ $status == 401 || $status == 403 ]]; then
      printf 'Lavalink answered but rejected its local password (HTTP %s).\n' "$status" >&2
      exit 1
    fi
    if (( SECONDS >= deadline )) || systemctl is-failed --quiet rotodex-lavalink; then
      printf 'Lavalink did not become ready. Run journalctl -u rotodex-lavalink -n 35 --no-pager -o cat for the startup error.\n' >&2
      systemctl show rotodex-lavalink -p ActiveState -p SubState -p ExecMainStatus >&2
      exit 1
    fi
    sleep 2
  done
  if ! /opt/rotodex-voice/node/bin/node -e '
    const info = require("./lavalink-info.json");
    if (!info.sourceManagers.includes("youtube")) process.exit(1);
    console.log("Lavalink " + info.version.semver + " is ready on loopback.");
  '; then
    printf 'Lavalink started without the YouTube source plugin.\n' >&2
    exit 1
  fi
fi

install -m 644 /dev/stdin /etc/systemd/system/rotodex-voice.service <<'UNIT'
[Unit]
Description=RotoDex Radio Discord voice player
After=network-online.target
Wants=network-online.target

[Service]
User=rotodex-voice
Group=rotodex-voice
EnvironmentFile=-/etc/rotodex-lavalink.env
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
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {existsSync,readFileSync} from 'node:fs';
import {Readable,pipeline} from 'node:stream';
import {soundtrackLibrary} from '/opt/rotodex-voice/soundtracks.mjs';
import {buildYoutubeQueue,resolveYoutubeAudio} from '/opt/rotodex-voice/youtube.mjs';
import {createLavalinkStream,createLavalinkUploads} from '/opt/rotodex-voice/lavalink.mjs';
const envFile = '/etc/rotodex-lavalink.env';
const password = existsSync(envFile) ? /^RADIO_LAVALINK_PASSWORD=([0-9a-f]{64})$/m.exec(readFileSync(envFile,'utf8'))?.[1] : undefined;
const openLavalinkStream = createLavalinkStream(password);
const loadLavalinkUploads = createLavalinkUploads(password);
const label = openLavalinkStream ? 'Lavalink YouTube' : 'YouTube';
try {
  const library = await soundtrackLibrary('/var/lib/rotodex-voice/audio');
  const games = library.filter(game => game.id).length;
  const tracks = library.reduce((count,game) => count+game.tracks.length,0);
  console.log('Soundtrack library: '+games+' game folders, '+tracks+' audio files.');
} catch {
  console.log('Soundtrack library could not be scanned.');
}
let passed = false;
let detail = '';

function report(error) {
  if (error.playbackState === 'youtube-sign-in' || /sign in to confirm|login_required/i.test(error.stderr ?? '')) {
    detail = ' YouTube asked this host to sign in.';
  } else if (error.playbackState === 'lavalink-unavailable' && !detail) {
    detail = ' The local Lavalink connection failed.';
  } else if (/^Lavalink could not open YouTube audio \(HTTP \d{3}\)$/.test(error.message) && !detail) {
    detail = ' '+error.message+'.';
  }
}

async function decode(stream,signal) {
  const process = spawn('ffmpeg',['-nostdin','-hide_banner','-loglevel','error','-protocol_whitelist','pipe','-i','pipe:0',
    '-t','2','-vn','-c:a','libopus','-f','ogg','pipe:1'],{stdio:['pipe','pipe','ignore'],signal});
  let bytes = 0;
  process.stdout.on('data',chunk => { bytes += chunk.length; });
  pipeline(Readable.fromWeb(stream),process.stdin,() => {});
  const [code] = await once(process,'close');
  return code === 0 && bytes > 1000;
}

try {
  const signal = AbortSignal.timeout(55000);
  const queue = await buildYoutubeQueue(undefined,undefined,signal,undefined,loadLavalinkUploads);
  for (const track of [...queue.values()].slice(0,2)) {
    try {
      const audio = await resolveYoutubeAudio(track,signal,undefined,openLavalinkStream);
      if (!audio) continue;
      let stream = audio.body;
      if (!stream) {
        const headers = audio.userAgent ? {'User-Agent':audio.userAgent} : {};
        const response = await fetch(audio.url,{signal,headers,redirect:'error'});
        if (!response.ok || !response.body) continue;
        stream = response.body;
      }
      if (await decode(stream,signal)) {
        passed = true;
        break;
      }
    } catch (error) {
      report(error);
      if (signal.aborted) break;
    }
  }
} catch (error) {
  report(error);
}
console.log(label+(passed ? ' audio check passed on this host.' : ' audio check could not open a stream on this host.'+detail));
CHECK

printf '\nRADIO_VOICE_PUBLIC_KEY\n'
openssl pkey -in /etc/rotodex-voice/voice.pem -pubout -outform DER | tail -c 32 | od -An -v -tx1 | tr -d ' \n'
printf '\n'
