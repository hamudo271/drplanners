import {
  HomeIntro,
  ReportSample,
  Fit,
  Bottleneck,
  Solutions,
  Plan,
  Evidence,
  Insight,
  Faq,
  ClosingCta,
} from "@/components/sections/home";

/**
 * 메인. 순서가 곧 설득의 순서입니다.
 *
 *   첫 화면(원장님의 문제 + 진단 버튼) → 원인 재정의(Why, 화면 고정 연출)
 *   → 진단 리포트 샘플(무엇을 받는지) → 대상 확인 → 어디가 막혔나 → 무엇을 맡나
 *   → 일하는 순서 → 지키는 것 → 인사이트 → 묻기 전에 → 행동
 *
 * 계약 조건 · 거절 조건은 앞에 두지 않습니다 — 무엇을 받는지 보여준 뒤
 * 묻기 전에(FAQ)와 /insight/faq 에서 확인하게 둡니다.
 *
 * 전 화면이 더가든피부과 메인의 어휘(괄호 라벨, 양옆 세로선, 어두운 판과
 * 크림 판의 교대)를 따릅니다.
 * CTA는 상단(히어로) · 리포트 샘플 · 중단(병목) · 하단(마지막)에 나옵니다.
 * 목적지는 전부 /diagnosis 하나입니다.
 */
/** 메인의 인사이트 카드가 관리자에서 올린 새 글을 따라오도록 1분마다 다시 그립니다 */
export const revalidate = 60;

export default function HomePage() {
  return (
    <div className="home-page">
      <HomeIntro />
      <ReportSample />
      <Fit />
      <Bottleneck />
      <Solutions />
      <Plan />
      <Evidence />
      <Insight />
      <Faq />
      <ClosingCta />
    </div>
  );
}
