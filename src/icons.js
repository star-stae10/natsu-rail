const paths={
  sound:'<path d="M11 4 5.8 8H2v8h3.8l5.2 4ZM15 8q3 4 0 8M18 5q6 7 0 14"/>',
  muted:'<path d="M11 4 5.8 8H2v8h3.8l5.2 4ZM16 9l6 6m0-6-6 6"/>',
  camera:'<path d="M3 6.5h4L9 4h6l2 2.5h4a1.5 1.5 0 0 1 1.5 1.5v10a2 2 0 0 1-2 2h-17a2 2 0 0 1-2-2V8A1.5 1.5 0 0 1 3 6.5Z"/><circle cx="12" cy="13" r="4"/>',
  ticket:'<path d="M2 5h20v4a3 3 0 0 0 0 6v4H2v-4a3 3 0 0 0 0-6Z"/><path d="M15 5v2m0 4v2m0 4v2M6.8 12h4.5"/>',
  home:'<circle cx="12" cy="12" r="8"/><path d="M12 1v5m0 12v5M1 12h5m12 0h5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/>',
  close:'<path d="m5 5 14 14M19 5 5 19"/>',
  settings:'<path d="M3 7h3m5 0h10M3 17h10m5 0h3"/><circle cx="8.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/>',
  crest:'<g stroke-width="1.5"><circle cx="12" cy="12" r="11.2"/><path d="M4.8 13.3q3.6-2.6 7.2 0t7.2 0M6 16.6q3-2.1 6 0t6 0"/><path d="M7.4 9.68a4.7 4.7 0 0 1 9.38 0l-.12 1.81C13.6 12 12.8 9 7.4 9.68Z" fill="#ffda85" stroke="none"/></g>',
  bell:'<path d="M12 3c-5 0-6 3.6-6 7v2L3 17h18l-3-5v-2c0-3.4-1-7-6-7ZM10 20q2 3 4 0"/>'
}
export const icon=n=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[n]+'</svg>'
