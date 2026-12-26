# Daily Rhythm contributor notes

Follow the installed Workers SDK custom-block instructions and custom-block appearance guidance. See README for a fresh installation. On updates reuse the current workspace's project and bindings. Keep both databases private unless their owner asks to share. Never commit deployment IDs, live rows, or credentials.

Use the exact schema in src/index.ts. Validate typed rich text, split long values, use empty arrays for empty text and preserve rich content. Check for a prior write before retrying. Journal writing belongs in the page body. Preserve date lookup, horizontal tap-only grids, numbered journal, icon-only drag handles, mobile bottom spacing and reduced motion. Test desktop and narrow layouts, both themes, keyboard and touch. Run the type checker and preview through the host shell. Verify deployed grants, bindings, and persistence where possible; distinguish local tests from production results.
