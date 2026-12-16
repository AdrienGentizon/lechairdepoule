import { ArrowRightIcon } from "@phosphor-icons/react";

import { ReactNode, useState } from "react";

import authDictionaries from "@cdp/lib/i18n/dictionaries/auth";
import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import Button from "@cdp/ui/Button";
import Dialog from "@cdp/ui/Dialog";

import useT from "@/components/i18n/useT";
import { Organization } from "@/lib/types";

const CREATE_OPTION = "__create";

export default function SelectOrganizationDialog({
  className,
  title,
  description,
  organizations,
  onSelect,
  onCreateNew,
  onClose,
}: {
  className?: string;
  title: ReactNode;
  description: ReactNode;
  organizations: Organization[];
  onSelect: (slug: string) => void;
  onCreateNew: () => void;
  onClose: () => void;
}) {
  const dictionary = useT(dictionaries);
  const authDictionary = useT(authDictionaries);
  const [selected, setSelected] = useState("");

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Content className={className}>
        <Dialog.Title>{title}</Dialog.Title>
        <Dialog.Description>{description}</Dialog.Description>
        {organizations.length > 0 && (
          <select
            aria-label={dictionary.organization}
            defaultValue=""
            onChange={(e) => setSelected(e.target.value)}
            className="font-courier border-foreground bg-background w-full rounded-sm border px-2 py-1"
          >
            <option value="" disabled>
              {dictionary.organization_select}
            </option>
            {organizations.map(({ id, slug, name }) => (
              <option key={id} value={slug}>
                {name}
              </option>
            ))}
            <option value={CREATE_OPTION}>
              {dictionary.organization_create}
            </option>
          </select>
        )}
        <Button
          variant="secondary"
          disabled={organizations.length > 0 && !selected}
          onClick={() => {
            if (organizations.length === 0 || selected === CREATE_OPTION) {
              return onCreateNew();
            }
            onSelect(selected);
          }}
        >
          {authDictionary.continue}
          <ArrowRightIcon size={18} aria-hidden />
        </Button>
      </Dialog.Content>
    </Dialog>
  );
}
