import { plainToInstance } from 'class-transformer';
import { IsBooleanString, IsEnum, IsNumber, IsOptional, IsString, validateSync } from 'class-validator';

enum DriverEnum { local = 'local', s3 = 's3' }

class EnvVars {
  @IsNumber() PORT: number;
  @IsString() API_KEYS: string;

  @IsBooleanString() @IsOptional() HEALTH_PUBLIC?: string;

  @IsNumber() @IsOptional() MAX_FILE_SIZE_MB?: number;

  @IsEnum(DriverEnum) STORAGE_DRIVER: DriverEnum;

  // local
  @IsString() @IsOptional() STORAGE_LOCAL_ROOT?: string;

  // s3
  @IsString() @IsOptional() S3_REGION?: string;
  @IsString() @IsOptional() S3_BUCKET?: string;
  @IsString() @IsOptional() AWS_ACCESS_KEY_ID?: string;
  @IsString() @IsOptional() AWS_SECRET_ACCESS_KEY?: string;
  @IsString() @IsOptional() S3_ENDPOINT?: string;
  @IsString() @IsOptional() S3_FORCE_PATH_STYLE?: string;

  @IsString() DATABASE_URL: string;
}

export function envValidation(config: Record<string, unknown>) {
  const validated = plainToInstance(EnvVars, config, { enableImplicitConversion: true });
  const errors = validateSync(validated, { skipMissingProperties: false });
  if (errors.length) throw new Error(errors.toString());
  return validated;
}
