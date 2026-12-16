import { expect, test } from "@playwright/test";
import { LEVELS, playGame, startLevel } from "./helpers";

test.describe("partida", () => {
  for (const level of LEVELS) {
    test(`partida completa no nível ${level.name}`, async ({ page }) => {
      await startLevel(page, level.name);
      await expect(page).toHaveURL(new RegExp(`/quiz/${level.id}/$`));
      const { total, wrong } = await playGame(page, (i) => (i % 2 ? "Falso" : "Verdadeiro"));
      const score = total - wrong;
      await expect(
        page.getByText(`${score}/${total} (${Math.round((score / total) * 100)}%)`, {
          exact: true,
        }),
      ).toBeVisible();
      await expect(page.getByRole("heading", { name: "Revisão", exact: true })).toBeVisible();
      await expect(
        page.getByRole("region", { name: "Revisão", exact: true }).getByRole("listitem"),
      ).toHaveCount(total);
    });
  }

  test("ao errar mostra resposta correta, explicação e link antes de avançar", async ({ page }) => {
    await startLevel(page, "Iniciante");
    // Toda partida tem afirmações falsas, então responder sempre "Verdadeiro" garante erros.
    const { wrong } = await playGame(
      page,
      () => "Verdadeiro",
      async (_i, isWrong) => {
        if (!isWrong) return;
        await expect(page.getByText(/^Resposta correta:/)).toHaveText("Resposta correta: Falso");
        await expect(page.getByRole("link", { name: /Saiba mais/ })).toHaveAttribute(
          "href",
          /^https:\/\//,
        );
        await expect(page.getByRole("button", { name: /^Verdadeiro/ })).toBeDisabled();
      },
    );
    expect(wrong).toBeGreaterThan(0);
  });

  test("filtro 'Só erros' na revisão", async ({ page }) => {
    await startLevel(page, "Intermediário");
    const { total, wrong } = await playGame(page, () => "Verdadeiro");
    const review = page.getByRole("region", { name: "Revisão", exact: true });
    await expect(review.getByRole("listitem")).toHaveCount(total);
    await review.getByRole("button", { name: "Só erros" }).click();
    await expect(review.getByRole("listitem")).toHaveCount(wrong);
    await review.getByRole("button", { name: "Todas" }).click();
    await expect(review.getByRole("listitem")).toHaveCount(total);
  });

  test("sair pede confirmação", async ({ page }) => {
    await startLevel(page, "Avançado");
    await page.getByRole("button", { name: "Sair" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toContainText("Seu progresso nesta partida será perdido");
    await dialog.getByRole("button", { name: "Continuar jogando" }).click();
    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(/\/quiz\/advanced\/$/);
    await page.getByRole("button", { name: "Sair" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Sair" }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Claude Code");
  });

  test("resultado sem partida redireciona para a Home", async ({ page }) => {
    await page.goto("/quiz/beginner/resultado/");
    await expect(page).toHaveURL(/localhost:\d+\/$/);
  });

  test("jogar novamente inicia nova partida do mesmo nível", async ({ page }) => {
    await startLevel(page, "Iniciante");
    await playGame(page);
    await page.getByRole("link", { name: "Jogar novamente (mesmo nível)" }).click();
    await expect(page).toHaveURL(/\/quiz\/beginner\/$/);
    await expect(page.getByText(/^Pergunta 1 de \d+$/)).toBeVisible();
  });

  test("voltar do navegador para o resultado de uma partida já reiniciada vai para a Home", async ({
    page,
  }) => {
    await startLevel(page, "Iniciante");
    await playGame(page);
    await page.getByRole("link", { name: "Jogar novamente (mesmo nível)" }).click();
    await expect(page.getByText(/^Pergunta 1 de \d+$/)).toBeVisible();
    await page.goBack();
    await expect(page).toHaveURL(/localhost:\d+\/$/);
  });

  test("teclado: V/F respondem e Enter avança", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Iniciante", exact: true }).focus();
    await page.keyboard.press("Enter");
    await expect(page.getByText(/^Pergunta 1 de \d+$/)).toBeVisible();
    await page.keyboard.press("v");
    await expect(page.getByRole("button", { name: /^Verdadeiro/ })).toBeDisabled();
    await page.keyboard.press("Enter");
    await expect(page.getByText(/^Pergunta 2 de \d+$/)).toBeVisible();
    await expect(page.getByRole("button", { name: "Verdadeiro", exact: true })).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("button", { name: /^Falso/ })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  test("página 404 amigável", async ({ page }) => {
    await page.goto("/nao-existe/");
    await expect(page.getByRole("heading", { name: "Página não encontrada" })).toBeVisible();
  });
});
