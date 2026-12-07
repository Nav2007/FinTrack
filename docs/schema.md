# FinTrack schema v2

```mermaid
erDiagram
    users ||--o{ accounts : owns
    users ||--o{ category_groups : owns
    users ||--o{ categories : owns
    users ||--o{ payees : owns
    users ||--o{ transactions : owns
    users ||--o{ transfers : owns
    users ||--o{ idempotency_keys : owns
    users ||--o{ audit_log : records
    category_groups o|--o{ categories : groups
    accounts ||--o{ transactions : contains
    categories o|--o{ transactions : classifies
    payees o|--o{ transactions : names
    accounts ||--o{ transfers : sends
    accounts ||--o{ transfers : receives
    transfers o|--o{ transactions : links

    users {
        int id PK
        varchar first_name
        varchar last_name
        varchar username UK
        varchar email UK
        text password_hash
        char currency
        text timezone
        text profile_photo
        int data_version
        timestamptz created_at
    }
    category_groups {
        int id PK
        int user_id FK
        varchar name
        int sort_order
    }
    categories {
        int id PK
        int user_id FK
        int group_id FK
        varchar kind
        varchar name
        bool is_archived
        timestamptz created_at
    }
    accounts {
        int id PK
        int user_id FK
        varchar name
        varchar type
        char currency
        numeric opening_balance
        numeric balance
        numeric credit_limit
        smallint due_day
        varchar color
        bool is_archived
        timestamptz created_at
    }
    payees {
        int id PK
        int user_id FK
        varchar name
        varchar normalized_name
    }
    transactions {
        int id PK
        int user_id FK
        int account_id FK
        varchar kind
        varchar direction
        numeric amount
        int category_id FK
        int payee_id FK
        varchar description
        timestamptz txn_datetime
        date txn_date
        int transfer_id FK
        timestamptz deleted_at
        timestamptz created_at
        timestamptz updated_at
    }
    transfers {
        int id PK
        int user_id FK
        int from_account_id FK
        int to_account_id FK
        numeric amount
        varchar note
        timestamptz txn_datetime
        date txn_date
        timestamptz deleted_at
        timestamptz created_at
    }
    idempotency_keys {
        int id PK
        int user_id FK
        varchar key
        char request_hash
        int response_status
        jsonb response_body
        timestamptz created_at
    }
    audit_log {
        int id PK
        int user_id FK
        text entity
        int entity_id
        text action
        jsonb before
        jsonb after
        text request_id
        timestamptz created_at
    }
```

Money uses `NUMERIC(15,2)`. Credit card balances are signed and never positive: `-balance` is owed, and `credit_limit + balance` is available credit. `txn_datetime` is an instant; `txn_date` is derived in the user's IANA timezone when the transaction is written and drives all date grouping and filtering. Categories with null `user_id` are shared global categories; partial unique indexes keep global and per-user names unique without colliding across ownership scopes.
