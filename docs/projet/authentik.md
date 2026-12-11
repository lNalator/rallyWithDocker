# Authentik : SSO, policies et invitation

## Serveur

Stack : [`infra/serveur/compose-authentik.yaml`](../../infra/serveur/compose-authentik.yaml),
Authentik 2026.8.5, exposé sur `authentik.nalator.com` par Caddy.
Rallly est configuré par les variables `OIDC_NAME`, `OIDC_DISCOVERY_URL`,
`OIDC_CLIENT_ID` et `OIDC_CLIENT_SECRET`.

> **À compléter (Hugo)** : réglages du provider OIDC (redirect URI, scopes),
> policies et liaisons de l'application, liste des groupes, étapes du flux
> d'invitation, avec captures.

Les étapes ci-dessous viennent du document de démonstration de Hugo.
Les identifiants de démo sont transmis au formateur en privé.

### Comptes de démonstration

| Utilisateur | Groupe Rallly | Résultat attendu |
|---|---|---|
| `test-user-1` | membre d'un groupe de l'application | connexion à Rallly |
| `test-user-2` | aucun | accès refusé par Authentik |
| `test-user-3` | aucun à la création, puis `rally Users` | refus, puis connexion |

### Connexion

1. Ouvrir <https://rallly.nalator.com>, cliquer sur **Authentik**.
2. `test-user-1` : la connexion aboutit. Se déconnecter.
3. `test-user-2` : l'accès est refusé.

### Invitation d'un utilisateur externe

1. Administration Authentik : **Répertoire → Invitations → New Invitation**.
2. Choisir le flux `enrollment-with-invitation`, **Create Invitation**, puis **Copy Link**.
3. Se déconnecter d'Authentik : une session administrateur ouverte peut empêcher l'inscription.
4. Ouvrir le lien et créer `test-user-3`. Le message de permission refusée est attendu.
5. Se connecter à Rallly avec `test-user-3` : accès refusé.
6. **Répertoire → Groupes → rally Users → Utilisateurs → Add Existing User**.
7. Se reconnecter : accès accordé.

## Lab local

Environnement de test, distinct du serveur : il est créé par le blueprint
[`infra/lab/authentik/rallly.yaml`](../../infra/lab/authentik/rallly.yaml).
Administration : <http://auth.localhost:8088>, compte `akadmin`, mot de passe
`AUTHENTIK_BOOTSTRAP_PASSWORD` du `.env`.

- Provider : client confidentiel `rallly`, `authorization_code` et `refresh_token`, redirect URI `http://rallly.localhost:8088/api/auth/callback/oidc`.
- Groupes : `rally Users` (lié à l'application, accès accordé), `rally Externes` (non lié, accès refusé).
- Comptes : `test-user-1` et `test-user-2`, mot de passe `DEMO_PASSWORD` du `infra/lab/.env`.
