// 비회원 웹 CTA 클릭 로그(유입 측정). 링크 이동이 요청을 끊지 않도록 sendBeacon(본문 없음, 쿼리로 값 전달)으로 보낸다.
// 서버는 화면·목적지·기기 OS 만 저장한다(토큰·개인정보 없음).
import { APP_STORE_URL, GOOGLE_PLAY_URL, detectStoreTarget } from "./storeTarget";

const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? "https://paw.rubi-on.com/api/v1";

export type WebCtaSource = "PASS_ENTRY" | "PASS_GROOMING" | "PASS_CARE" | "PASS_CLOSED";
export type WebCtaTarget = "APP_INSTALL" | "PARTNER";

export function trackCtaClick(source: WebCtaSource, target: WebCtaTarget): void {
  // 로컬 개발(?mock=)에서 운영 통계를 더럽히지 않게 보내지 않는다.
  if (import.meta.env.DEV) {
    console.info("[web-cta]", source, target);
    return;
  }
  const url = `${API_BASE_URL}/public/web-cta-clicks?source=${source}&target=${target}`;
  try {
    if (navigator.sendBeacon?.(url)) return;
  } catch {
    /* 아래 fetch 로 */
  }
  fetch(url, { method: "POST", keepalive: true, mode: "no-cors" }).catch(() => {});
}

/** 기기 OS 에 맞는 스토어. Play 는 설치 유입 출처(utm)를 붙인다. 데스크톱은 홈(두 스토어 안내). */
export function appInstallUrl(utmContent: string): string {
  const target = detectStoreTarget();
  if (target === "ios") return APP_STORE_URL;
  if (target === "android") {
    return `${GOOGLE_PLAY_URL}&referrer=${encodeURIComponent(`utm_source=pet_pass&utm_content=${utmContent}`)}`;
  }
  return "/";
}
