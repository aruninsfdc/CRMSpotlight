import { useState, useRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  Bold, Italic, Underline, List, ListOrdered, Quote, Link, Image, 
  Type, AlignLeft, AlignCenter, AlignRight, Undo, Redo, Save, Eye, 
  Send, X, Plus, Heading1, Heading2, Heading3, Code, Strikethrough
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import type { News } from "@shared/schema";

const newsFormSchema = z.object({
  title: z.string().min(1, "Title is required"),
  content: z.string().min(1, "Content is required"),
  imageUrl: z.string().url().optional().or(z.literal("")),
  sourceUrl: z.string().url().optional().or(z.literal("")),
  sourceName: z.string().optional(),
  featured: z.boolean().default(false),
});

type NewsFormData = z.infer<typeof newsFormSchema>;

interface RichNewsEditorProps {
  isOpen: boolean;
  onClose: () => void;
  news?: News | null;
  onSuccess?: () => void;
}

export function RichNewsEditor({ isOpen, onClose, news, onSuccess }: RichNewsEditorProps) {
  const [showPreview, setShowPreview] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const { user } = useAuth();

  const form = useForm<NewsFormData>({
    resolver: zodResolver(newsFormSchema),
    defaultValues: {
      title: "",
      content: "",
      imageUrl: "",
      sourceUrl: "",
      sourceName: "",
      featured: false,
    },
  });

  // Reset form when news prop changes
  useEffect(() => {
    if (news) {
      form.reset({
        title: news.title,
        content: news.content,
        imageUrl: news.imageUrl || "",
        sourceUrl: news.source || "",
        sourceName: "",
        featured: news.featured || false,
      });
      if (contentRef.current) {
        contentRef.current.innerHTML = news.content;
      }
    } else {
      form.reset({
        title: "",
        content: "",
        imageUrl: "",
        sourceUrl: "",
        sourceName: "",
        featured: false,
      });
      if (contentRef.current) {
        contentRef.current.innerHTML = "";
      }
    }
  }, [news, form]);

  const execCommand = (command: string, value?: string) => {
    document.execCommand(command, false, value);
    if (contentRef.current) {
      const content = contentRef.current.innerHTML;
      form.setValue("content", content);
    }
  };

  const insertHTML = (html: string) => {
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      range.deleteContents();
      range.insertNode(range.createContextualFragment(html));
      range.collapse(false);
      selection.removeAllRanges();
      selection.addRange(range);
    }
    if (contentRef.current) {
      const content = contentRef.current.innerHTML;
      form.setValue("content", content);
    }
  };

  const handleSubmit = async (data: NewsFormData) => {
    try {
      if (news?.id) {
        // Update existing news
        await apiRequest(`/api/admin/news/${news.id}`, "PUT", data);
        toast({
          title: "Success",
          description: "News article updated successfully",
        });
      } else {
        // Create new news
        await apiRequest("/api/news", "POST", data);
        toast({
          title: "Success",
          description: "News article submitted for review",
        });
      }
      onSuccess?.();
      onClose();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save news article",
        variant: "destructive",
      });
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-5xl max-h-[90vh] overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>{news ? "Edit News Article" : "Create News Article"}</CardTitle>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowPreview(!showPreview)}
            >
              <Eye className="h-4 w-4 mr-2" />
              {showPreview ? "Edit" : "Preview"}
            </Button>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>

        <CardContent className="overflow-y-auto">
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            {/* Title */}
            <div>
              <Input
                placeholder="News headline..."
                {...form.register("title")}
                className="text-2xl font-bold border-none px-0 focus-visible:ring-0"
              />
              {form.formState.errors.title && (
                <p className="text-sm text-destructive mt-1">
                  {form.formState.errors.title.message}
                </p>
              )}
            </div>

            {/* Metadata */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Image URL</label>
                <Input
                  placeholder="https://example.com/image.jpg"
                  {...form.register("imageUrl")}
                />
              </div>
              <div>
                <label className="text-sm font-medium">Source Name</label>
                <Input
                  placeholder="e.g., TechCrunch, Forbes"
                  {...form.register("sourceName")}
                />
              </div>
              <div className="md:col-span-2">
                <label className="text-sm font-medium">Source URL</label>
                <Input
                  placeholder="https://source-website.com/article"
                  {...form.register("sourceUrl")}
                />
              </div>
            </div>

            {/* Featured Checkbox */}
            <div className="flex items-center space-x-2">
              <Checkbox
                id="featured"
                checked={form.watch("featured")}
                onCheckedChange={(checked) => form.setValue("featured", !!checked)}
              />
              <label htmlFor="featured" className="text-sm font-medium">
                Featured Article
              </label>
            </div>

            <Separator />

            {!showPreview ? (
              <>
                {/* Toolbar */}
                <div className="border rounded-lg p-2 bg-muted/30">
                  <div className="flex flex-wrap gap-1">
                    {/* Text Formatting */}
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => execCommand("bold")}
                    >
                      <Bold className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => execCommand("italic")}
                    >
                      <Italic className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => execCommand("underline")}
                    >
                      <Underline className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => execCommand("strikeThrough")}
                    >
                      <Strikethrough className="h-4 w-4" />
                    </Button>

                    <div className="w-px h-6 bg-border mx-1" />

                    {/* Headers */}
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => execCommand("formatBlock", "h1")}
                    >
                      <Heading1 className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => execCommand("formatBlock", "h2")}
                    >
                      <Heading2 className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => execCommand("formatBlock", "h3")}
                    >
                      <Heading3 className="h-4 w-4" />
                    </Button>

                    <div className="w-px h-6 bg-border mx-1" />

                    {/* Lists */}
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => execCommand("insertUnorderedList")}
                    >
                      <List className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => execCommand("insertOrderedList")}
                    >
                      <ListOrdered className="h-4 w-4" />
                    </Button>

                    <div className="w-px h-6 bg-border mx-1" />

                    {/* Alignment */}
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => execCommand("justifyLeft")}
                    >
                      <AlignLeft className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => execCommand("justifyCenter")}
                    >
                      <AlignCenter className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => execCommand("justifyRight")}
                    >
                      <AlignRight className="h-4 w-4" />
                    </Button>

                    <div className="w-px h-6 bg-border mx-1" />

                    {/* Quote */}
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => execCommand("formatBlock", "blockquote")}
                    >
                      <Quote className="h-4 w-4" />
                    </Button>

                    {/* Code */}
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => execCommand("formatBlock", "pre")}
                    >
                      <Code className="h-4 w-4" />
                    </Button>

                    <div className="w-px h-6 bg-border mx-1" />

                    {/* Undo/Redo */}
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => execCommand("undo")}
                    >
                      <Undo className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => execCommand("redo")}
                    >
                      <Redo className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {/* Content Editor */}
                <div
                  ref={contentRef}
                  contentEditable
                  suppressContentEditableWarning
                  className="min-h-[400px] p-4 prose prose-sm max-w-none focus:outline-none border border-border rounded-lg"
                  style={{ maxWidth: "none" }}
                  data-placeholder="Start writing your news article..."
                  onInput={() => {
                    const content = contentRef.current?.innerHTML || "";
                    form.setValue("content", content);
                  }}
                />
              </>
            ) : (
              /* Preview */
              <div className="border border-border rounded-lg p-6">
                <h1 className="text-3xl font-bold mb-4">{form.watch("title")}</h1>
                <div 
                  className="prose prose-sm max-w-none"
                  dangerouslySetInnerHTML={{ __html: form.watch("content") }}
                />
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex justify-between pt-6">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <div className="flex gap-2">
                <Button type="submit" disabled={form.formState.isSubmitting}>
                  <Send className="h-4 w-4 mr-2" />
                  {news ? "Update Article" : "Submit for Review"}
                </Button>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}