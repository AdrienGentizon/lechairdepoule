import assert from "node:assert/strict";
import { test } from "node:test";

import {
  getMaybeMentionedUserIds,
  replaceMessageBodyMentionWIthUserId,
  replaceMessageBodyMentionWIthUserName,
} from "./mentions";

const mentionedUsers = [
  { id: "1", pseudo: "jean" },
  { id: "12", pseudo: "jeantizon" },
];

const toStored = (body: string) =>
  replaceMessageBodyMentionWIthUserId({ mentionedUsers, body });

const toDisplayed = (body: string) =>
  replaceMessageBodyMentionWIthUserName({ mentionedUsers, body });

test("stores known pseudos as ids", () => {
  assert.equal(toStored("salut @jean et @jeantizon"), "salut @1 et @12");
  assert.equal(toStored("(@jean), @jean."), "(@1), @1.");
});

test("leaves legit text untouched", () => {
  const bodies = [
    "jeantizon@example.com",
    "@inconnu",
    "@jeané",
    "@jean-tizon",
    "@jean.fr",
  ];

  for (const body of bodies) assert.equal(toStored(body), body);
});

test("displays ids as pseudos", () => {
  assert.equal(toDisplayed("@1 et @12."), "@jean et @jeantizon.");
  assert.equal(toDisplayed("@123"), "@123");
});

test("only returns values usable as user ids", () => {
  assert.deepEqual(
    getMaybeMentionedUserIds([
      "jeantizon@example.com @12abc @1.5 @99999999999",
      "@1 @12",
      "@1",
    ]),
    ["12", "1"],
  );
});
