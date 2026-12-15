import { describe, expect, it } from "vitest";
import { NicknameSchema } from "@/lib/schema";

describe("NicknameSchema", () => {
  it.each(["Ana", "João", "dev_42", "maria-clara", "Zé Ninguém", "ab", "a".repeat(20)])(
    "aceita %j",
    (nick) => {
      expect(NicknameSchema.safeParse(nick).success).toBe(true);
    },
  );

  it("remove espaços nas pontas", () => {
    expect(NicknameSchema.parse("  Ana  ")).toBe("Ana");
  });

  it.each(["", "a", " a ", "a".repeat(21), "   "])("rejeita tamanho inválido %j", (nick) => {
    const r = NicknameSchema.safeParse(nick);
    expect(r.success).toBe(false);
    expect(r.error?.issues[0]?.message).toBe("O nickname deve ter entre 2 e 20 caracteres");
  });

  it.each(["<script>", "ana@mail", "olá!", "a.b", "😀😀"])(
    "rejeita caracteres inválidos %j",
    (nick) => {
      expect(NicknameSchema.safeParse(nick).success).toBe(false);
    },
  );
});
