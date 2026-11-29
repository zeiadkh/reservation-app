import {
  IsEmail,
  IsOptional,
  IsString,
  IsNotEmpty,
  MaxLength,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationQueryDto } from '../../../helper/pagination.dto.js';
export class UpdateProfileDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  @ApiPropertyOptional({
  example: 'Ziad Khaled',
  description: 'Updated user name',
})
  name?: string;

  @IsOptional()
  @IsEmail()
  @ApiPropertyOptional({
  example: 'Ziad Khaled',
  description: 'Updated user name',
})
  email?: string;
}