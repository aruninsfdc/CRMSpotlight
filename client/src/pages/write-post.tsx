import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { RichPostEditor } from "@/components/rich-post-editor";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link, useLocation } from "wouter";
import { ArrowLeft, FileEdit } from "lucide-react";

export default function WritePostPage() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [isEditorOpen, setIsEditorOpen] = useState(false);

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Please log in to write a post</h1>
          <Link href="/api/auth/login">
            <Button>Log In</Button>
          </Link>
        </div>
      </div>
    );
  }

  const handleSuccess = () => {
    setIsEditorOpen(false);
    setLocation("/my-posts");
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <Link href="/my-posts">
          <Button variant="ghost" size="sm" className="mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to My Posts
          </Button>
        </Link>
        
        <div className="flex items-center gap-3 mb-2">
          <FileEdit className="h-8 w-8 text-blue-600" />
          <h1 className="text-3xl font-bold">Write New Post</h1>
        </div>
        <p className="text-gray-600">
          Share your CRM expertise with the community
        </p>
      </div>

      {!isEditorOpen ? (
        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle>Ready to share your knowledge?</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-6">
              Write about CRM strategies, best practices, tool reviews, industry insights, 
              and more. Your posts will be reviewed by our admin team before being published.
            </p>
            <div className="space-y-4">
              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <h3 className="font-semibold text-blue-900 mb-2">For Normal Users</h3>
                <p className="text-blue-800 text-sm">
                  Your posts will be submitted for review and published after admin approval.
                </p>
              </div>
              {user.userRole === 'recruiter' && (
                <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                  <h3 className="font-semibold text-green-900 mb-2">For Recruiters</h3>
                  <p className="text-green-800 text-sm">
                    Share insights about CRM careers, hiring trends, and industry opportunities.
                  </p>
                </div>
              )}
              {(user.isAdmin || user.userRole === 'admin') && (
                <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                  <h3 className="font-semibold text-purple-900 mb-2">For Admins</h3>
                  <p className="text-purple-800 text-sm">
                    You can publish posts immediately or save them as drafts.
                  </p>
                </div>
              )}
            </div>
            <Button 
              onClick={() => setIsEditorOpen(true)}
              className="w-full mt-6"
              size="lg"
            >
              <FileEdit className="h-5 w-5 mr-2" />
              Start Writing
            </Button>
          </CardContent>
        </Card>
      ) : (
        <RichPostEditor
          isOpen={true}
          onClose={() => setIsEditorOpen(false)}
          onSuccess={handleSuccess}
        />
      )}
    </div>
  );
}