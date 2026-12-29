#!/bin/sh
# SITE_PASSWORD set: the site opens only after signing in at /enter (user name: demo), remembered for a year in a cookie.
# SITE_PASSWORD empty: the site is open. The API keeps its own sign-in in both cases.
set -eu
umask 077
if [ -z "${SITE_PASSWORD:-}" ]; then
  echo 'map "" $gate_closed { default 0; }' > /tmp/gate-map.conf
  echo 'auth_basic off;' > /tmp/gate-enter.conf
  exit 0
fi
case "$SITE_PASSWORD" in *[!A-Za-z0-9-]*) echo "SITE_PASSWORD may contain only letters, digits and -" >&2; exit 1;; esac
# The cookie holds a hash, so changing the password signs everyone out of the gate
key=$(printf 'gate:%s' "$SITE_PASSWORD" | sha256sum | cut -c1-32)
echo "demo:{PLAIN}$SITE_PASSWORD" > /tmp/gate.htpasswd
echo "map \$cookie_gate \$gate_closed { default 1; \"$key\" 0; }" > /tmp/gate-map.conf
cat > /tmp/gate-enter.conf <<EOF
auth_basic "Order a Clean demo";
auth_basic_user_file /tmp/gate.htpasswd;
add_header Set-Cookie "gate=$key; Path=/; Max-Age=31536000; HttpOnly; Secure; SameSite=Lax";
EOF
