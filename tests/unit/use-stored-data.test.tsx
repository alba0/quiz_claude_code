import { act, renderHook } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { recordFinishedGame } from "@/lib/storage";
import { useStoredData } from "@/lib/useStoredData";

function Probe() {
  const data = useStoredData();
  return <span>{data === null ? "sem dados" : "com dados"}</span>;
}

describe("useStoredData", () => {
  it("devolve null na renderização do servidor", () => {
    expect(renderToString(<Probe />)).toContain("sem dados");
  });

  it("lê os dados no cliente e mantém a referência estável", () => {
    const { result, rerender } = renderHook(() => useStoredData());
    const first = result.current;
    expect(first).not.toBeNull();
    rerender();
    expect(result.current).toBe(first);
  });

  it("atualiza quando os dados são gravados", () => {
    const { result } = renderHook(() => useStoredData());
    act(() => {
      recordFinishedGame("beginner", 7, []);
    });
    expect(result.current?.levels.beginner?.bestScore).toBe(7);
  });
});
