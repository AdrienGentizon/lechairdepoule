import { PlusIcon } from "@phosphor-icons/react/dist/ssr";

export default function CreateEventButton() {
  const organizationsUrl = `${process.env.NEXT_PUBLIC_CMS_URL}/organizations`;

  return (
    <div className="flex w-full flex-col items-center px-4 py-2">
      <a
        href={`${process.env.NEXT_PUBLIC_CMS_URL}/events/create`}
        className="flex items-center gap-2 py-1 font-semibold uppercase"
      >
        <PlusIcon size={24} weight="light" aria-hidden="true" />
        Créer un événement
      </a>
      <p className="text-xs font-light text-neutral-400">
        Déjà publié ?{" "}
        <a
          href={`${organizationsUrl}?action=edit-event`}
          className="px-1 text-neutral-300 underline hover:text-purple-300"
        >
          Modifier
        </a>
      </p>
    </div>
  );
}
