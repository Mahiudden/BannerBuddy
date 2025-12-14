import React, { forwardRef, useState, useEffect, useRef, useCallback } from 'react';
import Image from 'next/image';
import { type ImagePlaceholder } from '@/lib/placeholder-images';
import { Skeleton } from '@/components/ui/skeleton';
import { Icons } from '@/components/icons';

interface BannerPreviewProps {
  name: string;
  profession: string;
  processedImage: string | null;
  isLoading: boolean;
  bannerBg: ImagePlaceholder | undefined;
  namePosition?: { x: number; y: number };
  professionPosition?: { x: number; y: number };
  onNamePositionChange?: (position: { x: number; y: number }) => void;
  onProfessionPositionChange?: (position: { x: number; y: number }) => void;
  nameFontSize?: number;
  professionFontSize?: number;
}

export const BannerPreview = forwardRef<HTMLDivElement, BannerPreviewProps>(
  ({ 
    name, 
    profession, 
    processedImage, 
    isLoading, 
    bannerBg,
    namePosition = { x: 8, y: 71.8 },
    professionPosition = { x: 8, y: 80.5 },
    onNamePositionChange,
    onProfessionPositionChange,
    nameFontSize = 48,
    professionFontSize = 30,
  }, ref) => {
    
    // Draggable hook for text elements
    const useDraggable = (
      position: { x: number; y: number },
      onPositionChange?: (pos: { x: number; y: number }) => void
    ) => {
      const [isDragging, setIsDragging] = useState(false);
      const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
      const elementRef = useRef<HTMLDivElement>(null);
      const containerRef = useRef<HTMLDivElement>(null);

      const handleStart = (clientX: number, clientY: number) => {
        if (!containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        setDragStart({
          x: clientX - rect.left,
          y: clientY - rect.top
        });
        setIsDragging(true);
      };

      const handleMove = useCallback((clientX: number, clientY: number) => {
        if (!isDragging || !containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        const x = ((clientX - rect.left) / rect.width) * 100;
        const y = ((clientY - rect.top) / rect.height) * 100;
        
        // Clamp values to stay within bounds
        const clampedX = Math.max(0, Math.min(100, x));
        const clampedY = Math.max(0, Math.min(100, y));
        
        onPositionChange?.({ x: clampedX, y: clampedY });
      }, [isDragging, onPositionChange]);

      const handleEnd = () => {
        setIsDragging(false);
      };

      useEffect(() => {
        if (!isDragging) return;

        const handleMouseMove = (e: MouseEvent) => {
          e.preventDefault();
          handleMove(e.clientX, e.clientY);
        };
        const handleMouseUp = () => {
          handleEnd();
        };
        const handleTouchMove = (e: TouchEvent) => {
          e.preventDefault();
          if (e.touches[0]) handleMove(e.touches[0].clientX, e.touches[0].clientY);
        };
        const handleTouchEnd = () => {
          handleEnd();
        };

        document.addEventListener('mousemove', handleMouseMove, { passive: false });
        document.addEventListener('mouseup', handleMouseUp);
        document.addEventListener('touchmove', handleTouchMove, { passive: false });
        document.addEventListener('touchend', handleTouchEnd);

        return () => {
          document.removeEventListener('mousemove', handleMouseMove);
          document.removeEventListener('mouseup', handleMouseUp);
          document.removeEventListener('touchmove', handleTouchMove);
          document.removeEventListener('touchend', handleTouchEnd);
        };
      }, [isDragging, handleMove]);

      return {
        elementRef,
        containerRef,
        style: {
          position: 'absolute' as const,
          left: `${position.x}%`,
          top: `${position.y}%`,
          transform: 'translate(-50%, -50%)',
          cursor: isDragging ? 'grabbing' : 'grab',
          userSelect: 'none' as const,
          touchAction: 'none' as const,
        },
        onMouseDown: (e: React.MouseEvent) => {
          e.preventDefault();
          handleStart(e.clientX, e.clientY);
        },
        onTouchStart: (e: React.TouchEvent) => {
          e.preventDefault();
          if (e.touches[0]) handleStart(e.touches[0].clientX, e.touches[0].clientY);
        },
      };
    };

    const nameDrag = useDraggable(namePosition, onNamePositionChange);
    const professionDrag = useDraggable(professionPosition, onProfessionPositionChange);
    
    if (bannerBg?.id === 'banner-background-2') {
      // Template matching the provided image design - uses background image from bannerBg
      return (
        <div className="w-full flex items-center justify-center p-4 md:p-0">
          <div
            id="banner-container"
            ref={ref}
            className="relative w-full aspect-[1/1] max-w-xl shadow-2xl rounded-lg overflow-hidden"
          >
            {/* Background image from bannerBg - contains logo and template elements */}
            {/* Render first with lower z-index so user image can appear on top in designated area */}
            {bannerBg && (
              <Image
                src={bannerBg.imageUrl}
                alt={bannerBg.description}
                fill
                className="object-cover"
                priority
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                style={{ zIndex: 1 }}
              />
            )}

            {/* User image layer - positioned in designated area where template has space for user photo */}
            {/* Rounded container with right side cut off to prevent covering logo */}
            <div 
              className="absolute overflow-hidden"
              style={{ 
                top: '-1%', 
                left: '5%', 
                width: '55%', 
                height: '58%',
                zIndex: 2,
                clipPath: 'circle(70% at 35% 50%)', // Circular clip positioned on left side
                WebkitClipPath: 'circle(70% at 35% 50%)', // Safari support
                borderRadius: '50%'
              }}
            >
              {/* Inner container with round shape and clip to prevent logo coverage */}
              <div 
                className="absolute inset-0"
                style={{
                  clipPath: 'circle(70% at 35% 50%)', // Circular clip positioned on left side
                  WebkitClipPath: 'circle(70% at 35% 50%)', // Safari support
                  borderRadius: '50%'
                }}
              >
                {isLoading && (
                  <div className="w-full h-full flex items-center justify-center">
                    <Skeleton className="w-full h-full" />
                  </div>
                )}
                {!isLoading && processedImage && (
                  <Image
                    src={processedImage}
                    alt="User's processed image"
                    fill
                    className="object-contain object-bottom"
                  />
                )}
                {!isLoading && !processedImage && (
                  <div className="w-full h-full bg-slate-200/50"></div>
                )}
              </div>
            </div>
            {/* Draggable User name - can be moved anywhere */}
            <div 
              ref={nameDrag.containerRef}
              className="absolute inset-0 z-10 pointer-events-none"
            >
              <div
                ref={nameDrag.elementRef}
                style={{
                  ...nameDrag.style,
                  pointerEvents: 'auto',
                }}
                onMouseDown={nameDrag.onMouseDown}
                onTouchStart={nameDrag.onTouchStart}
                className="text-white font-bengali select-none"
              >
                <h2 
                  className="font-normal drop-shadow-lg whitespace-nowrap"
                  style={{ fontSize: `${nameFontSize}px` }}
                >
                  {name}
                </h2>
              </div>
            </div>

            {/* Draggable Profession - can be moved anywhere */}
            <div 
              ref={professionDrag.containerRef}
              className="absolute inset-0 z-10 pointer-events-none"
            >
              <div
                ref={professionDrag.elementRef}
                style={{
                  ...professionDrag.style,
                  pointerEvents: 'auto' as const,
                }}
                onMouseDown={professionDrag.onMouseDown}
                onTouchStart={professionDrag.onTouchStart}
                className="text-white font-bengali select-none"
              >
                <p 
                  className="font-normal drop-shadow-lg whitespace-nowrap"
                  style={{ fontSize: `${professionFontSize}px` }}
                >
                  {profession}
                </p>
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (bannerBg?.id === 'banner-background-1') {
      return (
        <div className="w-full flex items-center justify-center p-4 md:p-0">
          <div
            id="banner-container"
            ref={ref}
            className="relative w-full aspect-[1/1] max-w-xl shadow-2xl rounded-lg overflow-hidden bg-accent"
          >
            {/* Decorative elements */}
            <div className="absolute top-[5%] left-[5%] text-red-500 text-2xl">
              <p>...</p>
              <p>...</p>
              <p>...</p>
              <p>...</p>
            </div>
             <div className="absolute top-[6%] left-[10%] text-red-500 text-lg">
                <span className="inline-block -translate-y-2">*</span>
                <span className="inline-block translate-y-2">*</span>
            </div>
            <div className="absolute top-[8%] left-[15%] text-red-500 text-lg">
                <span className="inline-block -translate-y-2">*</span>
                <span className="inline-block translate-y-2">*</span>
            </div>
            
            <div 
              className="absolute overflow-hidden"
              style={{ top: '15%', left: '5%', width: '55%', height: '70%' }}
            >
              {isLoading && (
                <div className="w-full h-full flex items-center justify-center">
                  <Skeleton className="w-full h-full" />
                </div>
              )}
              {!isLoading && processedImage && (
                <Image
                  src={processedImage}
                  alt="User's processed image"
                  fill
                  className="object-contain object-bottom"
                />
              )}
              {!isLoading && !processedImage && (
                <div className="w-full h-full bg-slate-300"></div>
              )}
            </div>
            
            <div className="absolute top-[15%] right-[5%] text-center text-red-600 font-bold font-bengali">
                <p className="text-3xl">গণভোটে হ্যাঁ দিন</p>
                <p className="text-3xl mt-2">দাঁড়িপাল্লায় ভোট দিন</p>
                <div className="flex justify-center mt-2">
                    <Icons.Scales className="w-16 h-16 text-primary" />
                </div>
            </div>

            <div className="absolute top-[35%] right-[5%] w-[100px] h-[100px]">
                <Icons.Calligraphy className="w-full h-full" />
            </div>
            

            <div className="absolute bottom-0 left-0 w-full h-[35%] bg-primary">
                <div className="absolute -top-12 left-0 w-full h-24 bg-accent rounded-t-[50%]"></div>
                <div className="absolute z-10 w-full text-center text-white p-4 font-bengali">
                  <p className="mt-4 text-2xl bg-lime-300 text-primary font-bold inline-block px-4 py-1">
                    ভোট দিব এবার দাঁড়িপাল্লায়
                  </p>
                  <p className="mt-2 text-3xl font-bold">আপনি ও দেন</p>
                </div>
            </div>

            {/* Draggable User name for banner-background-1 */}
            <div 
              ref={nameDrag.containerRef}
              className="absolute inset-0 z-20 pointer-events-none"
            >
              <div
                ref={nameDrag.elementRef}
                style={{
                  ...nameDrag.style,
                  pointerEvents: 'auto',
                }}
                onMouseDown={nameDrag.onMouseDown}
                onTouchStart={nameDrag.onTouchStart}
                className="text-white font-bengali select-none"
              >
                <h2 
                  className="font-bold drop-shadow-lg whitespace-nowrap"
                  style={{ fontSize: `${nameFontSize}px` }}
                >
                  আমি {name}
                </h2>
              </div>
            </div>

            {/* Draggable Profession for banner-background-1 */}
            <div 
              ref={professionDrag.containerRef}
              className="absolute inset-0 z-20 pointer-events-none"
            >
              <div
                ref={professionDrag.elementRef}
                style={{
                  ...professionDrag.style,
                  pointerEvents: 'auto',
                }}
                onMouseDown={professionDrag.onMouseDown}
                onTouchStart={professionDrag.onTouchStart}
                className="text-white font-bengali select-none"
              >
                <p 
                  className="font-normal drop-shadow-lg whitespace-nowrap"
                  style={{ fontSize: `${professionFontSize}px` }}
                >
                  {profession}
                </p>
              </div>
            </div>
             <div className="absolute bottom-[28%] left-[5%]">
                <Icons.Seal className="w-24 h-24" />
            </div>


          </div>
        </div>
      );
    }

    const userImageStyle = { top: '20%', left: '35%', width: '30%', height: '30%' };

    const nameTextStyle = { top: '62%', fontSize: 'text-4xl' };
      
    const professionTextStyle = { top: '70%', fontSize: 'text-2xl' };

    return (
      <div className="w-full flex items-center justify-center p-4 md:p-0">
        <div
          id="banner-container"
          ref={ref}
          className="relative w-full aspect-[1/1] max-w-xl shadow-2xl rounded-lg overflow-hidden bg-gray-200"
        >
          {bannerBg && (
            <Image
              src={bannerBg.imageUrl}
              alt={bannerBg.description}
              fill
              className="object-cover"
              data-ai-hint={bannerBg.imageHint}
              priority
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          )}

          <div 
            className="absolute rounded-full overflow-hidden"
            style={userImageStyle}
          >
            {isLoading && (
              <div className="w-full h-full flex items-center justify-center">
                <Skeleton className="w-full h-full rounded-full" />
              </div>
            )}
            {!isLoading && processedImage && (
              <Image
                src={processedImage}
                alt="User's processed image"
                fill
                className="object-cover"
              />
            )}
            {!isLoading && !processedImage && (
              <div className="w-full h-full bg-slate-300 rounded-full"></div>
            )}
          </div>
          
          <div 
            className="absolute left-0 w-full text-center text-white font-bengali"
            style={{ top: nameTextStyle.top }}
          >
            <h2
              className={`font-bold font-headline ${nameTextStyle.fontSize}`}
            >
              {name}
            </h2>
          </div>
          <div 
            className="absolute left-0 w-full text-center text-white font-bengali"
            style={{ top: professionTextStyle.top }}
          >
            <p
              className={`font-normal inline-block ${professionTextStyle.fontSize}`}
            >
              {profession}
            </p>
          </div>
        </div>
      </div>
    );
  }
);

BannerPreview.displayName = 'BannerPreview';
