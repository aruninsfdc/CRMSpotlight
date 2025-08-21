import { useState } from "react";
import { ObjectUploader } from "./ObjectUploader";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Image, X } from "lucide-react";

interface PostImageUploadProps {
  imageUrl?: string;
  onImageChange: (imageUrl: string | null) => void;
}

export function PostImageUpload({ imageUrl, onImageChange }: PostImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const { toast } = useToast();

  const handleGetUploadParameters = async () => {
    try {
      const response = await fetch('/api/objects/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      
      if (!response.ok) throw new Error('Failed to get upload URL');
      
      const { uploadURL } = await response.json();
      return {
        method: 'PUT' as const,
        url: uploadURL,
      };
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to prepare image upload",
        variant: "destructive",
      });
      throw error;
    }
  };

  const handleComplete = async (result: any) => {
    try {
      setIsUploading(true);
      
      if (result.successful && result.successful.length > 0) {
        const uploadedFile = result.successful[0];
        const imageURL = uploadedFile.uploadURL;

        // Set the ACL policy for the uploaded image
        const response = await fetch('/api/post-images', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ imageURL }),
        });

        if (!response.ok) throw new Error('Failed to process image');

        const { objectPath } = await response.json();
        
        // Update the form with the new image URL
        onImageChange(objectPath);

        toast({
          title: "Success",
          description: "Image uploaded successfully!",
        });
      }
    } catch (error) {
      console.error('Error processing uploaded image:', error);
      toast({
        title: "Error",
        description: "Failed to process uploaded image",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemoveImage = () => {
    onImageChange(null);
  };

  return (
    <div className="space-y-4">
      <Label htmlFor="post-image">Post Image</Label>
      
      {imageUrl ? (
        <div className="relative border border-border rounded-lg p-4">
          <img
            src={imageUrl}
            alt="Post preview"
            className="w-full h-48 object-cover rounded-md"
          />
          <Button
            type="button"
            variant="destructive"
            size="sm"
            className="absolute top-2 right-2"
            onClick={handleRemoveImage}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      ) : (
        <div className="border border-dashed border-border rounded-lg p-8 text-center">
          <ObjectUploader
            maxNumberOfFiles={1}
            maxFileSize={5242880} // 5MB
            onGetUploadParameters={handleGetUploadParameters}
            onComplete={handleComplete}
            buttonClassName="w-full"
          >
            <div className="flex items-center justify-center gap-2">
              <Image className="h-5 w-5" />
              <span>{isUploading ? "Uploading..." : "Add Post Image"}</span>
            </div>
          </ObjectUploader>
          <p className="text-sm text-muted-foreground mt-2">
            Upload an image to make your post more engaging (Max 5MB)
          </p>
        </div>
      )}
    </div>
  );
}