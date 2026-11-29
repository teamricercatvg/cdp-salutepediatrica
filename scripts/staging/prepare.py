"""Generate the CDP staging compose file inside the pinned upstream docker directory."""
from pathlib import Path
import yaml

base = yaml.safe_load(Path("docker-compose.yml").read_text())
services = {name: base["services"][name] for name in ("db", "auth", "rest", "storage", "imgproxy")}
for name, service in services.items():
    service.pop("container_name", None)
    service["networks"] = ["backend"]
    service["mem_limit"] = "1g" if name == "db" else "512m"
services["db"]["image"] = "supabase/postgres:15.8.1.085"
services["mailpit"] = {
    "image": "axllent/mailpit:v1.27.8", "restart": "unless-stopped",
    "networks": ["backend"], "mem_limit": "128m",
}
services["gateway"] = {
    "image": "nginx:1.28-alpine", "restart": "unless-stopped",
    "volumes": ["./gateway.conf.template:/etc/nginx/templates/default.conf.template:ro"],
    "environment": {"ANON_KEY": "${ANON_KEY}", "SERVICE_ROLE_KEY": "${SERVICE_ROLE_KEY}"},
    "depends_on": ["auth", "rest", "storage"],
    "networks": ["backend", "proxy"], "mem_limit": "128m",
    "ports": ["127.0.0.1:55321:8000"],
    "labels": {
        "traefik.enable": "true", "traefik.docker.network": "coolify",
        "traefik.http.routers.cdp-m1.rule": "Host(`supabase.salutepediatricaglobale.it`) && (Path(`/cdp-collaudo`) || PathPrefix(`/cdp-collaudo/`))",
        "traefik.http.routers.cdp-m1.priority": "2000",
        "traefik.http.routers.cdp-m1.middlewares": "cdp-m1-strip",
        "traefik.http.middlewares.cdp-m1-strip.stripprefix.prefixes": "/cdp-collaudo",
        "traefik.http.routers.cdp-m1.entrypoints": "https",
        "traefik.http.routers.cdp-m1.tls.certresolver": "letsencrypt",
        "traefik.http.services.cdp-m1.loadbalancer.server.port": "8000",
    },
}
Path("stage.yml").write_text(yaml.safe_dump({
    "name": "cdp-m1", "services": services, "volumes": {"db-config": {}},
    "networks": {"backend": {"internal": True}, "proxy": {"external": True, "name": "coolify"}},
}))
