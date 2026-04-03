import { IsString, IsBoolean, IsOptional, IsNumber, Min } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateSymbolDto {
  @ApiPropertyOptional({ example: 'Bitcoin' })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({ example: true })
  @IsBoolean()
  @IsOptional()
  public?: boolean;

  @ApiPropertyOptional({ example: 45000.5 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  price?: number;

  @ApiPropertyOptional({ example: 'BTCUSDT' })
  @IsString()
  @IsOptional()
  providerSymbol?: string;
}
