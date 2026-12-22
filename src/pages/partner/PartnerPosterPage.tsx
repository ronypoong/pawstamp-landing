import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { BrandPaw } from "../../components/BrandPaw";
import { verificationStep } from "../../lib/partnerApi";
import { usePartner } from "./PartnerLayout";
import { VenueTitle } from "./VenueTitle";
import { UnlistedBanner } from "./UnlistedBanner";
import { PosterSheet, type PaperSize } from "./PosterSheet";

const PAPER_LABEL: Record<PaperSize, string> = { A4: "A4 · 입구·벽", A5: "A5 · 카운터 스탠드" };

/** 매장 QR 포스터. 화면은 미리보기, 인쇄 시 포스터 한 장만 나온다(@media print + 동적 @page). */
export function PartnerPosterPage() {
  const { venue } = usePartner();
  const [params, setParams] = useSearchParams();
  const [size, setSize] = useState<PaperSize>("A4");
  const [copied, setCopied] = useState(false);
  const welcome = params.get("welcome") === "1";

  useEffect(() => {
    document.title = "QR 포스터 — 발도장 파트너";
  }, []);

  // 인쇄 용지 크기는 @page 로만 지정 가능 → 선택값에 맞춰 스타일 주입.
  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = `@page { size: ${size}; margin: 0; }`;
    document.head.appendChild(style);
    return () => style.remove();
  }, [size]);

  if (!venue) return null;
  const verified = verificationStep(venue) === "verified";

  async function copyLink() {
    if (!venue) return;
    try {
      await navigator.clipboard.writeText(venue.checkinUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("체크인 링크", venue.checkinUrl);
    }
  }

  return (
    <div className="poster-page">
      {welcome && (
        <div className="p-banner no-print" role="status">
          <BrandPaw size={22} />
          <div>
            <b>매장 등록이 끝났어요.</b> 포스터를 출력해 입구나 카운터에 붙이면 바로 체크인을 받을 수 있어요.
          </div>
          <button type="button" className="p-banner-close" aria-label="닫기" onClick={() => setParams({}, { replace: true })}>
            ×
          </button>
        </div>
      )}

      <div className="no-print">
        <VenueTitle suffix="QR 포스터" />
        <UnlistedBanner />
      </div>
      <div className="poster-layout">
        <aside className="poster-controls no-print">
          <p className="p-sub poster-sub-first">손님이 앱으로 찍으면 펫 패스가 오늘 방문 목록에 바로 들어와요.</p>

          <div className="p-field">
            <span className="p-label">용지 크기</span>
            <div className="p-segment" role="radiogroup" aria-label="용지 크기">
              {(Object.keys(PAPER_LABEL) as PaperSize[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  role="radio"
                  aria-checked={size === s}
                  className={size === s ? "active" : undefined}
                  onClick={() => setSize(s)}
                >
                  {PAPER_LABEL[s]}
                </button>
              ))}
            </div>
          </div>

          <button type="button" className="p-btn p-btn--primary p-btn--block" onClick={() => window.print()}>
            인쇄하기
          </button>
          <p className="p-hint">인쇄 창에서 'PDF로 저장'을 고르면 파일로 받아 인쇄소에 맡길 수도 있어요.</p>

          {!verified && (
            <p className="p-hint vf-poster-note">
              사업자 인증이 끝나기 전 포스터에는 '인증 후 인쇄해 주세요' 표시가 들어가요. 인증이 끝나면 표시 없이 인쇄할 수 있어요.
            </p>
          )}
          {!venue.active && (
            <p className="p-error">이 매장은 체크인 받기가 꺼져 있어요. 내 정보에서 다시 켤 수 있어요.</p>
          )}

          <div className="poster-link">
            <span className="p-label">체크인 링크</span>
            <code>{venue.checkinUrl}</code>
            <button type="button" className="p-btn p-btn--ghost p-btn--sm" onClick={() => void copyLink()}>
              {copied ? "복사했어요" : "링크 복사"}
            </button>
          </div>
          {welcome && (
            <Link className="p-link" to="/partner/dashboard">
              방문 현황 보러 가기 ›
            </Link>
          )}
        </aside>

        <div className="poster-preview">
          <PosterSheet
            size={size}
            venueName={venue.name}
            qrValue={venue.checkinUrl}
            watermark={verified ? undefined : "인증 후 인쇄해 주세요"}
          />
        </div>
      </div>
    </div>
  );
}
