import { Inject, Injectable } from '@nestjs/common';
import cloudinary from 'cloudinary';

@Injectable()
export class CloudinaryService {
  constructor(
    @Inject('CLOUDINARY')
    private readonly cloudinaryClient: typeof cloudinary,
  ) {}
  generateDownloadUrl(storageKey: string, resource_type: string) {
    const downloadUrl = cloudinary.v2.utils.private_download_url(
      storageKey,
      resource_type === 'raw' ? '' : 'pdf',
      {
        resource_type,
        type: 'authenticated',
        expires_at: Math.floor(Date.now() / 1000) + 300,
      },
    );
    return downloadUrl;
  }
}
