import { BrandPaw } from "../../components/BrandPaw";
import { QrCode } from "../../components/QrCode";

export type PaperSize = "A4" | "A5";

interface Props {
  size: PaperSize;
  /** 매장 이름. 견본에선 "우리 매장 이름" 같은 빈칸 문구. */
  venueName: string;
  /** QR이 가리킬 주소. 없으면 QR 자리표시(점선 사각형)만 그린다 — 축소 그림처럼 실제로 찍히면 안 될 때. */
  qrValue?: string;
  /** 대각선 워터마크 문구(인증 전·견본). */
  watermark?: string;
  /** 매장명을 빈칸처럼(점선 밑줄) 보이게. */
  blankVenue?: boolean;
  className?: string;
  label?: string;
}

/**
 * 매장 체크인 포스터 한 장. 실제 포스터(/partner/poster)·견본 스탠드·소개서 속 축소 그림이 모두 이걸 써서
 * 디자인이 어긋나지 않게 한다. 크기는 용지 폭 기준 cqw라 감싸는 상자 폭대로 비율 그대로 줄어든다.
 */
export function PosterSheet({ size, venueName, qrValue, watermark, blankVenue, className, label }: Props) {
  const classes = ["poster-sheet", `poster-sheet--${size.toLowerCase()}`, watermark ? "is-unverified" : "", className ?? ""]
    .filter(Boolean)
    .join(" ");
  return (
    <article className={classes} aria-label={label ?? `${size} 포스터 미리보기`}>
      {watermark && (
        <div className="poster-watermark" aria-label={watermark}>
          <span>{watermark}</span>
        </div>
      )}
      <div className="poster-inner">
        <header className="poster-top">
          <BrandPaw size={40} className="poster-seal" />
          <span>발도장 펫 패스 체크인</span>
        </header>
        <p className={`poster-venue${blankVenue ? " poster-venue--blank" : ""}`}>{venueName}</p>
        <h2 className="poster-headline">
          휴대폰 카메라로 찍고
          <br />
          <em>방문 도장</em> 받기
        </h2>
        <div className="poster-qr">
          {qrValue ? (
            <QrCode value={qrValue} size="100%" label={`${venueName} 체크인 QR`} />
          ) : (
            <div className="poster-qr-placeholder" aria-hidden>
              <span>QR</span>
            </div>
          )}
        </div>
        <ol className="poster-steps">
          <li>
            <b>1</b>카메라로 찍기
          </li>
          <li>
            <b>2</b>반려견 고르기
          </li>
          <li>
            <b>3</b>도장 받기
          </li>
        </ol>
        <p className="poster-sub">앱이 없어도 괜찮아요. 찍으면 설치 안내가 나와요.</p>
        <p className="poster-legal">
          펫 패스는 보호자가 앱에 기록한 접종 정보를 보여주는 확인 보조 도구예요. 공식 증명서를 대신하지 않아요.
        </p>
      </div>
    </article>
  );
}
