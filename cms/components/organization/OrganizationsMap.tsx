"use client";

import { useState } from "react";

import { useQueryState } from "nuqs";

import { SimpleOrganization } from "@cdp/lib/types";
import Popover from "@cdp/ui/Popover";

import Map from "@/components/Map/Map";

export default function OrganizationsMap({
  organizations,
  center,
  zoom,
  className,
}: {
  organizations: SimpleOrganization[];
  center?: [number, number];
  zoom?: number;
  className?: string;
}) {
  const [hovered, setHovered] = useState<{
    id: string;
    x: number;
    y: number;
  } | null>(null);

  const [selectedOrganizationId, setSelectedOrganizationId] =
    useQueryState("organization");

  const hoveredOrganization = organizations.find(
    ({ id }) => id === hovered?.id,
  );

  return (
    <>
      <Map
        className={className}
        center={center}
        zoom={zoom}
        features={organizations
          .filter(
            (
              organization,
            ): organization is SimpleOrganization & {
              coordinates: [number, number];
            } => organization.hasStreet && organization.coordinates !== null,
          )
          .map(({ id, coordinates }) => ({ id, coordinates }))}
        selectedFeatureId={selectedOrganizationId}
        onHover={setHovered}
        onClick={(organizationId) =>
          setSelectedOrganizationId(
            organizationId === selectedOrganizationId ? null : organizationId,
          )
        }
      />
      <Popover open={hovered !== null && hoveredOrganization !== undefined}>
        {hovered && (
          <Popover.Content
            side="top"
            align="center"
            sideOffset={16}
            className="pointer-events-none min-w-0 p-2"
            anchor={{
              getBoundingClientRect: () =>
                new DOMRect(hovered.x, hovered.y, 0, 0),
            }}
          >
            {hoveredOrganization?.name}
          </Popover.Content>
        )}
      </Popover>
    </>
  );
}
