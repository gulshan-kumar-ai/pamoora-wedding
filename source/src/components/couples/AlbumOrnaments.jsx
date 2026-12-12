/** Gold filigree for a corner of a frame or an album page: a scrolled bracket with a small red jewel. */
export function Filigree({ className = '' }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <path d="M3 30 C3 14 14 3 30 3" fill="none" stroke="#86672A" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M9 34 C9 19 19 9 34 9" fill="none" stroke="#B89552" strokeWidth="0.9" strokeLinecap="round" />
      <path d="M30 3 C36 3 40 6 40 10 C40 13 37 14.5 35 13 C33.5 11.8 34.5 9.4 36.5 10" fill="none" stroke="#86672A" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M3 30 C3 36 6 40 10 40 C13 40 14.5 37 13 35 C11.8 33.5 9.4 34.5 10 36.5" fill="none" stroke="#86672A" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M14 14 C17 9 22 8 25 10 C21 11 17 13 14 14 Z M14 14 C9 17 8 22 10 25 C11 21 13 17 14 14 Z" fill="#B89552" />
      <path d="M8.6 2.6 L14.6 8.6 L8.6 14.6 L2.6 8.6 Z" fill="#B89552" stroke="#86672A" strokeWidth="0.6" />
      <circle cx="8.6" cy="8.6" r="2.4" fill="#8E3025" stroke="#86672A" strokeWidth="0.7" />
      <circle cx="8" cy="8" r="0.7" fill="#FFE9D6" fillOpacity="0.85" />
    </svg>
  );
}

/** The four corners of a frame: `className` places and sizes each one (it is turned to its corner). */
export function FiligreeCorners({ className = '' }) {
  return (
    <>
      <Filigree className={`absolute left-0 top-0 ${className}`} />
      <Filigree className={`absolute right-0 top-0 -scale-x-100 ${className}`} />
      <Filigree className={`absolute bottom-0 left-0 -scale-y-100 ${className}`} />
      <Filigree className={`absolute bottom-0 right-0 -scale-100 ${className}`} />
    </>
  );
}
