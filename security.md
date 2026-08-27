# security.md — Enterprise Security Architecture, Threat Models & Auth Guardrails

## 1. Authentication Architecture & Token Lifecycle

### 1.1 Session & JWT Mechanics
* **Provider:** NextAuth.js (Auth.js v5) with Stateless JWT Strategy.
* **Token Storage:** Encrypted `httpOnly`, `SameSite=Strict`, `Secure` browser cookie (`__Secure-authjs.session-token`).
* **Token Rotation & Lifespan:**
  * Access Token TTL: `15 minutes`.
  * Session Token TTL: `7 days` (rolling refresh on authenticated interaction).
* **Password Hashing Standard:** `argon2id` (memory cost: 65536 KB, time cost: 3 iterations, parallelism: 4 threads) with a secondary fallback to `bcrypt` (cost factor 12).

### 1.2 Cryptographic Key Management & Secret Rotation
* All environment secrets (`AUTH_SECRET`, `CRON_SECRET`, `S3_SECRET_ACCESS_KEY`) are managed via secret injection (e.g., Doppler / AWS Secrets Manager / Vercel Environment Variables) and must never be committed to source control.
* In production, `AUTH_SECRET` is evaluated against high-entropy validation (`z.string().min(32)`).

Client Browser               Next.js Route Handler              Prisma / Database│                               │                                 │├── POST /api/auth/callback ───>│                                 ││   (email + password)          ├── Query User by Email ─────────>││                               │<── Return User Record ──────────┤│                               ├── Verify Argon2id Hash          ││                               ├── Generate Encrypted JWT        ││<── Set-Cookie (__Secure-*) ───┤                                 ││    (200 OK + Session Info)    │                                 │
---

## 2. Authorization & Data Isolation Matrix (ABAC)

Every resource is strictly bound to the authenticated `session.user.id`. No endpoint permits access by raw primary key without enforcing ownership.

| Endpoint Pattern | Method | Allowed Roles | ABAC Ownership Assertion Rule | Failure Response |
| :--- | :--- | :--- | :--- | :--- |
| `/api/tasks` | `GET`, `POST` | Authenticated | `WHERE task.userId == session.user.id` | `401 Unauthorized` |
| `/api/tasks/:id` | `PATCH`, `DELETE` | Authenticated | `WHERE task.id == :id AND task.userId == session.user.id` | `404 Not Found` (Masking existence) |
| `/api/goals` | `GET`, `POST` | Authenticated | `WHERE goal.userId == session.user.id` | `401 Unauthorized` |
| `/api/goals/:id` | `PATCH`, `DELETE` | Authenticated | `WHERE goal.id == :id AND goal.userId == session.user.id` | `404 Not Found` |
| `/api/skills` | `GET`, `POST` | Authenticated | `WHERE skill.userId == session.user.id` | `401 Unauthorized` |
| `/api/skills/milestones` | `PATCH` | Authenticated | `WHERE milestone.skill.userId == session.user.id` | `403 Forbidden` |
| `/api/academics/courses` | `GET`, `POST` | Authenticated | `WHERE course.userId == session.user.id` | `401 Unauthorized` |
| `/api/academics/upload-url` | `POST` | Authenticated | `WHERE course.id == :courseId AND course.userId == session.user.id` | `403 Forbidden` |
| `/api/academics/resources/:id` | `DELETE` | Authenticated | `WHERE resource.id == :id AND resource.course.userId == session.user.id` | `404 Not Found` |
| `/api/scratchpad` | `GET`, `PUT` | Authenticated | `WHERE scratchNote.userId == session.user.id` | `401 Unauthorized` |
| `/api/scratchpad/promote` | `POST` | Authenticated | `WHERE target.userId == session.user.id` | `401 Unauthorized` |
| `/api/tasks/rollover` | `POST` | Service / Cron | `Bearer <CRON_SECRET>` matched against `process.env.CRON_SECRET` | `401 Unauthorized` |

---

## 3. Storage Security & 25MB Upload Guardrails

### 3.1 Pre-signed Upload Security Protocol
To upload files to `/academics/:courseId/resources`, the client never receives raw cloud storage credentials. The backend generates a single-use pre-signed URL with cryptographic constraints:

```typescript
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import crypto from 'crypto';

const s3Client = new S3Client({
  region: process.env.AWS_REGION || 'auto',
  endpoint: process.env.S3_ENDPOINT,
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID!,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!,
  },
});

export async function generateSecureUploadUrl(
  userId: string,
  courseId: string,
  fileName: string,
  fileSize: number,
  mimeType: string
) {
  // Enforce server-side 25MB ceiling check
  const MAX_FILE_SIZE = 25 * 1024 * 1024; // 26,214,400 bytes
  if (fileSize > MAX_FILE_SIZE) {
    throw new Error('File size exceeds strict 25MB threshold');
  }

  const sanitizedFileName = fileName.replace(/[^a-zA-Z0-9.-]/g, '_');
  const fileKey = `vault/${userId}/${courseId}/${crypto.randomUUID()}-${sanitizedFileName}`;

  const command = new PutObjectCommand({
    Bucket: process.env.S3_BUCKET_NAME!,
    Key: fileKey,
    ContentType: mimeType,
    ContentLength: fileSize,
    Metadata: {
      ownerId: userId,
      courseId: courseId,
    },
  });

  const uploadUrl = await getSignedUrl(s3Client, command, { expiresIn: 300 }); // 5 minutes expiration

  return {
    uploadUrl,
    fileKey,
    fileUrl: `${process.env.NEXT_PUBLIC_CDN_URL}/${fileKey}`,
  };
}
3.2 S3 Bucket Policy Hard LimitsJSON{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "EnforceMaxFileSizeAndOwnerIsolation",
      "Effect": "Deny",
      "Principal": "*",
      "Action": "s3:PutObject",
      "Resource": "arn:aws:s3:::planner-os-vault/*",
      "Condition": {
        "NumericGreaterThan": {
          "s3:content-length-range": 26214400
        }
      }
    }
  ]
}
4. OWASP Top 10 Mitigation MatrixVulnerabilityAttack VectorSpecific Architecture MitigationA01: Broken Access ControlIDOR on tasks, courses, or notesScoped Prisma queries enforcing userId: session.user.id on all database operations.A02: Cryptographic FailuresToken theft or weak password hashingArgon2id password hashing; TLS 1.3 enforced; cookies configured with __Secure- prefix and SameSite=Strict.A03: InjectionSQLi via search or task filtersPrisma parameterized queries; strict Zod schema validation on all incoming query params and JSON request bodies.A04: Insecure DesignUnbounded file uploads or memory exhaustionStrict 25MB ceiling enforced on both client and S3 pre-signed policy; strict MIME-type whitelist matching magic bytes.A05: Security MisconfigurationLeaked stack traces or open CORSProduction error masking; CORS restricted strictly to primary web domain.A06: Vulnerable ComponentsSupply chain exploitsAutomated dependency auditing (npm audit) and pinned dependencies in package.json.A07: Identification & Auth FailuresBrute-force credential guessingEdge rate limit of 5 requests/min per IP on /api/auth/* via sliding-window limiter.A08: Software & Data IntegrityMalicious Markdown injection in Notes/ScratchpadClient and server rendering sanitized using DOMPurify + rehype-sanitize before DOM insertion.A09: Logging & Monitoring FailuresUndetected unauthorized mutationsAudit log telemetry for sensitive operations (bulk deletions, authentication failures, vault uploads).A10: Server-Side Request Forgery (SSRF)Malicious external URL resource previewsRestrict URL scraping/metadata fetches to allowed protocols (https:) with private IP blocking (10.0.0.0/8, 127.0.0.0/8, 169.254.0.0/16).5. Rate Limiting & Input Sanitization Configuration5.1 Sliding Window Rate Limiting ConfigurationTypeScriptexport const rateLimitConfig = {
  auth: { limit: 5, windowMs: 60 * 1000 },        // 5 requests / min per IP
  uploadUrl: { limit: 10, windowMs: 60 * 1000 },  // 10 requests / min per User
  apiMutation: { limit: 60, windowMs: 60 * 1000 },// 60 requests / min per User
  scratchpadSync: { limit: 120, windowMs: 60 * 1000 }, // 120 requests / min per User
  cronRollover: { limit: 2, windowMs: 60 * 1000 } // 2 requests / min (Secret Protected)
};
5.2 Input Sanitization & Payload ProtectionMarkdown XSS Protection:TypeScriptimport DOMPurify from 'isomorphic-dompurify';

export function sanitizeMarkdown(dirty: string): string {
  return DOMPurify.sanitize(dirty, {
    ALLOWED_TAGS: [
      'b', 'i', 'em', 'strong', 'a', 'p', 'h1', 'h2', 'h3',
      'ul', 'ol', 'li', 'code', 'pre', 'blockquote', 'hr', 'br'
    ],
    ALLOWED_ATTR: ['href', 'target', 'rel', 'class'],
  });
}
Filename & Path Traversal Protection: All file upload names are stripped of non-alphanumeric characters (except dots and dashes) and prepended with a cryptographic UUIDv4 to prevent path traversal (../) attacks.