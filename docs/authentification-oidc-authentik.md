# Authentification OIDC via Authentik

Rallly (`https://rallly.nalator.com`) délègue la connexion à Authentik par OpenID Connect. Authentik authentifie l'utilisateur, puis n'autorise l'application que si le compte porte l'un des rôles liés à cette application. Rallly ne gère pas lui-même ces rôles : un refus se produit dans Authentik, avant qu'une session Rallly ne soit créée.

Ces rôles sont deux groupes Authentik. L'application **Rallly** et son fournisseur **Provider for Rallly** sont créés ensemble dans l'interface d'administration, puis le groupe qui ouvre l'accès y est lié.

## Rôles

| Groupe | Rôle |
| --- | --- |
| **rally Users** | Donne accès à l'application Rallly. |
| **rally Admins** | Hérite de **rally Users**. Un membre de ce groupe est donc aussi membre de **rally Users** et peut se connecter à Rallly. |

Dans Authentik, les membres d'un groupe enfant sont membres effectifs du groupe parent. **rally Admins** a **rally Users** comme parent : lier **rally Users** à l'application suffit pour les deux rôles. Un compte qui n'est dans aucun de ces groupes peut exister dans l'annuaire, mais Authentik refuse l'autorisation vers Rallly.

**N.B.** Le groupe **rally Admins** n'ajoute pas encore de droits supplémentaires dans Rallly. Rallly ne prend les groupes en compte que pour authentifier l'utilisateur et autoriser l'accès à l'application. Appartenir à **rally Admins** ne donne pas de droits d'administrateur dans Rallly.

Aucun de ces groupes n'est super-utilisateur. Ils n'ouvrent que l'application Rallly. L'administration d'Authentik reste un compte administrateur distinct.

### Création

1. Se connecter à Authentik avec le compte administrateur, puis ouvrir **Interface d'administration**.
2. Ouvrir **Répertoire → Groupes**, puis **Create**.
3. Nommer le groupe **rally Users**. Laisser le statut super-utilisateur désactivé, sans groupe parent. Valider.
4. Créer un second groupe nommé **rally Admins**.
5. Indiquer **rally Users** comme groupe parent, laisser le statut super-utilisateur désactivé, puis valider.

Les utilisateurs sont ajoutés ensuite, depuis le groupe **rally Users** (onglet **Utilisateurs**, **Add Existing User**). Un membre de **rally Admins** n'a pas besoin d'être ajouté aussi à **rally Users**.

## Application Rallly

L'application est l'entrée que voit Authentik : son nom, son slug et les liaisons qui décident qui peut l'ouvrir. Le protocole est porté par le fournisseur associé, pas par l'application elle-même.

### Création

1. Dans **Interface d'administration**, ouvrir **Applications → Applications**.
2. Cliquer sur **New Application** pour lancer l'assistant qui crée l'application et un nouveau fournisseur.
3. Nommer l'application **Rallly**. Le slug proposé, `rallly`, sert dans les URL du fournisseur. Le mode du moteur de politiques reste **Any** : une seule liaison valide suffit.
4. Choisir le type de fournisseur **OAuth2/OIDC**, puis continuer.

La suite de l'assistant configure **Provider for Rallly**. Les liaisons de l'application se règlent au dernier écran, ou juste après la création.

## Provider for Rallly

**Provider for Rallly** est le fournisseur OAuth2/OpenID Connect de l'application. C'est lui qui émet les jetons, vérifie l'URL de retour et expose le document de découverte que Rallly interroge. Rallly est un client confidentiel : il s'authentifie avec un secret et utilise le flux authorization code avec PKCE. Les scopes demandés sont `openid`, `profile` et `email`.

### Création

Sur l'écran de configuration du fournisseur, l'assistant propose le nom **Provider for Rallly**. Les réglages retenus sont les suivants.

| Réglage | Valeur |
| --- | --- |
| Nom | `Provider for Rallly` |
| Type de client | Confidentiel |
| URL de redirection | `https://rallly.nalator.com/api/auth/callback/oidc`, en mode strict |
| Type d'autorisation | Authorization code |
| Scopes | `openid`, `profile`, `email` |
| Clé de signature | Certificat de signature de l'instance Authentik |

L'identifiant client et le secret sont générés par Authentik. Après **Create Application**, ils se relisent sur la fiche du fournisseur (**Applications → Fournisseurs → Provider for Rallly**), avec l'URL de configuration OpenID :

```text
https://<hôte-authentik>/application/o/rallly/.well-known/openid-configuration
```

Cette URL, l'identifiant et le secret sont les trois valeurs reportées dans Portainer.

### Liaison du rôle

Sans liaison, Authentik laisse chaque utilisateur ouvrir l'application. L'accès est donc restreint en liant le groupe **rally Users** :

1. Ouvrir l'application **Rallly**.
2. Onglet **Policy / Group / User Bindings**, puis **Create or bind**.
3. Choisir **Bind a group**, sélectionner **rally Users**, puis valider.

Le mode **Any** accorde l'accès dès que cette liaison réussit. Elle réussit pour un membre direct de **rally Users** et pour un membre de **rally Admins**, puisque ce groupe en est l'enfant. Tout autre compte est refusé au moment de l'autorisation.

La même liaison peut être posée dans l'assistant, à l'étape **Configure Bindings**, avant **Create Application**.

## Variables d'environnement

Les quatre variables suivantes sont définies dans les variables d'environnement de la stack sur Portainer. Elles activent le fournisseur OIDC et le bouton affiché sur la page de connexion. Les trois valeurs secrets ou d'URL viennent de la fiche **Provider for Rallly**.

| Variable | Rôle |
| --- | --- |
| `OIDC_NAME` | Libellé du bouton de connexion. Ici, **Authentik**. |
| `OIDC_DISCOVERY_URL` | URL de configuration OpenID du fournisseur (`.well-known/openid-configuration`). |
| `OIDC_CLIENT_ID` | Identifiant client de **Provider for Rallly**. |
| `OIDC_CLIENT_SECRET` | Secret client de **Provider for Rallly**. |

`OIDC_DISCOVERY_URL`, `OIDC_CLIENT_ID` et `OIDC_CLIENT_SECRET` doivent être présentes ensemble. Si l'une manque, la connexion OIDC reste désactivée.
