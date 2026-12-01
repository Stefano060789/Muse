export default function PageIllustration() {
  return <div className="muse-page-illustration" aria-hidden="true">
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src="/illustrations/v0-renaissance-landscape.webp" alt="" width="1264" height="848" decoding="async" />
    <span className="muse-illustration-seal">
      <svg viewBox="0 0 32 32" fill="none">
        <path d="M16 26V10m0 9c-7 0-9-5-8-11 6 1 10 5 8 11Zm0 3c7 0 10-5 8-11-6 1-10 6-8 11Z" />
      </svg>
    </span>
  </div>
}
