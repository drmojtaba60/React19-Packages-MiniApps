import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
export function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current;
    el?.showModal();
    return () => el?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="modal"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-inner">
        <div className="modal-heading">
          <h2>{title}</h2>
          <button
            type="button"
            className="icon-button"
            onClick={onClose}
            aria-label="بستن"
          >
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
export function Stat({
  tone,
  icon,
  label,
  value,
  note,
}: {
  tone: string;
  icon: ReactNode;
  label: string;
  value: string;
  note: string;
}) {
  return (
    <article className="stat">
      <span className={`stat-icon ${tone}`}>{icon}</span>
      <div className="stat-copy">
        <span>{label}</span>
        <div>
          <strong>{value}</strong>
          <small>{note}</small>
        </div>
      </div>
    </article>
  );
}
export function HeroArt() {
  return (
    <svg
      className="hero-art"
      viewBox="0 0 455 195"
      aria-hidden="true"
      fill="none"
    >
      <defs>
        <linearGradient
          id="hero-body"
          x1="130"
          y1="27"
          x2="300"
          y2="154"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#fff" />
          <stop offset="1" stopColor="#eee9ff" />
        </linearGradient>
        <linearGradient
          id="hero-top"
          x1="188"
          y1="29"
          x2="290"
          y2="87"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#b99bfa" />
          <stop offset="1" stopColor="#8a55e0" />
        </linearGradient>
        <linearGradient
          id="hero-check"
          x1="283"
          y1="102"
          x2="353"
          y2="173"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#b58df9" />
          <stop offset="1" stopColor="#8051dc" />
        </linearGradient>
        <filter
          id="hero-shadow"
          x="75"
          y="0"
          width="345"
          height="260"
          filterUnits="userSpaceOnUse"
        >
          <feDropShadow
            dx="0"
            dy="12"
            stdDeviation="12"
            floodColor="#895acd"
            floodOpacity=".23"
          />
        </filter>
      </defs>
      <ellipse
        cx="237"
        cy="103"
        rx="169"
        ry="61"
        transform="rotate(-13 237 103)"
        stroke="#c4a6f1"
        strokeOpacity=".53"
        strokeDasharray="4 6"
      />
      <ellipse
        cx="231"
        cy="103"
        rx="157"
        ry="69"
        transform="rotate(11 231 103)"
        stroke="#d5bdf9"
        strokeOpacity=".57"
      />
      <circle cx="89" cy="135" r="4" fill="#b28df0" />
      <circle cx="373" cy="51" r="4" fill="#ae8aeb" />
      <circle cx="335" cy="25" r="3" fill="#c3a6f2" />
      <circle cx="116" cy="60" r="3" fill="#fff" />
      <path
        d="M102 79q1 12 13 14-12 1-13 13-2-12-14-13 12-2 14-14Z"
        fill="#fff"
      />
      <path
        d="M370 97q1 10 11 11-10 1-11 11-1-10-11-11 10-1 11-11Z"
        fill="#fff"
      />
      <path d="M139 143q1 8 9 9-8 1-9 9-1-8-9-9 8-1 9-9Z" fill="#bc9af8" />
      <g transform="rotate(-12 230 98)" filter="url(#hero-shadow)">
        <rect x="151" y="42" width="151" height="114" rx="18" fill="#c7aff3" />
        <rect
          x="145"
          y="36"
          width="151"
          height="114"
          rx="18"
          fill="url(#hero-body)"
        />
        <path
          d="M145 54a18 18 0 0 1 18-18h115a18 18 0 0 1 18 18v20H145V54Z"
          fill="url(#hero-top)"
        />
        <path
          d="M181 31v20m77-20v20"
          stroke="#8553d4"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d="M179 29v19m77-19v19"
          stroke="#f8f1ff"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <g fill="#ddd0f7">
          <rect x="166" y="85" width="21" height="14" rx="4" />
          <rect x="196" y="85" width="21" height="14" rx="4" />
          <rect x="226" y="85" width="21" height="14" rx="4" />
          <rect x="256" y="85" width="21" height="14" rx="4" />
          <rect x="166" y="108" width="21" height="14" rx="4" />
          <rect x="196" y="108" width="21" height="14" rx="4" />
          <rect x="256" y="108" width="21" height="14" rx="4" />
        </g>
        <rect x="225" y="107" width="22" height="16" rx="5" fill="#a475ed" />
        <path
          d="m232 115 3 3 5-6"
          stroke="white"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <g filter="url(#hero-shadow)">
        <circle cx="305" cy="130" r="31" fill="#ac85ea" />
        <circle
          cx="303"
          cy="126"
          r="31"
          fill="url(#hero-check)"
          stroke="#cfb5ff"
          strokeWidth="2"
        />
        <path
          d="m290 126 9 9 17-19"
          stroke="white"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}
