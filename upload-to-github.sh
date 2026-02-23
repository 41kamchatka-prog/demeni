#!/bin/bash
# Один раз загружает проект в GitHub (репозиторий 41камчатка-прог/demeni).
# Запуск: в Терминале выполни: cd /Users/o.demenitskaya/Projects_AI/pet-age-calculator && chmod +x upload-to-github.sh && ./upload-to-github.sh

set -e
cd "$(dirname "$0")"
REPO="https://github.com/41камчатка-прог/demeni.git"

if [ ! -d .git ]; then
  git init
  git remote add origin "$REPO"
fi
git add .
git status
echo ""
read -p "Сделать коммит и отправить на GitHub? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[YyДд]$ ]]; then
  git commit -m "Калькулятор возраста питомца в человеческих годах"
  git branch -M main
  git push -u origin main
  echo "Готово. Репозиторий: https://github.com/41камчатка-прог/demeni"
else
  echo "Отменено. Когда будешь готова, запусти скрипт снова и ответь y."
fi
