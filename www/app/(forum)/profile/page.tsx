"use client";

import { ArrowRightIcon, DoorOpenIcon } from "@phosphor-icons/react";

import { useState } from "react";

import Link from "next/link";
import z from "zod";

import Button, { buttonClassName } from "@cdp/ui/Button";

import SignOutButton from "@/components/Auth/SignOutButton";
import Form, {
  FieldError,
  FormField,
  Input,
  Label,
} from "@/components/Form/Form";
import UserNotifications from "@/components/UserNotifications/UserNotifications";
import useMe from "@/lib/auth/useMe";
import useSearchSimilarUsersByPseudo from "@/lib/auth/useSearchSimilarUsersByPseudo";
import useUpdateUserPseudo from "@/lib/auth/useUpdateUserPseudo";
import { User } from "@/lib/types";

function UserPage({ me }: { me: User }) {
  const { updateUserPseudo, isPending } = useUpdateUserPseudo();

  const {
    updateSearch,
    hasExactMatch,
    isLoading: isSearching,
  } = useSearchSimilarUsersByPseudo({ exactMatch: true });

  const [errors, setErrors] = useState<{ pseudo?: string }>({});

  return (
    <div className="max-h-[90dvh] overflow-y-scroll">
      <h1 className="sr-only">Mon profil</h1>
      <Form
        id="update-user"
        onFocus={() => {
          if (Object.values(errors).length > 0) {
            setErrors({});
          }
        }}
        onSubmit={async (e) => {
          e.preventDefault();
          if (isPending || isSearching) return;

          setErrors({});

          const parsedInputs = z
            .object({
              pseudo: z
                .string()
                .min(3, { message: "Pseudo trop court (3 char min)" }),
            })
            .safeParse(Object.fromEntries(new FormData(e.currentTarget)));

          if (!parsedInputs.success) {
            const errors = z.flattenError(parsedInputs.error).fieldErrors;
            return setErrors({
              pseudo: errors.pseudo?.at(0)?.toString(),
            });
          }

          if (hasExactMatch) {
            return setErrors((prev) => {
              return {
                ...prev,
                pseudo: "Pseudo déjà utilisé, veuillez en choisir un autre",
              };
            });
          }

          updateUserPseudo({
            pseudo: parsedInputs.data.pseudo,
            cgu: me.wwwTosAcceptedAt !== null,
          });
        }}
      >
        <FormField>
          <Label htmlFor="pseudo" className="text-lg">
            Pseudo
          </Label>
          <Input
            key={me.pseudo ?? ""}
            id="pseudo"
            name="pseudo"
            autoComplete="off"
            defaultValue={me.pseudo ?? ""}
            onChange={(e) => {
              updateSearch(e.target.value);
            }}
          />
          <FieldError>
            {hasExactMatch
              ? "Pseudo déjà utilisé, veuillez en choisir un autre"
              : errors.pseudo}
          </FieldError>
        </FormField>
        <Button
          className="ml-auto"
          type="submit"
          form="update-user"
          disabled={isPending || isSearching}
        >
          Modifier
        </Button>
      </Form>

      <section aria-labelledby="notifications">
        <h2 id="notifications" className="text-lg font-semibold">
          Notifications
        </h2>
        <UserNotifications />
      </section>

      <section aria-labelledby="cms">
        <h2 id="cms" className="pb-1 pt-4 text-lg font-semibold">
          Gérer mes événements
        </h2>
        <a
          href={process.env.NEXT_PUBLIC_CMS_URL}
          className={buttonClassName({ className: "w-full" })}
        >
          Aller à mon espace orga
          <ArrowRightIcon size={18} aria-hidden />
        </a>
      </section>

      <section aria-labelledby="cgu">
        <h2 id="cgu" className="pb-1 pt-4 text-lg font-semibold">
          {`Conditions générales d'utilisation`}
        </h2>
        <Link
          href={`/forum/cgu`}
          className="inline-flex items-center gap-1 text-sm hover:text-purple-300"
        >
          <span className="underline">Lire les CGU</span>
        </Link>
      </section>
      <div className="mt-6 border-t border-neutral-600 pt-6">
        <SignOutButton className="w-full uppercase">
          <DoorOpenIcon size={18} aria-hidden />
          Se déconnecter
        </SignOutButton>
      </div>
    </div>
  );
}

export default function Fetcher() {
  const { me } = useMe();

  if (!me) return <p>utilisateur introuvable...</p>;
  return <UserPage me={me} />;
}
