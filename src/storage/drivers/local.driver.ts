import { StorageDriver, PutResult, GetStreamResult } from './storage-driver.interface';
import { createWriteStream, existsSync, mkdirSync, statSync, createReadStream } from 'fs';
import { dirname, join } from 'path';
import { Readable } from 'stream';
import { lookup as lookupMime } from 'mime-types';

export class LocalStorageDriver implements StorageDriver {
  constructor(private root: string) {}

  private abs(key: string) {
    return join(this.root, key);
  }

  async put({ key, body }: { key: string; body: Buffer | Readable; contentType?: string; contentLength?: number; }): Promise<PutResult> {
    const full = this.abs(key);
    mkdirSync(dirname(full), { recursive: true });

    await new Promise<void>((resolve, reject) => {
      const ws = createWriteStream(full);
      const rs = Buffer.isBuffer(body) ? Readable.from(body) : body;
      rs.pipe(ws).on('finish', resolve).on('error', reject);
    });

    return { key, path: full };
  }

  async getStream(key: string): Promise<GetStreamResult> {
    const full = this.abs(key);
    const st = statSync(full);
    return {
      stream: createReadStream(full),
      contentLength: st.size,
      contentType: lookupMime(full) || 'application/octet-stream',
    };
  }

  async delete(key: string): Promise<void> {
    const fs = await import('fs/promises');
    const full = this.abs(key);
    if (existsSync(full)) await fs.unlink(full);
  }

  async exists(key: string): Promise<boolean> {
    const fs = await import('fs/promises');
    try { await fs.access(this.abs(key)); return true; } catch { return false; }
  }
}
