import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { 
  User, 
  FileEdit, 
  Briefcase, 
  BookOpen, 
  Settings, 
  Heart,
  UserPlus,
  Building2,
  Mail,
  BarChart3,
  Users,
  FileText,
  PlusCircle,
  Search
} from "lucide-react";

interface RoleBasedNavigationProps {
  isMobile?: boolean;
  onItemClick?: () => void;
}

export function RoleBasedNavigation({ isMobile = false, onItemClick }: RoleBasedNavigationProps) {
  const { user } = useAuth();
  const [location] = useLocation();

  if (!user) {
    return null;
  }

  const isActive = (path: string) => location === path;
  
  const LinkClass = (path: string) => `
    flex items-center gap-3 px-3 py-2 rounded-lg transition-colors
    ${isActive(path) 
      ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300' 
      : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800'
    }
  `;

  const handleClick = () => {
    if (onItemClick) onItemClick();
  };

  // Normal User (Reader/Writer/Job Seeker) Navigation
  if (user.userRole === 'normal' || !user.userRole) {
    return (
      <div className={`space-y-2 ${isMobile ? 'px-4' : ''}`}>
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">
            My Profile
          </h3>
          <nav className="space-y-1">
            <Link href="/profile" onClick={handleClick}>
              <div className={LinkClass('/profile')}>
                <User className="h-4 w-4" />
                My Profile
              </div>
            </Link>
            <Link href="/dashboard" onClick={handleClick}>
              <div className={LinkClass('/dashboard')}>
                <BarChart3 className="h-4 w-4" />
                Dashboard
              </div>
            </Link>
          </nav>
        </div>

        <div className="mb-4">
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">
            Content
          </h3>
          <nav className="space-y-1">
            <Link href="/my-posts" onClick={handleClick}>
              <div className={LinkClass('/my-posts')}>
                <FileText className="h-4 w-4" />
                My Posts
              </div>
            </Link>
            <Link href="/write-post" onClick={handleClick}>
              <div className={LinkClass('/write-post')}>
                <PlusCircle className="h-4 w-4" />
                Write Post
              </div>
            </Link>
            <Link href="/saved-posts" onClick={handleClick}>
              <div className={LinkClass('/saved-posts')}>
                <Heart className="h-4 w-4" />
                Saved Posts
              </div>
            </Link>
          </nav>
        </div>

        <div className="mb-4">
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">
            Jobs
          </h3>
          <nav className="space-y-1">
            <Link href="/jobs" onClick={handleClick}>
              <div className={LinkClass('/jobs')}>
                <Search className="h-4 w-4" />
                Browse Jobs
              </div>
            </Link>
            <Link href="/my-applications" onClick={handleClick}>
              <div className={LinkClass('/my-applications')}>
                <Briefcase className="h-4 w-4" />
                My Applications
              </div>
            </Link>
            <Link href="/saved-jobs" onClick={handleClick}>
              <div className={LinkClass('/saved-jobs')}>
                <Heart className="h-4 w-4" />
                Saved Jobs
              </div>
            </Link>
          </nav>
        </div>
      </div>
    );
  }

  // Recruiter (Employer) Navigation
  if (user.userRole === 'recruiter') {
    return (
      <div className={`space-y-2 ${isMobile ? 'px-4' : ''}`}>
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">
            My Profile
          </h3>
          <nav className="space-y-1">
            <Link href="/profile" onClick={handleClick}>
              <div className={LinkClass('/profile')}>
                <User className="h-4 w-4" />
                My Profile
              </div>
            </Link>
            <Link href="/recruiter-dashboard" onClick={handleClick}>
              <div className={LinkClass('/recruiter-dashboard')}>
                <BarChart3 className="h-4 w-4" />
                Dashboard
              </div>
            </Link>
          </nav>
        </div>

        <div className="mb-4">
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">
            Job Management
          </h3>
          <nav className="space-y-1">
            <Link href="/post-job" onClick={handleClick}>
              <div className={LinkClass('/post-job')}>
                <PlusCircle className="h-4 w-4" />
                Post Job
              </div>
            </Link>
            <Link href="/manage-jobs" onClick={handleClick}>
              <div className={LinkClass('/manage-jobs')}>
                <Briefcase className="h-4 w-4" />
                Manage Jobs
              </div>
            </Link>
          </nav>
        </div>

        <div className="mb-4">
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">
            Candidates
          </h3>
          <nav className="space-y-1">
            <Link href="/applications" onClick={handleClick}>
              <div className={LinkClass('/applications')}>
                <Mail className="h-4 w-4" />
                Applications
              </div>
            </Link>
            <Link href="/shortlisted-candidates" onClick={handleClick}>
              <div className={LinkClass('/shortlisted-candidates')}>
                <UserPlus className="h-4 w-4" />
                Shortlisted Candidates
              </div>
            </Link>
          </nav>
        </div>

        <div className="mb-4">
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">
            Content
          </h3>
          <nav className="space-y-1">
            <Link href="/my-posts" onClick={handleClick}>
              <div className={LinkClass('/my-posts')}>
                <FileText className="h-4 w-4" />
                My Posts
              </div>
            </Link>
            <Link href="/write-post" onClick={handleClick}>
              <div className={LinkClass('/write-post')}>
                <PlusCircle className="h-4 w-4" />
                Write Post
              </div>
            </Link>
          </nav>
        </div>
      </div>
    );
  }

  // Super User (Admin/Moderator) Navigation
  if (user.isAdmin || user.userRole === 'admin') {
    return (
      <div className={`space-y-2 ${isMobile ? 'px-4' : ''}`}>
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">
            Administration
          </h3>
          <nav className="space-y-1">
            <Link href="/admin-panel" onClick={handleClick}>
              <div className={LinkClass('/admin-panel')}>
                <Settings className="h-4 w-4" />
                Admin Panel
              </div>
            </Link>
            <Link href="/dashboard" onClick={handleClick}>
              <div className={LinkClass('/dashboard')}>
                <BarChart3 className="h-4 w-4" />
                Dashboard
              </div>
            </Link>
          </nav>
        </div>

        <div className="mb-4">
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">
            Content Management
          </h3>
          <nav className="space-y-1">
            <Link href="/admin/posts" onClick={handleClick}>
              <div className={LinkClass('/admin/posts')}>
                <FileText className="h-4 w-4" />
                Manage Posts
              </div>
            </Link>
            <Link href="/admin/news" onClick={handleClick}>
              <div className={LinkClass('/admin/news')}>
                <BookOpen className="h-4 w-4" />
                Manage News
              </div>
            </Link>
            <Link href="/write-post" onClick={handleClick}>
              <div className={LinkClass('/write-post')}>
                <PlusCircle className="h-4 w-4" />
                Write Post
              </div>
            </Link>
          </nav>
        </div>

        <div className="mb-4">
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">
            Job Management
          </h3>
          <nav className="space-y-1">
            <Link href="/admin/jobs" onClick={handleClick}>
              <div className={LinkClass('/admin/jobs')}>
                <Briefcase className="h-4 w-4" />
                Manage Jobs
              </div>
            </Link>
          </nav>
        </div>

        <div className="mb-4">
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">
            User Management
          </h3>
          <nav className="space-y-1">
            <Link href="/admin/users" onClick={handleClick}>
              <div className={LinkClass('/admin/users')}>
                <Users className="h-4 w-4" />
                Manage Users
              </div>
            </Link>
            <Link href="/admin/reports" onClick={handleClick}>
              <div className={LinkClass('/admin/reports')}>
                <FileText className="h-4 w-4" />
                Reports
              </div>
            </Link>
          </nav>
        </div>

        <div className="mb-4">
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">
            Personal
          </h3>
          <nav className="space-y-1">
            <Link href="/profile" onClick={handleClick}>
              <div className={LinkClass('/profile')}>
                <User className="h-4 w-4" />
                My Profile
              </div>
            </Link>
            <Link href="/my-posts" onClick={handleClick}>
              <div className={LinkClass('/my-posts')}>
                <FileText className="h-4 w-4" />
                My Posts
              </div>
            </Link>
          </nav>
        </div>
      </div>
    );
  }

  return null;
}