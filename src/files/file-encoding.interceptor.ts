import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable()
export class FileEncodingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const file = request.file;

    if (file && file.originalname) {
      // Corrige encoding do nome do arquivo
      const correctedName = this.fixFileNameEncoding(file.originalname);
      
      if (correctedName !== file.originalname) {
        console.log(`Filename encoding fixed: "${file.originalname}" -> "${correctedName}"`);
        file.originalname = correctedName;
      }
    }

    return next.handle().pipe(
      tap(() => {
        // Log após o processamento para debug
        if (file && file.originalname) {
          console.log(`Final filename: ${file.originalname}`);
        }
      })
    );
  }

  private fixFileNameEncoding(filename: string): string {
    try {
      // Se o nome contém caracteres corrompidos típicos do encoding UTF-8
      if (filename.includes('Ã') || filename.includes('Â')) {
        // Tenta corrigir usando Buffer
        const buffer = Buffer.from(filename, 'latin1');
        const corrected = buffer.toString('utf8');
        
        // Verifica se a correção fez sentido
        if (corrected && !corrected.includes('Ã') && !corrected.includes('Â')) {
          return corrected;
        }
      }

      // Se contém caracteres URL encoded
      if (filename.includes('%')) {
        try {
          return decodeURIComponent(filename);
        } catch {
          // Se falhar, mantém o original
        }
      }

      return filename;
    } catch (error) {
      console.error('Error fixing filename encoding:', error);
      return filename;
    }
  }
}
