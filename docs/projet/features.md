# Features développées

Développement : Bénédict.

## #334 Invitations nominatives par e-mail (catalogue n° 11)

[Discussion](https://github.com/lukevella/rallly/discussions/334) · PR #1 du fork

- Périmètre : saisie d'une ou plusieurs adresses (virgule, point-virgule ou espace, 20 par envoi), un e-mail et un lien par personne, suivi envoyé / ouvert / répondu.
- Démo : sondage → **Partager** → saisir deux adresses → ouvrir Mailpit → suivre le lien.
- Code : `apps/web/src/features/poll/invite/`.

![Invitations envoyées](captures/334-invitations.png)

![E-mails reçus dans Mailpit](captures/334-mailpit.png)

## #155 Plafond de participants par créneau (catalogue n° 3)

[Discussion](https://github.com/lukevella/rallly/discussions/155) · PR #2 du fork

- Périmètre : nombre maximal de « oui » par option, refus au-delà.
- Démo : sondage avec un plafond de 1 → voter avec un participant → le second ne peut plus choisir « oui ».
- Code : migration `20261026140000_add_option_vote_limit`, `features/poll/participant/mutations.ts`.

![Saisie du plafond](captures/155-plafond.png)

![Créneau complet](captures/155-plafond-atteint.png)

## #171 Plage de dates comme option de vote (feature libre)

[Discussion](https://github.com/lukevella/rallly/discussions/171) · PR #4 du fork

- Problème résolu : voter pour un week-end ou des vacances en un seul choix, au lieu d'un vote par jour.
- Périmètre : une option peut couvrir plusieurs jours consécutifs.
- Démo : créer un sondage avec une plage de dates, puis voter.
- Code : migration `20261102100000_poll_option_end_date`.

![Sélection d'une plage dans le calendrier](captures/171-creation-plage.png)

![Plage de dates dans le sondage](captures/171-sondage-plage.png)
