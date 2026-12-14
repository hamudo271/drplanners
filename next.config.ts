import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    /* 기본값의 3840px 단계를 뺐습니다 — 1440px 화면의 2배 밀도에서도 2560px이면 충분하고,
       배경 사진은 어두운 막 아래에 깔려 그 이상은 눈에 띄지 않습니다. */
    deviceSizes: [640, 750, 828, 1080, 1200, 1600, 1920, 2560],
    /* 60은 어두운 막 아래 깔리는 첫 화면 배경 전용 — 눈으로 차이가 안 나고 용량은 줄어듭니다 */
    qualities: [60, 75],
  },
  async redirects() {
    return [
      // Railway 기본 도메인으로 들어온 요청은 커스텀 도메인으로 보냅니다 (중복 콘텐츠 방지)
      {
        source: "/:path*",
        has: [{ type: "host", value: "drplanners-production-e227.up.railway.app" }],
        destination: "https://dr-planners.com/:path*",
        permanent: true,
      },

      /* 짐작하기 쉬운 짧은 주소들 — 메뉴에서 링크하지는 않지만,
         직접 입력하거나 외부에서 잘못 걸어놨을 때 404 대신 제자리로 보냅니다. */
      { source: "/company", destination: "/about", permanent: true },
      // 회사소개 페이지는 없앴습니다 — 검색엔진·외부 링크로 들어온 사람은 닥터플래너스 소개로
      { source: "/about/company", destination: "/about", permanent: true },
      { source: "/ai", destination: "/medical-ai", permanent: true },
      { source: "/faq", destination: "/insight/faq", permanent: true },
      { source: "/blog", destination: "/insight/blog", permanent: true },
      { source: "/column", destination: "/insight/column", permanent: true },
      { source: "/notice", destination: "/insight/notice", permanent: true },
      { source: "/about/philosophy/", destination: "/about/philosophy", permanent: true },
    ];
  },
};

export default nextConfig;
