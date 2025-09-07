import { useState, useRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { 
  Bold, Italic, Underline, List, ListOrdered, Quote, Link, Image, 
  Type, AlignLeft, AlignCenter, AlignRight, Undo, Redo, Save, Eye, 
  Send, X, Plus, Heading1, Heading2, Heading3, Code, Strikethrough, Hash
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { Category } from "@shared/schema";

const postFormSchema = z.object({
  title: z.string().min(1, "Title is required"),
  slug: z.string().min(1, "Slug is required"),
  excerpt: z.string().optional(),
  content: z.string().min(1, "Content is required"),
  imageUrl: z.string().url().optional().or(z.literal("")),
  tags: z.array(z.string()).optional(),
  categoryId: z.string().optional(),
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
});

type PostFormData = z.infer<typeof postFormSchema>;

interface RichPostEditorProps {
  isOpen: boolean;
  onClose: () => void;
  post?: any;
  onSuccess?: () => void;
}

export function RichPostEditor({ isOpen, onClose, post, onSuccess }: RichPostEditorProps) {
  const [activeTools, setActiveTools] = useState<Set<string>>(new Set());
  const [imageUrl, setImageUrl] = useState("");
  const [currentTag, setCurrentTag] = useState("");
  const [tags, setTags] = useState<string[]>(post?.tags || []);
  const contentRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const { data: categories } = useQuery({
    queryKey: ["/api/categories"],
    queryFn: async () => {
      const response = await fetch('/api/categories');
      if (!response.ok) throw new Error('Failed to fetch categories');
      return response.json() as Promise<Category[]>;
    },
  });

  const form = useForm<PostFormData>({
    resolver: zodResolver(postFormSchema),
    defaultValues: {
      title: post?.title || "",
      slug: post?.slug || "",
      excerpt: post?.excerpt || "",
      content: post?.content || "",
      imageUrl: post?.imageUrl || "",
      tags: post?.tags || [],
      categoryId: post?.categoryId || "",
      featured: post?.featured || false,
      published: post?.published || true,
    },
  });

  // Auto-generate slug from title
  useEffect(() => {
    const title = form.watch("title");
    if (title && !post) {
      const slug = title
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .trim();
      form.setValue("slug", slug);
    }
  }, [form.watch("title")]);

  // Sync content with form when contentRef changes
  useEffect(() => {
    if (contentRef.current) {
      const content = contentRef.current.innerHTML;
      form.setValue("content", content);
    }
  });

  const execCommand = (command: string, value?: string) => {
    document.execCommand(command, false, value);
    contentRef.current?.focus();
    
    // Update active tools state
    const newActiveTools = new Set(activeTools);
    if (document.queryCommandState(command)) {
      newActiveTools.add(command);
    } else {
      newActiveTools.delete(command);
    }
    setActiveTools(newActiveTools);
  };

  const insertImage = () => {
    if (imageUrl) {
      execCommand("insertImage", imageUrl);
      setImageUrl("");
    }
  };

  const addTag = () => {
    if (currentTag && !tags.includes(currentTag)) {
      const newTags = [...tags, currentTag];
      setTags(newTags);
      form.setValue("tags", newTags);
      setCurrentTag("");
    }
  };

  const removeTag = (tagToRemove: string) => {
    const newTags = tags.filter(tag => tag !== tagToRemove);
    setTags(newTags);
    form.setValue("tags", newTags);
  };

  const handleSubmit = async (data: PostFormData) => {
    try {
      const content = contentRef.current?.innerHTML || "";
      const payload = {
        ...data,
        content,
        slug: data.slug || data.title.toLowerCase().replace(/\s+/g, "-"),
      };

      if (post) {
        await apiRequest(`/api/posts/${post.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        toast({
          title: "Success",
          description: "Post updated successfully",
        });
      } else {
        await apiRequest("/api/posts", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        toast({
          title: "Success",
          description: data.published ? "Post created and published" : "Post saved as draft",
        });
      }

      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/posts/all"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/posts/pending"] });
      
      onSuccess?.();
      onClose();
      form.reset();
      if (contentRef.current) {
        contentRef.current.innerHTML = "";
      }
    } catch (error) {
      console.error("Error saving post:", error);
      toast({
        title: "Error",
        description: "Failed to save post",
        variant: "destructive",
      });
    }
  };

  const saveAsDraft = () => {
    form.setValue("published", false);
    form.handleSubmit(handleSubmit)();
  };

  const publishPost = () => {
    form.setValue("published", true);
    form.handleSubmit(handleSubmit)();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-6xl max-h-[90vh] overflow-y-auto">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="text-2xl font-bold">
            {post ? "Edit Post" : "Create New Post"}
          </CardTitle>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Post Metadata */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Title</label>
              <Input
                placeholder="Enter post title..."
                {...form.register("title")}
                className="text-lg"
              />
              {form.formState.errors.title && (
                <p className="text-sm text-destructive mt-1">
                  {form.formState.errors.title.message}
                </p>
              )}
            </div>
            
            <div>
              <label className="text-sm font-medium mb-2 block">Slug</label>
              <Input
                placeholder="post-url-slug"
                {...form.register("slug")}
              />
              {form.formState.errors.slug && (
                <p className="text-sm text-destructive mt-1">
                  {form.formState.errors.slug.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">Excerpt (Optional)</label>
            <Input
              placeholder="Brief description of your post..."
              {...form.register("excerpt")}
            />
          </div>

          {/* Tags Section */}
          <div>
            <label className="text-sm font-medium mb-2 block">Tags</label>
            <div className="flex gap-2 mb-2">
              <Input
                placeholder="Add a tag..."
                value={currentTag}
                onChange={(e) => setCurrentTag(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addTag();
                  }
                }}
                className="flex-1"
              />
              <Button
                type="button"
                variant="outline"
                onClick={addTag}
                disabled={!currentTag || tags.includes(currentTag)}
              >
                <Hash className="h-4 w-4 mr-1" />
                Add
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <Badge
                  key={tag}
                  variant="secondary"
                  className="cursor-pointer"
                  onClick={() => removeTag(tag)}
                >
                  {tag}
                  <X className="h-3 w-3 ml-1" />
                </Badge>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Category</label>
              <Select onValueChange={(value) => form.setValue("categoryId", value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories?.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Featured Image URL</label>
              <Input
                placeholder="https://example.com/image.jpg"
                {...form.register("imageUrl")}
              />
            </div>

            <div className="flex items-center space-x-4 pt-6">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="featured"
                  checked={form.watch("featured")}
                  onCheckedChange={(checked) => form.setValue("featured", !!checked)}
                />
                <label htmlFor="featured" className="text-sm font-medium">
                  Featured Post
                </label>
              </div>
            </div>
          </div>

          <Separator />

          {/* Rich Text Editor Toolbar */}
          <div className="border rounded-lg">
            <div className="flex flex-wrap items-center gap-1 p-3 border-b bg-muted/50">
              {/* Text Formatting */}
              <div className="flex items-center gap-1 pr-2 border-r">
                <Button
                  type="button"
                  variant={activeTools.has("bold") ? "default" : "ghost"}
                  size="sm"
                  onClick={() => execCommand("bold")}
                >
                  <Bold className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant={activeTools.has("italic") ? "default" : "ghost"}
                  size="sm"
                  onClick={() => execCommand("italic")}
                >
                  <Italic className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant={activeTools.has("underline") ? "default" : "ghost"}
                  size="sm"
                  onClick={() => execCommand("underline")}
                >
                  <Underline className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant={activeTools.has("strikeThrough") ? "default" : "ghost"}
                  size="sm"
                  onClick={() => execCommand("strikeThrough")}
                >
                  <Strikethrough className="h-4 w-4" />
                </Button>
              </div>

              {/* Headings */}
              <div className="flex items-center gap-1 pr-2 border-r">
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
              </div>

              {/* Lists and Alignment */}
              <div className="flex items-center gap-1 pr-2 border-r">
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
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => execCommand("formatBlock", "blockquote")}
                >
                  <Quote className="h-4 w-4" />
                </Button>
              </div>

              {/* Alignment */}
              <div className="flex items-center gap-1 pr-2 border-r">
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
              </div>

              {/* Insert Image */}
              <div className="flex items-center gap-2">
                <Input
                  placeholder="Image URL"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="w-40 h-8"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={insertImage}
                >
                  <Image className="h-4 w-4" />
                </Button>
              </div>

              {/* Undo/Redo */}
              <div className="flex items-center gap-1 ml-auto">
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
              className="min-h-[400px] p-4 prose prose-sm max-w-none focus:outline-none border-none"
              style={{ maxWidth: "none" }}
              data-placeholder="Start writing your post..."
              dangerouslySetInnerHTML={{ __html: post?.content || "" }}
              onInput={() => {
                const content = contentRef.current?.innerHTML || "";
                form.setValue("content", content);
              }}
            />
          </div>

          {form.formState.errors.content && (
            <p className="text-sm text-destructive">
              {form.formState.errors.content.message}
            </p>
          )}

          {/* Action Buttons */}
          <div className="flex justify-between items-center pt-4 border-t">
            <div className="flex items-center gap-2">
              <Badge variant="outline">
                {user?.isAdmin ? "Admin" : "User"} Mode
              </Badge>
              {!user?.isAdmin && (
                <span className="text-sm text-muted-foreground">
                  Posts require admin approval before publishing
                </span>
              )}
            </div>

            <div className="flex gap-2">
              <Button variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button variant="outline" onClick={saveAsDraft}>
                <Save className="h-4 w-4 mr-2" />
                Save Draft
              </Button>
              <Button onClick={publishPost}>
                <Send className="h-4 w-4 mr-2" />
                {user?.isAdmin ? "Publish" : "Submit for Review"}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}