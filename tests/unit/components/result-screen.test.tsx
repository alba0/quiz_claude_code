import { render } from "@testing-library/react";
import { useEffect } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ResultScreen } from "@/components/ResultScreen";
import { QuizProvider, useQuiz } from "@/context/QuizProvider";

const replace = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace }),
}));

/** Inicia uma partida sem terminá-la, como ao voltar do resultado para a partida. */
function StartGame() {
  const { startNewGame } = useQuiz();
  useEffect(() => startNewGame(), [startNewGame]);
  return null;
}

beforeEach(() => replace.mockReset());

describe("ResultScreen", () => {
  it("redireciona para a Home sem partida em memória", () => {
    const { container } = render(
      <QuizProvider level="beginner">
        <ResultScreen />
      </QuizProvider>,
    );
    expect(replace).toHaveBeenCalledWith("/");
    expect(container).toBeEmptyDOMElement();
  });

  it("redireciona para a Home com partida em andamento (não finalizada)", () => {
    const { container } = render(
      <QuizProvider level="beginner">
        <StartGame />
        <ResultScreen />
      </QuizProvider>,
    );
    expect(replace).toHaveBeenCalledWith("/");
    expect(container).toBeEmptyDOMElement();
  });
});
