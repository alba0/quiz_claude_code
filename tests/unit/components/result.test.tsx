import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ReviewList } from "@/components/ReviewList";
import { SaveResultForm } from "@/components/SaveResultForm";
import { loadData, saveResult } from "@/lib/storage";
import { makeQuestion } from "../fixtures";

describe("ReviewList", () => {
  const qs = [makeQuestion("beginner", 1, true), makeQuestion("beginner", 2, false)];

  it("mostra explicação, link e filtra só erros", async () => {
    render(<ReviewList questions={qs} answers={[true, true]} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getAllByRole("link", { name: /Saiba mais/ })).toHaveLength(2);
    expect(screen.getAllByText(qs[0]!.explanation)).toHaveLength(2);

    await userEvent.click(screen.getByRole("button", { name: "Só erros" }));
    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(1);
    expect(items[0]).toHaveTextContent(qs[1]!.statement);
    expect(items[0]).toHaveTextContent("Sua resposta:Verdadeiro");
    expect(items[0]).toHaveTextContent("Resposta correta:Falso");
  });

  it("avisa quando não há erros", async () => {
    render(<ReviewList questions={qs} answers={[true, false]} />);
    await userEvent.click(screen.getByRole("button", { name: "Só erros" }));
    expect(screen.getByText(/Nenhum erro/)).toBeInTheDocument();
  });
});

describe("SaveResultForm", () => {
  it("valida o nickname inline", async () => {
    const onSaved = vi.fn();
    render(
      <SaveResultForm
        outcome={{ level: "beginner", score: 7, total: 10 }}
        savedResultId={null}
        onSaved={onSaved}
      />,
    );
    await userEvent.type(screen.getByLabelText("Seu nickname"), " a ");
    await userEvent.click(screen.getByRole("button", { name: "Salvar resultado" }));
    expect(screen.getByText("O nickname deve ter entre 2 e 20 caracteres")).toBeInTheDocument();
    expect(screen.getByLabelText("Seu nickname")).toHaveAttribute("aria-invalid", "true");
    expect(onSaved).not.toHaveBeenCalled();
    // Erro em vermelho sempre com ícone e texto.
    const message = screen.getByText("O nickname deve ter entre 2 e 20 caracteres");
    expect(message.querySelector("svg")).not.toBeNull();
  });

  it("salva, guarda o nickname e desabilita depois de salvo", async () => {
    const onSaved = vi.fn();
    const { rerender } = render(
      <SaveResultForm
        outcome={{ level: "advanced", score: 9, total: 10 }}
        savedResultId={null}
        onSaved={onSaved}
      />,
    );
    await userEvent.type(screen.getByLabelText("Seu nickname"), "  Zé_dev  ");
    await userEvent.click(screen.getByRole("button", { name: "Salvar resultado" }));
    expect(onSaved).toHaveBeenCalledOnce();
    const data = loadData();
    expect(data.results[0]).toMatchObject({ nickname: "Zé_dev", level: "advanced", score: 9 });
    expect(data.lastNickname).toBe("Zé_dev");

    rerender(
      <SaveResultForm
        outcome={{ level: "advanced", score: 9, total: 10 }}
        savedResultId={onSaved.mock.calls[0]![0]}
        onSaved={onSaved}
      />,
    );
    expect(screen.getByText("Resultado salvo!")).toBeInTheDocument();
    expect(screen.getByLabelText("Seu nickname")).toBeDisabled();
    expect(screen.getByRole("button", { name: "Salvar resultado" })).toBeDisabled();
  });

  it("pré-preenche com o último nickname", () => {
    saveResult("Ana", { level: "beginner", score: 3, total: 10 });
    render(
      <SaveResultForm
        outcome={{ level: "beginner", score: 7, total: 10 }}
        savedResultId={null}
        onSaved={vi.fn()}
      />,
    );
    expect(screen.getByLabelText("Seu nickname")).toHaveValue("Ana");
  });

  it("renderiza o nickname como texto (sem HTML)", async () => {
    const onSaved = vi.fn();
    render(
      <SaveResultForm
        outcome={{ level: "beginner", score: 7, total: 10 }}
        savedResultId={null}
        onSaved={onSaved}
      />,
    );
    await userEvent.type(screen.getByLabelText("Seu nickname"), "<b>oi</b>");
    await userEvent.click(screen.getByRole("button", { name: "Salvar resultado" }));
    expect(screen.getByText("Use apenas letras, números, espaço, _ e -")).toBeInTheDocument();
  });
});
