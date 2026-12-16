import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { QuizScreen } from "@/components/QuizScreen";
import { QuizProvider } from "@/context/QuizProvider";
import { loadData } from "@/lib/storage";

const push = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, replace: vi.fn() }),
}));

function renderQuiz() {
  return render(
    <QuizProvider level="beginner">
      <QuizScreen />
    </QuizProvider>,
  );
}

beforeEach(() => push.mockReset());

describe("QuizScreen", () => {
  it("responde com teclado, bloqueia e mostra feedback; foco vai para o próximo", async () => {
    renderQuiz();
    expect(await screen.findByText(/^Pergunta 1 de \d+$/)).toBeInTheDocument();
    await userEvent.keyboard("v");
    expect(screen.getByRole("button", { name: /Verdadeiro/ })).toBeDisabled();
    expect(screen.getByText(/Correto!|Incorreto/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Próxima pergunta|Ver resultado/ })).toHaveFocus();
    // Teclas depois da resposta não mudam nada.
    await userEvent.keyboard("f");
    expect(screen.getByRole("button", { name: /Verdadeiro/ })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("joga a partida inteira e registra no histórico ao ver o resultado", async () => {
    renderQuiz();
    await screen.findByText(/^Pergunta 1 de \d+$/);
    const total = Number(
      screen.getByText(/^Pergunta 1 de \d+$/).textContent!.match(/de (\d+)/)![1],
    );
    for (let i = 0; i < total; i++) {
      await userEvent.keyboard(i % 2 ? "{ArrowRight}" : "{ArrowLeft}");
      await userEvent.keyboard("{Enter}");
    }
    expect(push).toHaveBeenCalledWith("/quiz/beginner/resultado/");
    expect(loadData().levels.beginner?.plays).toBe(1);
  });

  it("pede confirmação para sair", async () => {
    renderQuiz();
    await screen.findByText(/^Pergunta 1 de \d+$/);
    await userEvent.click(screen.getByRole("button", { name: "Sair" }));
    expect(screen.getByText("Seu progresso nesta partida será perdido.")).toBeInTheDocument();
    const dialog = screen.getByRole("dialog");
    await userEvent.click(within(dialog).getByRole("button", { name: "Continuar jogando" }));
    expect(push).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Sair" }));
    await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Sair" }));
    expect(push).toHaveBeenCalledWith("/");
  });

  it('Enter avança mesmo com o foco em "Ver explicação" (RF-14)', async () => {
    renderQuiz();
    await screen.findByText(/^Pergunta 1 de \d+$/);
    // Responde "Verdadeiro" até acertar uma, para que apareça o <details> da explicação.
    let index = 1;
    for (;;) {
      await userEvent.keyboard("v");
      if (screen.queryByText("Ver explicação")) break;
      await userEvent.keyboard("{Enter}");
      index++;
      await screen.findByText(new RegExp(`^Pergunta ${index} de \\d+$`));
    }
    const isLast = screen.queryByRole("button", { name: "Ver resultado" }) !== null;
    screen.getByText("Ver explicação").focus();
    await userEvent.keyboard("{Enter}");
    if (isLast) {
      expect(push).toHaveBeenCalledWith("/quiz/beginner/resultado/");
    } else {
      expect(screen.getByText(new RegExp(`^Pergunta ${index + 1} de \\d+$`))).toBeInTheDocument();
    }
  });

  it("pede confirmação do navegador ao fechar a aba durante a partida (RF-13)", async () => {
    renderQuiz();
    await screen.findByText(/^Pergunta 1 de \d+$/);
    const event = new Event("beforeunload", { cancelable: true });
    window.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
  });
});
