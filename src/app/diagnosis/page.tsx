import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "무료 병원 진단",
  description: "5가지 항목으로 지금 병원의 위치를 진단합니다. 브랜드·검색·콘텐츠·광고·AI 검색, 약 3분. 담당 플래너가 직접 읽고 회신드립니다.",
  path: "/diagnosis",
});

import Link from "next/link";
import { DiagnosisFlow } from "@/components/templates/DiagnosisFlow";
import { Section, Container, H2 } from "@/components/ui";
import { DIAGNOSIS } from "@/content/home";
import { DIAGNOSIS_QUESTIONS } from "@/content/diagnosis";

/**
 * 무료 병원 진단.
 *
 * 전 사이트의 CTA가 여기로 모입니다. 그래서 이 페이지는 브로슈어가 아니라
 * **폼이 첫 화면**입니다 — 도착하자마자 1번 문항이 보이고, 왜 진단부터인지·
 * 무엇을 보는지는 그 아래에서 설명합니다. 누른 사람이 이미 하기로 한 일을
 * 네 섹션 뒤로 미루지 않습니다.
 */

/** 폼 옆에 두는 세 가지 사실 — 시작을 망설이게 하는 질문에 미리 답합니다 */
const FACTS = [
  { k: "순서", v: `${DIAGNOSIS_QUESTIONS.length}문항 → 1차 요약 → 회신 정보 · 약 3분` },
  { k: "비용", v: "없음" },
  { k: "회신", v: "담당 플래너가 직접 읽고 영업일 1일 내" },
];

/** 진단 항목별 왜 보는지 */
const AREAS = [
  {
    area: "브랜드 진단",
    why: "환자가 우리 병원을 어떤 병원으로 기억하는지. 한 문장으로 답할 수 없다면, 모든 채널이 제각각 말하고 있을 가능성이 큽니다.",
  },
  {
    area: "검색 진단",
    why: "지역명과 진료과목으로 검색했을 때의 실제 위치. 환자가 병원을 찾는 첫 관문이 어디서 막혀 있는지 봅니다.",
  },
  {
    area: "콘텐츠 진단",
    why: "채널이 살아 있는지, 멈춰 있는지. 방치된 채널은 없는 것보다 신뢰를 더 깎습니다.",
  },
  {
    area: "광고 진단",
    why: "광고비가 예약 몇 건으로 돌아오는지 아는지. 이 답이 없으면 계기판 없이 속도를 올리는 것과 같습니다.",
  },
  {
    area: "AI 검색 진단",
    why: "AI에게 지역 병원을 물었을 때 언급되는지. 검색 행동이 옮겨가는 만큼 미리 확인해둘 항목입니다.",
  },
];

const STEPS = [
  { t: "5개 문항 응답", d: "각 영역당 한 문항. 고민 없이 지금 상태에 가까운 답을 고르시면 됩니다." },
  { t: "1차 요약 확인 · 회신 정보", d: "응답으로 본 요약을 먼저 보여드립니다. 결과를 받으실 병원명과 전화번호 또는 이메일 하나만 남겨주세요." },
  { t: "담당 플래너 검토", d: "자동 점수만 보내지 않습니다. 답변을 사람이 읽고 해석합니다." },
  { t: "결과 회신", d: "영업일 기준 1일 내에 지금 위치와 우선순위를 정리해 연락드립니다." },
];

const FAQ = [
  {
    q: "진단만 받아봐도 되나요?",
    a: "네. 진단 후 계약으로 이어져야 할 의무는 없습니다. 결과만 참고하시고 직접 개선하셔도 됩니다.",
  },
  {
    q: "비용이 드나요?",
    a: "진단과 결과 회신까지는 비용이 없습니다.",
  },
  {
    q: "정확한 답을 모르겠는 문항이 있습니다.",
    a: "‘확인해본 적 없다’ 같은 답도 그 자체로 중요한 신호입니다. 모르는 항목이 어디인지가 우선순위를 정하는 근거가 됩니다.",
  },
  {
    q: `총 ${DIAGNOSIS_QUESTIONS.length}문항이 전부인가요?`,
    a: `네, ${DIAGNOSIS_QUESTIONS.length}문항과 회신 정보(병원명, 전화번호나 이메일 중 하나)가 전부입니다. 더 깊은 내용은 담당 플래너가 연락드릴 때 여쭙습니다.`,
  },
];

export default function Page() {
  return (
    <>
      {/* ── 첫 화면: 제목 + 폼. 사진 히어로 없음 ── */}
      <section className="diagnosis-top">
        <Container>
          <div className="diagnosis-top-grid">
            <div className="diagnosis-intro" data-reveal>
              <p className="label label-ko">{DIAGNOSIS.sub}</p>
              <h1 className="diagnosis-title">
                {DIAGNOSIS.title.map((l) => (
                  <span key={l} className="block">
                    {l}
                  </span>
                ))}
              </h1>
              <p className="prose-ko diagnosis-lead">{DIAGNOSIS.body}</p>

              <dl className="diagnosis-facts">
                {FACTS.map((f) => (
                  <div key={f.k}>
                    <dt className="label label-ko">{f.k}</dt>
                    <dd>{f.v}</dd>
                  </div>
                ))}
              </dl>

              <Link href="/#report-sample" className="diagnosis-sample">
                진단 리포트 샘플 먼저 보기 <span aria-hidden="true">→</span>
              </Link>

              <p className="diagnosis-note">
                진단 결과는 상담을 위한 참고 자료이며, 의학적 진단이나 치료 효과를
                보장하지 않습니다. 입력하신 정보는 상담 목적 외에 사용하지 않습니다.
              </p>
            </div>

            <div data-reveal style={{ "--reveal-delay": "120ms" } as React.CSSProperties}>
              <DiagnosisFlow />
            </div>
          </div>
        </Container>
      </section>

      {/* 01 — 무엇을 보는가 */}
      <Section en="What We Check" tone="paper">
        <H2>5가지를 봅니다</H2>
        <ol className="sx-cards sx-cards--3 is-light">
          {AREAS.map((a, i) => (
            <li
              key={a.area}
              className="sx-card"
              data-reveal
              style={{ "--reveal-delay": `${(i % 3) * 90}ms` } as React.CSSProperties}
            >
              <span className="sx-card-no tnum">{String(i + 1).padStart(2, "0")}</span>
              <p className="sx-card-title">{a.area}</p>
              <p className="sx-card-body">{a.why}</p>
            </li>
          ))}
          <li className="sx-card is-dark">
            <p className="sx-chip-label">왜 진단부터인가</p>
            <p className="sx-card-title">처방보다 진단이 먼저입니다.</p>
            <p className="sx-card-body">
              유입이 없는 병원과, 유입은 있는데 예약으로 이어지지 않는 병원은 처방이
              완전히 다릅니다. 어디가 막혀 있는지 모르는 채로 실행이 빨라지면, 틀린
              곳에 더 빨리 도착할 뿐입니다.
            </p>
          </li>
        </ol>
      </Section>

      {/* 02 — 진행 순서 */}
      <Section en="How It Works">
        <H2>어떻게 진행되나요</H2>
        <ol className="sx-steps">
          {STEPS.map((s, i) => (
            <li
              key={s.t}
              className="sx-step"
              data-reveal
              style={{ "--reveal-delay": `${i * 100}ms` } as React.CSSProperties}
            >
              <div className="sx-step-top">
                <span className="sx-step-no tnum">STEP {String(i + 1).padStart(2, "0")}</span>
              </div>
              <p className="sx-card-title">{s.t}</p>
              <p className="sx-card-body">{s.d}</p>
            </li>
          ))}
        </ol>
      </Section>

      {/* 03 — 시작 전 궁금증 */}
      <Section en="Before You Start" tone="paper">
        <H2>시작 전에 궁금하실 것</H2>
        <div className="sx-faq is-left">
          {FAQ.map((f, i) => (
            <details key={f.q} open={i === 0} className="faqx-item">
              <summary className="faqx-q">
                <span className="faqx-no tnum" aria-hidden="true">
                  Q
                </span>
                <span className="faqx-q-text">{f.q}</span>
                <span className="label faqx-plus" aria-hidden="true">
                  +
                </span>
              </summary>
              <p className="faqx-a">{f.a}</p>
            </details>
          ))}
        </div>
        <div className="mt-12">
          <a href="#form" className="editorial-link">
            위로 올라가 진단 시작하기 <span aria-hidden="true">→</span>
          </a>
        </div>
      </Section>
    </>
  );
}
