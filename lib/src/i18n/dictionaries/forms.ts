const en = {
  event_title_label: "Title",
  event_title_hint: "100 chars max.",
  event_short_description_label: "Subtitle",
  event_short_description_hint: "150 chars max.",
  event_description_label: "Detailed description",
  event_description_hint: "5000 chars max.",
  org_slug_confirm:
    "Changing the page address (slug) will break all previous links to this organization. Continue?",
  org_social_link_clear: (platform: string) => `Clear ${platform}`,
  audio_title_label: "Title",
  audio_credits_label: "Credits",
  audio_file_label: "Audio file",
  audio_file_hint: "MP3, 10 MB max.",
};

const fr = {
  event_title_label: "Titre",
  event_title_hint: "100 car. max.",
  event_short_description_label: "Sous-titre",
  event_short_description_hint: "150 car. max.",
  event_description_label: "Description détaillée",
  event_description_hint: "5000 car. max.",
  org_slug_confirm:
    "Changer l'adresse de la page (slug) cassera tous les anciens liens vers cette organisation. Continuer ?",
  org_social_link_clear: (platform: string) => `Effacer ${platform}`,
  audio_title_label: "Titre",
  audio_credits_label: "Crédits",
  audio_file_label: "Fichier audio",
  audio_file_hint: "MP3, 10 Mo max.",
} satisfies typeof en;

const dictionaries = { en, fr };

export default dictionaries;
