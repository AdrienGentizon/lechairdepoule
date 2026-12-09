import {
  ClipboardTextIcon,
  Icon,
  MicrophoneStageIcon,
  PaintBrushIcon,
  QuestionMarkIcon,
  SpeakerHifiIcon,
} from "@phosphor-icons/react";

import { ComponentProps } from "react";

import { Organization } from "@/lib/types";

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
  type: Organization["type"];
}) {
  const Icon = organizationTypeIcons[type ?? "OTHER"];

  return <Icon {...props} />;
}
