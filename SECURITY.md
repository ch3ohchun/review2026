# Security Policy

## Architecture & Privacy Guarantee

- **Client-Side Only**: This application is a pure static site with zero backend APIs, zero server-side storage, and zero analytics/tracking scripts.
- **No Secrets**: This repository contains no API keys, tokens, or credentials.
- **Strict CSP**: Deployed with `connect-src 'none'` and `frame-ancestors 'none'` via Cloudflare Pages `_headers`.

## Reporting a Vulnerability

If you discover a security issue, please open a private security advisory on GitHub or contact the repository owner (`ch3ohchun`) directly.
