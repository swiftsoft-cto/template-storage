import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { StorageService } from '../storage/storage.service';
import { randomUUID } from 'crypto';
import { File as FileModel } from '@prisma/client';

@Injectable()
export class FilesService {
  constructor(private prisma: PrismaService, private storage: StorageService) {}

  /**
   * Normaliza o nome do arquivo para corrigir problemas de encoding
   */
  private normalizeFileName(originalName: string): string {
    try {
      // Tenta decodificar se estiver em formato URL encoded
      if (originalName.includes('%')) {
        return decodeURIComponent(originalName);
      }
      
      // Se contém caracteres corrompidos típicos, tenta corrigir
      if (originalName.includes('Ã')) {
        // Corrige encoding UTF-8 corrompido
        return Buffer.from(originalName, 'latin1').toString('utf8');
      }
      
      return originalName;
    } catch (error) {
      // Se falhar, retorna o nome original
      return originalName;
    }
  }

  async upload(
    file: Express.Multer.File,
    folder?: string,
    opts?: { compress?: boolean }
  ): Promise<FileModel> {
    const normalizedName = this.normalizeFileName(file.originalname);
    const wantsCompress = !!opts?.compress;
    const isImage = (file.mimetype || '').startsWith('image/');
    const isSkippable = /image\/(gif|svg\+xml)/.test(file.mimetype || ''); // evita perder animação/vetor

    let buf: Buffer = file.buffer;
    let mime: string = file.mimetype || 'application/octet-stream';
    let size: number = file.size;

    if (wantsCompress && isImage && !isSkippable) {
      const sharpMod = await import('sharp');
      const sharp = (sharpMod as any).default || sharpMod; // compat default

      const img = sharp(buf).rotate(); // respeita EXIF
      const meta = await img.metadata();

      // Reduz dimensões muito grandes mantendo proporção (opcional, seguro)
      const MAX_SIDE = 4096;
      if ((meta.width ?? 0) > MAX_SIDE || (meta.height ?? 0) > MAX_SIDE) {
        img.resize({ width: MAX_SIDE, height: MAX_SIDE, fit: 'inside', withoutEnlargement: true });
      }

      // Mantém o formato original para não quebrar extensão/mime:
      if (/^image\/jpe?g$/i.test(mime)) {
        img.jpeg({ quality: 82, mozjpeg: true });
      } else if (/^image\/png$/i.test(mime)) {
        img.png({ compressionLevel: 9, palette: true }); // pngquant-like
      } else if (/^image\/webp$/i.test(mime)) {
        img.webp({ quality: 80 });
      } else {
        // Formatos não tratados explicitamente (heic, bmp, etc.) -> não converte p/ evitar mismatch
      }

      const out = await img.toBuffer();
      if (out.length > 0 && out.length < buf.length) {
        buf = out;
        size = out.length;
        // mime mantido
      }
    }

    const key = StorageService.buildKey(folder, randomUUID(), normalizedName);
    const saved = await this.storage.putBuffer(buf, {
      key,
      contentType: mime,
    });

    return this.prisma.file.create({
      data: {
        driver: (process.env.STORAGE_DRIVER as any) || 'local',
        bucket: process.env.S3_BUCKET || null,
        key: saved.key,
        path: saved.path || null,
        originalName: normalizedName,
        mimeType: mime,
        size,                    // usa o tamanho pós-compressão
        etag: saved.etag || null,
        checksum: saved.checksum || null,
        metadata: {},
      },
    });
  }

  async getById(id: string) {
    const f = await this.prisma.file.findUnique({ where: { id } });
    if (!f) throw new NotFoundException('File not found');
    return f;
  }

  async deleteById(id: string) {
    const f = await this.getById(id);
    await this.storage.delete(f.key);
    await this.prisma.file.delete({ where: { id } });
    return { ok: true };
  }
}
