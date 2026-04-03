import { IsString, IsBoolean, IsOptional, IsNumber, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateSymbolDto {
  @ApiProperty({ example: 'Bitcoin' })
  @IsString()
  name: string;

  @ApiPropertyOptional({ example: true })
  @IsBoolean()
  @IsOptional()
  public?: boolean;

  @ApiPropertyOptional({ example: 45000.5 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  price?: number;

  @ApiProperty({ example: 'BTCUSDT' })
  @IsString()
  providerSymbol: string;
}
