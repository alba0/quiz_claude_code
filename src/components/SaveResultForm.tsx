"use client";

import { useId, useState, type FormEvent } from "react";
import type { GameOutcome } from "@/lib/quiz";
import { NicknameSchema } from "@/lib/schema";
import { saveResult } from "@/lib/storage";
import { useStoredData } from "@/lib/useStoredData";
import { AlertIcon, CheckIcon } from "./icons";
import { buttonPrimary } from "./ui";

interface SaveResultFormProps {
  outcome: GameOutcome;
  savedResultId: string | null;
  onSaved: (id: string) => void;
}

export function SaveResultForm({ outcome, savedResultId, onSaved }: SaveResultFormProps) {
  const stored = useStoredData();
  // `null` = a pessoa ainda não digitou: mostra o último nickname salvo.
  const [typed, setTyped] = useState<string | null>(null);
  const nickname = typed ?? stored?.lastNickname ?? "";
  const [error, setError] = useState<string | null>(null);
  const inputId = useId();
  const errorId = useId();
  const saved = savedResultId !== null;

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (saved) return;
    const parsed = NicknameSchema.safeParse(nickname);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Nickname inválido");
      return;
    }
    setError(null);
    setTyped(parsed.data);
    onSaved(saveResult(parsed.data, outcome).id);
  };

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="flex flex-col gap-2"
      aria-label="Salvar resultado"
    >
      <label htmlFor={inputId} className="font-medium">
        Seu nickname
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id={inputId}
          name="nickname"
          type="text"
          autoComplete="nickname"
          value={nickname}
          onChange={(e) => {
            setTyped(e.target.value);
            if (error) setError(null);
          }}
          disabled={saved}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className="min-h-11 flex-1 rounded-xl border border-black/20 bg-white px-4 text-base disabled:bg-black/5 aria-invalid:border-red-700"
          placeholder="ex.: dev_curiosa"
        />
        <button type="submit" className={buttonPrimary} disabled={saved}>
          Salvar resultado
        </button>
      </div>
      {error && (
        <p id={errorId} className="flex items-center gap-1.5 text-sm font-medium text-red-800">
          <AlertIcon className="size-4 shrink-0" />
          {error}
        </p>
      )}
      <p role="status" className="text-sm">
        {saved && (
          <span className="inline-flex items-center gap-1.5 font-semibold text-green-800">
            <CheckIcon /> Resultado salvo!
          </span>
        )}
      </p>
    </form>
  );
}
