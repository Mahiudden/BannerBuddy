'use server';

/**
 * @fileOverview This file contains the Genkit flow for removing the background from an image.
 *
 * It defines:
 * - `removeImageBackground`: A function to remove the background from an image.
 * - `RemoveImageBackgroundInput`: The input type for the `removeImagebackground` function.
 * - `RemoveImageBackgroundOutput`: The output type for the `removeImagebackground` function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RemoveImageBackgroundInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      'A photo to remove the background from, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.' // prettier-ignore
    ),
});
export type RemoveImageBackgroundInput = z.infer<typeof RemoveImageBackgroundInputSchema>;

const RemoveImageBackgroundOutputSchema = z.object({
  modifiedPhotoDataUri: z
    .string()
    .describe(
      'A photo with the background removed, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.' // prettier-ignore
    ),
});
export type RemoveImageBackgroundOutput = z.infer<typeof RemoveImageBackgroundOutputSchema>;

export async function removeImageBackground(
  input: RemoveImageBackgroundInput
): Promise<RemoveImageBackgroundOutput> {
  return removeImageBackgroundFlow(input);
}

const removeImageBackgroundFlow = ai.defineFlow(
  {
    name: 'removeImageBackgroundFlow',
    inputSchema: RemoveImageBackgroundInputSchema,
    outputSchema: RemoveImageBackgroundOutputSchema,
  },
  async input => {
    const {media} = await ai.generate({
      model: 'googleai/gemini-2.5-flash-image-preview',
      prompt: [
        {media: {url: input.photoDataUri}},
        {text: 'Remove the background from this image, leaving only the main subject. The output should be an image with a transparent background.'},
      ],
      config: {
        responseModalities: ['IMAGE'],
      },
    });

    const modifiedPhotoDataUri = media?.url;

    if (!modifiedPhotoDataUri) {
      throw new Error('Failed to remove background from image.');
    }

    return {modifiedPhotoDataUri};
  }
);
