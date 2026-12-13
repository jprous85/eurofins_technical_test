#!/bin/sh
set -e

if [ ! -f .env ]; then
    cp .env.example .env
fi

if [ ! -f vendor/autoload.php ]; then
    composer install --no-interaction --prefer-dist
fi

if ! grep -q '^APP_KEY=base64' .env; then
    php artisan key:generate --force
fi

until php artisan db:show > /dev/null 2>&1; do
    echo "Waiting for the database..."
    sleep 2
done

php artisan migrate --force

exec "$@"
