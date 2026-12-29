import {
  ClipboardTextIcon,
  Icon,
  MicrophoneStageIcon,
  PaintBrushIcon,
  QuestionMarkIcon,
  SpeakerHifiIcon,
} from "@phosphor-icons/react";

import { ComponentProps } from "react";

import { OrganizationType } from "@cdp/lib/types";

const organizationTypeIcons = {
  VENUE: SpeakerHifiIcon,
  BAND: MicrophoneStageIcon,
  ARTIST: PaintBrushIcon,
  BOOKER: ClipboardTextIcon,
  OTHER: QuestionMarkIcon,
};

export default function OrganizationIcon({
  type,
  ...props
}: Omit<ComponentProps<Icon>, "type"> & {
  type: OrganizationType | null;
}) {
  const Icon = organizationTypeIcons[type ?? "OTHER"];

  return <Icon {...props} />;
}
