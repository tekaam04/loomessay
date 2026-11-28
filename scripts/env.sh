# Written with Claude Code
# Load .env.local and build a direct Postgres URL for the Supabase CLI and scripts.
#   source scripts/env.sh
set -a; . ./.env.local; set +a
export DB_URL="${POSTGRES_URL_NON_POOLING%%\?*}?sslmode=require"
