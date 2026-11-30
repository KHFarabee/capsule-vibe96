# Entity-Relationship Diagram (ERD)

Authoritative schema lives in `prisma/schema.prisma` (exported to `database/schema.sql`).

```mermaid
erDiagram
    User ||--o{ Capsule : "owns"
    Capsule ||--o{ Reaction : "receives"
    Capsule ||--o{ Rsvp : "collects"

    User {
        string id PK
        string email UK
        string name
        string passwordHash
        string plan "FREE | OCCASIONS_PASS"
        string role "USER | ADMIN"
        datetime createdAt
        datetime updatedAt
    }

    Capsule {
        string id PK
        string slug UK
        string userId FK
        string theme
        string foilStyle
        string soundscape
        string waxMonogram
        string occasion
        string recipientName
        string senderName
        string headline
        string message
        string signature
        string photosJson
        string voiceNoteData
        string revealType "GIFT_CODE | TICKET | SECRET_NOTE | EVENT_RSVP"
        string revealLabel
        string revealTitle
        string revealValue
        string revealSubtitle
        string revealCtaUrl
        string passcode "bcrypt hash (nullable)"
        datetime unlockAt "nullable future unlock"
        boolean isLuxury
        boolean hideBranding
        boolean isDemo
        int viewCount
        datetime firstOpenedAt
        datetime scratchedAt
        datetime createdAt
        datetime updatedAt
    }

    Reaction {
        string id PK
        string capsuleId FK
        string senderName
        string emoji
        string note
        datetime createdAt
    }

    Rsvp {
        string id PK
        string capsuleId FK
        string guestName
        string guestEmail
        string status "ATTENDING | DECLINED | MAYBE"
        int guests
        string note
        datetime createdAt
    }

    BrandSettings {
        string id PK "default"
        string brandName
        string studioLabel
        string tagline
        string accentColor
        string watermarkCta
        int luxuryPriceCents
        int passPriceCents
        datetime updatedAt
    }
```
