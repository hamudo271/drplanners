"use client";

import { useEffect } from "react";

/**
 * 스크롤 진입 리빌.
 *
 * 요구 조건:
 * 1. JS 실패 시 콘텐츠가 숨지 않는다 — html.js 클래스가 붙은 뒤에만 숨김 CSS 적용.
 * 2. 클라이언트 라우팅으로 갈아끼워진 페이지의 요소도 관찰한다 — MutationObserver.
 * 3. 뒤로가기 스크롤 복원 등으로 이미 뷰포트 위에 있는 요소는 즉시 표시한다
 *    (위쪽 요소는 IntersectionObserver 교차가 다시 일어나지 않기 때문).
 *
 * 덤으로, 끝없이 도는 장식 애니메이션(흐르는 글씨 · 사진 교차 · 천천히 움직이는 사진)은
 * 화면 밖에 있는 동안 멈춥니다 — 안 보이는 곳에서 그리느라 스크롤이 무거워지지 않게.
 */

/** 화면 밖에서 멈출 반복 애니메이션의 바깥 상자 */
const LOOPS = ".intro-hero, .why-track, .fit-track, .sx-ghost, .tl-item, .veil-left, .veil-soft";

/** 첫 화면의 사진 교차는 .intro-hero 밖(고정 배경)에 있어 바깥 .intro 에 표시합니다 */
const pauseTarget = (el: Element) =>
  el.classList.contains("intro-hero") ? el.closest(".intro") : el;
export function Reveal() {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("js");

    const seen = new WeakSet<Element>();
    const show = (el: Element) => el.classList.add("is-in");

    /* ── IO 미지원 브라우저: 전부 즉시 표시 ── */
    if (!("IntersectionObserver" in window)) {
      const showAll = () =>
        document.querySelectorAll("[data-reveal]").forEach(show);
      showAll();
      const mo = new MutationObserver(showAll);
      mo.observe(document.body, { childList: true, subtree: true });
      return () => mo.disconnect();
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            show(e.target);
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.08 },
    );

    const loopIo = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const t = pauseTarget(e.target);
          if (!t) continue;
          const cls = e.target.classList.contains("intro-hero") ? "hero-paused" : "is-paused";
          t.classList.toggle(cls, !e.isIntersecting);
        }
      },
      { rootMargin: "120px 0px" },
    );
    const loops = new WeakSet<Element>();
    const watchLoops = (scope: ParentNode) => {
      const add = (el: Element) => {
        if (loops.has(el)) return;
        loops.add(el);
        loopIo.observe(el);
      };
      if (scope instanceof Element && scope.matches(LOOPS)) add(scope);
      scope.querySelectorAll?.(LOOPS).forEach(add);
    };

    const track = (el: Element) => {
      if (seen.has(el)) return;
      seen.add(el);
      // 이미 뷰포트 위를 지나간 요소는 관찰해도 교차 이벤트가 오지 않음 → 즉시 표시
      if (el.getBoundingClientRect().bottom < 0) {
        show(el);
        return;
      }
      io.observe(el);
    };

    const scan = (scope: ParentNode) => {
      if (scope instanceof Element && scope.matches("[data-reveal]")) track(scope);
      scope.querySelectorAll?.("[data-reveal]").forEach(track);
      watchLoops(scope);
    };

    scan(document);

    // 라우팅·조건부 렌더로 추가되는 요소를 계속 수집
    const mo = new MutationObserver((mutations) => {
      for (const m of mutations) {
        m.addedNodes.forEach((n) => {
          if (n.nodeType === 1) scan(n as Element);
        });
      }
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      mo.disconnect();
      io.disconnect();
      loopIo.disconnect();
    };
  }, []);

  return null;
}
