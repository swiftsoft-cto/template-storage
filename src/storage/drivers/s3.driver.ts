import { S3Client, PutObjectCommand, HeadObjectCommand, GetObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { StorageDriver, PutResult, GetStreamResult } from './storage-driver.interface';

export class S3StorageDriver implements StorageDriver {
  private client: S3Client;
  private bucket: string;

  constructor(opts: { region: string; bucket: string; endpoint?: string; forcePathStyle?: boolean; }) {
    this.client = new S3Client({
      region: opts.region,
      endpoint: opts.endpoint || undefined,
      forcePathStyle: !!opts.forcePathStyle,
    });
    this.bucket = opts.bucket;
  }

  async put({ key, body, contentType, contentLength }: { key: string; body: any; contentType?: string; contentLength?: number; }): Promise<PutResult> {
    const res = await this.client.send(new PutObjectCommand({
      Bucket: this.bucket,
      Key: key,
      Body: body,
      ContentType: contentType,
      ContentLength: contentLength,
    }));
    return { key, bucket: this.bucket, etag: res.ETag };
  }

  async getStream(key: string): Promise<GetStreamResult> {
    const head = await this.client.send(new HeadObjectCommand({ Bucket: this.bucket, Key: key }));
    const res = await this.client.send(new GetObjectCommand({ Bucket: this.bucket, Key: key }));
    return {
      stream: res.Body as any,
      contentLength: head.ContentLength,
      contentType: head.ContentType,
      metadata: head.Metadata as any,
    };
  }

  async delete(key: string): Promise<void> {
    await this.client.send(new DeleteObjectCommand({ Bucket: this.bucket, Key: key }));
  }
}
