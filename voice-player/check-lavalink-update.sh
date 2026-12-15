#!/usr/bin/env bash
# Try the upstream build on loopback before changing the running service.
set -euo pipefail
umask 077

mode=${1:-update}
if [[ $mode != update && $mode != --diagnose && $mode != --sign-in ]]; then
  printf 'Use --diagnose to check clients or --sign-in to try YouTube device sign-in.\n' >&2
  exit 2
fi

plugin=/var/lib/rotodex-lavalink/plugins/youtube-plugin.jar
lavalink=/opt/rotodex-voice/Lavalink.jar
node=/opt/rotodex-voice/node/bin/node
settings=/etc/rotodex-lavalink.env
oauth_settings=/etc/rotodex-lavalink-youtube.env
oauth_unit=/etc/systemd/system/rotodex-lavalink.service.d/60-rotodex-youtube-auth.conf
if [[ $EUID != 0 || ! -f $plugin || ! -f $lavalink || ! -x $node || ! -f $settings ]]; then
  printf 'Run this as root on the Droplet with RotoDex Lavalink installed.\n' >&2
  exit 1
fi
exec 9>/run/lock/rotodex-lavalink-check.lock
if ! flock -n 9; then
  printf 'A RotoDex Lavalink check is already running.\n' >&2
  exit 1
fi

IFS= read -r setting < "$settings"
if [[ ! $setting =~ ^RADIO_LAVALINK_PASSWORD=[a-f0-9]{64}$ ]]; then
  printf 'The existing Lavalink credentials could not be loaded.\n' >&2
  exit 1
fi
live_password=${setting#*=}

is_loopback_listener() {
  local port=$1
  ss -H -ltn "( sport = :$port )" | awk -v port="$port" '
    $4 != "127.0.0.1:" port && $4 != "[::ffff:127.0.0.1]:" port &&
      $4 != "[::ffff:7f00:1]:" port && $4 != "[::1]:" port { bad=1 }
    END { exit (NR == 0 || bad) }
  '
}

if [[ $mode == --sign-in ]] && ! is_loopback_listener 2333; then
  printf 'The live Lavalink listener must be bound to localhost before storing a YouTube token.\n' >&2
  exit 1
fi
# The last stream requests are the same recordings already selected by RotoDex.
mapfile -t videos < <(journalctl -u rotodex-lavalink -n 300 --no-pager -o cat |
  sed -nE 's@.*GET /youtube/stream/([A-Za-z0-9_-]{11})([^A-Za-z0-9_-].*|$)@\1@p' |
  tac | awk '!seen[$0]++ && count++ < 3')
if (( ${#videos[@]} == 0 )); then
  printf 'There are no recent RotoDex stream requests to test.\n' >&2
  exit 1
fi

work=$(mktemp -d -p /run rotodex-lavalink-probe.XXXXXXXX)
probe_pid=
switched=0
oauth_switched=0
cleanup() {
  if [[ -n $probe_pid ]]; then
    kill "$probe_pid" 2>/dev/null || true
    wait "$probe_pid" 2>/dev/null || true
  fi
  if (( switched )); then
    printf 'Restoring the previous YouTube plugin.\n' >&2
    install -m 644 "$work/previous.jar" "$plugin.next"
    mv -f "$plugin.next" "$plugin"
    if (( oauth_switched )); then
      if [[ -f $work/previous-oauth.env ]]; then
        install -m 600 "$work/previous-oauth.env" "$oauth_settings"
      else
        rm -f "$oauth_settings"
      fi
      if [[ -f $work/previous-oauth.conf ]]; then
        install -m 644 "$work/previous-oauth.conf" "$oauth_unit"
      else
        rm -f "$oauth_unit"
      fi
      systemctl daemon-reload
    fi
    systemctl restart rotodex-lavalink
  fi
  rm -rf "$work"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

build=7e11ffa8e378047f92cf6f61306be769d3bddb80
checksum=47529702b4ea77fefc272ccfb2dfc698d42d0339fd0766505cd781adc0d3098a
root=https://maven.lavalink.dev/snapshots/dev/lavalink/youtube/youtube-plugin
mkdir -p "$work/plugins"
curl -fsSL --retry 2 --connect-timeout 8 --max-time 25 "$root/$build/youtube-plugin-$build.jar" -o "$work/plugins/youtube-plugin.jar"
printf '%s  %s\n' "$checksum" "$work/plugins/youtube-plugin.jar" | sha256sum --check --status

cat > "$work/application.yml" <<'YAML'
server:
  address: 127.0.0.1
  port: 32333
  error:
    include-message: always
    include-stacktrace: on_param
spring:
  mvc:
    async:
      request-timeout: 0
lavalink:
  server:
    password: ${ROTODEX_PROBE_PASSWORD}
    sources:
      youtube: false
plugins:
  youtube:
    enabled: true
    allowDirectVideoIds: true
YAML

if [[ $mode == --diagnose ]]; then
  cat >> "$work/application.yml" <<'YAML'
    clients:
      - ANDROID_VR
      - WEB
      - WEBEMBEDDED
      - IOS
YAML
fi

if [[ $mode == --sign-in ]]; then
  cat >> "$work/application.yml" <<'YAML'
    oauth:
      enabled: true
      vr:
        skipInitialization: false
logging:
  config: file:./probe-logback.xml
YAML
  cat > "$work/probe-logback.xml" <<'XML'
<configuration>
  <appender name="CONSOLE" class="ch.qos.logback.core.ConsoleAppender">
    <encoder><pattern>%msg%ex%n</pattern></encoder>
  </appender>
  <root level="INFO"><appender-ref ref="CONSOLE"/></root>
</configuration>
XML
  chmod 644 "$work/probe-logback.xml"
fi

cat > "$work/probe.mjs" <<'JS'
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {readFile,writeFile} from 'node:fs/promises';
import {Readable,pipeline} from 'node:stream';
import {setTimeout as sleep} from 'node:timers/promises';

const [mode,port,build,...videos] = process.argv.slice(2);
const base = 'http://127.0.0.1:' + port;
const headers = {Authorization:process.env.ROTODEX_PROBE_PASSWORD};

async function ready() {
  for (let attempt = 0; attempt < 38; attempt++) {
    try {
      const response = await fetch(base+'/v4/info',{headers,signal:AbortSignal.timeout(2000)});
      if (response.ok) {
        const info = await response.json();
        if (info.plugins.some(plugin => plugin.name === 'youtube-plugin' && plugin.version === build)) return true;
      }
    } catch {}
    await sleep(1800);
  }
  console.error('Lavalink did not become ready with the expected plugin.');
  return false;
}

async function authorize(log,target) {
  const unauthenticated = await fetch(base+'/youtube/vr',{signal:AbortSignal.timeout(3000)});
  if (unauthenticated.status !== 401) {
    console.error('The test token endpoint was not protected. The live service was left running.');
    return false;
  }
  const deadline = Date.now()+300000;
  let prompted = false;
  while (Date.now() < deadline) {
    const recent = await readFile(log,'utf8');
    if (!prompted) {
      const device = /OAUTH INTEGRATION \(VR\): To give youtube-source access to your account, go to (\S+) and enter code ([A-Z0-9-]{4,16})/i.exec(recent);
      if (device) {
        const url = new URL(device[1]);
        const approved = ['https://www.google.com/device','https://google.com/device',
          'https://www.youtube.com/activate','https://youtube.com/activate','https://www.youtube.com/tv/activate'];
        if (!approved.includes(url.href)) {
          console.error('YouTube provided an unexpected sign-in address. The live service was left running.');
          return false;
        }
        console.log('On your own device, open '+url.href+' and enter '+device[2]+'. Keep this console open.');
        prompted = true;
      }
    }
    if (/device token has expired|account linking was denied|Unhandled OAuth2 error/i.test(recent)) {
      console.error('YouTube declined or expired the sign-in. The live service was left running.');
      return false;
    }
    if (prompted && /OAUTH INTEGRATION \(VR\): Token retrieved successfully\./.test(recent)) {
      const response = await fetch(base+'/youtube/vr',{headers,signal:AbortSignal.timeout(3000)});
      if (!response.ok) {
        console.error('Lavalink could not load the signed-in session. The live service was left running.');
        return false;
      }
      const {refreshToken} = await response.json();
      if (typeof refreshToken === 'string' && /^[A-Za-z0-9_.~+/=-]{16,4096}$/.test(refreshToken)) {
        await writeFile(target,'PLUGINS_YOUTUBE_OAUTH_VR_REFRESHTOKEN="'+refreshToken+'"\n',{mode:0o600,flag:'wx'});
        console.log('YouTube sign-in completed. Checking audio before applying it to the live service.');
        return true;
      }
      console.error('The sign-in completed without a usable token. The live service was left running.');
      return false;
    }
    if (!prompted && /device code fetch returned an invalid status code|failed to start|Application run failed/i.test(recent)) {
      console.error('YouTube could not start device sign-in. The live service was left running.');
      return false;
    }
    await sleep(1200);
  }
  console.error('The sign-in test timed out. The live service was left running.');
  return false;
}

function reason(detail,status) {
  if (/sign in to confirm|LOGIN_REQUIRED|confirm you.re not a bot|requires (?:login|sign.?in)|cannot be viewed anonymously/i.test(detail)) {
    return 'YouTube requires a signed-in session for this stream.';
  }
  if (/requires age verification|inappropriate for some users/i.test(detail)) return 'YouTube requires age verification.';
  if (/non-embeddable|playback on other websites has been disabled/i.test(detail)) return 'The video cannot be played by the embedded player.';
  if (/not available on this app|unavailable on this app|this client is not supported/i.test(detail)) return 'YouTube rejected this playback client.';
  if (/missing videoDetails|incorrect video response|failed_precondition/i.test(detail)) return 'YouTube returned an unexpected player response.';
  if (/this video is unavailable|this video is unplayable/i.test(detail)) return 'YouTube marked the video unavailable to this client.';
  if (/status code[: ]+429|too many requests/i.test(detail)) return 'YouTube rate-limited this host.';
  if (/decipher|cipher|find sig|player script/i.test(detail)) return 'The plugin could not process the YouTube player script.';
  if (/no (suitable )?formats|could not find formats/i.test(detail)) return 'The plugin did not return an audio format.';
  if (/sockettimeout|timed out/i.test(detail)) return 'The upstream audio request timed out.';
  try {
    const {trace} = JSON.parse(detail);
    const friendly = /^Caused by: [\w.$]+\.FriendlyException: (.+)$/m.exec(trace)?.[1].trim();
    if (friendly && /^[A-Za-z0-9 .,?!'’-]{3,140}$/.test(friendly) && !/[A-Za-z0-9_-]{20,}/.test(friendly)) return friendly;
  } catch {}
  const exception = /Caused by: ([\w.$]+(?:Exception|Error))/.exec(detail);
  return `Lavalink returned HTTP ${status}${exception ? ' ('+exception[1]+')' : ''}.`;
}

async function sample(id,client) {
  if (!/^[A-Za-z0-9_-]{11}$/.test(id)) return false;
  const signal = AbortSignal.timeout(17000);
  const query = new URLSearchParams({trace:'true'});
  if (client) query.set('withClient',client);
  const label = client ? `${client} (${id})` : id;
  try {
    const response = await fetch(base+'/youtube/stream/'+id+'?'+query,{headers,signal});
    if (!response.ok) {
      console.error(label+' '+reason(await response.text(),response.status));
      return false;
    }
    const content = response.headers.get('Content-Type') ?? '';
    const audio = /^audio\//i.test(content);
    const video = mode === 'diagnose' && /^video\/(mp4|webm)(?:;|$)/i.test(content);
    if (!response.body || !(audio || video)) {
      await response.body?.cancel();
      console.error(label+' The plugin returned an unsupported audio format.');
      return false;
    }
    const decoder = spawn('ffmpeg',['-nostdin','-hide_banner','-loglevel','error','-protocol_whitelist','pipe',
      '-i','pipe:0','-vn','-t','2','-f','s16le','-ar','48000','-ac','1','pipe:1'],{stdio:['pipe','pipe','ignore'],signal});
    let bytes = 0;
    decoder.stdout.on('data',chunk => { bytes += chunk.length; });
    pipeline(Readable.fromWeb(response.body),decoder.stdin,() => {});
    const [code] = await once(decoder,'close');
    if (code === 0 && bytes >= 96000) {
      console.log(label+(audio ? ' Audio decoded successfully.' : ' Audio decoded successfully from the video stream.'));
      return true;
    }
    console.error(label+' The audio stream could not be decoded.');
  } catch {
    console.error(label+(signal.aborted ? ' Audio check timed out.' : ' Audio check could not reach the stream.'));
  }
  return false;
}

if (mode === 'ready') process.exitCode = await ready() ? 0 : 1;
else if (mode === 'authorize') process.exitCode = await authorize(...videos) ? 0 : 1;
else if (mode === 'diagnose') {
  for (const client of ['ANDROID_VR','WEB','WEB_EMBEDDED_PLAYER','IOS']) await sample(videos[0],client);
}
else {
  let passed = false;
  for (const id of videos) {
    if (await sample(id)) {
      passed = true;
      break;
    }
  }
  process.exitCode = passed ? 0 : 1;
}
JS

probe_password=$(openssl rand -hex 24)
install -d -m 755 -o rotodex-lavalink -g rotodex-lavalink "$work/logs"
chmod 755 "$work"
chmod 755 "$work/plugins"
chmod 644 "$work/application.yml" "$work/plugins/youtube-plugin.jar"
if [[ $mode == --sign-in ]]; then
  printf 'Starting the YouTube sign-in test. Watch this console for the activation address and code.\n'
else
  printf 'Testing the updated plugin beside the live service.\n'
fi
(
  cd "$work"
  exec env ROTODEX_PROBE_PASSWORD="$probe_password" SERVER_ADDRESS=127.0.0.1 SERVER_PORT=32333 runuser -u rotodex-lavalink -- \
    /usr/bin/java -Xms32m -Xmx192m -XX:+UseSerialGC -jar "$lavalink"
) > "$work/startup.log" 2>&1 &
probe_pid=$!
if ! ROTODEX_PROBE_PASSWORD="$probe_password" "$node" "$work/probe.mjs" ready 32333 "$build"; then
  if [[ $mode == --sign-in ]]; then
    printf 'Lavalink could not start the sign-in test. Its private log was not printed.\n' >&2
  else
    awk '/(ERROR|Exception:)/ { print; exit }' "$work/startup.log" | sed -E 's#https?://[^[:space:]]+#<url>#g' >&2
  fi
  exit 1
fi
if [[ $mode == --diagnose ]]; then
  ROTODEX_PROBE_PASSWORD="$probe_password" "$node" "$work/probe.mjs" diagnose 32333 "$build" "${videos[@]}"
  exit 0
fi
if [[ $mode == --sign-in ]]; then
  if ! is_loopback_listener 32333; then
    printf 'The sign-in test requires a localhost listener. The live service was left running.\n' >&2
    exit 1
  fi
  ROTODEX_PROBE_PASSWORD="$probe_password" "$node" "$work/probe.mjs" authorize 32333 "$build" "$work/startup.log" "$work/youtube.env"
fi
if ! ROTODEX_PROBE_PASSWORD="$probe_password" "$node" "$work/probe.mjs" audio 32333 "$build" "${videos[@]}"; then
  printf 'The live service was left running with its previous plugin.\n' >&2
  exit 1
fi
kill "$probe_pid" 2>/dev/null || true
wait "$probe_pid" 2>/dev/null || true
probe_pid=

cp "$plugin" "$work/previous.jar"
install -m 644 "$work/plugins/youtube-plugin.jar" "$plugin.next"
switched=1
mv -f "$plugin.next" "$plugin"
if [[ $mode == --sign-in ]]; then
  [[ ! -f $oauth_settings ]] || cp "$oauth_settings" "$work/previous-oauth.env"
  [[ ! -f $oauth_unit ]] || cp "$oauth_unit" "$work/previous-oauth.conf"
  oauth_switched=1
  cat >> "$work/youtube.env" <<'ENV'
PLUGINS_YOUTUBE_OAUTH_ENABLED=true
PLUGINS_YOUTUBE_OAUTH_VR_SKIPINITIALIZATION=true
SERVER_ADDRESS=127.0.0.1
ENV
  install -m 600 "$work/youtube.env" "$oauth_settings"
  install -d -m 755 "$(dirname "$oauth_unit")"
  install -m 644 /dev/stdin "$oauth_unit" <<'UNIT'
[Service]
EnvironmentFile=/etc/rotodex-lavalink-youtube.env
UNIT
  systemctl daemon-reload
fi
systemctl restart rotodex-lavalink
ROTODEX_PROBE_PASSWORD="$live_password" "$node" "$work/probe.mjs" ready 2333 "$build"
if [[ $mode == --sign-in ]] && ! is_loopback_listener 2333; then
  printf 'The updated Lavalink service did not restrict its listener to localhost.\n' >&2
  exit 1
fi
ROTODEX_PROBE_PASSWORD="$live_password" "$node" "$work/probe.mjs" audio 2333 "$build" "${videos[@]}"
switched=0
printf 'Lavalink update installed and decoded audio on the live service.\n'
