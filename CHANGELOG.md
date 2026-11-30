# Changelog

## v1.0.0 — Initial Vibe96 Release (2026-11-30)

### Core Product
- **Interactive 3D Wax-Sealed Unwrapping Player (`/c/[slug]`):** Pointer-reactive 3D tilt & specular sheen, embossed monogram wax seal, crackling open animation, replay mode, living ambient particle canvas, and mobile haptic pulses.
- **HTML5 Metallic Scratch-Off Foil (`ScratchOffCard`):** 4 metallic finishes (*Champagne Gold*, *Rose Gold*, *Brushed Silver*, *Iridescent Prism*) supporting Gift Codes (1-click Copy & Redeem), Travel/Event Tickets, Secret Notes, and Formal Invitations with Live RSVPs.
- **Procedural Web Audio Engine:** Synthesizes tactile wax crack, cotton paper slide, metallic foil scratch ticks, reveal chord blooms, and 4 ambient soundscapes with live Composer auditioning.
- **60-Second Split-Screen Composer Studio (`/create`):** 1-Click Quick Vibes presets, 5 luxury themes, Polaroid Memory Stack with client-side image compression and touch swipe, in-browser Voice Note Recorder, Atelier AI Poetic Note Writer, `Sealed`/`Unfolded` preview toggle, and sticky mobile bottom switcher.
- **Viral Sharing Suite:** Printable 1080×1350 HD QR Keepsake Card PNG generator, dynamic `1200×630` OpenGraph social preview images (`/c/[slug]/opengraph-image`), WhatsApp/X share links, and native mobile Web Share API.
- **Sender Studio & White-Label Admin:** Real-time open/scratch analytics, reaction & RSVP feeds (`/dashboard`), Stripe Checkout + verified webhook (`/api/webhooks/stripe`), and live White-Label Brand Studio (`/settings`).

### Security
- Bcrypt passcode hashing and server-side redaction of passcode-locked & future time-locked Capsule contents.
- Sliding-window rate limiting on auth, creation, recipient interaction, and AI drafting endpoints.
- Strict URL, raster image, and audio data-URI sanitization plus hardened Next.js HTTP security headers.
