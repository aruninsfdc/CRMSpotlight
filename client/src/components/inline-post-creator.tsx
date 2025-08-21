import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, PenTool } from "lucide-react";
import { RichPostEditor } from "./rich-post-editor";
import { useAuth } from "@/hooks/useAuth";
import { useQueryClient } from "@tanstack/react-query";

interface InlinePostCreatorProps {
  onSuccess?: () => void;
}

export function InlinePostCreator({ onSuccess }: InlinePostCreatorProps) {
  const [showEditor, setShowEditor] = useState(false);
  const { user } = useAuth();
  const queryClient = useQueryClient();

  if (!user) return null;

  return (
    <>
      <Card className="mb-6 border-dashed border-2 border-border hover:border-primary/50 transition-colors">
        <CardContent className="p-6">
          <div className="flex items-center justify-center gap-4">
            <div className="text-center">
              <PenTool className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-muted-foreground mb-4">
                Share your CRM insights and expertise with the community
              </p>
              <Button 
                onClick={() => setShowEditor(true)}
                className="px-8"
              >
                <Plus className="h-4 w-4 mr-2" />
                Write a Post
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <RichPostEditor
        isOpen={showEditor}
        onClose={() => setShowEditor(false)}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
          onSuccess?.();
        }}
      />
    </>
  );
}