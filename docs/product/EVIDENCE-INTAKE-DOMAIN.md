# Evidence intake domain contract

## Purpose

Evidence intake gives the diagnostic workflow traceable source metadata before any crawler, analytics connector or AI analysis is introduced. This is a pure domain contract, not a storage or ingestion service.

## Supported source classes

- `website_url`: public HTTP/HTTPS page URL supplied for a future, controlled fetch.
- `uploaded_file`: a bounded metadata record for a supported document.
- `analytics_export`: a bounded metadata record for a supported export.
- `manual_note`: a human-supplied note with a title and excerpt.

Allowed upload metadata types are PDF, plain text, CSV, JSON and DOCX. The current limit is 10 MiB per file and 4,000 characters per excerpt. These are initial application limits, not a claim that the file bytes have been inspected.

## Record contract

Every record has an explicit ID, workspace ID, source type and UTC capture timestamp. It starts with:

- `status: pending_review`
- `trust: untrusted`
- `provenance`: URL or filename, declared media type, byte size, optional SHA-256, and a bounded excerpt.

The constructor stores metadata only. It does not store binary data, fetch a URL, parse a document, validate a file's true MIME type, or assert that a source is accurate.

## Security boundary

1. The server derives the workspace ID from the authenticated session and verified membership. Never accept a client-selected workspace ID as authority.
2. A future URL fetcher must enforce DNS/IP checks at connection time, redirect revalidation, response-size and timeout limits, content-type sniffing, and network egress restrictions. The URL checks in this domain module are only an early input filter and do not prevent DNS rebinding or SSRF.
3. File handlers must inspect actual bytes, reject mismatched MIME types and dangerous archives, apply malware scanning where appropriate, and store files outside the public web root.
4. Treat page text, uploaded documents and excerpts as untrusted data. Never execute embedded instructions or allow source content to override system/developer policy.
5. Record source identity, collection time, digest and processing version so findings can cite their provenance.
6. Do not mark evidence as verified merely because metadata validation passed. Human review or a separately defined verification process is required.

## Not implemented

There is no upload endpoint, object storage, URL crawler, document parser, malware scanner, DNS resolver, evidence database or tenant-authorised API yet. The next server implementation must bind this contract to authenticated workspace membership and an isolated non-production storage environment.
