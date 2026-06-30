#!/bin/bash
set -e

# Wait for PostgreSQL
# (In a real production environment, you might want a more robust wait-for-it script)

echo "Apply database migrations"
python manage.py migrate

echo "Starting server"
exec "$@"
