const PUBLISHED_AT = "1er décembre 2026";
const CONTACT_EMAIL = "adrien@lebureaudestentatives.com";
const CONTACT_LINK = `[${CONTACT_EMAIL}](mailto:${CONTACT_EMAIL})`;
const PUBLISHER = "Adrien Gentizon EI";
const PUBLISHER_DETAILS =
  "Adrien Gentizon EI, entrepreneur individuel, 147 rue Oberkampf, 75011 Paris, SIRET 891 530 354 00028";
const PUBLICATION_DIRECTOR = "Adrien Gentizon";
const INACTIVE_ACCOUNT_RETENTION = "1 an";

const cmsCgu = `# Mentions légales et conditions d'utilisation de l'Agenda

**Dernière mise à jour : ${PUBLISHED_AT}**

## En bref

- **L'Agenda** permet aux organisateurs (lieux, groupes, artistes, bookers) de publier leurs événements, diffusés ensuite sur des sites partenaires comme celui du Chair de Poule.
- **Pas de publicité, pas de cookie de suivi.** Aucune donnée n'est vendue ni partagée à des fins commerciales.
- **Nous avons seulement besoin** de votre email (pour vous envoyer un code de connexion) et d'un pseudo.
- **Un seul cookie**, pour garder votre session ouverte.
- **Les événements publiés sont publics** et vous êtes responsable de leur contenu.
- **Votre compte est supprimé** après ${INACTIVE_ACCOUNT_RETENTION} sans connexion.
- **Une question, une demande de suppression ?** Écrivez-nous à ${CONTACT_LINK}.

Le détail complet figure ci-dessous.

---

## 1. Qui sommes-nous

L'Agenda est édité par ${PUBLISHER_DETAILS}.

- **Directeur de la publication** : ${PUBLICATION_DIRECTOR}
- **Hébergeur** : Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis
- **Contact** : ${CONTACT_LINK}

---

## 2. Vos données personnelles

Le responsable du traitement est ${PUBLISHER}.

### Ce que nous collectons et pourquoi

- **Email** : vous envoyer un code de connexion à usage unique et vous contacter au sujet du service (exécution des CGU).
- **Pseudo** : vous identifier au sein de l'Agenda (exécution des CGU).
- **Organisations, événements, images** : publier et diffuser vos événements (exécution des CGU).
- **Cookie d'authentification** : garder votre session ouverte (exécution des CGU). Strictement nécessaire, il n'est pas soumis à consentement.
- **Signalements** : améliorer et sécuriser le service (intérêt légitime).

### Combien de temps nous les gardons

- **Compte** : tant que vous êtes actif, puis suppression ${INACTIVE_ACCOUNT_RETENTION} après votre dernière connexion.
- **Organisations et événements** : tant que le compte existe, ou jusqu'à ce que vous les supprimiez.

### Qui y a accès

Seuls nous et nos prestataires techniques (hébergement, base de données, stockage des images, envoi d'emails), qui agissent pour notre compte.

Certains de ces prestataires sont situés aux États-Unis. Ces transferts sont encadrés par le Data Privacy Framework UE–États-Unis ou par des clauses contractuelles types de la Commission européenne.

### Vos droits

Conformément au RGPD, vous pouvez accéder à vos données, les rectifier, les effacer, en limiter l'utilisation, les récupérer ou vous opposer à leur traitement.

Pour exercer ces droits ou supprimer votre compte, écrivez-nous à ${CONTACT_LINK}. Nous répondons sous un mois maximum.

En cas de désaccord, vous pouvez saisir la CNIL (www.cnil.fr).

---

## 3. Utiliser l'Agenda

### Accepter les conditions

- Pour utiliser l'Agenda, vous devez accepter les présentes conditions.
- Nous pouvons les modifier à tout moment. En cas de modification substantielle, nous vous demandons de les accepter à nouveau lors de votre prochaine visite, avant de continuer à utiliser l'Agenda.

### Votre compte

Vous vous engagez à fournir des informations exactes, à garder l'accès à votre boîte email et vos codes de connexion pour vous, et à n'agir qu'au nom des organisations que vous êtes habilité à représenter.

### Publier des événements

Vous vous engagez à publier des informations exactes (dates, lieux, descriptions, visuels) et à les mettre à jour en cas de changement ou d'annulation.

Sont interdits :

- les contenus illégaux, haineux, discriminatoires ou contraires à l'ordre public ;
- les contenus sans lien avec des événements culturels ou musicaux ;
- les contenus protégés (textes, images, logos) sans l'autorisation de leurs ayants droit.

### Modération

Nous pouvons dépublier ou supprimer tout contenu qui ne respecte pas ces règles, et suspendre un compte en cas de manquement. Vous pouvez contester ces décisions à ${CONTACT_LINK}.

### Vos contenus et les nôtres

- Vous restez propriétaire de vos contenus, mais vous nous accordez une licence non exclusive et gratuite pour les afficher, les adapter au format des supports de diffusion et les diffuser sur l'Agenda et ses sites partenaires, pour la durée de leur publication.
- L'Agenda, son code et son interface nous appartiennent.

---

## 4. Responsabilités et litiges

- Nous faisons de notre mieux pour que l'Agenda soit disponible et sûr, mais nous ne pouvons pas garantir l'absence d'interruption, ni être tenus responsables d'une perte de données, d'une indisponibilité technique ou d'erreurs dans les informations publiées par les utilisateurs.
- Vous êtes seul responsable des contenus que vous publiez et de leur conformité à la loi.
- Ces conditions sont régies par le droit français. En cas de litige, nous privilégions une solution à l'amiable ; à défaut, les tribunaux français sont compétents.
`;

export default cmsCgu;
