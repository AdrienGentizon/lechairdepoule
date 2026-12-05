import type { Result } from "@cdp/lib/types";

const FRAME_HEADER_SIZE_IN_BYTES = 4;
const ID3V2_HEADER_SIZE_IN_BYTES = 10;
const ID3V1_TAG_SIZE_IN_BYTES = 128;

const MPEG1_BITRATES_IN_KBPS = [
  32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320,
];
const MPEG2_BITRATES_IN_KBPS = [
  8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160,
];

const MPEG1_SAMPLE_RATES_IN_HZ = [44100, 48000, 32000];
const MPEG2_SAMPLE_RATES_IN_HZ = [22050, 24000, 16000];
const MPEG25_SAMPLE_RATES_IN_HZ = [11025, 12000, 8000];

function startsWithTag(bytes: Uint8Array, offset: number, tag: string) {
  return [...tag].every(
    (character, index) => bytes[offset + index] === character.charCodeAt(0),
  );
}

function toAudioStart(bytes: Uint8Array) {
  let offset = 0;

  while (startsWithTag(bytes, offset, "ID3")) {
    const [flags = 0, ...size] = bytes.subarray(offset + 5, offset + 10);
    const tagSize = size.reduce(
      (total, byte) => total * 128 + (byte & 0x7f),
      0,
    );
    const footerSize = flags & 0x10 ? ID3V2_HEADER_SIZE_IN_BYTES : 0;
    offset += ID3V2_HEADER_SIZE_IN_BYTES + tagSize + footerSize;
  }

  return offset;
}

function toAudioEnd(bytes: Uint8Array) {
  const id3v1Start = bytes.length - ID3V1_TAG_SIZE_IN_BYTES;

  return id3v1Start >= 0 && startsWithTag(bytes, id3v1Start, "TAG")
    ? id3v1Start
    : bytes.length;
}

function toFrameSize(header: Uint8Array) {
  const [sync = 0, description = 0, rates = 0] = header;
  if (sync !== 0xff || (description & 0xe0) !== 0xe0) return;

  const version = (description >> 3) & 0b11;
  const layer = (description >> 1) & 0b11;
  const isLayer3 = layer === 0b01;
  if (version === 0b01 || !isLayer3) return;

  const isMpeg1 = version === 0b11;
  const bitrates = isMpeg1 ? MPEG1_BITRATES_IN_KBPS : MPEG2_BITRATES_IN_KBPS;
  const sampleRates = isMpeg1
    ? MPEG1_SAMPLE_RATES_IN_HZ
    : version === 0b10
      ? MPEG2_SAMPLE_RATES_IN_HZ
      : MPEG25_SAMPLE_RATES_IN_HZ;

  const bitrate = bitrates[(rates >> 4) - 1];
  const sampleRate = sampleRates[(rates >> 2) & 0b11];
  if (!bitrate || !sampleRate) return;

  const padding = (rates >> 1) & 0b1;
  const bytesPerBitPerSecond = isMpeg1 ? 144 : 72;

  return (
    Math.floor((bytesPerBitPerSecond * bitrate * 1000) / sampleRate) + padding
  );
}

export default function extractMp3Frames(
  bytes: Uint8Array,
): Result<{ audio: Uint8Array }> {
  const start = toAudioStart(bytes);
  const end = toAudioEnd(bytes);
  let offset = start;

  while (offset + FRAME_HEADER_SIZE_IN_BYTES <= end) {
    const frameSize = toFrameSize(
      bytes.subarray(offset, offset + FRAME_HEADER_SIZE_IN_BYTES),
    );
    if (!frameSize) return { success: false, error: "unsupported_file_type" };
    if (offset + frameSize > end) break;
    offset += frameSize;
  }

  if (offset === start)
    return { success: false, error: "unsupported_file_type" };

  return { success: true, data: { audio: bytes.subarray(start, offset) } };
}
