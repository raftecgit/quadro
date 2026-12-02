# Quadro da Equipe

Quadro kanban (estilo Trello) para uso interno, rodando no seu próprio servidor com Node.js e PostgreSQL.

**O que tem:** login com código de convite, vários quadros, listas, cartões com arrastar e soltar (mouse e celular), etiquetas coloridas com nomes editáveis, responsáveis, prazo com aviso de atraso, checklist, descrição, comentários, busca e filtros. Quando alguém altera algo, os outros veem na hora, sem recarregar.

```
quadro-equipe/
├── server.js            servidor e API
├── db.js                conexão com o Postgres
├── db/schema.sql        tabelas
├── public/              interface (HTML, CSS, JS, sem etapa de build)
├── scripts/             criar tabelas, trocar senha, tornar admin
└── deploy/              serviço do systemd e configuração do Nginx
```

---

## Instalação no Ubuntu (22.04 ou 24.04)

Os comandos abaixo assumem que você está logado no servidor com um usuário que tem `sudo`.

### 1. Instalar o Node.js 22

A versão do Node que vem no `apt` do Ubuntu é antiga. Instale a 22:

```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
node --version   # precisa ser 20.6 ou maior
```

### 2. Criar o banco no PostgreSQL

Troque `SENHA_FORTE` por uma senha de verdade:

```bash
sudo -u postgres psql -c "CREATE USER quadro WITH PASSWORD 'SENHA_FORTE';"
sudo -u postgres psql -c "CREATE DATABASE quadro OWNER quadro;"
```

Funciona com PostgreSQL 12 ou mais novo. Se o Postgres estiver em outra máquina, ajuste o endereço no `.env` (passo 4).

### 3. Copiar o código para o servidor

Do seu computador, envie a pasta (ou o .zip) para o servidor. Por exemplo:

```bash
scp quadro-equipe.zip usuario@seu-servidor:/tmp/
```

No servidor:

```bash
sudo apt install -y unzip
sudo unzip /tmp/quadro-equipe.zip -d /opt/
sudo useradd --system --no-create-home --home-dir /opt/quadro-equipe --shell /usr/sbin/nologin quadro
sudo chown -R quadro:quadro /opt/quadro-equipe
cd /opt/quadro-equipe
sudo -u quadro npm ci --omit=dev
```

### 4. Configurar o `.env`

```bash
sudo -u quadro cp .env.example .env
sudo -u quadro nano .env
```

Preencha:

| Variável | O que colocar |
|---|---|
| `DATABASE_URL` | `postgres://quadro:SENHA_FORTE@localhost:5432/quadro` |
| `SESSION_SECRET` | resultado de `openssl rand -hex 32` |
| `INVITE_CODE` | um código que só a equipe vai saber (ex.: `equipe-2026-xyz`) |
| `COOKIE_SECURE` | `true` depois de ativar o HTTPS (passo 7). Antes disso, `false` |
| `TRUST_PROXY` | `true` (o app fica atrás do Nginx) |

Proteja o arquivo:

```bash
sudo chmod 600 /opt/quadro-equipe/.env
```

### 5. Criar as tabelas

```bash
cd /opt/quadro-equipe
sudo -u quadro npm run db:init
```

Deve aparecer: `Banco pronto: tabelas criadas ou já existentes.`

### 6. Deixar o app rodando como serviço

```bash
sudo cp deploy/quadro-equipe.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now quadro-equipe
sudo systemctl status quadro-equipe      # deve mostrar "active (running)"
curl -s http://127.0.0.1:3000/api/config # deve responder um JSON
````

Para ver os logs: `sudo journalctl -u quadro-equipe -f`

### 7. Publicar com Nginx e HTTPS

Você precisa de um domínio (ou subdomínio) apontando para o IP do servidor.

```bash
sudo apt install -y nginx certbot python3-certbot-nginx
sudo cp deploy/nginx.conf /etc/nginx/sites-available/quadro-equipe
sudo nano /etc/nginx/sites-available/quadro-equipe   # troque o server_name pelo seu domínio
sudo ln -s /etc/nginx/sites-available/quadro-equipe /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d quadro.seudominio.com.br
```

Depois que o HTTPS estiver funcionando, mude `COOKIE_SECURE=true` no `.env` e reinicie:

```bash
sudo systemctl restart quadro-equipe
```

Se usar firewall: `sudo ufw allow 'Nginx Full'`. Não abra a porta 3000 para fora.

### 8. Primeiro acesso

1. Abra `https://quadro.seudominio.com.br`.
2. A **primeira conta criada vira administrador**. Crie a sua antes de passar o link para a equipe.
3. Passe para a equipe o endereço e o **código de convite** (`INVITE_CODE`). Cada pessoa cria a própria conta.

---

## Uso no dia a dia

- **Criar quadro:** clique no nome do quadro no topo, depois em *Novo quadro*. Ele já vem com as listas A fazer, Em andamento e Concluído.
- **Configurar quadro:** no mesmo menu, *Configurações deste quadro* muda o nome, a cor e os nomes das etiquetas.
- **Mover cartões:** arraste com o mouse. No celular, segure o cartão por meio segundo e arraste. Também dá para trocar a lista dentro do cartão.
- **Listas:** clique no título para renomear. O botão `⋯` move a lista para os lados ou a exclui.
- **Permissões:** todos da equipe editam tudo. Excluir um quadro inteiro só pode quem o criou ou um administrador. Cada um exclui os próprios comentários (o administrador exclui qualquer um).

## Administração

**Trocar a senha de alguém** (encerra as sessões abertas da pessoa):

```bash
cd /opt/quadro-equipe
sudo -u quadro npm run user:password -- pessoa@empresa.com "nova senha aqui"
```

**Tornar alguém administrador** (ou remover com `nao`):

```bash
sudo -u quadro npm run user:admin -- pessoa@empresa.com sim
```

**Desativar quem saiu da equipe** (a pessoa perde o acesso, mas o nome continua nos cartões e comentários):

```bash
sudo -u postgres psql quadro -c "UPDATE users SET active = false WHERE email = 'pessoa@empresa.com';"
```

**Trocar o código de convite:** edite `INVITE_CODE` no `.env` e rode `sudo systemctl restart quadro-equipe`.

## Backup

Backup diário às 3h, guardando os últimos 14 dias:

```bash
sudo mkdir -p /var/backups/quadro && sudo chown postgres /var/backups/quadro
sudo crontab -u postgres -e
```

Adicione a linha:

```
0 3 * * * pg_dump -Fc quadro > /var/backups/quadro/quadro-$(date +\%F).dump && find /var/backups/quadro -name '*.dump' -mtime +14 -delete
```

Para restaurar um backup:

```bash
sudo -u postgres pg_restore --clean --if-exists -d quadro /var/backups/quadro/quadro-AAAA-MM-DD.dump
```

## Atualizar o código

```bash
cd /opt/quadro-equipe
# copie os arquivos novos por cima (sem apagar o .env)
sudo chown -R quadro:quadro /opt/quadro-equipe
sudo -u quadro npm ci --omit=dev
sudo -u quadro npm run db:init
sudo systemctl restart quadro-equipe
```

## Problemas comuns

| Sintoma | Causa provável |
|---|---|
| Login não "gruda", volta para a tela de entrar | `COOKIE_SECURE=true` mas o site está em `http://`. Ative o HTTPS ou volte para `false`. |
| Status fica em "Reconectando…" | Faltou o bloco `location /api/events` no Nginx, ou um proxy no caminho corta conexões longas. |
| `Defina DATABASE_URL` ao iniciar | O `.env` não está em `/opt/quadro-equipe` ou o Node é anterior à 20.6. |
| `password authentication failed` | Senha do `DATABASE_URL` diferente da criada no passo 2. |
| "Muitas tentativas" no login | Mais de 10 erros de senha em 15 minutos do mesmo IP. Aguarde ou reinicie o serviço. |

## Rodar localmente com Docker (igual à VPS)

O arquivo [docker-compose.local.yml](docker-compose.local.yml) sobe o mesmo stack da VPS (**PostgreSQL 17 + Quadro + Evolution API + Redis**) isolado em `http://127.0.0.1:3000`:

```bash
cp .env.local.example .env.local   # na primeira vez (ou edite as senhas)
docker compose -f docker-compose.local.yml --env-file .env.local up -d --build
```

Para parar:

```bash
docker compose -f docker-compose.local.yml --env-file .env.local down
```

> Se você tinha o serviço antigo rodando em `/opt/quadro-equipe` na porta 3000, desative-o antes (`sudo systemctl disable --now quadro-equipe`) ou troque `LOCAL_PORT=3001` no `.env.local`.

## Fluxo de versões com GitHub (`raftecgit/quadro`) → VPS

1. **No PC local:** faça alterações, teste no Docker local e envie para o GitHub:
   ```bash
   git add .
   git commit -m "Descrição da melhoria"
   git push
   ```
2. **Na VPS (Hostinger):** baixe a versão mais recente e reconstrua o contêiner (o `.env` da VPS não é sobrescrito):
   ```bash
   cd /docker/quadro-equipe
   git pull
   docker compose up -d --build
   ```

## Testar no seu computador (sem Docker)

Com Node 22 e um Postgres local:

```bash
npm install
cp .env.example .env    # ajuste DATABASE_URL e SESSION_SECRET
npm run db:init
npm start               # abra http://127.0.0.1:3000
```
