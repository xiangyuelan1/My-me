# Docker Compose 部署

本项目是 Vite/React 纯前端应用，生产环境使用多阶段 Docker 构建，并由 Nginx 托管静态文件。

## 服务器部署

```bash
git clone https://github.com/xiangyuelan1/My-me.git
cd My-me
docker compose up -d --build
```

默认访问地址：

```text
http://服务器IP:8080
```

## 常用命令

```bash
# 查看容器状态
docker compose ps

# 查看日志
docker compose logs -f

# 更新代码后重新构建
git pull
docker compose up -d --build

# 停止服务
docker compose down
```

## 端口调整

如需改为其他端口，修改 `docker-compose.yml`：

```yaml
ports:
  - "你的端口:80"
```

例如使用 3000 端口：

```yaml
ports:
  - "3000:80"
```
