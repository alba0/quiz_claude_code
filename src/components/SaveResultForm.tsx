"use client";

import { useId, useState, type FormEvent } from "react";
import type { Level } from "@/lib/levels";
import { NicknameSchema } from "@/lib/schema";
import { loadData, saveResult } from "@/lib/storage";
import { CheckIcon } from "./icons";
import { buttonPrimary } from "./ui";

interface SaveResultFormProps {
  level: Level;
  score: number;
  savedResultId: string | null;
  onSaved: (id: string) => void;
}

export function SaveResultForm({ level, score, savedResultId, onSaved }: SaveResultFormProps) {
  // Só é renderizado no cliente (após uma partida), então pode ler o localStorage aqui.
  const [nickname, setNickname] = useState(() => loadData().lastNickname ?? "");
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
    setNickname(parsed.data);
    onSaved(saveResult(parsed.data, level, score).id);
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
            setNickname(e.target.value);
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
        <p id={errorId} className="text-sm font-medium text-red-800">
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
