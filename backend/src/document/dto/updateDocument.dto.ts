import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class updateDocumentDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  title: string;
}
