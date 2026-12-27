# Changelog

What changed in each version of Blackline, newest first. Blackline has one release, v1.0.0; later changes are under Unreleased.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added

- Four redaction guides under `/guides/` (how to redact a PDF for free, failed redactions, removing PDF metadata, a compliance checklist), linked from the tool page and the README.
- A White-Label Source License tier ($1,999) in the pricing table on the page and in the README.
- A Sponsor button that points to Blackline on Gumroad.

### Changed

- Each buy button opens Gumroad's checkout with that plan already chosen.
- New screenshot in the README, with boxes that cover the text fully.
- Docs: README rewritten in plain English, with a new share and support footer and a "You might also like" row of other apps. The hire and sponsor text was removed.

### Fixed

- Activating a licence key while a long PDF was open could save pages that were never shown. All pages now appear for review first, and export is refused if any page is missing from the screen.
- The redaction test said "all assertions passed" even when a check had failed.
- Returning visitors get the new version instead of the saved old one.

## [1.0.0] - 2026-09-21

### Added

- First release: redact PDFs and images entirely in your browser. Pages are flattened with the black boxes burned in, so covered text is removed from the file, not just hidden, and the document metadata comes out empty.
- A test that checks a redacted PDF has no trace of the covered text, an empty text layer and empty metadata.
- Free for documents up to 3 pages with no signup and no watermark; Pro, Team and Agency licences from $39, checked against Gumroad.
- A robots.txt, sitemap and IndexNow key so search engines can find the tool.
