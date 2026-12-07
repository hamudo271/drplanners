import { z } from "zod";

/** 관심 솔루션 — nav.ts의 대분류와 맞춥니다 */
export const INTERESTS = [
  "브랜딩",
  "마케팅",
  "메디컬 AI",
  "DRP 시그니처",
  "기타",
] as const;

/** 국내 유선·휴대폰 번호 (하이픈 유무 무관) */
const PHONE = /^0\d{1,2}-?\d{3,4}-?\d{4}$/;

/* 회신 수단 — 전화나 이메일 중 하나만 있으면 됩니다. 적었다면 형식은 맞아야 합니다 */
const phoneField = z
  .string()
  .trim()
  .refine((v) => v === "" || PHONE.test(v.replace(/\s/g, "")), {
    message: "연락처 형식을 확인해주세요. (예: 010-1234-5678)",
  });

const emailField = z
  .string()
  .trim()
  .refine((v) => v === "" || z.email().safeParse(v).success, {
    message: "이메일 형식을 확인해주세요.",
  });

const optionalText = (max: number) => z.string().trim().max(max).default("");

/**
 * 둘 다 비었을 때 — 연락처 칸 아래에 알립니다.
 * when: 다른 칸에 오류가 있어도 함께 검사해 한 번에 모두 보여줍니다.
 */
const hasReply = (d: { phone: string; email: string }) => Boolean(d.phone || d.email);
const NEED_REPLY = {
  path: ["phone"],
  message: "회신받으실 전화번호나 이메일 중 하나를 남겨주세요.",
  when: (p: z.core.ParsePayload) => typeof p.value === "object" && p.value !== null,
};

const consentField = z.literal("on", { error: "개인정보 수집·이용에 동의해주세요." });

/**
 * 직접 문의 — 병원명과 회신 수단 하나로 시작할 수 있게 둡니다.
 * 나머지(진료과목 · 담당자 · 문의 내용)는 적어주시면 좋지만 없어도 접수됩니다.
 */
export const contactSchema = z
  .object({
    clinic: z.string().trim().min(1, "병원명을 입력해주세요.").max(100),
    department: optionalText(100),
    name: optionalText(50),
    title: optionalText(50),
    phone: phoneField,
    email: emailField,
    interests: z.array(z.enum(INTERESTS)).default([]),
    message: z.string().trim().max(5000, "문의 내용이 너무 깁니다. (최대 5000자)").default(""),
    consent: consentField,
  })
  .refine(hasReply, NEED_REPLY);

export type ContactInput = z.infer<typeof contactSchema>;

/** 서버 액션 반환 형태 */
export type ContactState = {
  status: "idle" | "success" | "error";
  message?: string;
  /** 필드명 → 에러 메시지 배열 */
  errors?: Record<string, string[]>;
  /**
   * 제출된 값 되돌려주기.
   * React 19는 액션 완료 후 폼을 초기화하므로, 검증 실패 시
   * 입력값이 날아가지 않도록 defaultValue로 다시 채웁니다.
   */
  values?: { text: Record<string, string>; interests: string[] };
};

export const CONTACT_INITIAL: ContactState = { status: "idle" };

/** FormData → 검증. 폼 필드명과 스키마 키를 한 곳에서 매핑합니다. */
export function parseContactForm(formData: FormData) {
  return contactSchema.safeParse({
    clinic: formData.get("clinic") ?? "",
    department: formData.get("department") ?? "",
    name: formData.get("name") ?? "",
    title: formData.get("title") ?? "",
    phone: formData.get("phone") ?? "",
    email: formData.get("email") ?? "",
    interests: formData.getAll("interests"),
    message: formData.get("message") ?? "",
    consent: formData.get("consent") ?? "",
  });
}


/* ═══════════════════════════════════════════════════════════
   무료 병원 진단 (/diagnosis)
   전 사이트 CTA가 여기 하나로 모이므로, 실제로 접수되어야 합니다.
   문의 폼과 스키마를 나눠두되 메일 발송 경로는 공유합니다.
   ═══════════════════════════════════════════════════════════ */

/** "브랜드|대략적인 방향은 있다" 형태로 넘어옵니다 */
const answerField = z
  .string()
  .trim()
  .max(200)
  .refine((v) => v.includes("|"), { message: "진단 응답 형식이 올바르지 않습니다." });

/** 무료 진단 — 병원명과 회신 수단 하나. 진료과목 · 담당자명은 선택입니다 */
export const diagnosisSchema = z
  .object({
    clinic: z.string().trim().min(1, "병원명을 입력해주세요.").max(100),
    department: optionalText(100),
    name: optionalText(50),
    phone: phoneField,
    email: emailField,
    answers: z.array(answerField).min(1, "진단 문항에 응답해주세요.").max(10),
    consent: consentField,
  })
  .refine(hasReply, NEED_REPLY);

export type DiagnosisInput = z.infer<typeof diagnosisSchema>;

export function parseDiagnosisForm(formData: FormData) {
  return diagnosisSchema.safeParse({
    clinic: formData.get("clinic") ?? "",
    department: formData.get("department") ?? "",
    name: formData.get("name") ?? "",
    phone: formData.get("phone") ?? "",
    email: formData.get("email") ?? "",
    answers: formData.getAll("answers"),
    consent: formData.get("consent") ?? "",
  });
}
