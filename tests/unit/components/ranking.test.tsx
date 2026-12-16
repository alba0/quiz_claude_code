import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { RankingClient } from "@/components/RankingClient";
import { SaveResultForm } from "@/components/SaveResultForm";
import { fetchRanking, isRankingEnabled, submitScore } from "@/lib/ranking";
import { loadData } from "@/lib/storage";

vi.mock("@/lib/ranking", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/ranking")>()),
  isRankingEnabled: vi.fn(() => true),
  fetchRanking: vi.fn(),
  submitScore: vi.fn(),
}));

const entry = (nickname: string, score: number) => ({
  nickname,
  level: "beginner" as const,
  score,
  total: 10,
  created_at: "2026-12-15T12:00:00Z",
});

beforeEach(() => {
  vi.mocked(isRankingEnabled).mockReturnValue(true);
  vi.mocked(fetchRanking).mockReset();
  vi.mocked(submitScore).mockReset();
});

describe("SaveResultForm com ranking", () => {
  const outcome = { level: "beginner", score: 7, total: 10 } as const;
  const renderForm = () =>
    render(<SaveResultForm outcome={outcome} savedResultId={null} onSaved={vi.fn()} />);

  it("não publica se a pessoa não marcar a opção (opt-in)", async () => {
    renderForm();
    const checkbox = screen.getByLabelText(/Publicar no ranking global/);
    expect(checkbox).not.toBeChecked();
    await userEvent.type(screen.getByLabelText("Seu nickname"), "Ana");
    await userEvent.click(screen.getByRole("button", { name: "Salvar resultado" }));
    expect(submitScore).not.toHaveBeenCalled();
    expect(loadData().results).toHaveLength(1);
  });

  it("publica quando marcada e confirma", async () => {
    vi.mocked(submitScore).mockResolvedValue(true);
    renderForm();
    await userEvent.type(screen.getByLabelText("Seu nickname"), " Ana ");
    await userEvent.click(screen.getByLabelText(/Publicar no ranking global/));
    await userEvent.click(screen.getByRole("button", { name: "Salvar resultado" }));
    expect(submitScore).toHaveBeenCalledWith("Ana", outcome);
    expect(await screen.findByText(/Publicado no ranking global/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ver ranking" })).toHaveAttribute(
      "href",
      expect.stringMatching(/^\/ranking\/?$/),
    );
  });

  it("avisa com ícone quando a publicação falha, mantendo o salvo local", async () => {
    vi.mocked(submitScore).mockResolvedValue(false);
    renderForm();
    await userEvent.type(screen.getByLabelText("Seu nickname"), "Ana");
    await userEvent.click(screen.getByLabelText(/Publicar no ranking global/));
    await userEvent.click(screen.getByRole("button", { name: "Salvar resultado" }));
    const msg = await screen.findByText(/Não foi possível publicar no ranking/);
    expect(msg.querySelector("svg")).not.toBeNull();
    expect(loadData().results).toHaveLength(1);
  });

  it("esconde a opção quando o ranking não está configurado", () => {
    vi.mocked(isRankingEnabled).mockReturnValue(false);
    renderForm();
    expect(screen.queryByLabelText(/Publicar no ranking global/)).toBeNull();
  });
});

describe("RankingClient", () => {
  it("lista as notas do nível e troca de nível", async () => {
    vi.mocked(fetchRanking).mockImplementation(async (level) =>
      level === "beginner"
        ? { ok: true, entries: [entry("Ana", 10), entry("Bia", 8)] }
        : { ok: true, entries: [] },
    );
    render(<RankingClient />);
    const list = await screen.findByRole("list", { name: "Ranking Iniciante" });
    const items = within(list).getAllByRole("listitem");
    expect(items[0]).toHaveTextContent("1Ana10/10");
    expect(items[1]).toHaveTextContent("2Bia8/10");

    await userEvent.click(screen.getByRole("button", { name: "Avançado" }));
    expect(screen.getByRole("button", { name: "Avançado" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(await screen.findByText(/Ninguém publicou uma nota no nível Avançado/)).toBeVisible();
    expect(fetchRanking).toHaveBeenLastCalledWith("advanced");
  });

  it("mostra erro e tenta de novo", async () => {
    vi.mocked(fetchRanking).mockResolvedValueOnce({ ok: false });
    vi.mocked(fetchRanking).mockResolvedValueOnce({ ok: true, entries: [entry("Ana", 9)] });
    render(<RankingClient />);
    await screen.findByText("Não foi possível carregar o ranking.");
    await userEvent.click(screen.getByRole("button", { name: "Tentar de novo" }));
    expect(await screen.findByText("Ana")).toBeInTheDocument();
  });

  it("avisa quando o ranking não está configurado", () => {
    vi.mocked(isRankingEnabled).mockReturnValue(false);
    render(<RankingClient />);
    expect(screen.getByText(/não está disponível/)).toBeInTheDocument();
    expect(fetchRanking).not.toHaveBeenCalled();
  });
});
