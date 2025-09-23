import {
  users,
  categories,
  posts,
  news,
  aiNews,
  jobs,
  jobApplications,
  userProfiles,
  savedJobs,
  comments,
  ratings,
  savedPosts,
  follows,
  type User,
  type UpsertUser,
  type Category,
  type InsertCategory,
  type Post,
  type InsertPost,
  type News,
  type InsertNews,
  type AiNews,
  type InsertAiNews,
  type Job,
  type InsertJob,
  type JobApplication,
  type InsertJobApplication,
  type UserProfile,
  type InsertUserProfile,
  type SavedJob,
  type InsertSavedJob,
  type Comment,
  type InsertComment,
  type Rating,
  type InsertRating,
  type SavedPost,
  type InsertSavedPost,
  type Follow,
  type InsertFollow,
  type PostWithAuthorAndCategory,
  type NewsWithAuthor,
  type JobWithRecruiter,
  type JobApplicationWithDetails,
  type UserWithProfile,
  type CommentWithAuthor,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, asc, like, and, or, sql, count } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Category operations
  getCategories(): Promise<Category[]>;
  createCategory(category: InsertCategory): Promise<Category>;
  
  // Post operations
  getPosts(page?: number, limit?: number, search?: string, categoryId?: string, status?: string, published?: boolean, featured?: boolean): Promise<{ posts: PostWithAuthorAndCategory[]; total: number }>;
  getPendingPosts(): Promise<PostWithAuthorAndCategory[]>;
  getPost(id: string): Promise<PostWithAuthorAndCategory | undefined>;
  getPostBySlug(slug: string): Promise<PostWithAuthorAndCategory | undefined>;
  createPost(post: InsertPost): Promise<Post>;
  updatePost(id: string, post: Partial<InsertPost>): Promise<Post>;
  deletePost(id: string): Promise<void>;
  approvePost(id: string): Promise<Post>;
  rejectPost(id: string): Promise<Post>;
  getPostById(id: string): Promise<Post | undefined>;
  getUserPosts(userId: string): Promise<PostWithAuthorAndCategory[]>;
  incrementViewCount(id: string): Promise<void>;
  
  // Comment operations
  getCommentsByPost(postId: string): Promise<CommentWithAuthor[]>;
  createComment(comment: InsertComment): Promise<Comment>;
  updateComment(id: string, content: string): Promise<Comment>;
  deleteComment(id: string): Promise<void>;
  
  // Rating operations
  getRating(userId: string, postId: string): Promise<Rating | undefined>;
  createOrUpdateRating(rating: InsertRating): Promise<Rating>;
  updatePostRating(postId: string): Promise<void>;
  
  // Saved posts operations
  getSavedPosts(userId: string): Promise<PostWithAuthorAndCategory[]>;
  isSavedPost(userId: string, postId: string): Promise<boolean>;
  savePost(userId: string, postId: string): Promise<SavedPost>;
  unsavePost(userId: string, postId: string): Promise<void>;
  
  // Follow operations
  getFollowing(userId: string): Promise<User[]>;
  getFollowers(userId: string): Promise<User[]>;
  isFollowing(followerId: string, followingId: string): Promise<boolean>;
  followUser(followerId: string, followingId: string): Promise<Follow>;
  unfollowUser(followerId: string, followingId: string): Promise<void>;
  getFollowCounts(userId: string): Promise<{ followersCount: number; followingCount: number }>;

  // News operations
  getNews(page?: number, limit?: number, search?: string, published?: boolean, featured?: boolean, status?: string): Promise<{ news: NewsWithAuthor[]; total: number }>;
  getPendingNews(): Promise<NewsWithAuthor[]>;
  approveNews(id: string): Promise<News>;
  rejectNews(id: string): Promise<News>;
  getNewsItem(id: string): Promise<NewsWithAuthor | undefined>;
  getNewsBySlug(slug: string): Promise<NewsWithAuthor | undefined>;
  createNews(newsItem: InsertNews): Promise<News>;
  updateNews(id: string, newsItem: Partial<InsertNews>): Promise<News>;
  deleteNews(id: string): Promise<void>;

  // AI News operations
  getAiNews(page?: number, limit?: number, published?: boolean, featured?: boolean): Promise<{ aiNews: AiNews[]; total: number }>;
  getAiNewsById(id: string): Promise<AiNews | undefined>;
  getAiNewsBySlug(slug: string): Promise<AiNews | undefined>;
  createAiNews(newsItem: InsertAiNews): Promise<AiNews>;
  updateAiNews(id: string, newsItem: Partial<InsertAiNews>): Promise<AiNews>;
  deleteAiNews(id: string): Promise<void>;
  getAiNewsByDateRange(startDate: Date, endDate: Date): Promise<AiNews[]>;

  // Job operations
  getJobs(page?: number, limit?: number, search?: string, jobType?: string, experience?: string, isActive?: boolean): Promise<{ jobs: JobWithRecruiter[]; total: number }>;
  getJob(id: string): Promise<JobWithRecruiter | undefined>;
  createJob(job: InsertJob): Promise<Job>;
  updateJob(id: string, job: Partial<InsertJob>): Promise<Job>;
  deleteJob(id: string): Promise<void>;
  getJobsByRecruiter(recruiterId: string): Promise<JobWithRecruiter[]>;

  // Job application operations
  getJobApplications(jobId?: string, applicantId?: string): Promise<JobApplicationWithDetails[]>;
  getJobApplication(id: string): Promise<JobApplicationWithDetails | undefined>;
  createJobApplication(application: InsertJobApplication): Promise<JobApplication>;
  updateJobApplicationStatus(id: string, status: string): Promise<JobApplication>;
  deleteJobApplication(id: string): Promise<void>;

  // User profile operations
  getUserProfile(userId: string): Promise<UserProfile | undefined>;
  createUserProfile(profile: InsertUserProfile): Promise<UserProfile>;
  updateUserProfile(userId: string, profile: Partial<InsertUserProfile>): Promise<UserProfile>;

  // Saved jobs operations
  getSavedJobs(userId: string): Promise<JobWithRecruiter[]>;
  isSavedJob(userId: string, jobId: string): Promise<boolean>;
  saveJob(userId: string, jobId: string): Promise<SavedJob>;
  unsaveJob(userId: string, jobId: string): Promise<void>;
  
  // User posts operations
  getPostsByUser(userId: string, page?: number, limit?: number): Promise<{ posts: PostWithAuthorAndCategory[]; total: number }>;
  
  // Top rated posts
  getTopRatedPosts(limit?: number): Promise<PostWithAuthorAndCategory[]>;
  
  // Advanced search
  searchPosts(params: {
    query?: string;
    category?: string;
    author?: string;
    status?: string;
    dateFrom?: Date;
    dateTo?: Date;
    minRating?: number;
    tags?: string[];
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
    page?: number;
    limit?: number;
  }): Promise<{ posts: PostWithAuthorAndCategory[]; total: number }>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Category operations
  async getCategories(): Promise<Category[]> {
    return await db.select().from(categories).orderBy(asc(categories.name));
  }

  async createCategory(category: InsertCategory): Promise<Category> {
    const [newCategory] = await db.insert(categories).values(category).returning();
    return newCategory;
  }

  // Post operations
  async getPosts(page = 1, limit = 10, search?: string, categoryId?: string, status?: string, published?: boolean, featured?: boolean): Promise<{ posts: PostWithAuthorAndCategory[]; total: number }> {
    const offset = (page - 1) * limit;
    
    let whereConditions = [];
    
    // Add status and published filters if specified
    if (status) {
      whereConditions.push(eq(posts.status, status));
    }
    if (published !== undefined) {
      whereConditions.push(eq(posts.published, published));
    }
    if (featured !== undefined) {
      whereConditions.push(eq(posts.featured, featured));
    }
    
    // Default behavior - only show approved and published posts if no filters specified
    if (!status && published === undefined && featured === undefined) {
      whereConditions.push(eq(posts.published, true), eq(posts.status, "approved"));
    }
    
    if (search) {
      whereConditions.push(
        or(
          like(posts.title, `%${search}%`),
          like(posts.excerpt, `%${search}%`),
          like(posts.content, `%${search}%`)
        )!
      );
    }
    
    if (categoryId) {
      whereConditions.push(eq(posts.categoryId, categoryId));
    }

    const postsQuery = db
      .select({
        post: posts,
        author: users,
        category: categories,
        commentCount: count(comments.id),
      })
      .from(posts)
      .leftJoin(users, eq(posts.authorId, users.id))
      .leftJoin(categories, eq(posts.categoryId, categories.id))
      .leftJoin(comments, eq(posts.id, comments.postId))
      .where(and(...whereConditions))
      .groupBy(posts.id, users.id, categories.id)
      .orderBy(desc(posts.featured), desc(posts.createdAt))
      .limit(limit)
      .offset(offset);

    const countQuery = db
      .select({ count: count() })
      .from(posts)
      .where(and(...whereConditions));

    const [postsResult, countResult] = await Promise.all([
      postsQuery,
      countQuery,
    ]);

    const postsWithDetails = postsResult.map(row => ({
      ...row.post,
      author: row.author!,
      category: row.category,
      _count: {
        comments: Number(row.commentCount),
      },
    }));

    return {
      posts: postsWithDetails,
      total: countResult[0].count,
    };
  }

  async getPost(id: string): Promise<PostWithAuthorAndCategory | undefined> {
    const [result] = await db
      .select({
        post: posts,
        author: users,
        category: categories,
      })
      .from(posts)
      .leftJoin(users, eq(posts.authorId, users.id))
      .leftJoin(categories, eq(posts.categoryId, categories.id))
      .where(eq(posts.id, id));

    if (!result) return undefined;

    return {
      ...result.post,
      author: result.author!,
      category: result.category,
    };
  }

  async getPostBySlug(slug: string): Promise<PostWithAuthorAndCategory | undefined> {
    const [result] = await db
      .select({
        post: posts,
        author: users,
        category: categories,
      })
      .from(posts)
      .leftJoin(users, eq(posts.authorId, users.id))
      .leftJoin(categories, eq(posts.categoryId, categories.id))
      .where(eq(posts.slug, slug));

    if (!result) return undefined;

    return {
      ...result.post,
      author: result.author!,
      category: result.category,
    };
  }

  async createPost(post: InsertPost): Promise<Post> {
    const [newPost] = await db.insert(posts).values(post).returning();
    return newPost;
  }

  async updatePost(id: string, post: Partial<InsertPost>): Promise<Post> {
    const [updatedPost] = await db
      .update(posts)
      .set({ ...post, updatedAt: new Date() })
      .where(eq(posts.id, id))
      .returning();
    return updatedPost;
  }

  async getPendingPosts(): Promise<PostWithAuthorAndCategory[]> {
    const results = await db
      .select({
        post: posts,
        author: users,
        category: categories,
      })
      .from(posts)
      .leftJoin(users, eq(posts.authorId, users.id))
      .leftJoin(categories, eq(posts.categoryId, categories.id))
      .where(eq(posts.status, "pending"))
      .orderBy(desc(posts.createdAt));

    return results.map(row => ({
      ...row.post,
      author: row.author!,
      category: row.category,
    }));
  }

  async approvePost(id: string): Promise<Post> {
    const [updatedPost] = await db
      .update(posts)
      .set({ 
        status: "approved", 
        published: true, 
        updatedAt: new Date() 
      })
      .where(eq(posts.id, id))
      .returning();
    return updatedPost;
  }

  async rejectPost(id: string): Promise<Post> {
    const [updatedPost] = await db
      .update(posts)
      .set({ 
        status: "rejected", 
        published: false, 
        updatedAt: new Date() 
      })
      .where(eq(posts.id, id))
      .returning();
    return updatedPost;
  }

  async deletePost(id: string): Promise<void> {
    // Delete related data first to maintain referential integrity
    await db.delete(comments).where(eq(comments.postId, id));
    await db.delete(ratings).where(eq(ratings.postId, id));
    await db.delete(savedPosts).where(eq(savedPosts.postId, id));
    
    // Delete the post
    const deletedPosts = await db
      .delete(posts)
      .where(eq(posts.id, id))
      .returning();

    if (deletedPosts.length === 0) {
      throw new Error(`Post with id ${id} not found`);
    }
  }

  async incrementViewCount(id: string): Promise<void> {
    await db
      .update(posts)
      .set({ viewCount: sql`${posts.viewCount} + 1` })
      .where(eq(posts.id, id));
  }

  // Comment operations
  async getCommentsByPost(postId: string): Promise<CommentWithAuthor[]> {
    const allComments = await db
      .select({
        comment: comments,
        author: users,
      })
      .from(comments)
      .leftJoin(users, eq(comments.authorId, users.id))
      .where(eq(comments.postId, postId))
      .orderBy(asc(comments.createdAt));

    // Build nested comment structure
    const commentMap = new Map<string, CommentWithAuthor>();
    const rootComments: CommentWithAuthor[] = [];

    // First pass: create all comments
    allComments.forEach(row => {
      const commentWithAuthor: CommentWithAuthor = {
        ...row.comment,
        author: row.author!,
        replies: [],
      };
      commentMap.set(row.comment.id, commentWithAuthor);
    });

    // Second pass: build hierarchy
    allComments.forEach(row => {
      const comment = commentMap.get(row.comment.id)!;
      if (row.comment.parentId) {
        const parent = commentMap.get(row.comment.parentId);
        if (parent) {
          parent.replies!.push(comment);
        }
      } else {
        rootComments.push(comment);
      }
    });

    return rootComments;
  }

  async createComment(comment: InsertComment): Promise<Comment> {
    const [newComment] = await db.insert(comments).values(comment).returning();
    return newComment;
  }

  async updateComment(id: string, content: string): Promise<Comment> {
    const [updatedComment] = await db
      .update(comments)
      .set({ content, updatedAt: new Date() })
      .where(eq(comments.id, id))
      .returning();
    return updatedComment;
  }

  async deleteComment(id: string): Promise<void> {
    await db.delete(comments).where(eq(comments.id, id));
  }

  // Rating operations
  async getRating(userId: string, postId: string): Promise<Rating | undefined> {
    const [rating] = await db
      .select()
      .from(ratings)
      .where(and(eq(ratings.userId, userId), eq(ratings.postId, postId)));
    return rating;
  }

  async createOrUpdateRating(rating: InsertRating): Promise<Rating> {
    // First try to find existing rating
    const existingRating = await this.getRating(rating.userId, rating.postId);
    
    let result: Rating;
    
    if (existingRating) {
      // Update existing rating
      const [updated] = await db
        .update(ratings)
        .set({
          rating: rating.rating,
          updatedAt: new Date(),
        })
        .where(and(eq(ratings.userId, rating.userId), eq(ratings.postId, rating.postId)))
        .returning();
      result = updated;
    } else {
      // Create new rating
      const [created] = await db
        .insert(ratings)
        .values(rating)
        .returning();
      result = created;
    }
    
    // Update post rating after creating/updating
    await this.updatePostRating(rating.postId);
    
    return result;
  }

  async updatePostRating(postId: string): Promise<void> {
    const [result] = await db
      .select({
        averageRating: sql<number>`AVG(${ratings.rating})`,
        count: count(ratings.id),
      })
      .from(ratings)
      .where(eq(ratings.postId, postId));

    await db
      .update(posts)
      .set({
        averageRating: result.averageRating || 0,
        ratingCount: result.count,
      })
      .where(eq(posts.id, postId));
  }

  // Saved posts operations
  async getSavedPosts(userId: string): Promise<PostWithAuthorAndCategory[]> {
    const results = await db
      .select({
        post: posts,
        author: users,
        category: categories,
      })
      .from(savedPosts)
      .innerJoin(posts, eq(savedPosts.postId, posts.id))
      .leftJoin(users, eq(posts.authorId, users.id))
      .leftJoin(categories, eq(posts.categoryId, categories.id))
      .where(eq(savedPosts.userId, userId))
      .orderBy(desc(savedPosts.createdAt));

    return results.map(row => ({
      ...row.post,
      author: row.author!,
      category: row.category,
    }));
  }

  async isSavedPost(userId: string, postId: string): Promise<boolean> {
    const [result] = await db
      .select()
      .from(savedPosts)
      .where(and(eq(savedPosts.userId, userId), eq(savedPosts.postId, postId)))
      .limit(1);
    return !!result;
  }

  async savePost(userId: string, postId: string): Promise<SavedPost> {
    const [savedPost] = await db
      .insert(savedPosts)
      .values({ userId, postId })
      .returning();
    return savedPost;
  }

  async unsavePost(userId: string, postId: string): Promise<void> {
    await db
      .delete(savedPosts)
      .where(and(eq(savedPosts.userId, userId), eq(savedPosts.postId, postId)));
  }

  // Follow operations
  async getFollowing(userId: string): Promise<User[]> {
    const results = await db
      .select({
        user: users,
      })
      .from(follows)
      .innerJoin(users, eq(follows.followingId, users.id))
      .where(eq(follows.followerId, userId))
      .orderBy(desc(follows.createdAt));

    return results.map(row => row.user);
  }

  async getFollowers(userId: string): Promise<User[]> {
    const results = await db
      .select({
        user: users,
      })
      .from(follows)
      .innerJoin(users, eq(follows.followerId, users.id))
      .where(eq(follows.followingId, userId))
      .orderBy(desc(follows.createdAt));

    return results.map(row => row.user);
  }

  async isFollowing(followerId: string, followingId: string): Promise<boolean> {
    const [result] = await db
      .select()
      .from(follows)
      .where(and(eq(follows.followerId, followerId), eq(follows.followingId, followingId)))
      .limit(1);
    return !!result;
  }

  async followUser(followerId: string, followingId: string): Promise<Follow> {
    const [follow] = await db
      .insert(follows)
      .values({ followerId, followingId })
      .returning();
    return follow;
  }

  async unfollowUser(followerId: string, followingId: string): Promise<void> {
    await db
      .delete(follows)
      .where(and(eq(follows.followerId, followerId), eq(follows.followingId, followingId)));
  }

  async getFollowCounts(userId: string): Promise<{ followersCount: number; followingCount: number }> {
    const [followersResult] = await db
      .select({ count: count() })
      .from(follows)
      .where(eq(follows.followingId, userId));

    const [followingResult] = await db
      .select({ count: count() })
      .from(follows)
      .where(eq(follows.followerId, userId));

    return {
      followersCount: followersResult.count,
      followingCount: followingResult.count,
    };
  }

  async getPostsByUser(userId: string, page = 1, limit = 10): Promise<{ posts: PostWithAuthorAndCategory[]; total: number }> {
    const offset = (page - 1) * limit;
    
    // Only get published and approved posts by the user
    const whereConditions = [
      eq(posts.authorId, userId),
      eq(posts.published, true),
      eq(posts.status, "approved")
    ];

    const postsQuery = db
      .select({
        post: posts,
        author: users,
        category: categories,
        commentCount: count(comments.id),
      })
      .from(posts)
      .leftJoin(users, eq(posts.authorId, users.id))
      .leftJoin(categories, eq(posts.categoryId, categories.id))
      .leftJoin(comments, eq(posts.id, comments.postId))
      .where(and(...whereConditions))
      .groupBy(posts.id, users.id, categories.id)
      .orderBy(desc(posts.createdAt))
      .limit(limit)
      .offset(offset);

    const countQuery = db
      .select({ count: count() })
      .from(posts)
      .where(and(...whereConditions));

    const [postsResult, countResult] = await Promise.all([
      postsQuery,
      countQuery,
    ]);

    const postsWithDetails = postsResult.map(row => ({
      ...row.post,
      author: row.author!,
      category: row.category,
      _count: {
        comments: Number(row.commentCount),
      },
    }));

    return {
      posts: postsWithDetails,
      total: countResult[0].count,
    };
  }

  async getTopRatedPosts(limit = 5): Promise<PostWithAuthorAndCategory[]> {
    const results = await db
      .select({
        post: posts,
        author: users,
        category: categories,
        commentCount: count(comments.id),
      })
      .from(posts)
      .leftJoin(users, eq(posts.authorId, users.id))
      .leftJoin(categories, eq(posts.categoryId, categories.id))
      .leftJoin(comments, eq(posts.id, comments.postId))
      .where(and(
        eq(posts.published, true),
        eq(posts.status, "approved"),
        sql`${posts.averageRating} >= 4`
      ))
      .groupBy(posts.id, users.id, categories.id)
      .orderBy(desc(posts.averageRating), desc(posts.ratingCount))
      .limit(limit);

    return results.map(row => ({
      ...row.post,
      author: row.author!,
      category: row.category,
      _count: {
        comments: Number(row.commentCount),
      },
    }));
  }

  async searchPosts(params: {
    query?: string;
    category?: string;
    author?: string;
    status?: string;
    dateFrom?: Date;
    dateTo?: Date;
    minRating?: number;
    tags?: string[];
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
    page?: number;
    limit?: number;
  }): Promise<{ posts: PostWithAuthorAndCategory[]; total: number }> {
    const {
      query,
      category,
      author,
      status = 'approved',
      dateFrom,
      dateTo,
      minRating = 0,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      page = 1,
      limit = 20
    } = params;

    const whereConditions = [
      eq(posts.published, true),
      eq(posts.status, status)
    ];

    // Text search in title, excerpt, and content
    if (query) {
      whereConditions.push(
        or(
          sql`LOWER(${posts.title}) LIKE ${`%${query.toLowerCase()}%`}`,
          sql`LOWER(${posts.excerpt}) LIKE ${`%${query.toLowerCase()}%`}`,
          sql`LOWER(${posts.content}) LIKE ${`%${query.toLowerCase()}%`}`
        )
      );
    }

    // Category filter
    if (category && category !== 'all') {
      whereConditions.push(eq(posts.categoryId, category));
    }

    // Date range filter
    if (dateFrom) {
      whereConditions.push(sql`${posts.createdAt} >= ${dateFrom.toISOString()}`);
    }
    if (dateTo) {
      whereConditions.push(sql`${posts.createdAt} <= ${dateTo.toISOString()}`);
    }

    // Rating filter
    if (minRating > 0) {
      whereConditions.push(sql`${posts.averageRating} >= ${minRating}`);
    }

    // Author filter (search by name)
    let authorCondition;
    if (author) {
      authorCondition = or(
        sql`LOWER(${users.firstName}) LIKE ${`%${author.toLowerCase()}%`}`,
        sql`LOWER(${users.lastName}) LIKE ${`%${author.toLowerCase()}%`}`,
        sql`LOWER(CONCAT(${users.firstName}, ' ', ${users.lastName})) LIKE ${`%${author.toLowerCase()}%`}`
      );
    }

    // Build sort order
    let orderByClause;
    switch (sortBy) {
      case 'title':
        orderByClause = sortOrder === 'desc' ? desc(posts.title) : asc(posts.title);
        break;
      case 'viewCount':
        orderByClause = sortOrder === 'desc' ? desc(posts.viewCount) : asc(posts.viewCount);
        break;
      case 'averageRating':
        orderByClause = sortOrder === 'desc' ? desc(posts.averageRating) : asc(posts.averageRating);
        break;
      case 'updatedAt':
        orderByClause = sortOrder === 'desc' ? desc(posts.updatedAt) : asc(posts.updatedAt);
        break;
      default:
        orderByClause = sortOrder === 'desc' ? desc(posts.createdAt) : asc(posts.createdAt);
    }

    const baseQuery = db
      .select({
        post: posts,
        author: users,
        category: categories,
        commentCount: count(comments.id),
      })
      .from(posts)
      .leftJoin(users, eq(posts.authorId, users.id))
      .leftJoin(categories, eq(posts.categoryId, categories.id))
      .leftJoin(comments, eq(posts.id, comments.postId))
      .where(authorCondition ? and(...whereConditions, authorCondition) : and(...whereConditions))
      .groupBy(posts.id, users.id, categories.id);

    const postsQuery = baseQuery
      .orderBy(orderByClause)
      .limit(limit)
      .offset((page - 1) * limit);

    const countQuery = db
      .select({ count: count() })
      .from(posts)
      .leftJoin(users, eq(posts.authorId, users.id))
      .where(authorCondition ? and(...whereConditions, authorCondition) : and(...whereConditions));

    const [postsResult, countResult] = await Promise.all([
      postsQuery,
      countQuery,
    ]);

    const postsWithDetails = postsResult.map(row => ({
      ...row.post,
      author: row.author!,
      category: row.category,
      _count: {
        comments: Number(row.commentCount),
      },
    }));

    return {
      posts: postsWithDetails,
      total: countResult[0].count,
    };
  }

  // News operations
  async getNews(page: number = 1, limit: number = 20, search?: string, published?: boolean, featured?: boolean, status?: string): Promise<{ news: NewsWithAuthor[]; total: number }> {
    const whereConditions = [];

    // Search filter
    if (search) {
      whereConditions.push(
        or(
          sql`LOWER(${news.title}) LIKE ${`%${search.toLowerCase()}%`}`,
          sql`LOWER(${news.content}) LIKE ${`%${search.toLowerCase()}%`}`,
          sql`LOWER(${news.excerpt}) LIKE ${`%${search.toLowerCase()}%`}`
        )
      );
    }

    // Published filter
    if (published !== undefined) {
      whereConditions.push(eq(news.published, published));
    }

    // Featured filter
    if (featured !== undefined) {
      whereConditions.push(eq(news.featured, featured));
    }

    // Status filter
    if (status !== undefined) {
      whereConditions.push(eq(news.status, status));
    }

    const baseQuery = db
      .select({
        newsItem: news,
        author: users,
      })
      .from(news)
      .leftJoin(users, eq(news.authorId, users.id));

    const whereClause = whereConditions.length > 0 ? and(...whereConditions) : undefined;

    const newsQuery = baseQuery
      .where(whereClause)
      .orderBy(desc(news.createdAt))
      .limit(limit)
      .offset((page - 1) * limit);

    const countQuery = db
      .select({ count: count() })
      .from(news)
      .where(whereClause);

    const [newsResults, countResult] = await Promise.all([
      newsQuery,
      countQuery,
    ]);

    const newsWithAuthor = newsResults.map(row => ({
      ...row.newsItem,
      author: row.author!,
    }));

    return {
      news: newsWithAuthor,
      total: Number(countResult[0].count),
    };
  }

  async getNewsItem(id: string): Promise<NewsWithAuthor | undefined> {
    const [result] = await db
      .select({
        newsItem: news,
        author: users,
      })
      .from(news)
      .leftJoin(users, eq(news.authorId, users.id))
      .where(eq(news.id, id));

    if (!result) return undefined;

    return {
      ...result.newsItem,
      author: result.author!,
    };
  }

  async getNewsBySlug(slug: string): Promise<NewsWithAuthor | undefined> {
    const [result] = await db
      .select({
        newsItem: news,
        author: users,
      })
      .from(news)
      .leftJoin(users, eq(news.authorId, users.id))
      .where(eq(news.slug, slug));

    if (!result) return undefined;

    return {
      ...result.newsItem,
      author: result.author!,
    };
  }

  async createNews(newsItem: InsertNews): Promise<News> {
    const [newNews] = await db.insert(news).values(newsItem).returning();
    return newNews;
  }

  async updateNews(id: string, newsItem: Partial<InsertNews>): Promise<News> {
    const [updatedNews] = await db
      .update(news)
      .set({ ...newsItem, updatedAt: new Date() })
      .where(eq(news.id, id))
      .returning();

    if (!updatedNews) {
      throw new Error(`News with id ${id} not found`);
    }

    return updatedNews;
  }

  async deleteNews(id: string): Promise<void> {
    const deletedNews = await db
      .delete(news)
      .where(eq(news.id, id))
      .returning();

    if (deletedNews.length === 0) {
      throw new Error(`News with id ${id} not found`);
    }
  }

  async getPendingNews(): Promise<NewsWithAuthor[]> {
    const results = await db
      .select({
        newsItem: news,
        author: users,
      })
      .from(news)
      .leftJoin(users, eq(news.authorId, users.id))
      .where(eq(news.status, "pending"))
      .orderBy(desc(news.createdAt));

    return results.map(row => ({
      ...row.newsItem,
      author: row.author!,
    }));
  }

  async approveNews(id: string): Promise<News> {
    const [updatedNews] = await db
      .update(news)
      .set({ 
        status: "approved",
        published: true,
        publishedAt: new Date(),
        updatedAt: new Date()
      })
      .where(eq(news.id, id))
      .returning();

    if (!updatedNews) {
      throw new Error(`News with id ${id} not found`);
    }

    return updatedNews;
  }

  async rejectNews(id: string): Promise<News> {
    const [updatedNews] = await db
      .update(news)
      .set({ 
        status: "rejected",
        published: false,
        updatedAt: new Date()
      })
      .where(eq(news.id, id))
      .returning();

    if (!updatedNews) {
      throw new Error(`News with id ${id} not found`);
    }

    return updatedNews;
  }

  // AI News operations
  async getAiNews(page = 1, limit = 10, published?: boolean, featured?: boolean): Promise<{ aiNews: AiNews[]; total: number }> {
    let conditions = [];
    
    if (published !== undefined) {
      conditions.push(eq(aiNews.published, published));
    }
    
    if (featured !== undefined) {
      conditions.push(eq(aiNews.featured, featured));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    
    const aiNewsItems = await db
      .select()
      .from(aiNews)
      .where(whereClause)
      .orderBy(desc(aiNews.publishedAt))
      .limit(limit)
      .offset((page - 1) * limit);

    const [{ total }] = await db
      .select({ total: count() })
      .from(aiNews)
      .where(whereClause);

    return { aiNews: aiNewsItems, total };
  }

  async getAiNewsById(id: string): Promise<AiNews | undefined> {
    const [result] = await db.select().from(aiNews).where(eq(aiNews.id, id));
    return result;
  }

  async getAiNewsBySlug(slug: string): Promise<AiNews | undefined> {
    const [result] = await db.select().from(aiNews).where(eq(aiNews.slug, slug));
    return result;
  }

  async createAiNews(newsItem: InsertAiNews): Promise<AiNews> {
    const [newAiNews] = await db.insert(aiNews).values(newsItem).returning();
    return newAiNews;
  }

  async updateAiNews(id: string, newsItem: Partial<InsertAiNews>): Promise<AiNews> {
    const [updatedAiNews] = await db
      .update(aiNews)
      .set(newsItem)
      .where(eq(aiNews.id, id))
      .returning();

    if (!updatedAiNews) {
      throw new Error(`AI News with id ${id} not found`);
    }

    return updatedAiNews;
  }

  async deleteAiNews(id: string): Promise<void> {
    const deletedAiNews = await db
      .delete(aiNews)
      .where(eq(aiNews.id, id))
      .returning();

    if (deletedAiNews.length === 0) {
      throw new Error(`AI News with id ${id} not found`);
    }
  }

  async getAiNewsByDateRange(startDate: Date, endDate: Date): Promise<AiNews[]> {
    const results = await db
      .select()
      .from(aiNews)
      .where(and(
        sql`${aiNews.generatedAt} >= ${startDate}`,
        sql`${aiNews.generatedAt} <= ${endDate}`
      ))
      .orderBy(desc(aiNews.generatedAt));

    return results;
  }

  // Job operations
  async getJobs(filters: {
    page?: number;
    limit?: number;
    location?: string;
    jobType?: string;
    experience?: string;
    crmTools?: string;
    query?: string;
  } = {}): Promise<{ jobs: JobWithRecruiter[]; total: number }> {
    const {
      page = 1,
      limit = 20,
      location,
      jobType,
      experience,
      crmTools,
      query
    } = filters;

    const whereConditions = [eq(jobs.isActive, true)];

    // Location filter
    if (location) {
      whereConditions.push(sql`LOWER(${jobs.location}) LIKE ${`%${location.toLowerCase()}%`}`);
    }

    // Job type filter
    if (jobType) {
      whereConditions.push(eq(jobs.jobType, jobType));
    }

    // Experience filter
    if (experience) {
      whereConditions.push(eq(jobs.experience, experience));
    }

    // CRM tools filter
    if (crmTools) {
      whereConditions.push(sql`${jobs.crmTools} && ARRAY[${crmTools}]`);
    }

    // Text search in title, company, and description
    if (query) {
      whereConditions.push(
        or(
          sql`LOWER(${jobs.title}) LIKE ${`%${query.toLowerCase()}%`}`,
          sql`LOWER(${jobs.company}) LIKE ${`%${query.toLowerCase()}%`}`,
          sql`LOWER(${jobs.description}) LIKE ${`%${query.toLowerCase()}%`}`
        )
      );
    }

    const baseQuery = db
      .select({
        job: jobs,
        recruiter: users,
      })
      .from(jobs)
      .leftJoin(users, eq(jobs.recruiterId, users.id))
      .where(and(...whereConditions))
      .orderBy(desc(jobs.createdAt));

    // Get total count
    const countQuery = db
      .select({ count: sql`count(*)` })
      .from(jobs)
      .where(and(...whereConditions));

    const [jobsResult, countResult] = await Promise.all([
      baseQuery.limit(limit).offset((page - 1) * limit),
      countQuery
    ]);

    const jobsWithDetails = jobsResult.map(row => ({
      ...row.job,
      recruiter: row.recruiter!,
    }));

    return {
      jobs: jobsWithDetails,
      total: Number(countResult[0].count),
    };
  }

  async getJobById(id: string): Promise<JobWithRecruiter | undefined> {
    const [result] = await db
      .select({
        job: jobs,
        recruiter: users,
      })
      .from(jobs)
      .leftJoin(users, eq(jobs.recruiterId, users.id))
      .where(eq(jobs.id, id));

    if (!result) return undefined;

    return {
      ...result.job,
      recruiter: result.recruiter!,
    };
  }

  async createJob(job: InsertJob): Promise<Job> {
    const [newJob] = await db.insert(jobs).values(job).returning();
    return newJob;
  }

  async updateJob(id: string, job: Partial<InsertJob>): Promise<Job> {
    const [updatedJob] = await db
      .update(jobs)
      .set({ ...job, updatedAt: new Date() })
      .where(eq(jobs.id, id))
      .returning();
    return updatedJob;
  }

  async deleteJob(id: string): Promise<void> {
    // Soft delete by setting isActive to false
    await db
      .update(jobs)
      .set({ isActive: false, updatedAt: new Date() })
      .where(eq(jobs.id, id));
  }

  async getRecruiterJobs(recruiterId: string, page: number = 1, limit: number = 20): Promise<{ jobs: JobWithRecruiter[]; total: number }> {
    const baseQuery = db
      .select({
        job: jobs,
        recruiter: users,
      })
      .from(jobs)
      .leftJoin(users, eq(jobs.recruiterId, users.id))
      .where(eq(jobs.recruiterId, recruiterId))
      .orderBy(desc(jobs.createdAt));

    const countQuery = db
      .select({ count: sql`count(*)` })
      .from(jobs)
      .where(eq(jobs.recruiterId, recruiterId));

    const [jobsResult, countResult] = await Promise.all([
      baseQuery.limit(limit).offset((page - 1) * limit),
      countQuery
    ]);

    const jobsWithDetails = jobsResult.map(row => ({
      ...row.job,
      recruiter: row.recruiter!,
    }));

    return {
      jobs: jobsWithDetails,
      total: Number(countResult[0].count),
    };
  }

  // Job application operations
  async getJobApplications(jobId: string, page: number = 1, limit: number = 20): Promise<{ applications: JobApplicationWithDetails[]; total: number }> {
    const baseQuery = db
      .select({
        application: jobApplications,
        job: jobs,
        recruiter: {
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName,
          email: users.email,
        },
        applicant: {
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName,
          email: users.email,
        },
      })
      .from(jobApplications)
      .leftJoin(jobs, eq(jobApplications.jobId, jobs.id))
      .leftJoin(users, eq(jobs.recruiterId, users.id))
      .leftJoin(users, eq(jobApplications.applicantId, users.id))
      .where(eq(jobApplications.jobId, jobId))
      .orderBy(desc(jobApplications.appliedAt));

    const countQuery = db
      .select({ count: sql`count(*)` })
      .from(jobApplications)
      .where(eq(jobApplications.jobId, jobId));

    const [applicationsResult, countResult] = await Promise.all([
      baseQuery.limit(limit).offset((page - 1) * limit),
      countQuery
    ]);

    const applicationsWithDetails = applicationsResult.map(row => ({
      ...row.application,
      job: {
        ...row.job!,
        recruiter: row.recruiter!,
      },
      applicant: row.applicant!,
    }));

    return {
      applications: applicationsWithDetails,
      total: Number(countResult[0].count),
    };
  }

  async getJobApplication(id: string): Promise<JobApplicationWithDetails | undefined> {
    const [result] = await db
      .select({
        application: jobApplications,
        job: jobs,
        recruiter: users,
        applicant: users,
      })
      .from(jobApplications)
      .leftJoin(jobs, eq(jobApplications.jobId, jobs.id))
      .leftJoin(users, eq(jobs.recruiterId, users.id))
      .leftJoin(users, eq(jobApplications.applicantId, users.id))
      .where(eq(jobApplications.id, id));

    if (!result) return undefined;

    return {
      ...result.application,
      job: {
        ...result.job!,
        recruiter: result.recruiter!,
      },
      applicant: result.applicant!,
    };
  }

  async createJobApplication(application: InsertJobApplication): Promise<JobApplication> {
    const [newApplication] = await db.insert(jobApplications).values(application).returning();
    return newApplication;
  }

  async updateJobApplicationStatus(id: string, status: string): Promise<JobApplication> {
    const [updatedApplication] = await db
      .update(jobApplications)
      .set({ status, statusUpdatedAt: new Date() })
      .where(eq(jobApplications.id, id))
      .returning();
    return updatedApplication;
  }

  async deleteJobApplication(id: string): Promise<void> {
    await db.delete(jobApplications).where(eq(jobApplications.id, id));
  }

  // User profile operations (placeholder for future implementation)
  async getUserProfile(userId: string): Promise<UserProfile | undefined> {
    // TODO: Implement user profile operations
    return undefined;
  }

  async createUserProfile(profile: InsertUserProfile): Promise<UserProfile> {
    // TODO: Implement user profile operations
    throw new Error("User profile operations not implemented yet");
  }

  async updateUserProfile(userId: string, profile: Partial<InsertUserProfile>): Promise<UserProfile> {
    // TODO: Implement user profile operations
    throw new Error("User profile operations not implemented yet");
  }

  async getUserJobApplications(userId: string, page: number = 1, limit: number = 20): Promise<{ applications: JobApplicationWithDetails[]; total: number }> {
    const baseQuery = db
      .select({
        application: jobApplications,
        job: jobs,
        recruiter: users,
      })
      .from(jobApplications)
      .leftJoin(jobs, eq(jobApplications.jobId, jobs.id))
      .leftJoin(users, eq(jobs.recruiterId, users.id))
      .where(eq(jobApplications.applicantId, userId))
      .orderBy(desc(jobApplications.appliedAt));

    const countQuery = db
      .select({ count: sql`count(*)` })
      .from(jobApplications)
      .where(eq(jobApplications.applicantId, userId));

    const [applicationsResult, countResult] = await Promise.all([
      baseQuery.limit(limit).offset((page - 1) * limit),
      countQuery
    ]);

    const applicationsWithDetails = applicationsResult.map(row => ({
      ...row.application,
      job: {
        ...row.job!,
        recruiter: row.recruiter!,
      },
      applicant: { id: userId } as any, // Will be filled by the API
    }));

    return {
      applications: applicationsWithDetails,
      total: Number(countResult[0].count),
    };
  }

  // Saved jobs operations
  async getSavedJobs(userId: string, page: number = 1, limit: number = 20): Promise<{ jobs: JobWithRecruiter[]; total: number }> {
    const baseQuery = db
      .select({
        job: jobs,
        recruiter: users,
      })
      .from(savedJobs)
      .leftJoin(jobs, eq(savedJobs.jobId, jobs.id))
      .leftJoin(users, eq(jobs.recruiterId, users.id))
      .where(eq(savedJobs.userId, userId))
      .orderBy(desc(savedJobs.createdAt));

    const countQuery = db
      .select({ count: sql`count(*)` })
      .from(savedJobs)
      .where(eq(savedJobs.userId, userId));

    const [jobsResult, countResult] = await Promise.all([
      baseQuery.limit(limit).offset((page - 1) * limit),
      countQuery
    ]);

    const jobsWithDetails = jobsResult.map(row => ({
      ...row.job!,
      recruiter: row.recruiter!,
    }));

    return {
      jobs: jobsWithDetails,
      total: Number(countResult[0].count),
    };
  }

  async saveJob(userId: string, jobId: string): Promise<SavedJob> {
    const [savedJob] = await db.insert(savedJobs).values({
      userId,
      jobId,
    }).returning();
    return savedJob;
  }

  async unsaveJob(userId: string, jobId: string): Promise<void> {
    await db.delete(savedJobs)
      .where(and(
        eq(savedJobs.userId, userId),
        eq(savedJobs.jobId, jobId)
      ));
  }

  // Helper method to check if a job is saved by user
  async isSavedJob(userId: string, jobId: string): Promise<boolean> {
    const [result] = await db.select().from(savedJobs)
      .where(and(
        eq(savedJobs.userId, userId),
        eq(savedJobs.jobId, jobId)
      ));
    return !!result;
  }

  // Additional post methods
  async getPostById(id: string): Promise<Post | undefined> {
    const [post] = await db.select().from(posts).where(eq(posts.id, id));
    return post;
  }

  async getUserPosts(userId: string): Promise<PostWithAuthorAndCategory[]> {
    const results = await db
      .select({
        post: posts,
        author: users,
        category: categories,
        commentCount: sql<number>`count(${comments.id})`,
      })
      .from(posts)
      .leftJoin(users, eq(posts.authorId, users.id))
      .leftJoin(categories, eq(posts.categoryId, categories.id))
      .leftJoin(comments, eq(posts.id, comments.postId))
      .where(eq(posts.authorId, userId))
      .groupBy(posts.id, users.id, categories.id)
      .orderBy(desc(posts.createdAt));

    return results.map(row => ({
      ...row.post,
      author: row.author!,
      category: row.category,
      _count: {
        comments: Number(row.commentCount),
      },
    }));
  }
}

export const storage = new DatabaseStorage();
