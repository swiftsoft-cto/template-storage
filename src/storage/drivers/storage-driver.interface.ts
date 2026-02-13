import { Readable } from 'stream';

export interface PutResult {
  key: string;
  bucket?: string;
  etag?: string;
  path?: string; // local
}

export interface GetStreamResult {
  stream: Readable;
  contentType?: string;
  contentLength?: number;
  metadata?: Record<string, string>;
}

export interface StorageDriver {
  put(params: {
    key: string;
    body: Buffer | Readable;
    contentType?: string;
    contentLength?: number;
  }): Promise<PutResult>;

  getStream(key: string): Promise<GetStreamResult>;

  delete(key: string): Promise<void>;

  exists?(key: string): Promise<boolean>;
}
