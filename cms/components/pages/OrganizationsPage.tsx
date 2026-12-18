"use client";

import {
  ArrowRightIcon,
  CrownSimpleIcon,
  PlusCircleIcon,
} from "@phosphor-icons/react";

import { ReactNode, useState } from "react";

import Link from "next/link";
import { notFound, redirect, useRouter } from "next/navigation";
import { parseAsStringLiteral, useQueryState } from "nuqs";

import { LOCALE } from "@cdp/lib/date";
import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import Button from "@cdp/ui/Button";
import Dialog from "@cdp/ui/Dialog";
import Loader from "@cdp/ui/Loader";

import useMe from "@/components/auth/useMe";
import useT from "@/components/i18n/useT";
import Main from "@/components/layout/Main";
import PageHeader from "@/components/layout/PageHeader";
import NonVenueOrganizationForm from "@/components/organization/NonVenueOrganizationForm";
import OrganizationIcon from "@/components/organization/OrganizationIcon";
import SelectOrganizationDialog from "@/components/organization/SelectOrganizationDialog";
import SelectOrganizationType, {
  OrganizationTypeChoice,
} from "@/components/organization/SelectOrganizationType";
import VenueOrganizationForm from "@/components/organization/VenueOrganizationForm";
import useCreateOrganization from "@/components/organization/hooks/useCreateOrganization";
import {
  NonVenueOrganizationInput,
  VenueOrganizationInput,
} from "@/lib/validation";

const actionParser = parseAsStringLiteral([
  "create-event",
  "edit-event",
  "create-organization",
]);

const nextParser = parseAsStringLiteral(["create-event"]);

function CreateOrganizationButton() {
  const dictionary = useT(dictionaries);
  const router = useRouter();
  const [action, setAction] = useQueryState("action", actionParser);
  const [next, setNext] = useQueryState("next", nextParser);
  const { createOrganization, isPending } = useCreateOrganization();
  const [organizationType, setOrganizationType] =
    useState<OrganizationTypeChoice | null>(null);

  function onSubmit(
    inputs: NonVenueOrganizationInput | VenueOrganizationInput,
  ) {
    createOrganization(inputs, {
      onSuccess: (organization) => {
        if (next === "create-event") {
          return router.push(
            `/organizations/${organization.slug}?action=create-event`,
          );
        }
        setAction(null);
      },
    });
  }

  return (
    <Dialog
      open={action === "create-organization"}
      onOpenChange={(open) => {
        setAction(open ? "create-organization" : null);
        setNext(null);
        setOrganizationType(null);
      }}
    >
      <Dialog.Trigger render={<Button variant={"secondary"} />}>
        <PlusCircleIcon size={18} aria-hidden />
        {dictionary.organization_create}
      </Dialog.Trigger>
      <Dialog.Content className="landscape:max-w-2xl">
        <Dialog.Title>{dictionary.organization_create}</Dialog.Title>
        {organizationType === null && (
          <SelectOrganizationType onSelect={setOrganizationType} />
        )}
        {organizationType === "VENUE" && (
          <VenueOrganizationForm
            submitLabel={dictionary.organization_activate}
            isPending={isPending}
            onSubmit={onSubmit}
          />
        )}
        {organizationType !== null && organizationType !== "VENUE" && (
          <NonVenueOrganizationForm
            type={organizationType}
            submitLabel={dictionary.organization_activate}
            isPending={isPending}
            onSubmit={onSubmit}
          />
        )}
      </Dialog.Content>
    </Dialog>
  );
}

function PageContainer({
  headerAction,
  children,
}: {
  headerAction?: ReactNode;
  children: ReactNode;
}) {
  const dictionary = useT(dictionaries);

  return (
    <Main className="grid grid-cols-1 grid-rows-[auto_minmax(0,1fr)] overflow-y-auto">
      <PageHeader
        heading={dictionary.organizations_h1}
        className="justify-between"
      >
        {headerAction}
      </PageHeader>
      {children}
    </Main>
  );
}

export default function OrganizationsPage() {
  const dictionary = useT(dictionaries);
  const { me, isLoading } = useMe();

  const router = useRouter();

  const [action, setAction] = useQueryState("action", actionParser);
  const [, setNext] = useQueryState("next", nextParser);

  if (isLoading)
    return (
      <Main>
        <Loader />
      </Main>
    );

  if (!me) return notFound();

  const organizations =
    action === "create-event"
      ? me.organizations.filter(({ isOwner }) => isOwner)
      : me.organizations;

  const toOrganizationHref = (slug: string) =>
    action === "create-event"
      ? `/organizations/${slug}?action=create-event`
      : `/organizations/${slug}`;

  const isEventAction = action === "create-event" || action === "edit-event";

  if (isEventAction && organizations.length === 1) {
    redirect(toOrganizationHref(organizations[0].slug));
  }

  if (action === "create-event")
    return (
      <PageContainer>
        {me.pseudo && me.cmsTosAcceptedAt && (
          <SelectOrganizationDialog
            className="landscape:max-w-3xl"
            title={dictionary.event_create_welcome_title(me.pseudo)}
            description={
              organizations.length > 0
                ? dictionary.event_create_welcome_description
                : dictionary.event_create_welcome_description_empty
            }
            organizations={organizations}
            onSelect={(slug) => router.push(toOrganizationHref(slug))}
            onCreateNew={() => {
              setAction("create-organization");
              setNext("create-event");
            }}
            onClose={() => setAction(null)}
          />
        )}
      </PageContainer>
    );

  if (organizations.length === 0)
    return (
      <PageContainer>
        <div className="flex h-full flex-col items-center justify-center gap-6">
          <div className="text-center">
            <h2 className="animate-rainbow text-xl font-semibold motion-reduce:animate-none">
              {dictionary.organizations_empty_heading}
            </h2>
            <p className="max-w-sm text-balance text-center text-neutral-100">
              {dictionary.organizations_empty}
            </p>
          </div>
          <CreateOrganizationButton />
        </div>
      </PageContainer>
    );

  return (
    <PageContainer headerAction={<CreateOrganizationButton />}>
      <ul
        role="list"
        className="auto-rows-40 grid grid-cols-[repeat(auto-fill,minmax(16rem,1fr))] gap-4 overflow-y-auto"
      >
        {organizations.map((organization) => {
          const type = organization.type ?? "OTHER";
          return (
            <li
              key={organization.id}
              className="has-focus-visible:outline-2 has-focus-visible:outline-offset-2 relative flex flex-col gap-1 rounded bg-neutral-50 p-4 text-neutral-900"
            >
              <h2 className="inline-flex items-center gap-2 font-medium">
                <Link
                  href={toOrganizationHref(organization.slug)}
                  className="outline-none after:absolute after:inset-0"
                >
                  {organization.name}
                </Link>
                {organization.isOwner && (
                  <span title={dictionary.organization_owner}>
                    <CrownSimpleIcon size={18} aria-hidden />
                    <span className="sr-only">
                      {dictionary.organization_owner}
                    </span>
                  </span>
                )}
              </h2>
              <p className="inline-flex items-center gap-1 text-sm text-neutral-500">
                <OrganizationIcon
                  type={organization.type}
                  size={16}
                  aria-hidden
                />
                {dictionary.organization_types[type]}
              </p>
              <p className="mt-auto text-xs text-neutral-500">
                {dictionary.organization_created_at(
                  new Date(organization.createdAt).toLocaleDateString(LOCALE, {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  }),
                )}
              </p>
              <ArrowRightIcon
                size={24}
                className="absolute bottom-4 right-4"
                aria-hidden
              />
            </li>
          );
        })}
      </ul>
    </PageContainer>
  );
}
