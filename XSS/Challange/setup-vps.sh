#!/bin/bash
set -e

apt-get update && apt-get upgrade -y

apt-get install -y \
  ca-certificates curl gnupg lsb-release ufw git

install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | gpg --dearmor -o /etc/apt/keyrings/docker.gpg
chmod a+r /etc/apt/keyrings/docker.gpg

echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] \
  https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" \
  > /etc/apt/sources.list.d/docker.list

apt-get update
apt-get install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin

systemctl enable docker
systemctl start docker

ufw allow 22/tcp
ufw allow 3000/tcp
ufw --force enable

echo "Docker version: $(docker --version)"
echo "Done. Deploy your challenge with: docker compose up -d --build"
