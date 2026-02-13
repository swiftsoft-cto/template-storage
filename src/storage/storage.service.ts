import { Inject, Injectable } from '@nestjs/common';
import { createHash } from 'crypto';
import { extname } from 'path';
import { Readable } from 'stream';
import { STORAGE_DRIVER_TOKEN } from '../common/tokens';
import { StorageDriver } from './drivers/storage-driver.interface';

@Injectable()
export class StorageService {
  constructor(@Inject(STORAGE_DRIVER_TOKEN) private driver: StorageDriver) {}

  async putBuffer(buf: Buffer, opts: { key: string; contentType?: string }) {
    const etag = this.sha256(buf);
    const res = await this.driver.put({
      key: opts.key,
      body: buf,
      contentType: opts.contentType,
      contentLength: buf.length,
    });
    return { ...res, checksum: etag };
  }

  getStream(key: string) {
    return this.driver.getStream(key);
  }

  delete(key: string) {
    return this.driver.delete(key);
  }

  private sha256(buf: Buffer) {
    return createHash('sha256').update(buf).digest('hex');
  }

  static buildKey(folder: string | undefined, uuid: string, originalName: string) {
    const ext = extname(originalName) || '';
    const safeFolder = folder
      ? folder.replace(/\.\./g, '').replace(/^\/|\/$/g, '')
      : undefined;
    const today = new Date();
    const y = today.getFullYear();
    const m = String(today.getMonth() + 1).padStart(2, '0');
    const d = String(today.getDate()).padStart(2, '0');
    const base = `${y}/${m}/${d}/${uuid}${ext}`;
    return safeFolder ? `${safeFolder}/${base}` : base;
  }
}
