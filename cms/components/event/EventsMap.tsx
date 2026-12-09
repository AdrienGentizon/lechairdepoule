"use client";

import { useState } from "react";

import { parseAsString, useQueryState } from "nuqs";

import Popover from "@cdp/ui/Popover";

import Map from "@/components/Map/Map";

export default function EventsMap({
  organizations,
  center,
  zoom,
  className,
}: {
  organizations: { id: string; name: string; coordinates: [number, number] }[];
  center?: [number, number];
  zoom?: number;
  className?: string;
}) {
  const [hovered, setHovered] = useState<{
    id: string;
    x: number;
    y: number;
  } | null>(null);

  const [selectedOrganizationId, setSelectedOrganizationId] = useQueryState(
    "organization",
    parseAsString.withOptions({ shallow: false }),
  );

  const hoveredOrganization = organizations.find(
    ({ id }) => id === hovered?.id,
  );

  return (
    <>
      <Map
        className={className}
        center={center}
        zoom={zoom}
        features={organizations.map(({ id, coordinates }) => ({
          id,
          coordinates,
        }))}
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
