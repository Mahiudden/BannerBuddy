/**
 * Client-side background removal using @imgly/background-removal
 * This removes the AI dependency and works entirely in the browser
 */

export interface RemoveBackgroundInput {
  photoDataUri: string;
}

export interface RemoveBackgroundOutput {
  modifiedPhotoDataUri: string;
}

/**
 * Convert data URI to Blob
 */
function dataURItoBlob(dataURI: string): Blob {
  const byteString = atob(dataURI.split(',')[1]);
  const mimeString = dataURI.split(',')[0].split(':')[1].split(';')[0];
  const ab = new ArrayBuffer(byteString.length);
  const ia = new Uint8Array(ab);
  for (let i = 0; i < byteString.length; i++) {
    ia[i] = byteString.charCodeAt(i);
  }
  return new Blob([ab], { type: mimeString });
}

/**
 * Remove background from an image using client-side processing
 * @param input - Object containing the photo data URI
 * @returns Promise with the modified photo data URI (transparent background)
 */
export async function removeImageBackground(
  input: RemoveBackgroundInput
): Promise<RemoveBackgroundOutput> {
  try {
    // Dynamic import to ensure it only loads on client side
    const { removeBackground } = await import('@imgly/background-removal');
    
    // Convert data URI to blob
    const blob = dataURItoBlob(input.photoDataUri);
    
    console.log('Starting background removal...');
    
    // Remove background using @imgly/background-removal
    const blobWithoutBackground = await removeBackground(blob, {
      output: {
        format: 'image/png',
        quality: 0.92,
      },
    });
    
    console.log('Background removal completed');
    
    // Convert blob back to data URI
    const reader = new FileReader();
    const dataUri = await new Promise<string>((resolve, reject) => {
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          resolve(reader.result);
        } else {
          reject(new Error('Failed to convert blob to data URI'));
        }
      };
      reader.onerror = (error) => {
        console.error('FileReader error:', error);
        reject(error);
      };
      reader.readAsDataURL(blobWithoutBackground);
    });
    
    return { modifiedPhotoDataUri: dataUri };
  } catch (error) {
    console.error('Background removal error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    throw new Error(`Failed to remove background from image: ${errorMessage}`);
  }
}

