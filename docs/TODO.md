## cms:

### i18n:

- form validation errors are always French (`frErrorMap` in `cms/lib/validation.ts`, used by every form parse); pass the locale so English users get English errors
- `EventForm.tsx` still has French labels (`EVENT_TYPE_LABELS`, "Heure de début") outside the dictionaries

### further future:

- organization of type venue have access to ticketing feature

## www:

- forum needs category tree: petites_annonces > musique > instruments, musiciens...
