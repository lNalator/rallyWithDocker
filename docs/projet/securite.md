# Durcissement, scan et limites

## Image Rallly

- Multi-étapes, exécutée en utilisateur non-root (`nextjs`).

## Serveur

- Aucune des stacks `rallly`, `authentik` et `proxy` ne publie de port sur l'hôte : l'entrée passe par le tunnel Cloudflare.
- Postgres Rallly et Postgres Authentik sont hors du réseau `proxy`.
- Secrets saisis dans Portainer, noms listés dans [`infra/serveur/.env.example`](../../infra/serveur/.env.example).
- Le worker Authentik tourne en root avec `docker.sock` (compose d'origine d'Authentik).

## Lab local

- `no-new-privileges` sur tous les services, `cap_drop: ALL` sur Rallly.
- Seul Caddy publie un port, lié à `127.0.0.1`.
- Worker Authentik sans `docker.sock` ni utilisateur root.
- Secrets dans `infra/lab/.env` (ignoré par git), modèle dans `infra/lab/.env.example`.

## Scan de l'image

À lancer, puis recopier le résumé et le commentaire ci-dessous :

```bash
docker run --rm aquasec/trivy image --severity HIGH,CRITICAL ghcr.io/lnalator/rallywithdocker:main
```

| Date | CRITICAL | HIGH | Commentaire |
|---|---|---|---|
| | | | |

## Limites assumées

- Lab en HTTP. Sur le serveur, Caddy écoute aussi en HTTP derrière le tunnel Cloudflare.
- Mailpit capture les e-mails et ne les délivre pas.
- Images tierces suivies par tag, non épinglées par digest.
- Serveur personnel à la place d'une VM Énov, administré en SSH par un tunnel WireGuard.
- Le redéploiement automatique impose une API Portainer joignable depuis GitHub, protégée par Cloudflare Access et un jeton Portainer, gardés dans les secrets du dépôt.
