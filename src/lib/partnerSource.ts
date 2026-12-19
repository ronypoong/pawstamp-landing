/**
 * 사장님(매장 계정) 가입 출처. 페이지를 처음 열 때(풀 로드) 어디서 왔는지 기억해 두었다가,
 * 이메일 인증으로 새 계정이 만들어질 때 서버에 함께 보낸다(서버 signup_sources, 콘솔 퍼널에서 집계).
 *
 * 우선순위: ?from= / ?utm_source= (명시값, 기존 값을 덮어씀) > 들어온 경로(/blog, /i/pass) > 리퍼러 분류.
 * 명시값이 아니면 처음 들어온 출처(first touch)를 30일 유지한다. 저장소가 막히면 조용히 "direct".
 */
const KEY = "pawstamp.partnerFrom";
const TTL_MS = 30 * 24 * 60 * 60 * 1000;
const VALUE_RE = /^[a-z0-9_]{1,40}$/;

interface Stored {
  v: string;
  at: number;
}

function clean(raw: string | null | undefined): string | null {
  const v = (raw ?? "").trim().toLowerCase().replace(/[-.\s]+/g, "_");
  return VALUE_RE.test(v) ? v : null;
}

function fromReferrer(referrer: string, ownHost: string): string | null {
  let host = "";
  try {
    host = new URL(referrer).hostname.toLowerCase();
  } catch {
    return null;
  }
  if (!host || host === ownHost) return null;
  if (/(^|\.)(instagram|facebook)\.com$/.test(host)) return "instagram";
  if (/(^|\.)(naver\.com|daum\.net|bing\.com)$/.test(host) || /(^|\.)google\./.test(host)) return "search";
  return "referral";
}

function read(): Stored | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Stored;
    if (!parsed?.v || !VALUE_RE.test(parsed.v) || Date.now() - parsed.at > TTL_MS) return null;
    return parsed;
  } catch {
    return null;
  }
}

function write(v: string) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ v, at: Date.now() } satisfies Stored));
  } catch {
    // 사생활 보호 모드 등: 측정만 빠진다.
  }
}

/** 앱 시작(풀 로드) 때 한 번 호출. */
export function capturePartnerSource(loc: Location = window.location, referrer: string = document.referrer) {
  const params = new URLSearchParams(loc.search);
  const explicit = clean(params.get("from")) ?? clean(params.get("utm_source"));
  if (explicit) {
    write(explicit);
    return;
  }
  if (read()) return;
  const path = loc.pathname;
  const inferred = path.startsWith("/blog")
    ? "blog"
    : path.startsWith("/i/pass")
      ? "pet_pass"
      : fromReferrer(referrer, loc.hostname.toLowerCase());
  if (inferred) write(inferred);
}

/** 새 계정 인증 요청에 실을 값. 기록이 없으면 직접 방문. */
export function partnerSignupFrom(): string {
  return read()?.v ?? "direct";
}
