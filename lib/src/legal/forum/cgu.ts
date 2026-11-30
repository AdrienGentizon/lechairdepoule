const PUBLISHED_AT = "30 novembre 2026";
const CONTACT_FORM_URL = "https://www.lechairdepoule.fr/contact";
const PUBLISHER = "Capitaine Cheval SAS (Le Chair de Poule)";
const PUBLISHER_DETAILS =
  "Capitaine Cheval SAS, enseigne « Le Chair de Poule », 141 rue Saint-Maur, 75011 Paris, SIRET 809 446 149 00027";
const PUBLICATION_DIRECTOR =
  "Nicolas Mangione, président de Capitaine Cheval SAS";
const DATABASE_HOST = "Neon (serveurs situés à Francfort, Union européenne)";
export const INACTIVE_ACCOUNT_RETENTION_IN_YEARS = 1;
export const BANNED_USER_RETENTION_IN_YEARS = 3;

function toFrenchYears(years: number) {
  return years > 1 ? `${years} ans` : `${years} an`;
}

const INACTIVE_ACCOUNT_RETENTION = toFrenchYears(
  INACTIVE_ACCOUNT_RETENTION_IN_YEARS,
);
const BANNED_USER_RETENTION = toFrenchYears(BANNED_USER_RETENTION_IN_YEARS);

const forumCgu = `# Conditions Générales d'Utilisation du Forum du Chair de Poule

**Dernière mise à jour : ${PUBLISHED_AT}**

---

## 1. Identification et Acceptation des CGU

### Préambule

Le présent forum est mis à disposition par le Chair de Poule, ci-après dénommé « Café-Concert ». Il a pour objectif de permettre à la communauté musicale de partager des informations, discuter des événements du bar (blind tests, soirées à thème) et annoncer des concerts.

L'utilisation du forum est conditionnée par l'acceptation intégrale des présentes Conditions Générales d'Utilisation (CGU). En accédant ou en utilisant le forum, vous déclarez accepter sans réserve les CGU ci-dessous.

### Acceptation des CGU

- Les CGU doivent être acceptées explicitement (via une case à cocher) avant toute utilisation du forum.
- Les CGU peuvent être modifiées à tout moment. Les utilisateurs en seront informés par email ou via une notification sur le forum. La poursuite de l'utilisation du forum après modification des CGU vaut acceptation des nouvelles conditions.

---

## 2. Inscription et Identification

### Données requises

Pour poster des messages, l'utilisateur doit fournir :

- Un **email valide**, utilisé pour recevoir un code de connexion à usage unique.
- Un **pseudo**, visible publiquement sur le forum.

Un **cookie d'authentification** est déposé dans votre navigateur pour maintenir votre session. Strictement nécessaire au fonctionnement du service, il n'est pas soumis à consentement.

### Responsabilités de l'utilisateur

- L'utilisateur garantit que les informations fournies sont exactes et à jour.
- L'utilisateur est responsable de la sécurité de son compte et s'engage à ne pas partager l'accès à sa boîte email ni ses codes de connexion.

### Interdictions

- Usurpation d'identité.
- Création de comptes multiples.
- Utilisation de pseudos offensants, diffamatoires ou contraires à l'ordre public.

---

## 3. Règles de Conduite et Modération

### Comportement attendu

Les utilisateurs s'engagent à :

- Respecter les autres membres de la communauté.
- Ne pas publier de propos haineux, discriminatoires, illégaux ou contraires à la morale publique.
- Ne pas publier de spam, de publicité non autorisée ou de contenu sans lien avec la musique ou les événements du café.

### Modération

- Les modérateurs du Café-Concert se réservent le droit de supprimer tout message non conforme aux CGU.
- Les modérateurs peuvent bannir temporairement ou définitivement un utilisateur en cas de manquement répété.
- Les décisions de modération peuvent être contestées via le [formulaire de contact](${CONTACT_FORM_URL}).

### Signalement

Les utilisateurs peuvent signaler les messages et conversations inappropriés via un bouton dédié.

---

## 4. Propriété Intellectuelle et Contenu

### Contenu publié par les utilisateurs

- L'utilisateur reste propriétaire de ses messages mais accorde une licence non exclusive au Café-Concert pour les afficher et les modérer.
- Il est interdit de publier du contenu protégé par des droits d'auteur (musique, textes, images) sans autorisation.

### Contenu publié par le Café-Concert

- Les annonces d'événements, logos et autres contenus officiels sont protégés et ne peuvent être réutilisés sans autorisation.

---

## 5. Protection des Données Personnelles

### Responsable du traitement

${PUBLISHER}, joignable via le [formulaire de contact](${CONTACT_FORM_URL}).

### Données collectées et finalités

| Données | Finalité | Base légale |
| --- | --- | --- |
| Email | Connexion par code à usage unique, contact en cas de modération | Exécution des CGU |
| Pseudo, messages, images | Publication et affichage sur le forum | Exécution des CGU |
| Cookie d'authentification | Maintien de la session | Exécution des CGU |
| Signalements, bannissements | Modération et sécurité du forum | Intérêt légitime |
| Journaux techniques (identifiants internes, erreurs) | Diagnostic et sécurité | Intérêt légitime |

Les journaux techniques ne contiennent ni email, ni pseudo, ni contenu de message.

### Destinataires et prestataires

Les données sont accessibles uniquement aux administrateurs et modérateurs du Café-Concert, ainsi qu'aux prestataires techniques suivants, agissant pour notre compte :

- Vercel (hébergement du site)
- ${DATABASE_HOST} (base de données)
- Cloudflare R2 (stockage des images)
- Resend (envoi des emails de connexion)
- Pusher (affichage des messages en temps réel)
- Axiom (journaux techniques)

Certains de ces prestataires sont situés aux États-Unis. Ces transferts sont encadrés par le Data Privacy Framework UE–États-Unis ou par des clauses contractuelles types de la Commission européenne.

Aucune donnée n'est vendue ni utilisée à des fins publicitaires.

### Durées de conservation

- **Compte** : tant que l'utilisateur est actif, puis suppression ${INACTIVE_ACCOUNT_RETENTION} après la dernière connexion.
- **Messages** : tant que le compte existe. En cas de suppression du compte, les messages restent visibles sous la mention « utilisateur supprimé », sans lien avec l'identité de leur auteur.
- **Bannissements** : email et pseudo des utilisateurs bannis définitivement conservés ${BANNED_USER_RETENTION} afin d'empêcher une réinscription.
- **Journaux techniques** : 30 jours.

### Droits des utilisateurs

Conformément au RGPD, vous disposez d'un droit d'accès, de rectification, d'effacement, de limitation, de portabilité et d'opposition sur vos données.

Pour exercer ces droits ou supprimer votre compte, contactez-nous via le [formulaire de contact](${CONTACT_FORM_URL}). Nous répondons dans un délai d'un mois maximum.

Vous pouvez également introduire une réclamation auprès de la CNIL (www.cnil.fr).

---

## 6. Responsabilités et Limitation de Responsabilité

### Responsabilité du Café-Concert

- Le Café-Concert met tout en œuvre pour assurer la disponibilité et la sécurité du forum, mais ne peut garantir l'absence totale de contenus inappropriés.
- Le Café-Concert ne peut être tenu responsable en cas de perte de données ou d'indisponibilité technique.

### Responsabilité de l'utilisateur

- L'utilisateur est seul responsable de ses publications et de leur conformité à la loi.

---

## 7. Sanctions et Bannissements

### Avertissements

- Premier manquement : avertissement par email.
- Récidive : bannissement temporaire ou définitif. En cas de bannissement définitif, l'email et le pseudo sont conservés dans une liste noire pendant ${BANNED_USER_RETENTION}.

### Recours

- Possibilité de contester un bannissement via le [formulaire de contact](${CONTACT_FORM_URL}), dans un délai de 15 jours.

---

## 8. Loi Applicable et Litiges

### Loi applicable

Les présentes CGU sont régies par le droit français.

### Résolution des litiges

En cas de litige, une tentative de résolution à l'amiable sera privilégiée. À défaut, les tribunaux français seront compétents.

---

## 9. Divers

### Liens externes

Le Café-Concert n'est pas responsable du contenu des liens externes partagés par les utilisateurs.

### Modification des CGU

Les utilisateurs seront informés des modifications des CGU par email ou notification sur le forum.

---

## 10. Mentions légales

- **Éditeur** : ${PUBLISHER_DETAILS}
- **Directeur de la publication** : ${PUBLICATION_DIRECTOR}
- **Hébergeur** : Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis
`;

export default forumCgu;
