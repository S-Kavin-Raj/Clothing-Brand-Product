import { Link } from "react-router-dom";
import { brandKeys, brands } from "@ds/brands";

export function ButterflyMark() {
  return (
    <svg
      className="butterfly"
      viewBox="0 0 60 50"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {[false, true].map((flip) => (
        <g
          key={String(flip)}
          transform={flip ? "translate(60 0) scale(-1 1)" : undefined}
        >
          <path d="M30 29C24 15 12 6 2 4c0 12 3 23 18 24C6 32 13 48 21 43c5-3 8-9 9-14ZM30 29Q12 22 6 10M30 29Q19 32 16 40M30 30Q31 14 25 9" />
        </g>
      ))}
    </svg>
  );
}

export function BrandLockup() {
  return (
    <div className="brand-lockup">
      {brandKeys.map((key) => {
        const isBlooms = key === "blooms";
        const top = isBlooms ? "BLOOMS" : "IYAL";
        const sub = isBlooms ? "FASHION HAVEN" : "CLOTHING";
        return (
          <Link
            key={key}
            to={`/brands/${key}`}
            className={`brand-wordmark ${key}`}
            aria-label={brands[key].name}
          >
            {isBlooms && <ButterflyMark />}
            <span className="brand-wordmark-text">
              {top}
              <small>{sub}</small>
            </span>
          </Link>
        );
      })}
    </div>
  );
}
