"use client";

import {
  ArrowRightIcon,
  CrownSimpleIcon,
  PlusCircleIcon,
} from "@phosphor-icons/react";

import Link from "next/link";
import { notFound } from "next/navigation";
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
import OrganizationForm from "@/components/organization/OrganizationForm";
import OrganizationIcon from "@/components/organization/OrganizationIcon";
import useCreateOrganization from "@/components/organization/hooks/useCreateOrganization";

export default function OrganizationsPage() {
  const dictionary = useT(dictionaries);
  const { me, isLoading } = useMe();

  const [open, setOpen] = useQueryState(
    "dialog",
    parseAsStringLiteral(["create"]),
  );

  const { createOrganization, isPending } = useCreateOrganization();

  if (isLoading)
    return (
      <Main>
        <Loader />
      </Main>
    );

  if (!me) return notFound();

  return (
    <Main className="grid grid-cols-1 grid-rows-[auto_minmax(0,1fr)] overflow-y-auto">
      <PageHeader
        heading={dictionary.organizations_h1}
        className="justify-between"
      >
        {me.organizations.length > 0 && (
          <Dialog
            open={open === "create"}
            onOpenChange={(open) => setOpen(open ? "create" : null)}
          >
            <Dialog.Trigger render={<Button variant={"secondary"} />}>
              <PlusCircleIcon size={18} aria-hidden />
              {dictionary.organization_create}
            </Dialog.Trigger>
            <Dialog.Content className="landscape:max-w-3xl">
              <Dialog.Title>{dictionary.organization_create}</Dialog.Title>
              <OrganizationForm
                submitLabel={dictionary.organization_activate}
                isPending={isPending}
                onSubmit={(inputs) => {
                  createOrganization(inputs, {
                    onSuccess: () => {
                      setOpen(null);
                    },
                  });
                }}
              />
            </Dialog.Content>
          </Dialog>
        )}
      </PageHeader>
      {me.organizations.length === 0 && (
        <div className="flex h-full flex-col items-center justify-center gap-4">
          <div className="text-center">
            <h2 className="text-xl font-semibold">
              {dictionary.organizations_empty_heading}
            </h2>
            <p className="max-w-sm text-balance text-center text-neutral-100">
              {dictionary.organizations_empty}
            </p>
          </div>
          <div className="w-full max-w-sm">
            <OrganizationForm
              submitLabel={dictionary.organization_activate}
              isPending={isPending}
              onSubmit={(inputs) => {
                createOrganization(inputs, {
                  onSuccess: () => {
                    setOpen(null);
                  },
                });
              }}
            />
          </div>
        </div>
      )}
      <ul
        role="list"
        className="auto-rows-40 grid grid-cols-[repeat(auto-fill,minmax(16rem,1fr))] gap-4 overflow-y-auto"
      >
        {me.organizations.map((organization) => {
          const type = organization.type ?? "OTHER";
          return (
            <li
              key={organization.id}
              className="has-focus-visible:outline-2 has-focus-visible:outline-offset-2 relative flex flex-col gap-1 rounded bg-neutral-50 p-4 text-neutral-900"
            >
              <h2 className="inline-flex items-center gap-2 font-medium">
                <Link
                  href={`/organizations/${organization.slug}`}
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
    </Main>
  );
}
