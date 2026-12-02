import { ComponentProps, useState } from "react";

import Dialog from "@cdp/ui/Dialog";
import Form, {
  ErrorMessage,
  FormField,
  HintOrErrorMessage,
  Label,
  inputClassName,
} from "@cdp/ui/Form";
import Loader from "@cdp/ui/Loader";

import useSubmitBanAppeal from "@/lib/forum/useSubmitBanAppeal";
import { BanAppealFormSchema } from "@/lib/schemas";

import Button from "../Button/Button";
import AugmentedTextarea from "../ChatRoom/SubmitMessageForm/AugmentedTextarea/AugmentedTextarea";

function BanAppealForm() {
  const [body, setBody] = useState("");
  const [error, setError] = useState<string>();
  const [submitted, setSubmitted] = useState(false);
  const {
    submitBanAppeal,
    error: submitError,
    isPending,
  } = useSubmitBanAppeal();

  if (submitted) {
    return (
      <p className="rounded-sm border border-green-400 bg-green-950 px-2 py-1 text-green-400">{`Votre message a bien été transmis à l'équipe de modération.`}</p>
    );
  }

  return (
    <Form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        setError(undefined);

        const parsed = BanAppealFormSchema.safeParse({ body });
        if (!parsed.success) {
          return setError(parsed.error.flatten().fieldErrors.body?.[0]);
        }

        submitBanAppeal(parsed.data.body, {
          onSuccess: () => setSubmitted(true),
        });
      }}
    >
      <FormField>
        <Label htmlFor="ban-appeal-body">
          Message<span aria-hidden>*</span>
        </Label>
        <AugmentedTextarea
          id="ban-appeal-body"
          name="body"
          className={inputClassName("min-h-20")}
          placeholder="Expliquez pourquoi vous pensez qu'il s'agit d'une erreur..."
          value={body}
          onChange={(e) => setBody(e.target.value)}
          required
          aria-describedby="hints--ban-appeal-body errors--ban-appeal-body"
          aria-invalid={error !== undefined}
        />
        <HintOrErrorMessage
          id="ban-appeal-body"
          errors={error ? [error] : []}
        />
      </FormField>
      <Button type="submit" disabled={isPending} className="self-end">
        Envoyer
        {isPending && <Loader position="relative" />}
      </Button>
      {submitError && (
        <ErrorMessage
          role="alert"
          className="mt-2 rounded-sm border border-red-500 bg-red-500/15 px-2 text-center"
        >
          {submitError.message ??
            "Erreur inconnue, veuillez réessayer ou nous signaler un bug."}
        </ErrorMessage>
      )}
    </Form>
  );
}

export default function BannedUserDialogTrigger({
  children,
  ...props
}: ComponentProps<typeof Dialog.Trigger>) {
  return (
    <Dialog>
      <Dialog.Trigger {...props}>{children}</Dialog.Trigger>
      <Dialog.Content>
        <Dialog.Title>Opération non autorisée</Dialog.Title>
        <Dialog.Description
          className="sr-only"
          aria-live="polite"
          aria-atomic="true"
        >{`L'envoi de message avec ce compte n'est pas autorisé`}</Dialog.Description>
        {`Il semble que vous ayez enfreint les règles du forum. Si vous pensez qu'il s'agit d'une erreur de notre part, contactez l'équipe de modération pour en discuter.`}
        <BanAppealForm />
      </Dialog.Content>
    </Dialog>
  );
}
