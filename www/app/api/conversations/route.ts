import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

import CustomError from "@cdp/lib/CustomError";
import getLoggableUser from "@cdp/lib/getLoggableUser";
import moveImageToValidatedZone from "@cdp/lib/image/moveImageToValidatedZone";
import { createObjectKey, toObjectKeyPrefix } from "@cdp/lib/s3";
import Trace from "@cdp/lib/trace";

import getAuthenticatedUser from "@/lib/auth/getAuthenticatedUser";
import insertConversation from "@/lib/forum/insertConversation";
import selectConversations from "@/lib/forum/selectConversations";
import { ConversationInputSchema } from "@/lib/schemas";
import { CacheKey, Conversation } from "@/lib/types";
import updateUploadRequestValidated from "@/lib/upload/updateUploadRequestValidated";

export async function POST(req: NextRequest) {
  const trace = new Trace(req);
  try {
    const user = await getAuthenticatedUser();

    if (!user || user.bannedAt) {
      trace.push(getLoggableUser(user));
      trace.pushError("unauthorized");
      trace.log(401);
      return NextResponse.json({ error: "non autorisé" }, { status: 401 });
    }

    const payload = await req.json();
    const parsedInputs = ConversationInputSchema.safeParse(payload);

    if (!parsedInputs.success) {
      trace.pushError(parsedInputs.error);
      trace.log(400);
      return NextResponse.json(
        { error: "conversation non valide ne sera pas créée" },
        { status: 400 },
      );
    }

    const { cover } = parsedInputs.data;

    let validatedCover: NonNullable<typeof cover> | null = null;
    if (cover) {
      const { objectKey: quarantineObjectKey } = cover;
      const validatedObjectKey = `${createObjectKey({
        owner: { userId: user.id },
        isQuarantine: false,
      })}.webp`;
      trace.push({ quarantineObjectKey, validatedObjectKey });
      const moved = await moveImageToValidatedZone({
        quarantineObjectKey,
        quarantineObjectKeyPrefix: toObjectKeyPrefix({
          owner: { userId: user.id },
          isQuarantine: true,
        }),
        validatedObjectKey,
      });
      if (!moved.success) throw new CustomError(moved.error, {}, 400);
      validatedCover = { objectKey: validatedObjectKey, ...moved.data };
    }

    const insertedConversation = await insertConversation({
      title: parsedInputs.data.title,
      description: parsedInputs.data.description,
      user: { id: user.id, pseudo: user.pseudo ?? "", bannedAt: user.bannedAt },
      cover: validatedCover,
    });

    if (!insertedConversation)
      throw new Error(`cannot insert conversation ${parsedInputs.data}`);

    if (cover && validatedCover) {
      await updateUploadRequestValidated({
        storageProvider: "BUNNY",
        objectKey: cover.objectKey,
        validatedObjectKey: validatedCover.objectKey,
      });
    }

    revalidateTag("cachedAgenda" satisfies CacheKey, "max");
    trace.push({ insertedConversationId: insertedConversation.id });
    trace.log();
    return NextResponse.json<Conversation>(insertedConversation, {
      status: 200,
    });
  } catch (error) {
    trace.pushError(error);
    trace.log(500);
    return NextResponse.json({ error: "erreur serveur" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const trace = new Trace(req);
  try {
    const user = await getAuthenticatedUser();
    trace.push(getLoggableUser(user));

    const conversations = await selectConversations();

    trace.log();
    return NextResponse.json<Omit<Conversation, "messages">[]>(
      user?.role === "admin"
        ? conversations
        : conversations.filter(({ reportedAt }) => !reportedAt),
      { status: 200 },
    );
  } catch (error) {
    trace.pushError(error);
    trace.log(500);
    return NextResponse.json({ error: "erreur serveur" }, { status: 500 });
  }
}
