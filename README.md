# Next Storage

Next Storage is an AI-powered image anomaly detection platform that leverages cutting-edge vector embeddings technology to transform image analysis. Our platform helps businesses detect irregularities, ensure quality control, and make data-driven decisions with unparalleled accuracy and speed.

## ERD

```mermaid
erDiagram
    users ||--o{ teamMembers : has
    users ||--o{ invitationsSent : sends
    users {
        int id PK
        string name
        string email
        string passwordHash
        string role
        timestamp createdAt
        timestamp updatedAt
        timestamp deletedAt
    }

    teams ||--o{ teamMembers : has
    teams ||--o{ activityLogs : has
    teams ||--o{ invitations : has
    teams ||--o{ projects : has
    teams {
        int id PK
        string name
        timestamp createdAt
        timestamp updatedAt
        string stripeCustomerId
        string stripeSubscriptionId
        string stripeProductId
        string planName
        string subscriptionStatus
    }

    projects ||--o{ images : has
    projects ||--o{ labels : has
    projects {
        int id PK
        int teamId FK
        string name
        string description
        string status
        timestamp createdAt
        timestamp updatedAt
        timestamp deletedAt
    }

    images ||--o| labels : has
    images {
        int id PK
        int projectId FK
        int labelId FK
        string name
        string key
        int size
        int width
        int height
        string mimeType
        vector embedding
        timestamp createdAt
        timestamp updatedAt
        timestamp deletedAt
    }

    labels {
        int id PK
        int projectId FK
        string name
        string color
        timestamp createdAt
        timestamp updatedAt
        timestamp deletedAt
    }

    teamMembers {
        int id PK
        int userId FK
        int teamId FK
        string role
        timestamp joinedAt
    }

    activityLogs {
        int id PK
        int teamId FK
        int userId FK
        string action
        timestamp timestamp
        string ipAddress
    }

    invitations {
        int id PK
        int teamId FK
        string email
        string role
        int invitedBy FK
        timestamp invitedAt
        string status
    }
```
