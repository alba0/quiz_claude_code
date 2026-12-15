import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AnswerButtons } from "@/components/AnswerButtons";
import { FeedbackPanel } from "@/components/FeedbackPanel";
import { makeQuestion } from "../fixtures";

describe("AnswerButtons", () => {
  it("chama onAnswer ao clicar", async () => {
    const onAnswer = vi.fn();
    render(<AnswerButtons onAnswer={onAnswer} selected={null} />);
    await userEvent.click(screen.getByRole("button", { name: "Verdadeiro" }));
    await userEvent.click(screen.getByRole("button", { name: "Falso" }));
    expect(onAnswer.mock.calls).toEqual([[true], [false]]);
  });

  it("fica bloqueado depois de responder", () => {
    render(<AnswerButtons onAnswer={vi.fn()} selected={true} />);
    expect(screen.getByRole("button", { name: /Verdadeiro/ })).toBeDisabled();
    expect(screen.getByRole("button", { name: /Falso/ })).toBeDisabled();
    expect(screen.getByRole("button", { name: /Verdadeiro/ })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });
});

describe("FeedbackPanel", () => {
  const q = makeQuestion("beginner", 1, true);

  it("no erro mostra resposta correta, explicação e link", () => {
    render(<FeedbackPanel question={q} userAnswer={false} />);
    expect(screen.getByText("Incorreto")).toBeInTheDocument();
    expect(screen.getByText(/Resposta correta:/)).toHaveTextContent("Resposta correta: Verdadeiro");
    expect(screen.getByText(q.explanation)).toBeVisible();
    expect(screen.getByRole("link", { name: /Saiba mais/ })).toHaveAttribute("href", q.sourceUrl);
  });

  it("no acerto mostra 'Correto!' com a explicação recolhida", async () => {
    render(<FeedbackPanel question={q} userAnswer={true} />);
    expect(screen.getByText("Correto!")).toBeInTheDocument();
    const details = screen.getByText("Ver explicação").closest("details");
    expect(details).not.toHaveAttribute("open");
    await userEvent.click(screen.getByText("Ver explicação"));
    expect(details).toHaveAttribute("open");
  });
});
