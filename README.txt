BONNY & SERIN — CLEANED WEBSITE CODE
====================================

INSTALLATION
1. Make a backup of your current website folder.
2. Extract this ZIP and replace index.html, styles.css, app.js and invitation.js
   in your website folder with the supplied files.
3. Leave the entire assets/ directory exactly as it is.
4. The separate mobile-envelope.css is no longer needed: its active mobile
   rules are now included in styles.css. The new index.html does not load it.
5. Reload the page with a hard refresh, or test it with your local server.

CHANGES
- Removed unused countdown, tower, story, portrait and portrait-glow, weekend,
  event, RSVP, dialog and other original-template styles.
- Removed redundant background, width, font, positioning and QR overrides.
- Removed old text-based embossing styles and hidden name spans. The active
  embossed-names.webp artwork remains, with an accessible text alternative.
- Removed the unused Alex Brush font request, commented-out duplicate date,
  extra personalisation entries and unused JS references.
- Consolidated the mobile-envelope.css rules into styles.css.
- Reformatted the active CSS and JavaScript into understandable sections.

QUICK EDITING GUIDE
styles.css
  .card .embossed-art > img: width: 90% (couple's names artwork)
  .wedding-verse: desktop verse vertical position
  .wedding-copy: text spacing
  .cover > .mast > .caps / .covernames: cover text positions
  .seal: seal size
  .arch .wedding-date: 5.1cqi (relative date size), translateY(0px)
  .date-number: 3em (day-of-month number)
  .arch #city: venue link font size
  .venue-qr: 120px (QR code width)
  Responsive adjustments: all phone-specific rules at the end.

app.js
  cardPauseMs = 6000
  venueRollMs = 2400
  manualUnfoldMs = 2400
  autoUnfoldMs = 1800
  glowMs = 1900
  autoOpenDelayMs = 600

invitation.js
  Names, short names, date, time zone, venue and location.
  The embossed name image itself must be replaced if names change.
  The parents' information is in index.html.

VERIFICATION
- Both scripts passed JavaScript syntax checks.
- A simulated comparison with the uploaded app.js produced identical results
  for normal and reduced-motion envelope frames, venue scroll, resize fitting,
  date and populated invitation wording.
- Asset references, Maps URL, invitation text and SVG seal filter attributes
  were compared with the original and retained.
- CSS was manually audited against the original cascade, including media queries.
- The actual webp/png/svg assets and a working browser renderer were not supplied
  with these code files. Pixel-identical rendering has not been verified.
  Test with your existing assets in desktop Safari and on your phone before
  replacing the published version.
