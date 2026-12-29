#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
mode=${1:-all}
case "$mode" in all|integration|e2e) ;; *) exit 2 ;; esac
project="olive-test-$(cat /proc/sys/kernel/random/uuid)"
engine=(docker)
if [[ ${OLIVE_SUDO_DOCKER:-0} == 1 ]]; then engine=(sudo docker); fi
stack() {
  "${engine[@]}" compose -p "$project" -f compose.yaml -f tests/compose.yaml --profile cache "$@"
}
cleanup() {
  if (( $? != 0 )); then stack logs --tail 40 api web migrate || true; fi
  stack down -v --rmi local --timeout 2
}
trap cleanup EXIT
stack config -q
stack up --wait --wait-timeout 90 db cache
export TEST_DATABASE_URL="postgres://postgres:practice@$(stack port db 5432)/lunch"
export TEST_REDIS_URL="redis://$(stack port cache 6379)"
if [[ $mode != e2e ]]; then
  vitest run tests/integration
fi
if [[ $mode != integration ]]; then
  stack up -d --build web
  export TEST_API="http://$(stack port api 4000)"
  export TEST_WEB="http://$(stack port web 3000)"
  curl --fail --silent --show-error --retry 10 --retry-all-errors --retry-delay 1 "$TEST_API/ready"
  curl --fail --silent --show-error --retry 10 --retry-all-errors --retry-delay 1 "$TEST_WEB/" > /dev/null
  playwright test
  curl -fsS "$TEST_API/metrics" | grep -F 'checkout_requests_total{code="201"}'
  # Restore only inside the disposable PostgreSQL container.
  database() { stack exec -T db "$@"; }
  database createdb -U postgres rehearsal
  database pg_dump -U postgres -Fc lunch |
    database pg_restore -U postgres --exit-on-error -d rehearsal
  receipts() {
    database psql -U postgres -d "$1" -At -v ON_ERROR_STOP=1 -c '
      SELECT id,attempt,dish,quantity,cents FROM orders ORDER BY id;
      SELECT dish,remaining FROM stock ORDER BY dish;'
  }
  before=$(receipts lunch)
  after=$(receipts rehearsal)
  [[ -n "$before" && "$before" == "$after" ]] || { echo 'Restore mismatch'; exit 1; }
  echo 'Restored receipts and stock match'
fi
