'use client';

import React, { ChangeEvent, useRef } from 'react';
import Image from 'next/image';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Upload, Download, Loader2, Bell } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { type ImagePlaceholder } from '@/lib/placeholder-images';
import { cn } from '@/lib/utils';

interface EditorProps {
  name: string;
  setName: (name: string) => void;
  profession: string;
  setProfession: (profession: string) => void;
  handleImageUpload: (file: File) => void;
  handleDownload: () => void;
  isLoading: boolean;
  bannerOptions: ImagePlaceholder[];
  selectedBanner: ImagePlaceholder;
  setSelectedBanner: (banner: ImagePlaceholder) => void;
  nameFontSize: number;
  setNameFontSize: (size: number) => void;
  professionFontSize: number;
  setProfessionFontSize: (size: number) => void;
  availableFontSizes: Array<{ label: string; value: number }>;
}

export function Editor({
  name,
  setName,
  profession,
  setProfession,
  handleImageUpload,
  handleDownload,
  isLoading,
  bannerOptions,
  selectedBanner,
  setSelectedBanner,
  nameFontSize,
  setNameFontSize,
  professionFontSize,
  setProfessionFontSize,
  availableFontSizes,
}: EditorProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const onFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleImageUpload(file);
    }
  };

  const onButtonClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <Card className="w-full max-w-md shadow-lg border-2 border-primary/20">
      <CardHeader>
        <CardTitle className="font-headline text-primary">
          আপনার ব্যানার তৈরি করুন
        </CardTitle>
        <CardDescription>
          আপনার ছবি আপলোড করুন এবং বিবরণ পরিবর্তন করুন।
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Label>ব্যানার নির্বাচন করুন</Label>
            <Bell className="h-4 w-4 text-primary" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            {bannerOptions.map((banner) => (
              <button
                key={banner.id}
                onClick={() => setSelectedBanner(banner)}
                className={cn(
                  'rounded-lg overflow-hidden border-2 transition-all',
                  selectedBanner.id === banner.id
                    ? 'border-primary ring-2 ring-primary'
                    : 'border-transparent hover:border-primary/50'
                )}
                disabled={isLoading}
              >
                <div className="aspect-square relative">
                  <Image
                    src={banner.imageUrl}
                    alt={banner.description}
                    fill
                    className="object-cover"
                  />
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="picture">আপনার ছবি</Label>
          <input
            type="file"
            ref={fileInputRef}
            onChange={onFileChange}
            className="hidden"
            accept="image/png, image/jpeg, image/webp"
            disabled={isLoading}
          />
          <Button
            onClick={onButtonClick}
            variant="outline"
            className="w-full"
            disabled={isLoading}
          >
            {isLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Upload className="mr-2 h-4 w-4" />
            )}
            ছবি আপলোড করুন
          </Button>
        </div>

        <div className="space-y-2">
          <Label htmlFor="name">নাম</Label>
          <Input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={isLoading}
            placeholder="আপনার নাম লিখুন"
          />
          <div className="space-y-1">
            <Label htmlFor="nameFontSize" className="text-sm text-muted-foreground">ফন্ট সাইজ</Label>
            <Select 
              value={nameFontSize.toString()} 
              onValueChange={(value) => setNameFontSize(Number(value))} 
              disabled={isLoading}
            >
              <SelectTrigger id="nameFontSize" className="w-full">
                <SelectValue placeholder="ফন্ট সাইজ নির্বাচন করুন" />
              </SelectTrigger>
              <SelectContent>
                {availableFontSizes.map((size) => (
                  <SelectItem key={size.value} value={size.value.toString()}>
                    {size.label} ({size.value}px)
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="profession">পেশা</Label>
          <Input
            id="profession"
            value={profession}
            onChange={(e) => setProfession(e.target.value)}
            disabled={isLoading}
            placeholder="আপনার পেশা লিখুন"
          />
          <div className="space-y-1">
            <Label htmlFor="professionFontSize" className="text-sm text-muted-foreground">ফন্ট সাইজ</Label>
            <Select 
              value={professionFontSize.toString()} 
              onValueChange={(value) => setProfessionFontSize(Number(value))} 
              disabled={isLoading}
            >
              <SelectTrigger id="professionFontSize" className="w-full">
                <SelectValue placeholder="ফন্ট সাইজ নির্বাচন করুন" />
              </SelectTrigger>
              <SelectContent>
                {availableFontSizes.map((size) => (
                  <SelectItem key={size.value} value={size.value.toString()}>
                    {size.label} ({size.value}px)
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <Button onClick={handleDownload} className="w-full" disabled={isLoading}>
          <Download className="mr-2 h-4 w-4" />
          ব্যানার ডাউনলোড করুন
        </Button>
      </CardContent>
    </Card>
  );
}
