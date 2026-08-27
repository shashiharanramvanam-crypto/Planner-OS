import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import crypto from 'crypto';

export const MAX_VAULT_FILE_SIZE = 25 * 1024 * 1024; // 26,214,400 bytes (25MB strict ceiling)

export const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'image/png',
  'image/jpeg',
  'application/zip',
  'text/plain',
  'text/markdown',
] as const;

export type AllowedMimeType = (typeof ALLOWED_MIME_TYPES)[number];

const s3Client = new S3Client({
  region: process.env.AWS_REGION || 'auto',
  endpoint: process.env.S3_ENDPOINT || undefined,
  forcePathStyle: true,
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID || 'dummy_access_key',
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || 'dummy_secret_key',
  },
});

export async function generateSecureUploadUrl(
  userId: string,
  courseId: string,
  fileName: string,
  fileSize: number,
  mimeType: string
): Promise<{ uploadUrl: string; fileKey: string; fileUrl: string }> {
  // Enforce server-side 25MB ceiling check
  if (fileSize > MAX_VAULT_FILE_SIZE) {
    throw new Error('File size exceeds strict 25MB threshold');
  }

  const sanitizedFileName = fileName.replace(/[^a-zA-Z0-9.-]/g, '_');
  const fileKey = `vault/${userId}/${courseId}/${crypto.randomUUID()}-${sanitizedFileName}`;
  const bucketName = process.env.S3_BUCKET_NAME || 'planner-os-vault';
  const cdnUrl = process.env.NEXT_PUBLIC_CDN_URL || 'https://cdn.planner-os.com';

  const command = new PutObjectCommand({
    Bucket: bucketName,
    Key: fileKey,
    ContentType: mimeType,
    ContentLength: fileSize,
    Metadata: {
      ownerId: userId,
      courseId: courseId,
    },
  });

  const uploadUrl = await getSignedUrl(s3Client, command, { expiresIn: 300 });

  return {
    uploadUrl,
    fileKey,
    fileUrl: `${cdnUrl}/${fileKey}`,
  };
}
