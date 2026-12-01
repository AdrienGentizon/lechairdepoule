const PUBLISHED_AT = "1er décembre 2026";
const CONTACT_FORM_URL = "https://www.lechairdepoule.fr/contact";
const PUBLISHER = "Capitaine Cheval SAS (Le Chair de Poule)";
const PUBLISHER_DETAILS =
  "Capitaine Cheval SAS, enseigne « Le Chair de Poule », 141 rue Saint-Maur, 75011 Paris, SIRET 809 446 149 00027";
const PUBLICATION_DIRECTOR =
  "Nicolas Mangione, président de Capitaine Cheval SAS";
export const INACTIVE_ACCOUNT_RETENTION_IN_YEARS = 1;
export const BANNED_USER_RETENTION_IN_YEARS = 3;

function toFrenchYears(years: number) {
  return years > 1 ? `${years} ans` : `${years} an`;
}

const INACTIVE_ACCOUNT_RETENTION = toFrenchYears(
  INACTIVE_ACCOUNT_RETENTION_IN_YEARS,
);
const BANNED_USER_RETENTION = toFrenchYears(BANNED_USER_RETENTION_IN_YEARS);

const wwwCgu = `# Mentions légales et conditions d'utilisation

**Dernière mise à jour : ${PUBLISHED_AT}**

## En bref

- **Pas de publicité, pas de cookie de suivi.** Aucune donnée n'est vendue ni partagée à des fins commerciales.
- **Mesure d'audience anonyme** : nous comptons les visites sans cookie et sans conserver votre adresse IP.
- **Sur le forum**, nous avons seulement besoin de votre email (pour vous envoyer un code de connexion) et d'un pseudo (visible publiquement).
- **Un seul cookie**, pour garder votre session ouverte sur le forum.
- **Votre compte est supprimé** après ${INACTIVE_ACCOUNT_RETENTION} sans connexion. Vos messages restent visibles, mais sous la mention « utilisateur supprimé ».
- **Une question, une demande de suppression ?** Écrivez-nous via le [formulaire de contact](${CONTACT_FORM_URL}).

Le détail complet figure ci-dessous.

---

## 1. Qui sommes-nous

Le site est édité par ${PUBLISHER_DETAILS}.

- **Directeur de la publication** : ${PUBLICATION_DIRECTOR}
- **Hébergeur** : Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis
- **Contact** : [formulaire de contact](${CONTACT_FORM_URL})

---

## 2. Vos données personnelles

Le responsable du traitement est ${PUBLISHER}.

### Mesure d'audience

Nous mesurons la fréquentation du site de façon anonyme, sans cookie et sans conserver votre adresse IP, pour savoir quelles pages sont consultées (intérêt légitime). Ces statistiques sont conservées 30 jours.

Les données propres au forum sont détaillées dans la section 3.

### Qui y a accès

Seuls les administrateurs et modérateurs du forum, ainsi que nos prestataires techniques (hébergement, base de données, stockage des images, envoi d'emails, messagerie en temps réel, journaux techniques), qui agissent pour notre compte.

Certains de ces prestataires sont situés aux États-Unis. Ces transferts sont encadrés par le Data Privacy Framework UE–États-Unis ou par des clauses contractuelles types de la Commission européenne.
### Vos droits

Conformément au RGPD, vous pouvez accéder à vos données, les rectifier, les effacer, en limiter l'utilisation, les récupérer ou vous opposer à leur traitement.

Pour exercer ces droits ou supprimer votre compte, écrivez-nous via le [formulaire de contact](${CONTACT_FORM_URL}). Nous répondons sous un mois maximum.

En cas de désaccord, vous pouvez saisir la CNIL (www.cnil.fr).

---

## 3. Utiliser le forum

Le forum du Chair de Poule permet à la communauté musicale de partager des infos, de discuter des événements du bar (blind tests, soirées à thème) et d'annoncer des concerts.

### Accepter les conditions

- Pour utiliser le forum, vous devez accepter les présentes conditions via une case à cocher.
- Nous pouvons les modifier à tout moment. En cas de modification substantielle, nous vous demandons de les accepter à nouveau lors de votre prochaine visite sur le forum, avant de continuer à l'utiliser.

### Votre compte et vos données

Ce que nous collectons et pourquoi :

- **Email** : vous envoyer un code de connexion à usage unique et vous contacter en cas de modération (exécution des CGU).
- **Pseudo** (visible publiquement), **messages, images** : publier et afficher vos messages (exécution des CGU).
- **Cookie d'authentification** : garder votre session ouverte (exécution des CGU). Strictement nécessaire, il n'est pas soumis à consentement.
- **Signalements, bannissements** : modérer et sécuriser le forum (intérêt légitime).
- **Journaux techniques** : diagnostiquer les problèmes (intérêt légitime). Ils ne contiennent ni email, ni pseudo, ni contenu de message.

Combien de temps nous les gardons :

- **Compte** : tant que vous êtes actif, puis suppression ${INACTIVE_ACCOUNT_RETENTION} après votre dernière connexion.
- **Messages** : tant que le compte existe. Si le compte est supprimé, les messages restent visibles sous la mention « utilisateur supprimé », sans lien avec votre identité.
- **Bannissements** : email et pseudo des utilisateurs bannis définitivement sont conservés ${BANNED_USER_RETENTION} pour empêcher une réinscription.
- **Journaux techniques** : 30 jours.

Vous vous engagez à fournir des informations exactes et à garder l'accès à votre boîte email et vos codes de connexion pour vous. Sont interdits : l'usurpation d'identité, les comptes multiples et les pseudos offensants, diffamatoires ou contraires à l'ordre public.

### Règles de conduite

En publiant sur le forum, vous vous engagez à :

- respecter les autres membres ;
- ne pas publier de propos haineux, discriminatoires, illégaux ou contraires à la morale publique ;
- ne pas publier de spam, de publicité non autorisée ou de contenu sans lien avec la musique ou les événements du bar.

Chaque message ou conversation peut être signalé via un bouton dédié.

### Modération et sanctions

- Les modérateurs peuvent supprimer tout message qui ne respecte pas ces règles.
- Premier manquement : avertissement par email.
- Récidive : bannissement temporaire ou définitif.
- Vous pouvez contester une décision de modération via le [formulaire de contact](${CONTACT_FORM_URL}), dans un délai de 15 jours pour un bannissement.

### Vos contenus et les nôtres

- Vous restez propriétaire de vos messages, mais vous nous accordez une licence non exclusive pour les afficher et les modérer.
- Ne publiez pas de contenu protégé par le droit d'auteur (musique, textes, images) sans autorisation.
- Nos annonces d'événements, logos et contenus officiels sont protégés et ne peuvent pas être réutilisés sans autorisation.

---

## 4. Responsabilités et litiges

- Nous faisons de notre mieux pour que le forum soit disponible et sûr, mais nous ne pouvons pas garantir l'absence totale de contenus inappropriés, ni être tenus responsables d'une perte de données ou d'une indisponibilité technique.
- Vous êtes seul responsable de vos publications et de leur conformité à la loi.
- Nous ne sommes pas responsables du contenu des liens externes partagés sur le forum.
- Ces conditions sont régies par le droit français. En cas de litige, nous privilégions une solution à l'amiable ; à défaut, les tribunaux français sont compétents.`;

export default wwwCgu;
