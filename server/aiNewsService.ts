import { storage } from "./storage";

export class AINewsService {
  private apiKey: string;
  
  constructor() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required");
    }
    this.apiKey = apiKey;
  }

  private createSlug(title: string): string {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .replace(/\s+/g, '-')
      .substring(0, 60);
  }

  private getCRMTopics(): string[] {
    return [
      "CRM automation trends",
      "Customer data management strategies",
      "Sales funnel optimization",
      "CRM integration best practices",
      "AI-powered customer insights",
      "Customer retention strategies",
      "CRM software comparison",
      "Lead generation techniques",
      "Customer journey mapping",
      "CRM analytics and reporting",
      "Customer service automation",
      "B2B CRM solutions",
      "Mobile CRM applications",
      "CRM implementation success stories",
      "Customer segmentation strategies"
    ];
  }

  async generateDailyNews(): Promise<void> {
    const topics = this.getCRMTopics();
    const selectedTopic = topics[Math.floor(Math.random() * topics.length)];

    try {
      // Use direct API call to Gemini
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${this.apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `You are a professional CRM industry journalist. Write a comprehensive, informative news article about "${selectedTopic}".

Requirements:
- Write in a professional, informative tone
- Focus on recent developments, trends, or best practices
- Include specific examples and actionable insights
- Target CRM professionals and business leaders
- Length: approximately 800-1000 words
- Structure: headline, brief summary (2-3 sentences), and full article content

Format your response as JSON with this exact structure:
{
  "headline": "Professional headline (under 100 characters)",
  "summary": "Brief 2-3 sentence summary highlighting key points",
  "content": "Full article content in HTML format with proper <p>, <h3>, <ul>, <li> tags"
}

Make sure the content is original, engaging, and provides real value to CRM professionals.`
            }]
          }]
        })
      });

      if (!response.ok) {
        throw new Error(`Gemini API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      const generatedText = data.candidates[0].content.parts[0].text;

      // Parse the JSON response
      const cleanText = generatedText.replace(/```json\n?|\n?```/g, '').trim();
      let articleData;
      
      try {
        articleData = JSON.parse(cleanText);
      } catch (parseError) {
        console.error("Failed to parse AI response as JSON:", parseError);
        console.log("Raw response:", generatedText);
        throw new Error("Failed to parse AI response");
      }

      // Create slug from headline
      const slug = this.createSlug(articleData.headline);

      // Check if article with similar topic already exists today
      const today = new Date();
      const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      
      const existingNews = await storage.getAiNewsByDateRange(startOfDay, new Date());
      const topicExists = existingNews.some(news => 
        news.topic === selectedTopic || 
        news.slug === slug
      );

      if (topicExists) {
        console.log(`AI news for topic "${selectedTopic}" already exists today`);
        return;
      }

      // Generate a simple placeholder image URL (you could integrate with image generation later)
      const imageUrl = `https://via.placeholder.com/800x400/4f46e5/ffffff?text=${encodeURIComponent(selectedTopic)}`;

      // Save to database
      await storage.createAiNews({
        title: articleData.headline,
        slug: slug,
        excerpt: articleData.summary,
        content: articleData.content,
        topic: selectedTopic,
        imageUrl: imageUrl,
        published: true,
        featured: Math.random() < 0.3 // 30% chance of being featured
      });

      console.log(`Successfully generated AI news article: "${articleData.headline}"`);
    } catch (error) {
      console.error("Failed to generate AI news:", error);
      throw error;
    }
  }

  async generateNewsIfNeeded(): Promise<boolean> {
    try {
      // Check if we already have AI news from today
      const today = new Date();
      const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      
      const todayNews = await storage.getAiNewsByDateRange(startOfDay, new Date());
      
      if (todayNews.length > 0) {
        console.log(`AI news already generated today (${todayNews.length} articles)`);
        return false;
      }

      // Generate new article
      await this.generateDailyNews();
      return true;
    } catch (error) {
      console.error("Error in generateNewsIfNeeded:", error);
      return false;
    }
  }
}

export const aiNewsService = new AINewsService();