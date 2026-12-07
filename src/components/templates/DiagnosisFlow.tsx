"use client";

import Link from "next/link";
import { useActionState, useEffect, useId, useRef, useState } from "react";
import { IconBox, Button } from "@/components/ui";
import { DIAGNOSIS_QUESTIONS, LEVEL_LABELS } from "@/content/diagnosis";
import { CONTACT_INITIAL } from "@/lib/contact";
import { submitDiagnosis } from "@/app/diagnosis/actions";

/**
 * 무료 병원 진단 — 카드 하나.
 *
 * 5개 문항 → 응답 1차 요약 + 회신 정보 → 접수.
 * 연락처를 묻기 전에, 방금 고른 답으로 "어디부터 볼지"를 먼저 보여줍니다.
 * 필수는 병원명과 회신 수단(전화 또는 이메일) 하나입니다. 전 사이트의 CTA가 여기 하나로 모이므로
 * 실제로 접수되어야 합니다. 응답은 hidden 필드로 함께 전송되어
 * 담당 플래너가 연락 전에 병원 상태를 먼저 봅니다.
 *
 * 인트로 단계는 없습니다 — 이 카드를 감싼 페이지가 곧 인트로입니다.
 * 방문자는 도착하자마자 1번 문항을 봅니다. 바깥 섹션·여백은 페이지가 책임집니다.
 */

const QUESTIONS = DIAGNOSIS_QUESTIONS;
const TOTAL = QUESTIONS.length + 1; // + 요약 · 회신 정보

/** 응답 → 영역별 상태. 고르지 않은 문항은 level 이 undefined 입니다 */
function summarize(answers: string[]) {
  return QUESTIONS.map((q, i) => {
    const choice = answers[i]?.split("|")[1];
    const idx = choice ? q.options.indexOf(choice) : -1;
    return {
      area: q.area.replace(/ 진단$/, ""),
      choice,
      level: idx >= 0 ? q.levels[idx] : undefined,
      hint: q.hint,
    };
  });
}

const OPTIONAL = [
  { name: "department", label: "진료과목", ac: "off" },
  { name: "name", label: "담당자명", ac: "name" },
] as const;

const REPLY = [
  { name: "phone", label: "전화번호", type: "tel", ac: "tel", ph: "010-1234-5678" },
  { name: "email", label: "이메일", type: "email", ac: "email", ph: "name@clinic.co.kr" },
] as const;

export function DiagnosisFlow() {
  const [step, setStep] = useState(1); // 1..5 = 문항, 6 = 정보 입력
  const [answers, setAnswers] = useState<string[]>([]);
  const [state, formAction, pending] = useActionState(submitDiagnosis, CONTACT_INITIAL);

  const mountedAt = useRef(0);
  const errorRef = useRef<HTMLParagraphElement>(null);
  const uid = useId();

  const fieldId = (n: string) => `${uid}-${n}`;
  const errId = (n: string) => `${uid}-${n}-error`;
  const err = (n: string) => state.errors?.[n]?.[0];
  const val = (n: string) => state.values?.text[n] ?? "";

  useEffect(() => {
    mountedAt.current = Date.now();
  }, []);

  useEffect(() => {
    if (state.status === "error") errorRef.current?.focus();
    if (state.status === "success") window.drpTrack?.send("form", location.pathname);
  }, [state]);

  const action = (fd: FormData) => {
    fd.set("elapsed", mountedAt.current ? String(Date.now() - mountedAt.current) : "0");
    // 방문 통계의 방문 번호 — 접수가 어느 채널에서 왔는지 관리자에서 보입니다
    fd.set("v", window.drpTrack?.ids().sid ?? "");
    return formAction(fd);
  };

  const choose = (index: number, choice: string) => {
    setAnswers((prev) => {
      const next = [...prev];
      next[index] = `${QUESTIONS[index].area}|${choice}`;
      return next;
    });
    setStep(index + 2); // 다음 문항 (마지막이면 정보 입력)
  };

  const done = state.status === "success";
  const isForm = step === TOTAL;
  const progress = done ? 100 : Math.round(((step - 1) / TOTAL) * 100);

  return (
    <div className="diagnosis-card" id="form">
      {/* 진행률 */}
      <div className="label label-ko flex justify-between">
        <span>
          {done
            ? "접수 완료"
            : isForm
              ? `${TOTAL} / ${TOTAL} 단계 · 요약과 회신 정보`
              : `${step} / ${TOTAL} 단계`}
        </span>
        <span className="tnum">{progress}%</span>
      </div>
      <div className="mt-3 h-1 w-full bg-ink-900/12">
        <div
          className="h-full bg-forest-800 transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="mt-8">
        {/* ── 문항 1~5 ── */}
        {!done && !isForm && (
          <div>
            <p className="label label-ko">
              <span className="tnum">{String(step).padStart(2, "0")}</span> —{" "}
              {QUESTIONS[step - 1].area}
            </p>
            <h2 className="display-ko mt-4 text-xl leading-snug md:text-2xl">
              {QUESTIONS[step - 1].q}
            </h2>

            <div className="mt-7 space-y-3">
              {QUESTIONS[step - 1].options.map((o) => {
                const picked = answers[step - 1]?.split("|")[1] === o;
                return (
                  <button
                    key={o}
                    type="button"
                    onClick={() => choose(step - 1, o)}
                    aria-pressed={picked}
                    className={`flex w-full items-center gap-4 border px-5 py-4 text-left transition-colors ${
                      picked
                        ? "border-forest-800 bg-cream-50"
                        : "border-ink-900/15 hover:border-forest-800 hover:bg-cream-50"
                    }`}
                  >
                    <span
                      className={`h-4 w-4 shrink-0 rounded-full border ${
                        picked ? "border-[5px] border-forest-800" : "border-ink-900/25"
                      }`}
                    />
                    <span className="prose-ko text-sm text-ink-700 md:text-[15px]">{o}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-7 flex justify-between">
              {step > 1 ? (
                <button type="button" onClick={() => setStep(step - 1)} className="label label-ko">
                  ← 이전
                </button>
              ) : (
                <span />
              )}
              <button type="button" onClick={() => setStep(step + 1)} className="label label-ko">
                건너뛰기 →
              </button>
            </div>
          </div>
        )}

        {/* ── 병원 정보 입력 ── */}
        {!done && isForm && (
          <form action={action} noValidate>
            {/* ── 응답 1차 요약 — 연락처를 남기기 전에 먼저 보여드립니다 ── */}
            {(() => {
              const rows = summarize(answers);
              const urgent = rows.filter((r) => r.level === 2);
              return (
                <div className="diag-sum">
                  <p className="label label-ko">응답으로 본 1차 요약</p>
                  <h2 className="diag-sum-title">
                    {urgent.length > 0
                      ? `먼저 볼 곳은 ${urgent.map((r) => r.area).join(" · ")}입니다.`
                      : "큰 구멍은 보이지 않습니다. 세부 점검에서 순서를 정합니다."}
                  </h2>
                  <ul className="diag-sum-list">
                    {rows.map((r) => (
                      <li key={r.area}>
                        <span className="diag-sum-area">{r.area}</span>
                        <span className={`rpt-level ${r.level != null ? `rpt-level--${r.level}` : "rpt-level--none"}`}>
                          {r.level != null ? LEVEL_LABELS[r.level] : r.choice ? "해당 없음" : "응답 안 함"}
                        </span>
                        {r.level === 2 && <span className="diag-sum-hint">{r.hint}</span>}
                      </li>
                    ))}
                  </ul>
                  <p className="diag-sum-note">
                    응답만으로 본 요약입니다. 담당 플래너가 병원 채널을 직접 확인한 뒤, 무엇부터
                    손볼지 순서와 이유를 정리해 보내드립니다.
                  </p>
                </div>
              );
            })()}

            <h3 className="mt-9 text-lg font-medium md:text-xl">정리된 결과를 어디로 보내드릴까요?</h3>

            {/* 응답을 함께 전송 — 담당자가 연락 전에 상태를 먼저 봅니다 */}
            {answers.filter(Boolean).map((a) => (
              <input key={a} type="hidden" name="answers" value={a} readOnly />
            ))}

            {/* 봇 트랩 — 사람에게는 보이지 않습니다 */}
            <div className="absolute h-0 w-0 overflow-hidden" aria-hidden>
              <label>
                이 항목은 비워두세요
                <input type="text" name="website" tabIndex={-1} autoComplete="off" />
              </label>
            </div>

            {state.status === "error" && (
              <p
                ref={errorRef}
                tabIndex={-1}
                role="alert"
                className="mt-6 border-l-2 border-forest-800 bg-cream-50 py-3 pl-4 text-sm text-ink-900"
              >
                {state.message}
              </p>
            )}

            <div className="mt-6 space-y-5">
              <div>
                <label htmlFor={fieldId("clinic")} className="label label-ko">
                  병원명 <span aria-hidden="true">*</span>
                </label>
                <input
                  id={fieldId("clinic")}
                  name="clinic"
                  type="text"
                  autoComplete="organization"
                  defaultValue={val("clinic")}
                  aria-invalid={!!err("clinic")}
                  aria-describedby={err("clinic") ? errId("clinic") : undefined}
                  className={INPUT}
                />
                {err("clinic") && (
                  <p id={errId("clinic")} className="mt-2 text-sm text-ink-900">
                    {err("clinic")}
                  </p>
                )}
              </div>

              {/* 회신 수단 — 둘 중 하나만 있으면 됩니다 */}
              <fieldset>
                <legend className="label label-ko">
                  회신받으실 연락처 <span aria-hidden="true">*</span>
                </legend>
                <p id={fieldId("reply-hint")} className="mt-2 text-sm text-ink-500">
                  전화번호나 이메일 중 하나만 적어주셔도 됩니다.
                </p>
                <div className="mt-1 grid gap-3 sm:grid-cols-2">
                  {REPLY.map((f) => (
                    <div key={f.name}>
                      <label htmlFor={fieldId(f.name)} className="sr-only">
                        {f.label}
                      </label>
                      <input
                        id={fieldId(f.name)}
                        name={f.name}
                        type={f.type}
                        autoComplete={f.ac}
                        placeholder={f.ph}
                        defaultValue={val(f.name)}
                        aria-invalid={!!err(f.name)}
                        aria-describedby={`${fieldId("reply-hint")}${err("phone") ? ` ${errId("phone")}` : ""}`}
                        className={INPUT}
                      />
                      {f.name === "email" && err("email") && (
                        <p className="mt-2 text-sm text-ink-900">{err("email")}</p>
                      )}
                    </div>
                  ))}
                </div>
                {err("phone") && (
                  <p id={errId("phone")} className="mt-2 text-sm text-ink-900">
                    {err("phone")}
                  </p>
                )}
              </fieldset>

              <div className="grid gap-3 sm:grid-cols-2">
                {OPTIONAL.map((f) => (
                  <div key={f.name}>
                    <label htmlFor={fieldId(f.name)} className="label label-ko">
                      {f.label} <span className="normal-case">(선택)</span>
                    </label>
                    <input
                      id={fieldId(f.name)}
                      name={f.name}
                      type="text"
                      autoComplete={f.ac}
                      defaultValue={val(f.name)}
                      className={INPUT}
                    />
                  </div>
                ))}
              </div>

              <div>
                <label className="flex cursor-pointer items-start gap-3 pt-2">
                  <input
                    type="checkbox"
                    name="consent"
                    aria-invalid={!!err("consent")}
                    className="mt-0.5 h-[18px] w-[18px] shrink-0 accent-forest-800"
                  />
                  <span className="text-sm leading-relaxed text-ink-700">
                    개인정보 수집·이용에 동의합니다.{" "}
                    <Link href="/privacy" className="underline underline-offset-2">
                      전문보기
                    </Link>
                  </span>
                </label>
                {err("consent") && (
                  <p className="mt-2 text-sm text-ink-900">{err("consent")}</p>
                )}
              </div>
            </div>

            <div className="mt-8 flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => setStep(step - 1)}
                className="label label-ko"
              >
                ← 이전
              </button>
              <button type="submit" disabled={pending} className="disabled:opacity-50">
                <Button>{pending ? "접수 중…" : "진단 결과 받기"}</Button>
              </button>
            </div>
          </form>
        )}

        {/* ── 접수 완료 ── */}
        {done && (
          <div className="text-center" role="status">
            <div className="flex justify-center">
              <IconBox size={56} />
            </div>
            <h2 className="mt-6 text-2xl font-light md:text-3xl">
              진단 신청이 접수되었습니다.
            </h2>
            <p className="mt-4 text-sm text-ink-500">
              담당 플래너가 영업일 기준 1일 내에 연락드립니다.
            </p>
            {state.message?.includes("개발 모드") && (
              <p className="label label-ko mt-4 text-ink-500!">{state.message}</p>
            )}

            {/* 무엇을 보내셨는지 그대로 돌려드립니다 */}
            {answers.filter(Boolean).length > 0 && (
              <ul className="mt-10 border-t border-ink-900/15 text-left">
                {answers.filter(Boolean).map((a) => {
                  const [area, choice] = a.split("|");
                  return (
                    <li
                      key={a}
                      className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-ink-900/15 py-4"
                    >
                      <span className="label label-ko">{area}</span>
                      <span className="text-sm text-ink-700">{choice}</span>
                    </li>
                  );
                })}
              </ul>
            )}

            <div className="mt-10 flex flex-wrap justify-center gap-3">
              <Link href="/">
                <Button variant="outline">홈으로</Button>
              </Link>
              <Link href="/insight">
                <Button>인사이트 보기</Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const INPUT =
  "mt-2 block h-11 w-full border border-ink-900/15 bg-cream-50 px-3.5 text-sm text-ink-900 transition-colors outline-none focus:border-forest-800";
