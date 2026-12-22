import { useEffect, useState } from "react";
import { BrandPaw } from "../../components/BrandPaw";
import { QrCode } from "../../components/QrCode";
import { PartnerShell } from "./PartnerLayout";
import { PosterSheet } from "./PosterSheet";

/**
 * 매장 방문용 인쇄물(/partner/kit). 운영자가 가입 전 사장님을 찾아갈 때 쓴다. 검색 노출 안 함(PartnerShell noindex).
 * - A4 소개서: 놓고 오는 한 장. QR → /partner?from=visit_flyer (콘솔 '매장 가입 출처'에 따로 집계).
 * - A5 견본: 보여주고 다시 가져오는 용도. 카운터에 두면 손님이 체크인 QR로 착각하니 놓고 오지 않는다.
 */
type Kind = "flyer" | "sample";

const SITE = "https://pawstamp.rubi-on.com";
const FLYER_QR = `${SITE}/partner?from=visit_flyer`;
const SAMPLE_QR = `${SITE}/partner?from=visit_sample`;

const KIND_LABEL: Record<Kind, string> = { flyer: "A4 사장님 소개서", sample: "A5 견본 스탠드" };
const KIND_HINT: Record<Kind, string> = {
  flyer: "사장님께 놓고 오는 한 장이에요. 손글씨 칸에 이름을 적어 드리면 나중에 기억하기 쉬워요.",
  sample: "가입하면 받는 카운터 스탠드를 보여주는 견본이에요. 손님이 체크인 QR로 착각할 수 있으니 매장에 두고 오지 마세요.",
};

const VALUES = [
  { title: "수첩 대신 화면으로", body: "손님이 QR을 찍으면 반려견 이름·사진·접종 날짜가 바로 떠요." },
  { title: "단골이 저절로 보여요", body: "몇 번째 방문인지, 붐비는 요일·시간대가 쌓여요." },
  { title: "앱에서 우리 매장 소개", body: "사업자 인증을 마치면 앱 나들이 장소에 '펫 패스 체크인 매장'으로 표시돼요." },
];

const STEPS = [
  { title: "이메일로 가입", body: "비밀번호 없이 메일로 받은 코드만" },
  { title: "카운터에 스탠드 두기", body: "우리 매장 QR 포스터를 바로 인쇄해요" },
  { title: "손님이 찍으면 끝", body: "앱이 없는 손님은 설치 안내가 나와요" },
];

const CHIPS = ["가입·사용 무료", "사장님은 설치할 것 없음", "보호자 연락처는 안 보여요"];

export function PartnerKitPage() {
  const [kind, setKind] = useState<Kind>("flyer");
  const [gray, setGray] = useState(false);
  const qr = kind === "flyer" ? FLYER_QR : SAMPLE_QR;

  useEffect(() => {
    const prev = document.title;
    document.title = "매장 방문 자료 — 발도장 파트너";
    return () => {
      document.title = prev;
    };
  }, []);

  // 인쇄 용지 크기는 @page 로만 지정 가능 → 고른 자료에 맞춰 주입.
  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = `@page { size: ${kind === "flyer" ? "A4" : "A5"}; margin: 0; }`;
    document.head.appendChild(style);
    return () => style.remove();
  }, [kind]);

  return (
    <PartnerShell>
      <main className="p-main">
        <div className="poster-page">
          <div className="poster-layout">
            <aside className="poster-controls no-print">
              <h1 className="p-title">매장 방문 자료</h1>
              <p className="p-sub poster-sub-first">가입 전 사장님을 찾아갈 때 들고 가는 인쇄물이에요.</p>

              <div className="p-field">
                <span className="p-label">자료</span>
                <div className="p-segment" role="radiogroup" aria-label="인쇄할 자료">
                  {(Object.keys(KIND_LABEL) as Kind[]).map((k) => (
                    <button
                      key={k}
                      type="button"
                      role="radio"
                      aria-checked={kind === k}
                      className={kind === k ? "active" : undefined}
                      onClick={() => setKind(k)}
                    >
                      {KIND_LABEL[k]}
                    </button>
                  ))}
                </div>
                <p className="p-hint">{KIND_HINT[kind]}</p>
              </div>

              <label className="kit-gray">
                <input type="checkbox" checked={gray} onChange={(e) => setGray(e.target.checked)} />
                흑백으로 미리보기
              </label>

              <button type="button" className="p-btn p-btn--primary p-btn--block" onClick={() => window.print()}>
                인쇄하기
              </button>
              <p className="p-hint">흑백 프린터도 괜찮아요. 인쇄 창에서 '배경 그래픽'을 켜 주세요.</p>

              <div className="poster-link">
                <span className="p-label">QR이 여는 주소</span>
                <code>{qr}</code>
              </div>
            </aside>

            <div className={`poster-preview${gray ? " kit-gray-preview" : ""}`}>
              {kind === "flyer" ? (
                <Flyer />
              ) : (
                <PosterSheet
                  size="A5"
                  venueName="우리 매장 이름"
                  blankVenue
                  qrValue={SAMPLE_QR}
                  className="poster-sheet--sample"
                  label="A5 견본 스탠드 미리보기"
                />
              )}
            </div>
          </div>
        </div>
      </main>
    </PartnerShell>
  );
}

/** A4 사장님 소개서. 읽고 나서 찍는 물건이라 왼쪽 정렬, QR은 맨 아래 오른쪽에 하나만. */
function Flyer() {
  return (
    <article className="poster-sheet poster-sheet--a4 kit-flyer" aria-label="A4 사장님 소개서 미리보기">
      <div className="kit-inner">
        <header className="kit-top">
          <span className="kit-brand">
            <BrandPaw size={40} className="kit-seal" />
            발도장 파트너
          </span>
          <span className="kit-top-note">사장님께 드리는 안내</span>
        </header>

        <section className="kit-hero">
          <p className="kit-eyebrow">애견동반 카페·애견카페·미용실 사장님께 · 무료</p>
          <h2 className="kit-headline">
            손님 반려견 접종 기록,
            <br />
            <em>수첩 대신</em> 화면으로 보세요
          </h2>
          <p className="kit-lead">
            입구에 QR을 붙이면, 손님이 찍는 순간 반려견 이름·사진·접종 날짜가 사장님 화면에 떠요. 방문 기록과 단골은 저절로
            쌓여요.
          </p>
          <ul className="kit-chips">
            {CHIPS.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </section>

        <section className="kit-mid">
          <ol className="kit-values">
            {VALUES.map((v, i) => (
              <li key={v.title}>
                <span className="kit-value-no">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h3>{v.title}</h3>
                  <p>{v.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <FlyerPreview />
        </section>

        <section className="kit-how">
          <figure className="kit-thumb">
            <PosterSheet size="A5" venueName="우리 매장 이름" blankVenue className="poster-sheet--thumb" label="카운터 스탠드 축소 그림" />
            <figcaption>받게 될 스탠드</figcaption>
          </figure>
          <div>
            <h3 className="kit-h3">사용법은 3단계</h3>
            <ol className="kit-steps">
              {STEPS.map((s, i) => (
                <li key={s.title}>
                  <b>{i + 1}</b>
                  <p>
                    <strong>{s.title}</strong>
                    <span>{s.body}</span>
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="kit-cta">
          <div className="kit-cta-text">
            <h3>이메일만 있으면 오늘 시작할 수 있어요</h3>
            <p>휴대폰 카메라로 오른쪽 QR을 찍으면 가입 안내가 열려요.</p>
            <p className="kit-url">pawstamp.rubi-on.com/partner</p>
            <p className="kit-contact">궁금한 점 pawstamp@rubi-on.com</p>
            <p className="kit-handwrite">
              오늘 찾아뵌 사람 <span aria-hidden />
            </p>
          </div>
          <div className="kit-qr">
            <QrCode value={FLYER_QR} size="100%" label="발도장 파트너 가입 안내 QR" />
          </div>
        </section>

        <p className="kit-legal">
          <b>공식 증명서를 대신하지 않아요.</b> 펫 패스는 보호자가 앱에 기록한 접종 정보를 보여주는 확인 보조 도구예요.
        </p>
      </div>
    </article>
  );
}

/** 사장님 화면 예시(정적). 흑백에서도 읽히도록 뱃지는 테두리+글자로 구분. */
function FlyerPreview() {
  const rows = [
    { name: "보리", breed: "웰시코기", meta: "14:32 · 첫 방문", label: "접종 유효", tone: "valid" },
    { name: "초코", breed: "푸들", meta: "14:05 · 12번째 방문", label: "접종 유효", tone: "valid" },
    { name: "콩이", breed: "말티즈", meta: "13:48 · 3번째 방문", label: "곧 만료", tone: "expiring" },
  ];
  return (
    <figure className="kit-preview">
      <div className="kit-preview-head">오늘 체크인</div>
      <ul>
        {rows.map((r) => (
          <li key={r.name}>
            <span className="kit-preview-avatar" aria-hidden>
              {r.name.charAt(0)}
            </span>
            <span className="kit-preview-main">
              <strong>
                {r.name} <small>{r.breed}</small>
              </strong>
              <span>{r.meta}</span>
            </span>
            <span className={`kit-badge kit-badge--${r.tone}`}>{r.label}</span>
          </li>
        ))}
      </ul>
      <figcaption>예시 화면이에요</figcaption>
    </figure>
  );
}
