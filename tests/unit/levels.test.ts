import { describe, expect, it } from "vitest";
import { isLevel, levelNumber, levelStaticParams, LEVELS, nextLevel } from "@/lib/levels";

describe("isLevel", () => {
  it.each(LEVELS)("aceita %s", (level) => {
    expect(isLevel(level)).toBe(true);
  });

  it.each([["expert"], [""], [undefined], [null], [1], ["Beginner"]])("rejeita %p", (value) => {
    expect(isLevel(value)).toBe(false);
  });
});

describe("nextLevel", () => {
  it("avança na ordem da trilha", () => {
    expect(nextLevel("beginner")).toBe("intermediate");
    expect(nextLevel("intermediate")).toBe("advanced");
  });

  it("devolve null depois do último nível", () => {
    expect(nextLevel("advanced")).toBeNull();
  });
});

describe("levelNumber", () => {
  it("numera os níveis a partir de 1", () => {
    expect(LEVELS.map(levelNumber)).toEqual([1, 2, 3]);
  });
});

describe("levelStaticParams", () => {
  it("gera um param por nível", () => {
    expect(levelStaticParams()).toEqual(LEVELS.map((level) => ({ level })));
  });
});
