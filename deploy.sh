#!/bin/bash
# Загрузка калькулятора в Yandex Cloud Object Storage (S3-совместимый API).
# Нужно: 1) создать бакет и включить статический хостинг в консоли;
#        2) создать статический ключ доступа (Сервисные аккаунты → ключ);
#        3) задать переменные ниже или экспортировать BUCKET, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY.

set -e
ENDPOINT="https://storage.yandexcloud.net"
BUCKET="${BUCKET:-demeni}"

if [ -z "$AWS_ACCESS_KEY_ID" ] || [ -z "$AWS_SECRET_ACCESS_KEY" ]; then
  echo "Задайте переменные доступа к Yandex Object Storage:"
  echo "  export AWS_ACCESS_KEY_ID=ваш_ключ"
  echo "  export AWS_SECRET_ACCESS_KEY=ваш_секрет"
  echo "  export BUCKET=имя_бакета   # по умолчанию demeni"
  echo ""
  echo "Ключи создаются в консоли: Сервисные аккаунты → выбрать аккаунт → Создать ключ (статический)."
  exit 1
fi

if ! command -v aws >/dev/null 2>&1; then
  echo "Установите AWS CLI: https://aws.amazon.com/cli/ (для S3-совместимого API Yandex Cloud)"
  exit 1
fi

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR"

echo "Загрузка в бакет: $BUCKET"
aws s3 cp index.html "s3://$BUCKET/" --endpoint-url "$ENDPOINT"
aws s3 cp styles.css "s3://$BUCKET/" --endpoint-url "$ENDPOINT"
aws s3 cp script.js "s3://$BUCKET/" --endpoint-url "$ENDPOINT"
aws s3 cp assets/cat.png "s3://$BUCKET/assets/" --endpoint-url "$ENDPOINT"
aws s3 cp assets/dog.png "s3://$BUCKET/assets/" --endpoint-url "$ENDPOINT"

echo "Готово. Сайт: https://$BUCKET.website.yandexcloud.net"
echo "или: https://storage.yandexcloud.net/$BUCKET/index.html"
