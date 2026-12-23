#!/usr/bin/env bash
# First preview on an Ubuntu VPS. Run from the checkout or the unpacked release.
set -euo pipefail
cd "$(dirname "$0")"

install_docker() {
  if [[ ! -r /etc/os-release ]] || ! grep -qx 'ID=ubuntu' /etc/os-release; then
    echo "Автоустановка доступна на Ubuntu. Установите Docker Engine и Docker Compose вручную." >&2
    exit 1
  fi
  if [[ $EUID -ne 0 ]]; then
    echo "Для установки Docker запустите sudo bash deploy.sh" >&2
    exit 1
  fi
  . /etc/os-release
  export DEBIAN_FRONTEND=noninteractive
  apt-get update
  apt-get install -y ca-certificates curl
  install -m 0755 -d /etc/apt/keyrings
  curl -fsSL --retry 3 https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
  chmod a+r /etc/apt/keyrings/docker.asc
  cat >/etc/apt/sources.list.d/docker.sources <<EOF
Types: deb
URIs: https://download.docker.com/linux/ubuntu
Suites: ${UBUNTU_CODENAME:-$VERSION_CODENAME}
Components: stable
Architectures: $(dpkg --print-architecture)
Signed-By: /etc/apt/keyrings/docker.asc
EOF
  apt-get update
  apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
  systemctl enable --now docker
}

if ! command -v docker >/dev/null; then
  install_docker
fi
if ! docker compose version >/dev/null 2>&1; then
  echo "Нужен Docker Compose v2 с поддержкой --wait. Проверьте docker compose version." >&2
  exit 1
fi
if ! docker info >/dev/null; then
  echo "Проверьте, что Docker запущен и доступен этому пользователю." >&2
  exit 1
fi

export BIND_ADDRESS=0.0.0.0
export PORT="${PORT:-80}"
if [[ ! $PORT =~ ^[1-9][0-9]{0,4}$ ]] || (( PORT > 65535 )); then
  echo "PORT должен быть числом от 1 до 65535." >&2
  exit 1
fi
if [[ -f package.json ]]; then
  export BUILD_TARGET=web
elif [[ -f dist/index.html && -f dist/kontakty/index.html && -f dist/privacy/index.html ]]; then
  export BUILD_TARGET=prebuilt
else
  echo "В каталоге нет исходников или полной сборки сайта." >&2
  exit 1
fi

docker compose config --quiet
if ! docker compose up -d --build --wait --wait-timeout 90; then
  docker compose ps
  docker compose logs --tail=20 web
  echo "Проверьте доступность образов и свободен ли порт $PORT." >&2
  exit 1
fi
docker compose exec -T web nginx -t
docker compose exec -T web wget -q -O /dev/null http://127.0.0.1:8080/
addr=$(hostname -I | awk '{print $1}')
echo "Контейнер готов. Порт $PORT опубликован на всех IPv4-интерфейсах."
echo "Адрес для проверки: http://${addr:-IP_VPS}:$PORT/ (при NAT используйте внешний IP из панели VPS)."
