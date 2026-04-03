import { IsMongoId } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UserIdDto {
  @ApiProperty({ example: '65a123456789abcdef012345' })
  @IsMongoId()
  userId: string;
}
