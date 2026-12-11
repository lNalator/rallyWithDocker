# Projet Dev avec Docker (M2) : Rallly + Authentik

Fork de Rallly avec reverse proxy, SSO Authentik (OIDC), CI et déploiement Docker.
Équipe : Enzo (infrastructure, CI/CD), Hugo (Authentik), Bénédict (features).

## Démarrer en local (environnement de lab)

Le lab, dans [`infra/lab/`](infra/lab/), reproduit en une commande les mêmes briques que le serveur, pour tester
sur un poste. Ce n'est pas une copie de la configuration du serveur : celle-ci
est dans [`infra/serveur/`](infra/serveur/) et `docker-compose.prod.yml`.

Prérequis : Docker avec Compose v2, le port 8088 libre.

```bash
git clone https://github.com/lNalator/rallyWithDocker.git
cd rallyWithDocker
cp infra/lab/.env.example infra/lab/.env   # puis remplacer les "change-me"
docker compose -f infra/lab/compose.yaml up -d
```

Le premier démarrage d'Authentik prend quelques minutes : si le test répond 404, attendre et relancer.

| Service | URL |
|---|---|
| Rallly | <http://rallly.localhost:8088> |
| Authentik | <http://auth.localhost:8088> |
| Mailpit (e-mails) | <http://mail.localhost:8088> |

Vérifier le SSO (Node 24) : `node infra/lab/smoke-test.mjs`.
Arrêter : `docker compose -f infra/lab/compose.yaml down` (ajouter `-v` pour effacer les données).

## Architecture du serveur

```mermaid
flowchart LR
  user([Navigateur]) -->|*.nalator.com| cf[Cloudflare]
  cf -->|tunnel| cfd[cloudflared]
  subgraph proxy [réseau proxy]
    cfd --> caddy[Caddy]
    caddy --> rallly[Rallly]
    caddy --> ak[Authentik server]
    caddy --> mail[Mailpit]
  end
  subgraph ri [rallly_internal]
    rallly --> rdb[(Postgres Rallly)]
    rallly -->|SMTP| mail
  end
  subgraph ai [authentik_default]
    ak --> adb[(Postgres Authentik)]
    worker[Authentik worker] --> adb
  end
```

Volumes : `db-data` (Rallly), `database`, `data`, `certs`, `custom_templates`
(Authentik), `caddy_data`.

## Local et serveur

| | Lab local | Serveur |
|---|---|---|
| Machine | poste du développeur | serveur personnel Fedora CoreOS (au lieu d'une VM Énov), SSH via VPN WireGuard |
| Stacks | un seul fichier, `infra/lab/compose.yaml` | Portainer : `rallly`, `authentik`, `proxy` |
| Entrée | Caddy en HTTP sur `*.localhost:8088` | tunnel Cloudflare puis Caddy |
| Image Rallly | `ghcr.io/lnalator/rallywithdocker:main` | variable `RALLLY_IMAGE`, `:staging` par défaut |

## Difficultés rencontrées

- Le lancement initial du projet.
- La mise en place du serveur privé et des premiers services : reverse proxy, Cloudflare, nom de domaine, Portainer.
- La mise en place d'Authentik et sa liaison avec Rallly.

## CI/CD

- `ci.yml` : vérification des types, lint, tests unitaires, test de démarrage Docker.
- `build-image.yml` : à chaque push sur `main`, image publiée sur GHCR (`main` et `sha-…`).
- Déploiement : `build-image.yml` redéploie ensuite la stack par l'API Portainer, avec « Re-pull image »
  (`RALLLY_IMAGE` sur le tag `main`, seul tag mobile publié par la CI). Secrets du dépôt :
  `PORTAINER_URL`, `PORTAINER_API_KEY`, `CF_ACCESS_CLIENT_ID`, `CF_ACCESS_CLIENT_SECRET` ; variable : `PROD_STACK_ID`.

## Documentation

- [Authentik : SSO, policies, invitation, comptes de démo](docs/projet/authentik.md)
- [Features développées](docs/projet/features.md)
- [Durcissement, scan et limites](docs/projet/securite.md)

---

<div align="center">

<img src="./assets/images/app-icon.svg" width="96" height="96" alt="" />

# Rallly

**Schedule group meetings, without the back-and-forth**

[**Website**](https://rallly.co) · [**Documentation**](https://support.rallly.co) · [**Discord**](https://discord.gg/uzg4ZcHbuM)

[![Actions Status](https://github.com/lukevella/rallly/actions/workflows/ci.yml/badge.svg)](https://github.com/lukevella/rallly/actions)
[![Crowdin](https://badges.crowdin.net/rallly/localized.svg)](https://crowdin.com/project/rallly)
[![License: AGPL v3](https://img.shields.io/badge/License-AGPL_v3-orange.svg)](https://www.gnu.org/licenses/agpl-3.0)
[![Discord](https://img.shields.io/badge/-Join%20Chat-7289DA?logo=discord&logoColor=white)](https://discord.gg/uzg4ZcHbuM)
[![Donate](https://img.shields.io/badge/-Donate%20with%20Paypal-blue?logo=paypal)](https://www.paypal.com/donate/?hosted_button_id=7QXP2CUBLY88E)

</div>

<img src="./assets/images/screenshot.png" alt="A Rallly poll showing participants' availability across four time slots" />

Rallly is an open-source scheduling tool that helps you find the best date and time to meet. Create a poll with a few options, share the link, and let your participants vote on when they're available. No more back-and-forth emails.

## ✨ Features

- 📅 **Date & time polls** — Propose multiple options and find what works for everyone
- 🗳️ **No account needed to vote** — Participants just open the link and respond
- 📊 **Availability grid** — See everyone's responses at a glance
- 💬 **Comments** — Discuss the details right on the poll
- 🔔 **Notifications** — Get notified when participants respond
- ✅ **Finalize a date** — Pick the winning option and notify everyone
- 🌍 **10+ languages** — Community-translated via [Crowdin](https://crowdin.com/project/rallly)
- 🔒 **Open source & self-hostable** — Own your data

## ☁️ Cloud version

The quickest way to get started is the hosted version. Create your first poll in seconds, no installation required.

**[Try Rallly free →](https://rallly.co)**

## 🐳 Self-hosting

Prefer to run your own instance? Rallly ships as a Docker image and can be self-hosted in minutes.

See the [self-hosting docs](https://support.rallly.co/self-hosting) for installation and [configuration options](https://support.rallly.co/self-hosting/configuration-options).

## 🛠️ Built with

[Next.js](https://github.com/vercel/next.js/) · [Prisma](https://github.com/prisma/prisma) · [tRPC](https://github.com/trpc/trpc) · [TailwindCSS](https://github.com/tailwindlabs/tailwindcss)

## 🤝 Contributing

Contributions are welcome! Have a look at the [contributing guide](CONTRIBUTING.md) to get started with local development and find out how you can help.

- 🌐 **Translators** — Help [translate Rallly](https://support.rallly.co/contribute/translations) into your language
- 🔐 **Security** — Found a vulnerability? See our [security policy](SECURITY.md)
- 🤝 **Community** — Please read our [Code of Conduct](CODE_OF_CONDUCT.md)

## 📜 License

Rallly is open-source under the GNU Affero General Public License Version 3 (AGPLv3) or any later version. See [LICENSE](LICENSE) for more detail.

## 💚 Sponsors

Thank you to our sponsors for making this project possible.

[Become a sponsor &rarr;](https://github.com/sponsors/lukevella)

<br />

<a href="https://vercel.com/open-source-program">
  <img alt="Vercel OSS Program" src="https://vercel.com/oss/program-badge-2026.svg" height="40" />
</a>
