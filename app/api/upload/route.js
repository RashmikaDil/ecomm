import { NextResponse } from 'next/server';
import { s3Client, R2_BUCKET_NAME } from '@/lib/s3';
import { PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

export async function POST(request) {
  try {
    const { fileName, fileType } = await request.json();

    const key = `uploads/${Date.now()}_${fileName}`;
    
    const command = new PutObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: key,
      ContentType: fileType,
    });

    const signedUrl = await getSignedUrl(s3Client, command, { expiresIn: 3600 });

    // The public URL where the file will be accessible after upload
    // If you have a custom domain or pub-xxx.r2.dev URL, use that.
    // Otherwise, we can construct a placeholder or ask for NEXT_PUBLIC_R2_URL
    const publicUrl = `${process.env.NEXT_PUBLIC_R2_URL}/${key}`;

    return NextResponse.json({ signedUrl, publicUrl, key });
  } catch (error) {
    console.error('Error generating presigned URL:', error);
    return NextResponse.json({ error: 'Failed to generate upload URL' }, { status: 500 });
  }
}
