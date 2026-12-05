export function BrushClose({ size = 38 }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 40 40" width={size} height={size}>
      <g className="close-ring" fill="none" stroke="currentColor" strokeLinecap="round">
        <path
          d="M28.5 5.6C19.4 1.3 8.1 6.1 5.1 15.9 1.8 26.6 9.5 35.7 19.9 35.9 29.4 36.1 36.7 29 36 19.9c-.4-5.3-2.7-9.1-5.6-11.9"
          strokeWidth=".95"
        />
        <path d="M5 22.1c.9 6.7 6.3 11.2 12.7 12" strokeWidth=".55" opacity=".48" />
      </g>
      <g className="close-strokes" fill="currentColor">
        <path d="M13.6 13c2.4 1 10.1 8.7 13.5 13.4.2.4-.1.8-.5.5-4.9-3.5-11.7-10.6-13.3-13.3-.2-.4 0-.7.3-.6Z" />
        <path d="M26.7 13.1c-1.3 3.1-9.1 11.1-13.7 14.1-.4.3-.7 0-.5-.4 3.1-4.9 10.8-12.1 13.6-14 .4-.2.8-.1.6.3Z" />
      </g>
    </svg>
  );
}
