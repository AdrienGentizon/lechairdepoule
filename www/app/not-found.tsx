import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import NotFound from "@cdp/ui/NotFound";

export default function NotFoundPage() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-4 bg-black">
      <NotFound dictionary={dictionaries.fr} />
    </div>
  );
}
