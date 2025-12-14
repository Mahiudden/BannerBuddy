'use client';

import { useState, useRef, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { PlaceHolderImages, type ImagePlaceholder } from '@/lib/placeholder-images';
import { removeImageBackground } from '@/lib/background-removal';

import { Header } from '@/components/header';
import { Editor } from '@/components/editor';
import { BannerPreview } from '@/components/banner-preview';

// Filter banners: remove first one (banner-background-1), keep only second one (banner-background-2)
const bannerBgs = PlaceHolderImages.filter((img) => img.id === 'banner-background-2');

export default function Home() {
  const [name, setName] = useState('শাকিল আহমেদ');
  const [profession, setProfession] = useState('শিক্ষার্থী');
  const [processedImage, setProcessedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  // Set default to banner-background-2 (second banner) since first one is removed
  const [selectedBanner, setSelectedBanner] = useState<ImagePlaceholder>(bannerBgs[0] || PlaceHolderImages.find(img => img.id === 'banner-background-2')!);
  const bannerRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  
  // Draggable text positions (in percentage of banner container)
  const [namePosition, setNamePosition] = useState({ x: 8, y: 71.8 });
  const [professionPosition, setProfessionPosition] = useState({ x: 8, y: 80.5 });
  
  // Font size selection for name and profession (in pixels for preview, will be scaled for canvas)
  const [nameFontSize, setNameFontSize] = useState(48); // Default size in px
  const [professionFontSize, setProfessionFontSize] = useState(30); // Default size in px
  
  // Available font sizes (in pixels)
  const availableFontSizes = [
    { label: 'ছোট', value: 24 },
    { label: 'মাঝারি', value: 36 },
    { label: 'বড়', value: 48 },
    { label: 'অতিরিক্ত বড়', value: 60 },
    { label: 'খুব বড়', value: 72 },
  ];
  
  // Update positions when banner changes
  useEffect(() => {
    if (selectedBanner.id === 'banner-background-1') {
      // Default positions for banner-background-1 (center bottom)
      setNamePosition({ x: 50, y: 75 });
      setProfessionPosition({ x: 50, y: 82 });
    } else if (selectedBanner.id === 'banner-background-2') {
      // Default positions for banner-background-2 (left bottom)
      setNamePosition({ x: 8, y: 71.8 });
      setProfessionPosition({ x: 8, y: 80.5 });
    }
  }, [selectedBanner.id]);

  const handleImageUpload = async (file: File) => {
    setIsLoading(true);
    setProcessedImage(null);

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async () => {
      try {
        const photoDataUri = reader.result as string;
        
        // Show loading toast
        toast({
          title: 'ব্যাকগ্রাউন্ড সরানো হচ্ছে...',
          description: 'অনুগ্রহ করে অপেক্ষা করুন',
        });
        
        const result = await removeImageBackground({ photoDataUri });
        setProcessedImage(result.modifiedPhotoDataUri);
        
        toast({
          title: 'সফল',
          description: 'ব্যাকগ্রাউন্ড সফলভাবে সরানো হয়েছে',
        });
      } catch (error) {
        console.error('Background removal error:', error);
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        
        toast({
          title: 'ত্রুটি',
          description: `ছবি থেকে ব্যাকগ্রাউন্ড সরানো যায়নি: ${errorMessage}`,
          variant: 'destructive',
        });
        
        // Fallback to original image if background removal fails
        setProcessedImage(reader.result as string);
      } finally {
        setIsLoading(false);
      }
    };
    reader.onerror = (error) => {
      console.error('Error reading file:', error);
      toast({
        title: 'ত্রুটি',
        description: 'ছবি ফাইল পড়া যায়নি।',
        variant: 'destructive',
      });
      setIsLoading(false);
    };
  };

  const handleDownload = async () => {
    const bannerNode = bannerRef.current;
    if (!bannerNode || !selectedBanner) return;

    // Show loading toast
    const loadingToast = toast({
      title: 'ব্যানার তৈরি হচ্ছে...',
      description: 'অনুগ্রহ করে অপেক্ষা করুন',
    });

    try {
      // Wait for fonts to load before rendering
      await document.fonts.ready;
      
      // Ensure Hind Siliguri font is fully loaded with all weights
      try {
        await Promise.all([
          document.fonts.load('400 48px "Hind Siliguri"'),
          document.fonts.load('normal 48px "Hind Siliguri"'),
          document.fonts.load('bold 48px "Hind Siliguri"'),
          document.fonts.load('700 48px "Hind Siliguri"'),
        ]);
        // Additional wait to ensure fonts are applied
        await new Promise(resolve => setTimeout(resolve, 100));
      } catch (e) {
        console.warn('Font loading warning:', e);
      }

      // Get actual preview container size for accurate font scaling
      const previewRect = bannerNode.getBoundingClientRect();
      const previewWidth = previewRect.width;
      const previewHeight = previewRect.height;

      const canvas = document.createElement('canvas');
      // Always use high resolution (1920x1920) for download regardless of device size
      // This ensures consistent high-quality output for all devices
      const canvasSize = 1920;
      canvas.width = canvasSize;
      canvas.height = canvasSize;
      const ctx = canvas.getContext('2d');
    
      if (!ctx) {
        toast({ 
          title: 'ত্রুটি', 
          description: 'ব্যানার তৈরি করা যায়নি।', 
          variant: 'destructive' 
        });
        return;
      }

      const drawText = () => {
        if (!ctx) return;
        ctx.fillStyle = 'white';
        ctx.textAlign = 'center';
        
        if (selectedBanner.id === 'banner-background-1') {
          ctx.font = `bold ${canvas.width * 0.05}px "Hind Siliguri", sans-serif`;
          ctx.fillStyle = '#dc2626';
          ctx.textAlign = 'center';
          ctx.fillText("গণভোটে হ্যাঁ দিন", canvas.width * 0.75, canvas.height * 0.2);
          ctx.fillText("দাঁড়িপাল্লায় ভোট দিন", canvas.width * 0.75, canvas.height * 0.28);

          // Draw the bottom part
          const primaryColor = '#006837';
          ctx.fillStyle = primaryColor;
          ctx.beginPath();
          ctx.moveTo(0, canvas.height);
          ctx.lineTo(canvas.width, canvas.height);
          ctx.lineTo(canvas.width, canvas.height * 0.65);
          ctx.quadraticCurveTo(canvas.width / 2, canvas.height * 0.55, 0, canvas.height * 0.65);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = 'white';
          ctx.textAlign = 'center';
          
          // Use draggable positions for name and profession
          // Scale font size from preview size to canvas size using actual preview dimensions
          // This ensures font size matches exactly what user sees in preview
          const nameCanvasSize = (nameFontSize / previewWidth) * canvas.width;
          const professionCanvasSize = (professionFontSize / previewWidth) * canvas.width;
          
          // Set text alignment to center to match preview (which uses translate(-50%, -50%))
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          
          ctx.font = `700 ${nameCanvasSize}px "Hind Siliguri", sans-serif`;
          ctx.fillText(`আমি ${name}`, (canvas.width * namePosition.x) / 100, (canvas.height * namePosition.y) / 100);
          
          ctx.font = `400 ${professionCanvasSize}px "Hind Siliguri", sans-serif`;
          ctx.fillText(profession, (canvas.width * professionPosition.x) / 100, (canvas.height * professionPosition.y) / 100);

          ctx.fillStyle = '#bef264';
          ctx.font = `bold ${canvas.width * 0.035}px "Hind Siliguri", sans-serif`;
          const text = "ভোট দিব এবার দাঁড়িপাল্লায়";
          const textMetrics = ctx.measureText(text);
          ctx.fillRect((canvas.width - textMetrics.width)/2 - 10, canvas.height * 0.85, textMetrics.width + 20, 40);

          ctx.fillStyle = primaryColor;
          ctx.fillText(text, canvas.width * 0.5, canvas.height * 0.88);

          ctx.fillStyle = 'white';
          ctx.font = `bold ${canvas.width * 0.045}px "Hind Siliguri", sans-serif`;
          ctx.fillText('আপনি ও দেন', canvas.width * 0.5, canvas.height * 0.95);

        } else if (selectedBanner.id === 'banner-background-2') {
          // For banner-background-2, draw user text overlay on the background image
          // Background image is already drawn, so we only need to overlay user name and profession
          ctx.fillStyle = 'white';
          
          // Add text shadow for better visibility
          ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
          ctx.shadowBlur = 10;
          ctx.shadowOffsetX = 2;
          ctx.shadowOffsetY = 2;
          
          // Name text - use draggable position from state with selected font size
          // Scale font size from preview size to canvas size using actual preview dimensions
          // This ensures font size matches exactly what user sees in preview
          const nameCanvasSize = (nameFontSize / previewWidth) * canvas.width;
          const professionCanvasSize = (professionFontSize / previewWidth) * canvas.width;
          
          // Set text alignment to center to match preview (which uses translate(-50%, -50%))
          // Preview uses center alignment with transform translate, so canvas should also use center
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          
          ctx.font = `400 ${nameCanvasSize}px "Hind Siliguri", sans-serif`;
          ctx.fillText(name, (canvas.width * namePosition.x) / 100, (canvas.height * namePosition.y) / 100);
          
          // Profession text - use draggable position from state with selected font size
          ctx.font = `400 ${professionCanvasSize}px "Hind Siliguri", sans-serif`;
          ctx.fillText(profession, (canvas.width * professionPosition.x) / 100, (canvas.height * professionPosition.y) / 100);
          
          // Reset shadow
          ctx.shadowColor = 'transparent';
          ctx.shadowBlur = 0;
          ctx.shadowOffsetX = 0;
          ctx.shadowOffsetY = 0;

        } else {
          const textPositions = { nameY: 0.62, profY: 0.7, nameSize: 0.06, profSize: 0.045 };
  
          ctx.font = `bold ${canvas.width * textPositions.nameSize}px "Hind Siliguri", sans-serif`;
          ctx.fillText(name, canvas.width * 0.5, canvas.height * textPositions.nameY);
          
          ctx.font = `400 ${canvas.width * textPositions.profSize}px "Hind Siliguri", sans-serif`;
          ctx.fillText(profession, canvas.width * 0.5, canvas.height * textPositions.profY);
        }
      };

      if (selectedBanner.id === 'banner-background-1') {
        // Draw new banner from scratch
        const accentColor = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || 'hsl(75, 94%, 90%)';
        ctx.fillStyle = accentColor;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        if (processedImage) {
          await new Promise<void>((resolve, reject) => {
            const userImg = new Image();
            userImg.crossOrigin = 'anonymous';
            userImg.src = processedImage;
            userImg.onload = () => {
              const aspectRatio = userImg.width / userImg.height;
              const drawHeight = canvas.height * 0.7;
              const drawWidth = drawHeight * aspectRatio;
              const drawX = canvas.width * 0.05;
              const drawY = canvas.height * 0.15;
              ctx.drawImage(userImg, drawX, drawY, drawWidth, drawHeight);
              resolve();
            };
            userImg.onerror = () => {
              console.warn('Could not load user image for download');
              resolve(); // Continue even if image fails
            };
          });
        }
        
        drawText();
        triggerCanvasDownload(canvas);
        toast({
          title: 'সফল',
          description: 'ব্যানার ডাউনলোড হয়েছে',
        });

      } else if (selectedBanner.id === 'banner-background-2') {
        // Draw banner-background-2 using background image from bannerBg
        await new Promise<void>((resolve, reject) => {
          const bgImg = new Image();
          bgImg.crossOrigin = 'anonymous';
          bgImg.src = new URL(selectedBanner.imageUrl, window.location.origin).href;
          bgImg.onload = () => {
            // Draw background image
            ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);
            
            // Draw user image on top of background
            if (processedImage) {
              const userImg = new Image();
              userImg.crossOrigin = 'anonymous';
              userImg.src = processedImage;
              userImg.onload = () => {
                // Position user image to match preview exactly
                // Preview: top: '-1%', left: '5%', width: '55%', height: '58%'
                // Convert percentage to canvas coordinates
                const containerLeft = canvas.width * 0.05; // 5% from left
                const containerTop = canvas.height * -0.01; // -1% from top
                const containerWidth = canvas.width * 0.55; // 55% width
                const containerHeight = canvas.height * 0.58; // 58% height
                
                // Create rounded rectangle clipping path with rounded bottom corners
                // Matching preview's borderRadius: '50%' which creates rounded corners
                ctx.save();
                const borderRadius = Math.min(containerWidth, containerHeight) * 0.5; // 50% of smaller dimension
                const x = containerLeft;
                const y = containerTop;
                const w = containerWidth;
                const h = containerHeight;
                
                ctx.beginPath();
                // Start from top-left, rounded top-left corner
                ctx.moveTo(x + borderRadius, y);
                // Top edge
                ctx.lineTo(x + w - borderRadius, y);
                // Top-right rounded corner
                ctx.arc(x + w - borderRadius, y + borderRadius, borderRadius, -Math.PI / 2, 0, false);
                // Right edge
                ctx.lineTo(x + w, y + h - borderRadius);
                // Bottom-right rounded corner (নিচের দিক থেকে rounded)
                ctx.arc(x + w - borderRadius, y + h - borderRadius, borderRadius, 0, Math.PI / 2, false);
                // Bottom edge
                ctx.lineTo(x + borderRadius, y + h);
                // Bottom-left rounded corner (নিচের দিক থেকে rounded)
                ctx.arc(x + borderRadius, y + h - borderRadius, borderRadius, Math.PI / 2, Math.PI, false);
                // Left edge
                ctx.lineTo(x, y + borderRadius);
                // Top-left rounded corner
                ctx.arc(x + borderRadius, y + borderRadius, borderRadius, Math.PI, -Math.PI / 2, false);
                ctx.closePath();
                ctx.clip();
                
                // Draw user image to fill the container, matching preview's object-contain object-bottom
                const aspectRatio = userImg.width / userImg.height;
                let drawWidth, drawHeight, drawX, drawY;
                
                // Calculate size to fit container while maintaining aspect ratio (object-contain)
                if (containerWidth / containerHeight > aspectRatio) {
                  // Container is wider, fit to height
                  drawHeight = containerHeight;
                  drawWidth = drawHeight * aspectRatio;
                } else {
                  // Container is taller, fit to width
                  drawWidth = containerWidth;
                  drawHeight = drawWidth / aspectRatio;
                }
                
                // Center horizontally, align to bottom (object-bottom)
                drawX = containerLeft + (containerWidth - drawWidth) / 2;
                drawY = containerTop + containerHeight - drawHeight;
                
                ctx.drawImage(userImg, drawX, drawY, drawWidth, drawHeight);
                ctx.restore();
                
                // Draw text overlay
                drawText();
                triggerCanvasDownload(canvas);
                toast({
                  title: 'সফল',
                  description: 'ব্যানার ডাউনলোড হয়েছে',
                });
                resolve();
              };
              userImg.onerror = () => {
                console.warn('Could not load user image for download');
                drawText();
                triggerCanvasDownload(canvas);
                toast({
                  title: 'সফল',
                  description: 'ব্যানার ডাউনলোড হয়েছে',
                });
                resolve();
              };
            } else {
              // No user image, just draw text
              drawText();
              triggerCanvasDownload(canvas);
              toast({
                title: 'সফল',
                description: 'ব্যানার ডাউনলোড হয়েছে',
              });
              resolve();
            }
          };
          bgImg.onerror = () => {
            toast({ 
              title: 'ত্রুটি', 
              description: 'ব্যানার ব্যাকগ্রাউন্ড লোড করা যায়নি।', 
              variant: 'destructive' 
            });
            reject(new Error('Background image failed to load'));
          };
        });
      } else {
        await new Promise<void>((resolve, reject) => {
          const bgImg = new Image();
          bgImg.crossOrigin = 'anonymous';
          bgImg.src = new URL(selectedBanner.imageUrl, window.location.origin).href;
          bgImg.onload = () => {
            ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);
            resolve();
          };
          bgImg.onerror = () => {
            toast({ 
              title: 'ত্রুটি', 
              description: 'ব্যানার ব্যাকগ্রাউন্ড লোড করা যায়নি।', 
              variant: 'destructive' 
            });
            reject(new Error('Background image failed to load'));
          };
        });

        if (processedImage) {
          await new Promise<void>((resolve) => {
            const userImg = new Image();
            userImg.crossOrigin = 'anonymous';
            userImg.src = processedImage;
            userImg.onload = () => {
              const userImgContainer = { x: 0.35, y: 0.20, size: 0.3 };
              
              const drawSize = canvas.width * userImgContainer.size;
              const drawX = canvas.width * userImgContainer.x;
              const drawY = canvas.height * userImgContainer.y;
      
              ctx.save();
              ctx.beginPath();
              ctx.arc(drawX + drawSize / 2, drawY + drawSize / 2, drawSize / 2, 0, Math.PI * 2, true);
              ctx.closePath();
              ctx.clip();
              
              ctx.drawImage(userImg, drawX, drawY, drawSize, drawSize);
      
              ctx.restore();
              resolve();
            };
            userImg.onerror = () => {
              console.warn('Could not load user image for download');
              resolve(); // Continue even if image fails
            };
          });
        }
        
        drawText();
        triggerCanvasDownload(canvas);
        toast({
          title: 'সফল',
          description: 'ব্যানার ডাউনলোড হয়েছে',
        });
      }
    } catch (error) {
      console.error('Download error:', error);
      toast({
        title: 'ত্রুটি',
        description: 'ব্যানার ডাউনলোড করতে সমস্যা হয়েছে।',
        variant: 'destructive',
      });
    }
  };

  const triggerCanvasDownload = (canvas: HTMLCanvasElement) => {
    const dataUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = 'banner.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  return (
    <div className="flex flex-col min-h-screen bg-accent/30">
      <Header />
      <main className="flex-grow container mx-auto p-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <div className="flex justify-center lg:justify-start">
            <Editor
              name={name}
              setName={setName}
              profession={profession}
              setProfession={setProfession}
              handleImageUpload={handleImageUpload}
              handleDownload={handleDownload}
              isLoading={isLoading}
              bannerOptions={bannerBgs}
              selectedBanner={selectedBanner}
              setSelectedBanner={setSelectedBanner}
              nameFontSize={nameFontSize}
              setNameFontSize={setNameFontSize}
              professionFontSize={professionFontSize}
              setProfessionFontSize={setProfessionFontSize}
              availableFontSizes={availableFontSizes}
            />
          </div>
          <div className="flex justify-center lg:justify-end">
            <BannerPreview
              ref={bannerRef}
              name={name}
              profession={profession}
              processedImage={processedImage}
              isLoading={isLoading}
              bannerBg={selectedBanner}
              namePosition={namePosition}
              professionPosition={professionPosition}
              onNamePositionChange={setNamePosition}
              onProfessionPositionChange={setProfessionPosition}
              nameFontSize={nameFontSize}
              professionFontSize={professionFontSize}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
