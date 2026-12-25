import { describe, expect, test } from "bun:test";

import { splitTail } from "../../src/lib/tail";

describe("splitTail", () => {
  test("keeps the last two words of an English sentence", () => {
    expect(splitTail("A curated home for classic cinema.", "en")).toEqual([
      "A curated home for ",
      "classic cinema.",
    ]);
  });

  test("keeps the last four characters of a Chinese one", () => {
    expect(splitTail("经典电影的策展之地。", "zh")).toEqual([
      "经典电影的策",
      "展之地。",
    ]);
  });

  test("never opens a Chinese tail on a space", () => {
    expect(splitTail("够用就行的 CI/CD 工具。", "zh")).toEqual([
      "够用就行的 CI/CD ",
      "工具。",
    ]);
  });

  test("a mark in the copy wins, and is dropped", () => {
    expect(splitTail("things that are |useless but fun.", "en")).toEqual([
      "things that are ",
      "useless but fun.",
    ]);
  });

  test("leaves a sentence too short to split alone", () => {
    expect(splitTail("Two words", "en")).toEqual(["Two words", ""]);
    expect(splitTail("你好。", "zh")).toEqual(["你好。", ""]);
  });
});
