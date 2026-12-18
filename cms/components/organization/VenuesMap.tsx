"use client";

import { useState } from "react";

import { useQueryState } from "nuqs";

import { Venue } from "@cdp/lib/types";
import Popover from "@cdp/ui/Popover";

import Map from "@/components/Map/Map";

export default function VenuesMap({
  venues,
  center,
  zoom,
  className,
}: {
  venues: Venue[];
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

  const hoveredVenue = venues.find(({ id }) => id === hovered?.id);

  const hoveredLabel =
    hoveredVenue?.name ??
    hoveredVenue?.organizations.map(({ name }) => name).join(", ");

  const selectedVenue = venues.find(({ organizations }) =>
    organizations.some(({ id }) => id === selectedOrganizationId),
  );

  return (
    <>
      <Map
        className={className}
        center={center}
        zoom={zoom}
        shouldFitFeatures={false}
        features={venues.map(({ id, coordinates, eventsCount }) => ({
          id,
          coordinates,
          count: eventsCount,
        }))}
        selectedFeatureId={selectedVenue?.id ?? null}
        onHover={setHovered}
        onClick={(venueId) => {
          const [organization] =
            venues.find(({ id }) => id === venueId)?.organizations ?? [];
          if (!organization) return;
          setSelectedOrganizationId(
            organization.id === selectedOrganizationId ? null : organization.id,
          );
        }}
      />
      <Popover open={hovered !== null && hoveredLabel !== undefined}>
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
            {hoveredLabel}
          </Popover.Content>
        )}
      </Popover>
    </>
  );
}
