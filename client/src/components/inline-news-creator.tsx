import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Newspaper } from "lucide-react";
import { RichNewsEditor } from "./rich-news-editor";
import { useAuth } from "@/hooks/useAuth";
import { useQueryClient } from "@tanstack/react-query";

interface InlineNewsCreatorProps {
  onSuccess?: () => void;
}

export function InlineNewsCreator({ onSuccess }: InlineNewsCreatorProps) {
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
              <Newspaper className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-muted-foreground mb-4">
                Share breaking CRM industry news and updates with the community
              </p>
              <Button 
                onClick={() => setShowEditor(true)}
                className="px-8 professional-button"
              >
                <Plus className="h-4 w-4 mr-2" />
                Submit News
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <RichNewsEditor
        isOpen={showEditor}
        onClose={() => setShowEditor(false)}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ['/api/news'] });
          queryClient.invalidateQueries({ queryKey: ['/api/admin/news/pending'] });
          onSuccess?.();
        }}
      />
    </>
  );
}