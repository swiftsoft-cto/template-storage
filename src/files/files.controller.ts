import {
  Controller, Post, UseInterceptors, UploadedFile, Body,
  Get, Param, Res, Query, Delete, BadRequestException, PayloadTooLargeException
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { Response } from 'express';
import { FilesService } from './files.service';
import { UploadFileDto } from './dto/upload-file.dto';
import { StorageService } from '../storage/storage.service';
import { ConfigService } from '@nestjs/config';
import { FileEncodingInterceptor } from './file-encoding.interceptor';

@Controller('files')
export class FilesController {
  private maxFileBytes: number;

  constructor(
    private files: FilesService,
    private storage: StorageService,
    cfg: ConfigService,
  ) {
    this.maxFileBytes = (cfg.get<number>('MAX_FILE_SIZE_MB', 600) || 600) * 1024 * 1024;
  }

  @Post()
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: { fileSize: Number(process.env.MAX_FILE_SIZE_MB || 600) * 1024 * 1024 },
    }),
    FileEncodingInterceptor
  )
  async upload(@UploadedFile() file: Express.Multer.File, @Body() dto: UploadFileDto) {
    if (!file) throw new BadRequestException('Missing file field "file"');
    if (file.size > this.maxFileBytes) throw new PayloadTooLargeException('File too large');

    const saved = await this.files.upload(file, dto.folder, { compress: dto.compress === true });
    const streamUrl = `/files/${saved.id}/stream`;
    return { ...saved, streamUrl };
  }

  @Get(':id/meta')
  async meta(@Param('id') id: string) {
    const f = await this.files.getById(id);
    return f;
  }

  @Get(':id/stream')
  async stream(
    @Param('id') id: string,
    @Query('download') download: string,
    @Res() res: Response,
  ) {
    const f = await this.files.getById(id);
    const got = await this.storage.getStream(f.key);
    res.setHeader('Content-Type', got.contentType || f.mimeType || 'application/octet-stream');
    if (got.contentLength) res.setHeader('Content-Length', String(got.contentLength));

    const dispType = download ? 'attachment' : 'inline';
    const safeName = encodeURIComponent(f.originalName);
    res.setHeader('Content-Disposition', `${dispType}; filename="${safeName}"`);

    got.stream.pipe(res);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.files.deleteById(id);
  }
}
