import { FactoryProvider } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary } from 'cloudinary';

export const CloudinaryProvider: FactoryProvider<typeof cloudinary> = {
  provide: 'CLOUDINARY',
  inject: [ConfigService],
  useFactory: (configService: ConfigService) => {
    cloudinary.config({
      api_key: configService.getOrThrow<string>('API_KEY'),
      api_secret: configService.getOrThrow<string>('API_SECRET'),
      cloud_name: configService.getOrThrow<string>('CLOUD_NAME'),
      secure: true,
    });
    return cloudinary;
  },
};
