import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class ApiKeyGuard implements CanActivate {
  private keys: Set<string>;
  private healthPublic: boolean;

  constructor(cfg: ConfigService) {
    this.keys = new Set(
      (cfg.get<string>('API_KEYS') || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    );
    this.healthPublic = (cfg.get('HEALTH_PUBLIC') === true || cfg.get('HEALTH_PUBLIC') === 'true');
  }

  canActivate(ctx: ExecutionContext): boolean {
    const req = ctx.switchToHttp().getRequest();

    // Log de debug para identificar problemas
    console.log('=== API KEY GUARD DEBUG ===');
    console.log('Request path:', req.path);
    console.log('Request method:', req.method);
    console.log('Health public:', this.healthPublic);
    console.log('Available API keys:', Array.from(this.keys));
    console.log('Headers received:');
    console.log('  x-api-key:', req.headers['x-api-key']);
    console.log('  authorization:', req.headers['authorization']);

    // rota /health é pública se HEALTH_PUBLIC=true
    if (this.healthPublic && req.path === '/health' && req.method === 'GET') {
      console.log('✅ Health endpoint - allowing access');
      return true;
    }

    const header =
      req.headers['x-api-key'] ||
      (req.headers['authorization'] || '').replace(/^(ApiKey|Bearer)\s+/i, '');

    console.log('Extracted header value:', header);
    console.log('Header exists in keys:', this.keys.has(String(header || '')));
    console.log('================================');

    const isValid = this.keys.has(String(header || ''));
    
    if (!isValid) {
      console.log('❌ AUTHENTICATION FAILED');
      console.log('Expected one of:', Array.from(this.keys));
      console.log('Received:', header || '(empty)');
    } else {
      console.log('✅ AUTHENTICATION SUCCESS');
    }

    return isValid;
  }
}
