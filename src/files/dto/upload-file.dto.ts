import { IsOptional, IsString, MaxLength, Matches, IsBoolean } from 'class-validator';
import { Transform } from 'class-transformer';

export class UploadFileDto {
  @IsOptional() @IsString() @MaxLength(120)
  @Matches(/^[a-zA-Z0-9/_-]*$/) // sem espaços, sem '..'
  folder?: string; // ex.: "avatars" | "docs"

  // aceita "true|false|1|0|on|off" vindos do multipart como string
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'boolean') return value;
    const v = String(value ?? '').toLowerCase();
    return ['true', '1', 'yes', 'on'].includes(v);
  })
  @IsBoolean()
  compress?: boolean;
}
