#!/usr/bin/env bash
set -euo pipefail

BASE_URL="${BASE_URL:-http://localhost:4000}"

json_get() {
  python3 -c "import json,sys; d=json.load(sys.stdin); print($1)"
}

echo "==> Sante"
curl -sS "$BASE_URL/sante"
echo

echo "==> Connexion admin"
ADMIN_JSON=$(curl -sS -X POST "$BASE_URL/api/authentification/connexion" \
  -H 'Content-Type: application/json' \
  -d '{"email":"admin@transpo.local","motDePasse":"Admin123!"}')
echo "$ADMIN_JSON"
JETON_ADMIN=$(printf '%s' "$ADMIN_JSON" | json_get "d['jeton']")

echo "==> Lister chauffeurs"
curl -sS "$BASE_URL/api/chauffeurs" -H "Authorization: Bearer $JETON_ADMIN"
echo

echo "==> Lister vehicules"
curl -sS "$BASE_URL/api/vehicules" -H "Authorization: Bearer $JETON_ADMIN"
echo

echo "==> Lister missions"
curl -sS "$BASE_URL/api/missions" -H "Authorization: Bearer $JETON_ADMIN"
echo

echo "==> Tableau de bord"
curl -sS "$BASE_URL/api/statistiques/tableau-de-bord" -H "Authorization: Bearer $JETON_ADMIN"
echo

echo "OK — API joignable et authentification admin OK"
