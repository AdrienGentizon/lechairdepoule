"use client";

import { EnvelopeIcon, XIcon } from "@phosphor-icons/react";

import {
  ComponentRef,
  useEffect,
  useRef,
  useState,
  useTransition,
} from "react";

import { useRouter } from "next/navigation";
import { z } from "zod";

import { InputField, TextareaField } from "@cdp/ui/Form";

import sendContactEmail from "@/actions/sendContactEmail";
import { cn } from "@/lib/utils";

import Button from "../Button/Button";

export default function ContactForm() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const formRef = useRef<ComponentRef<"form">>(null);
  const [isPending, startTransition] = useTransition();
  const [errors, setErrors] = useState<{
    email?: string[];
    message?: string[];
  }>({});

  const [actionResult, setActionResult] = useState<
    { status: number; message: string } | undefined
  >(undefined);

  useEffect(() => {
    if (open)
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [open]);

  return (
    <>
      <button
        className="flex cursor-pointer items-center gap-2 font-extralight"
        aria-expanded={open}
        onClick={() => {
          setOpen((prev) => !prev);
        }}
      >
        <EnvelopeIcon className="size-4" />
        <span className="cursor-pointer hover:underline">
          Envoyer un message ?
        </span>
      </button>
      {open && (
        <form
          ref={formRef}
          noValidate
          className="relative flex w-full max-w-md flex-col bg-black px-4 pb-8 pt-4 sm:px-0"
          onSubmit={(e) => {
            e.preventDefault();
            if (isPending) return;

            setActionResult(undefined);

            const form = e.currentTarget;
            const formData = new FormData(form);
            const parsedInputs = z
              .object({
                email: z.email({ message: "Email invalide" }),
                message: z.string().min(1, { message: "Le message est vide" }),
              })
              .safeParse(Object.fromEntries(formData));

            if (!parsedInputs.success) {
              return setErrors(z.flattenError(parsedInputs.error).fieldErrors);
            }

            startTransition(async () => {
              const actionResult = await sendContactEmail(undefined, formData);
              setActionResult(actionResult);
              if (actionResult.status !== 200) return;

              form.reset();
              setTimeout(() => {
                router.push(`/`);
              }, 2000);
            });
          }}
        >
          <button
            className="absolute right-4 top-0 cursor-pointer rounded-full bg-white p-1 sm:right-0"
            onClick={() => setOpen(false)}
          >
            <span className="sr-only">Fermer le formulaire</span>
            <XIcon className="size-5 text-black sm:size-4" />
          </button>

          <InputField
            id="email"
            label="Email"
            name="email"
            type="email"
            placeholder="nanani@nanana.com"
            required
            errors={errors.email}
            onResetError={() =>
              setErrors((prev) => ({ ...prev, email: undefined }))
            }
          />
          <InputField
            id="subject"
            label="Objet"
            name="subject"
            type="text"
            defaultValue={`Demande d'informations`}
          />
          <TextareaField
            id="message"
            label="Message"
            name="message"
            className="min-h-32 p-2"
            placeholder="Nanani nanana..."
            required
            errors={errors.message}
            onResetError={() =>
              setErrors((prev) => ({ ...prev, message: undefined }))
            }
          />
          <Button aria-disabled={isPending} className="w-full" type="submit">
            Envoyer
          </Button>
          <p
            role="status"
            className={cn(
              "text-center font-light text-green-400",
              actionResult && actionResult.status > 200 && "text-red-400",
            )}
          >
            {actionResult?.message}
          </p>
        </form>
      )}
    </>
  );
}
