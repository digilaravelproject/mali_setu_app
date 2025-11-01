import { Injectable } from '@angular/core';
import { Camera, CameraResultType, CameraSource, Photo } from '@capacitor/camera';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Platform } from '@ionic/angular';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AuthService } from './auth.service';

export interface SelectedImageInfo {
  name: string;
  size: string;
  type: string;
  base64: string;
}

@Injectable({
  providedIn: 'root'
})
export class PhotoService {
  private maxFileSize = 5 * 1024 * 1024; // 5MB
  private allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];

  constructor(
    private platform: Platform,
    private http: HttpClient,
    private authService: AuthService
  ) {}

  /**
   * Open image picker with platform detection
   */
  async openImagePicker(): Promise<SelectedImageInfo | null> {
    try {
      if (this.platform.is('capacitor')) {
        return await this.presentActionSheet();
      } else {
        return await this.webImagePicker();
      }
    } catch (error) {
      console.error('❌ Image picker error:', error);
      throw error;
    }
  }

  /**
   * Present action sheet for mobile
   */
  private async presentActionSheet(): Promise<SelectedImageInfo | null> {
    try {
      const image = await Camera.getPhoto({
        quality: 90,
        allowEditing: true,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Prompt,
        promptLabelHeader: 'Select Photo',
        promptLabelPhoto: 'Choose from Gallery',
        promptLabelPicture: 'Take Photo'
      });

      if (image.dataUrl) {
        const imageInfo = await this.processImageData(image.dataUrl, 'captured_image.jpg');
        return imageInfo;
      } else {
        return null;
      }
    } catch (error) {
      console.error('❌ Camera error:', error);
      return null;
    }
  }

  /**
   * Web image picker with compression
   */
  private async webImagePicker(): Promise<SelectedImageInfo | null> {
    return new Promise((resolve) => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/jpeg,image/png,image/jpg';
      input.multiple = false;
      
      input.onchange = async (event: any) => {
        const file = event.target.files[0];
        if (file) {
          try {
            const processedImage = await this.processFile(file);
            resolve(processedImage);
          } catch (error) {
            console.error('Error processing file:', error);
            resolve(null);
          }
        } else {
          resolve(null);
        }
      };
      
      input.click();
    });
  }

  /**
   * Process file with compression
   */
  async processFile(file: File): Promise<SelectedImageInfo> {
    // Validate file type
    if (!this.allowedTypes.includes(file.type)) {
      throw new Error('Please select a valid image file (JPG or PNG).');
    }

    // Validate file size
    if (file.size > this.maxFileSize) {
      throw new Error('Image size should be less than 5MB.');
    }

    return new Promise(async (resolve, reject) => {
      const reader = new FileReader();
      reader.onload = async (e: any) => {
        try {
          // Compress the image
          const compressedBase64 = await this.processAndCompressImage(e.target.result);
          
          const base64String = compressedBase64.split(',')[1];
          const fileSizeInBytes = Math.floor((base64String.length * 3) / 4);
          const fileSizeInKB = Math.floor(fileSizeInBytes / 1024);
          const fileSizeFormatted = fileSizeInKB < 1024 ? 
            `${fileSizeInKB} KB` : 
            `${(fileSizeInKB / 1024).toFixed(1)} MB`;

          resolve({
            name: file.name,
            size: fileSizeFormatted,
            type: 'image/jpeg',
            base64: compressedBase64
          });
        } catch (error) {
          reject(error);
        }
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });
  }

  /**
   * Process and compress image for better upload
   */
  async processAndCompressImage(base64String: string, maxWidth: number = 800, quality: number = 0.7): Promise<string> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        // Calculate new dimensions to maintain aspect ratio
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Could not get canvas context'));
          return;
        }

        // Draw image with new dimensions
        ctx.drawImage(img, 0, 0, width, height);
        
        // Convert to JPEG with specified quality
        try {
          const compressedBase64 = canvas.toDataURL('image/jpeg', quality);
          resolve(compressedBase64);
        } catch (error) {
          reject(new Error('Failed to compress image'));
        }
      };
      
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = base64String;
    });
  }

  /**
   * Process image data and create image info
   */
  private async processImageData(dataUrl: string, fileName: string): Promise<SelectedImageInfo> {
    const base64String = dataUrl.split(',')[1];
    const fileSizeInBytes = Math.floor((base64String.length * 3) / 4);
    
    // Validate file size again
    if (fileSizeInBytes > this.maxFileSize) {
      throw new Error('Image size should be less than 5MB.');
    }

    const fileSizeInKB = Math.floor(fileSizeInBytes / 1024);
    const fileSizeFormatted = fileSizeInKB < 1024 ? 
      `${fileSizeInKB} KB` : 
      `${(fileSizeInKB / 1024).toFixed(1)} MB`;

    return {
      name: fileName,
      size: fileSizeFormatted,
      type: 'image/jpeg',
      base64: dataUrl
    };
  }

  /**
   * Convert base64 to blob (if needed for upload)
   */
  base64ToBlob(base64: string, contentType: string = 'image/jpeg'): Blob {
    const byteCharacters = atob(base64.split(',')[1]);
    const byteArrays = [];

    for (let offset = 0; offset < byteCharacters.length; offset += 512) {
      const slice = byteCharacters.slice(offset, offset + 512);
      const byteNumbers = new Array(slice.length);
      
      for (let i = 0; i < slice.length; i++) {
        byteNumbers[i] = slice.charCodeAt(i);
      }
      
      const byteArray = new Uint8Array(byteNumbers);
      byteArrays.push(byteArray);
    }

    return new Blob(byteArrays, { type: contentType });
  }

  /**
   * Get file size from base64 string
   */
  getBase64FileSize(base64String: string): number {
    const base64 = base64String.split(',')[1];
    return Math.floor((base64.length * 3) / 4);
  }

  /**
   * Check if base64 image is within size limits
   */
  isBase64WithinSizeLimit(base64String: string): boolean {
    const fileSize = this.getBase64FileSize(base64String);
    return fileSize <= this.maxFileSize;
  }
}