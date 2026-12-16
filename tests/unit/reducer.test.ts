import { describe, expect, it } from "vitest";
import { canFinish, initialQuizState, quizReducer, type QuizState } from "@/context/QuizProvider";
import { makeQuestion } from "./fixtures";

const qs = [makeQuestion("beginner", 1, true), makeQuestion("beginner", 2, false)];

function started(): QuizState {
  return quizReducer(initialQuizState("beginner"), { type: "START", questions: qs });
}

describe("quizReducer", () => {
  it("START inicia a partida com respostas vazias", () => {
    const s = started();
    expect(s.status).toBe("in_progress");
    expect(s.answers).toEqual([null, null]);
    expect(s.phase).toBe("answering");
  });

  it("ANSWER registra a resposta e não permite alterá-la", () => {
    let s = quizReducer(started(), { type: "ANSWER", value: false });
    expect(s.answers[0]).toBe(false);
    expect(s.phase).toBe("feedback");
    s = quizReducer(s, { type: "ANSWER", value: true });
    expect(s.answers[0]).toBe(false);
  });

  it("NEXT só avança depois de responder", () => {
    let s = quizReducer(started(), { type: "NEXT" });
    expect(s.currentIndex).toBe(0);
    s = quizReducer(s, { type: "ANSWER", value: true });
    s = quizReducer(s, { type: "NEXT" });
    expect(s.currentIndex).toBe(1);
    expect(s.phase).toBe("answering");
  });

  it("FINISH exige todas as respostas", () => {
    let s = quizReducer(started(), { type: "ANSWER", value: true });
    expect(quizReducer(s, { type: "FINISH", isNewRecord: true }).status).toBe("in_progress");
    s = quizReducer(s, { type: "NEXT" });
    s = quizReducer(s, { type: "ANSWER", value: true });
    s = quizReducer(s, { type: "FINISH", isNewRecord: true });
    expect(s.status).toBe("finished");
    expect(s.isNewRecord).toBe(true);
  });

  it("MARK_SAVED só funciona uma vez e com partida finalizada", () => {
    let s = started();
    expect(quizReducer(s, { type: "MARK_SAVED", id: "x" }).savedResultId).toBeNull();
    s = { ...s, answers: [true, true], status: "finished" };
    s = quizReducer(s, { type: "MARK_SAVED", id: "a" });
    s = quizReducer(s, { type: "MARK_SAVED", id: "b" });
    expect(s.savedResultId).toBe("a");
  });

  it("canFinish exige partida em andamento com todas as respostas", () => {
    expect(canFinish(initialQuizState("beginner"))).toBe(false);
    let s = started();
    expect(canFinish(s)).toBe(false);
    s = quizReducer(s, { type: "ANSWER", value: true });
    s = quizReducer(s, { type: "NEXT" });
    s = quizReducer(s, { type: "ANSWER", value: true });
    expect(canFinish(s)).toBe(true);
    s = quizReducer(s, { type: "FINISH", isNewRecord: false });
    expect(canFinish(s)).toBe(false);
  });
});
