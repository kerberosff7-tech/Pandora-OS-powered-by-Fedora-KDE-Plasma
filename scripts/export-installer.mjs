import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const outFile = path.join(rootDir, 'fedora-cosmic-atomic-boot-installer.sh');

if (!fs.existsSync(path.join(distDir, 'index.html'))) {
  console.error('Missing dist/index.html. Run "npm run build" before exporting the installer.');
  process.exit(1);
}

const tarBuffer = execSync('tar -czf - -C dist .', {
  cwd: rootDir,
  maxBuffer: 64 * 1024 * 1024,
});

const base64Payload = tarBuffer.toString('base64').replace(/(.{76})/g, '$1\n');

const installerScript = `#!/usr/bin/env bash
set -euo pipefail

APP_ID="fedora-cosmic-atomic-boot"
APP_NAME="Fedora Cosmic Atomic Boot"

if [[ "\${EUID:-$(id -u)}" -eq 0 ]]; then
  DEFAULT_PREFIX="/opt/\${APP_ID}"
  DEFAULT_BIN_DIR="/usr/local/bin"
  DEFAULT_APPS_DIR="/usr/share/applications"
  DEFAULT_ICONS_DIR="/usr/share/icons/hicolor/scalable/apps"
  DEFAULT_AUTOSTART_DIR="/etc/xdg/autostart"
  DEFAULT_SYSTEMD_USER_DIR="/etc/systemd/user"
else
  DEFAULT_PREFIX="\${XDG_DATA_HOME:-\$HOME/.local/share}/\${APP_ID}"
  DEFAULT_BIN_DIR="\$HOME/.local/bin"
  DEFAULT_APPS_DIR="\${XDG_DATA_HOME:-\$HOME/.local/share}/applications"
  DEFAULT_ICONS_DIR="\${XDG_DATA_HOME:-\$HOME/.local/share}/icons/hicolor/scalable/apps"
  DEFAULT_AUTOSTART_DIR="\${XDG_CONFIG_HOME:-\$HOME/.config}/autostart"
  DEFAULT_SYSTEMD_USER_DIR="\${XDG_CONFIG_HOME:-\$HOME/.config}/systemd/user"
fi

INSTALL_DIR="\$DEFAULT_PREFIX"
BIN_DIR="\$DEFAULT_BIN_DIR"
APPS_DIR="\$DEFAULT_APPS_DIR"
ICONS_DIR="\$DEFAULT_ICONS_DIR"
AUTOSTART_DIR="\$DEFAULT_AUTOSTART_DIR"
SYSTEMD_USER_DIR="\$DEFAULT_SYSTEMD_USER_DIR"
UNINSTALL=0
LAUNCH_AFTER=1
ENABLE_BOOT=0
DISABLE_BOOT=0
BOOT_DURATION=0

while [[ \$# -gt 0 ]]; do
  case "\$1" in
    --prefix)
      INSTALL_DIR="\$2"
      shift 2
      ;;
    --fedora45-boot|--enable-boot)
      ENABLE_BOOT=1
      shift
      ;;
    --disable-boot)
      DISABLE_BOOT=1
      shift
      ;;
    --duration)
      BOOT_DURATION="\$2"
      shift 2
      ;;
    --uninstall)
      UNINSTALL=1
      shift
      ;;
    --no-launch)
      LAUNCH_AFTER=0
      shift
      ;;
    -h|--help)
      cat <<EOF
Usage: ./fedora-cosmic-atomic-boot-installer.sh [OPTIONS]

Options:
  --prefix <dir>        Custom installation directory
  --fedora45-boot       Enable full-screen Fedora 45 / COSMIC Atomic boot front-screen playback
  --enable-boot         Alias for --fedora45-boot
  --disable-boot        Disable boot front-screen autostart and systemd user service
  --duration <seconds>  Auto-close boot front screen after N seconds (default: 0 = stay open)
  --no-launch           Install without opening the application afterward
  --uninstall           Remove installed application, launcher, autostart, and systemd service
  -h, --help            Show this help message
EOF
      exit 0
      ;;
    *)
      echo "Unknown option: \$1" >&2
      exit 1
      ;;
  esac
done

remove_boot_hooks() {
  if command -v systemctl >/dev/null 2>&1 && [[ "\${EUID:-$(id -u)}" -ne 0 ]]; then
    systemctl --user disable --now "\${APP_ID}.service" >/dev/null 2>&1 || true
  fi
  rm -f "\$AUTOSTART_DIR/\${APP_ID}.desktop"
  rm -f "\$SYSTEMD_USER_DIR/\${APP_ID}.service"
  if command -v systemctl >/dev/null 2>&1 && [[ "\${EUID:-$(id -u)}" -ne 0 ]]; then
    systemctl --user daemon-reload >/dev/null 2>&1 || true
  fi
}

if [[ "\$UNINSTALL" -eq 1 ]]; then
  remove_boot_hooks
  rm -rf "\$INSTALL_DIR"
  rm -f "\$BIN_DIR/\${APP_ID}"
  rm -f "\$APPS_DIR/\${APP_ID}.desktop"
  rm -f "\$ICONS_DIR/\${APP_ID}.svg"
  echo "Uninstalled \${APP_NAME}."
  exit 0
fi

if [[ "\$DISABLE_BOOT" -eq 1 ]]; then
  remove_boot_hooks
  echo "Disabled Fedora 45 boot front-screen playback for \${APP_NAME}."
  exit 0
fi

echo "Installing \${APP_NAME} into \$INSTALL_DIR..."
mkdir -p "\$INSTALL_DIR/app" "\$BIN_DIR" "\$APPS_DIR" "\$ICONS_DIR"

PAYLOAD_LINE=\$(awk '/^__ARCHIVE_BELOW__\$/ {print NR + 1; exit 0;}' "\$0")
if [[ -z "\$PAYLOAD_LINE" ]]; then
  echo "Installer payload marker missing." >&2
  exit 1
fi

TMP_TAR=\$(mktemp)
trap 'rm -f "\$TMP_TAR"' EXIT

if command -v base64 >/dev/null 2>&1; then
  tail -n +"\$PAYLOAD_LINE" "\$0" | (base64 -d 2>/dev/null || base64 -D) > "\$TMP_TAR"
elif command -v python3 >/dev/null 2>&1; then
  tail -n +"\$PAYLOAD_LINE" "\$0" | python3 -c "import sys,base64; sys.stdout.buffer.write(base64.b64decode(sys.stdin.read()))" > "\$TMP_TAR"
else
  echo "Error: base64 or python3 is required to unpack the installer." >&2
  exit 1
fi

rm -rf "\$INSTALL_DIR/app"/*
tar -xzf "\$TMP_TAR" -C "\$INSTALL_DIR/app"

if [[ -f "\$INSTALL_DIR/app/icon.svg" ]]; then
  cp "\$INSTALL_DIR/app/icon.svg" "\$ICONS_DIR/\${APP_ID}.svg"
fi

{
  echo '#!/usr/bin/env bash'
  echo 'set -euo pipefail'
  echo "APP_NAME=\"\${APP_NAME}\""
  echo "APP_DIR=\"\$INSTALL_DIR/app\""
  echo "DEFAULT_DURATION=\"\${BOOT_DURATION}\""
} > "\$BIN_DIR/\${APP_ID}"

cat >> "\$BIN_DIR/\${APP_ID}" <<'LAUNCH_EOF'
KIOSK_MODE=0
DURATION="\${DEFAULT_DURATION:-0}"

while [[ $# -gt 0 ]]; do
  case "$1" in
    --kiosk|--boot-play|--fullscreen)
      KIOSK_MODE=1
      shift
      ;;
    --duration)
      DURATION="$2"
      shift 2
      ;;
    *)
      shift
      ;;
  esac
done

PORT=$(python3 -c 'import socket; s=socket.socket(); s.bind(("127.0.0.1",0)); print(s.getsockname()[1]); s.close()' 2>/dev/null || echo "4173")

SERVER_PID=""
BROWSER_PID=""
cleanup() {
  if [[ -n "$BROWSER_PID" ]]; then
    kill "$BROWSER_PID" >/dev/null 2>&1 || true
  fi
  if [[ -n "$SERVER_PID" ]]; then
    kill "$SERVER_PID" >/dev/null 2>&1 || true
  fi
}
trap cleanup EXIT INT TERM

if command -v python3 >/dev/null 2>&1; then
  python3 -m http.server "$PORT" --bind 127.0.0.1 --directory "$APP_DIR" >/dev/null 2>&1 &
  SERVER_PID=$!
elif command -v npx >/dev/null 2>&1; then
  npx --yes serve -s "$APP_DIR" -l "tcp://127.0.0.1:$PORT" >/dev/null 2>&1 &
  SERVER_PID=$!
else
  echo "Error: python3 is required to run \${APP_NAME} locally." >&2
  exit 1
fi

sleep 0.5
URL="http://127.0.0.1:$PORT/"

launch_browser() {
  for browser in chromium google-chrome chromium-browser brave-browser microsoft-edge; do
    if command -v "$browser" >/dev/null 2>&1; then
      if [[ "$KIOSK_MODE" -eq 1 ]]; then
        "$browser" --app="$URL" --kiosk --start-fullscreen --no-first-run --disable-infobars >/dev/null 2>&1 &
      else
        "$browser" --app="$URL" --start-fullscreen --no-first-run >/dev/null 2>&1 &
      fi
      BROWSER_PID=$!
      return 0
    fi
  done

  if command -v firefox >/dev/null 2>&1; then
    if [[ "$KIOSK_MODE" -eq 1 ]]; then
      firefox --kiosk "$URL" >/dev/null 2>&1 &
    else
      firefox --new-window "$URL" >/dev/null 2>&1 &
    fi
    BROWSER_PID=$!
    return 0
  fi

  if command -v flatpak >/dev/null 2>&1; then
    for app_id in org.chromium.Chromium com.google.Chrome com.brave.Browser org.mozilla.firefox; do
      if flatpak info "$app_id" >/dev/null 2>&1; then
        if [[ "$app_id" == "org.mozilla.firefox" ]]; then
          flatpak run "$app_id" --kiosk "$URL" >/dev/null 2>&1 &
        else
          flatpak run "$app_id" --app="$URL" --kiosk --start-fullscreen --no-first-run >/dev/null 2>&1 &
        fi
        BROWSER_PID=$!
        return 0
      fi
    done
  fi

  if command -v xdg-open >/dev/null 2>&1; then
    xdg-open "$URL" >/dev/null 2>&1 &
    BROWSER_PID=$!
    return 0
  fi

  return 1
}

if launch_browser; then
  if [[ "$DURATION" -gt 0 ]] 2>/dev/null; then
    (
      sleep "$DURATION"
      kill "$BROWSER_PID" >/dev/null 2>&1 || true
    ) &
  fi
  wait "$BROWSER_PID" >/dev/null 2>&1 || true
else
  echo "\${APP_NAME} running at $URL (Ctrl+C to stop)"
  wait "$SERVER_PID"
fi
LAUNCH_EOF
chmod +x "\$BIN_DIR/\${APP_ID}"

cat > "\$APPS_DIR/\${APP_ID}.desktop" <<EOF
[Desktop Entry]
Type=Application
Name=\${APP_NAME}
Comment=Fedora 45 Cosmic Atomic interactive boot front-screen visualization
Exec=\$BIN_DIR/\${APP_ID} --kiosk
Icon=\${APP_ID}
Terminal=false
Categories=System;Utility;
StartupNotify=false
EOF

if command -v update-desktop-database >/dev/null 2>&1; then
  update-desktop-database "\$APPS_DIR" >/dev/null 2>&1 || true
fi

if [[ "\$ENABLE_BOOT" -eq 1 ]]; then
  mkdir -p "\$AUTOSTART_DIR" "\$SYSTEMD_USER_DIR"

  cat > "\$AUTOSTART_DIR/\${APP_ID}.desktop" <<EOF
[Desktop Entry]
Type=Application
Name=\${APP_NAME} (Fedora 45 Boot Front Screen)
Comment=Play Fedora Cosmic Atomic boot visualization full-screen on startup
Exec=\$BIN_DIR/\${APP_ID} --boot-play --duration \${BOOT_DURATION}
Icon=\${APP_ID}
Terminal=false
X-GNOME-Autostart-enabled=true
X-COSMIC-Autostart=true
X-KDE-autostart-phase=2
OnlyShowIn=COSMIC;GNOME;KDE;XFCE;LXQt;Sway;Hyprland;
StartupNotify=false
EOF

  cat > "\$SYSTEMD_USER_DIR/\${APP_ID}.service" <<EOF
[Unit]
Description=Fedora 45 Cosmic Atomic Boot Front Screen Play
After=graphical-session.target
PartOf=graphical-session.target

[Service]
Type=simple
ExecStart=\$BIN_DIR/\${APP_ID} --boot-play --duration \${BOOT_DURATION}
Restart=no

[Install]
WantedBy=graphical-session.target
EOF

  if command -v systemctl >/dev/null 2>&1 && [[ "\${EUID:-$(id -u)}" -ne 0 ]]; then
    systemctl --user daemon-reload >/dev/null 2>&1 || true
    systemctl --user enable "\${APP_ID}.service" >/dev/null 2>&1 || true
  fi

  echo "Configured Fedora 45 boot front-screen autostart:"
  echo "  Autostart: \$AUTOSTART_DIR/\${APP_ID}.desktop"
  echo "  Systemd user unit: \$SYSTEMD_USER_DIR/\${APP_ID}.service"
fi

echo "Installation complete."
echo "Launcher: \$BIN_DIR/\${APP_ID}"
echo "Desktop entry: \$APPS_DIR/\${APP_ID}.desktop"

if [[ "\$LAUNCH_AFTER" -eq 1 ]] && [[ -n "\${DISPLAY:-}\${WAYLAND_DISPLAY:-}" ]]; then
  "\$BIN_DIR/\${APP_ID}" --kiosk &
fi

exit 0
__ARCHIVE_BELOW__
${base64Payload}
`;

fs.writeFileSync(outFile, installerScript, { mode: 0o755 });
fs.chmodSync(outFile, 0o755);

const sizeMb = (fs.statSync(outFile).size / (1024 * 1024)).toFixed(2);
console.log(`Exported self-contained installer: ${path.basename(outFile)} (${sizeMb} MB)`);
