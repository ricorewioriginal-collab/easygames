#!/usr/bin/env bash
# Einmalig (als root): easygames-Build darf das APK in den Download-Ordner der RicoReWi-Radio-Seite legen.
#   sudo bash android/server/publish-setup.sh /pfad/zum/live-webroot/downloads
# Der Ordner ist der "downloads"-Ordner des LIVE-Webroots (dort liegen schon RicoReWi-Radio-Developer.apk usw.).
# Der Deploy der Seite löscht fremde Dateien nicht (kein globales --delete), die bereitgestellten Dateien bleiben also erhalten.
set -euo pipefail
[ "$(id -u)" = 0 ] || { echo "Bitte als root ausführen (sudo)."; exit 1; }
DIR=${1:-}; ENV_FILE=${ENV_FILE:-/etc/easygames-build.env}
[ -n "$DIR" ] && [ -d "$DIR" ] || { echo "Aufruf: sudo bash $0 /pfad/zum/live-webroot/downloads   (Ordner muss existieren)"; exit 1; }
[ -f "$ENV_FILE" ] || { echo "$ENV_FILE fehlt – erst install.sh ausführen."; exit 1; }
DIR=$(cd "$DIR" && pwd)
# Schreibrecht nur für diesen Ordner und nur für den Benutzer easygames (ACL), Besitzer und Rechte der Seite bleiben unverändert
if command -v setfacl >/dev/null 2>&1; then
  setfacl -m u:easygames:rwx "$DIR"
else
  apt-get install -y -qq acl >/dev/null && setfacl -m u:easygames:rwx "$DIR"
fi
# Der Benutzer muss auch durch die übergeordneten Ordner laufen dürfen (nur Durchgangsrecht "x", kein Lesen/Auflisten)
d=$DIR
while [ "$d" != "/" ]; do
  d=$(dirname "$d")
  [ "$d" = "/" ] && break
  runuser -u easygames -- test -x "$d" || setfacl -m u:easygames:x "$d"
done
runuser -u easygames -- test -w "$DIR" || { echo "FEHLER: easygames kann trotz ACL nicht in $DIR schreiben – bitte 'namei -l $DIR' prüfen"; exit 1; }
if grep -q '^#\?PUBLISH_DIR=' "$ENV_FILE"; then sed -i "s|^#\?PUBLISH_DIR=.*|PUBLISH_DIR=$DIR|" "$ENV_FILE"; else printf 'PUBLISH_DIR=%s\n' "$DIR" >> "$ENV_FILE"; fi
# Dauerhaft: Ein chmod auf dem Ordner (z. B. Deploy der Seite oder Hosting-Verwaltung) setzt die ACL-Maske und nimmt damit das
# Schreibrecht wieder weg. systemd setzt die Rechte deshalb vor jedem Lauf neu ("+" = als root, "-" = Fehler stoppt den Build nicht).
# Bewusst nur feste setfacl-Aufrufe: Dateien aus dem Repo dürfen nie als root laufen, der Benutzer easygames kann sie ändern.
UNIT_DIR=${UNIT_DIR:-/etc/systemd/system}; DROP="$UNIT_DIR/easygames-build.service.d"; ACL=$(command -v setfacl)
case "$DIR" in
  *[!A-Za-z0-9/._-]*) echo "Hinweis: Sonderzeichen im Pfad – Rechte werden nicht automatisch erneuert." ;;
  *)
    mkdir -p "$DROP"
    { echo "[Service]"
      d=$(dirname "$DIR"); parents=
      while [ "$(dirname "$d")" != "/" ] && [ "$d" != "/" ]; do parents="$d $parents"; d=$(dirname "$d"); done
      [ -z "$parents" ] || echo "ExecStartPre=-+$ACL -m u:easygames:x ${parents% }"
      echo "ExecStartPre=-+$ACL -m u:easygames:rwx $DIR"
    } > "$DROP/publish-rights.conf"
    systemctl daemon-reload ;;
esac
echo "PUBLISH_DIR=$DIR gesetzt. Test: sudo systemctl start easygames-build.service ; danach: ls -l $DIR/easygames-*"
