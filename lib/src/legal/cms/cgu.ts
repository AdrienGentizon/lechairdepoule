const PUBLISHED_AT = "1er décembre 2026";
const CONTACT_EMAIL = "adrien@lebureaudestentatives.com";
const CONTACT_LINK = `[${CONTACT_EMAIL}](mailto:${CONTACT_EMAIL})`;
const PUBLISHER = "Adrien Gentizon EI";
const PUBLISHER_DETAILS =
  "Adrien Gentizon EI, entrepreneur individuel, 147 rue Oberkampf, 75011 Paris, SIRET 891 530 354 00028";
const PUBLICATION_DIRECTOR = "Adrien Gentizon";
const DATABASE_HOST = "Neon (serveurs situés à Francfort, Union européenne)";
const INACTIVE_ACCOUNT_RETENTION = "1 an";

const cmsCgu = `# Conditions Générales d'Utilisation de l'Agenda

**Dernière mise à jour : ${PUBLISHED_AT}**

---

## 1. Objet et Acceptation des CGU

### Préambule

L'Agenda est un service édité par ${PUBLISHER}, ci-après dénommé « l'Éditeur ». Il permet aux organisateurs (lieux, groupes, artistes, bookers) de créer une organisation et de publier leurs événements et sorties, afin qu'ils soient diffusés sur les sites partenaires de l'Éditeur, notamment le site du Chair de Poule.

L'utilisation de l'Agenda vaut acceptation sans réserve des présentes Conditions Générales d'Utilisation (CGU).

### Modification des CGU

Les CGU peuvent être modifiées à tout moment. Les utilisateurs en seront informés par email ou via une notification sur l'Agenda. La poursuite de l'utilisation du service après modification vaut acceptation des nouvelles conditions.

---

## 2. Compte et Identification

### Données requises

Pour utiliser l'Agenda, l'utilisateur fournit :

- Un **email valide**, utilisé pour recevoir un code de connexion à usage unique.
- Un **pseudo**.

Un **cookie d'authentification** est déposé dans votre navigateur pour maintenir votre session. Strictement nécessaire au fonctionnement du service, il n'est pas soumis à consentement.

### Responsabilités de l'utilisateur

- L'utilisateur garantit que les informations fournies sont exactes et à jour.
- L'utilisateur est responsable de la sécurité de son compte et s'engage à ne pas partager l'accès à sa boîte email ni ses codes de connexion.
- L'utilisateur garantit être habilité à représenter les organisations qu'il crée.

---

## 3. Publication des Événements

### Contenu publié

L'utilisateur s'engage à publier des informations exactes (dates, lieux, descriptions, visuels) et à les mettre à jour en cas de changement ou d'annulation.

Il est interdit de publier :

- Des contenus illégaux, haineux, discriminatoires ou contraires à l'ordre public.
- Des contenus sans lien avec des événements culturels ou musicaux.
- Des contenus protégés (textes, images, logos) sans l'autorisation de leurs ayants droit.

### Diffusion

En publiant un événement, l'utilisateur autorise l'Éditeur à l'afficher sur l'Agenda et à le diffuser sur ses sites partenaires.

### Modération

L'Éditeur se réserve le droit de dépublier ou supprimer tout contenu non conforme aux CGU, et de suspendre le compte d'un utilisateur en cas de manquement. Ces décisions peuvent être contestées à l'adresse ${CONTACT_LINK}.

---

## 4. Propriété Intellectuelle

- L'utilisateur reste propriétaire de ses contenus mais accorde à l'Éditeur une licence non exclusive et gratuite pour les afficher, les adapter au format des supports de diffusion et les diffuser sur l'Agenda et ses sites partenaires, pour la durée de leur publication.
- L'Agenda, son code et son interface sont la propriété de l'Éditeur.

---

## 5. Protection des Données Personnelles

### Responsable du traitement

${PUBLISHER}, joignable à l'adresse ${CONTACT_LINK}.

### Données collectées et finalités

| Données | Finalité | Base légale |
| --- | --- | --- |
| Email | Connexion par code à usage unique, contact lié au service | Exécution des CGU |
| Pseudo | Identification au sein de l'Agenda | Exécution des CGU |
| Organisations, événements, images | Publication et diffusion des événements | Exécution des CGU |
| Cookie d'authentification | Maintien de la session | Exécution des CGU |
| Signalements | Amélioration et sécurité du service | Intérêt légitime |

### Destinataires et prestataires

Les données sont accessibles uniquement à l'Éditeur, ainsi qu'aux prestataires techniques suivants, agissant pour son compte :

- Vercel (hébergement du site)
- ${DATABASE_HOST} (base de données)
- Cloudflare R2 (stockage des images)
- Resend (envoi des emails de connexion)

Certains de ces prestataires sont situés aux États-Unis. Ces transferts sont encadrés par le Data Privacy Framework UE–États-Unis ou par des clauses contractuelles types de la Commission européenne.

Les événements publiés sont publics par nature. Aucune donnée n'est vendue ni utilisée à des fins publicitaires.

### Durées de conservation

- **Compte** : tant que l'utilisateur est actif, puis suppression ${INACTIVE_ACCOUNT_RETENTION} après la dernière connexion.
- **Organisations et événements** : tant que le compte existe, ou jusqu'à leur suppression par l'utilisateur.

### Droits des utilisateurs

Conformément au RGPD, vous disposez d'un droit d'accès, de rectification, d'effacement, de limitation, de portabilité et d'opposition sur vos données.

Pour exercer ces droits ou supprimer votre compte, écrivez à ${CONTACT_LINK}. Nous répondons dans un délai d'un mois maximum.

Vous pouvez également introduire une réclamation auprès de la CNIL (www.cnil.fr).

---

## 6. Responsabilités

### Responsabilité de l'Éditeur

- L'Éditeur met tout en œuvre pour assurer la disponibilité et la sécurité de l'Agenda, sans pouvoir garantir l'absence d'interruption.
- L'Éditeur ne peut être tenu responsable en cas de perte de données, d'indisponibilité technique ou d'erreur dans les informations publiées par les utilisateurs.

### Responsabilité de l'utilisateur

- L'utilisateur est seul responsable des contenus qu'il publie et de leur conformité à la loi.

---

## 7. Loi Applicable et Litiges

Les présentes CGU sont régies par le droit français. En cas de litige, une tentative de résolution à l'amiable sera privilégiée. À défaut, les tribunaux français seront compétents.

---

## 8. Mentions légales

- **Éditeur** : ${PUBLISHER_DETAILS}
- **Contact** : ${CONTACT_LINK}
- **Directeur de la publication** : ${PUBLICATION_DIRECTOR}
- **Hébergeur** : Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis
`;

export default cmsCgu;
