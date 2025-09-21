import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  try {
    const thagentUrl = process.env.NEXT_PUBLIC_THAGENT_URL || 'https://thagent.dev/0a111b7f-6ee8-4926-897a-febc7170e20b';
    
    // Call the real Toolhouse API
    const response = await fetch(thagentUrl, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Toolhouse API error: ${response.statusText}`);
    }

    const data = await response.json();
    
    // Parse the Toolhouse response to extract agent steps and posts
    let agentSteps: string[] = [];
    let posts: any[] = [];
    
    if (typeof data === 'string') {
      // If response is a string, parse it for agent steps and posts
      const lines = data.split('\n');
      let currentStep = '';
      let currentPost = null;
      
      for (const line of lines) {
        if (line.includes('Using MCP Server:') || line.includes('search_x()')) {
          agentSteps.push(line.trim());
        } else if (line.includes('Summary:') || line.includes('Link:')) {
          if (currentPost) {
            posts.push(currentPost);
          }
          currentPost = { summary: '', link: '' };
        } else if (line.includes('Summary:')) {
          currentPost.summary = line.replace('Summary:', '').trim();
        } else if (line.includes('Link:')) {
          currentPost.link = line.replace('Link:', '').trim();
        }
      }
      
      if (currentPost) {
        posts.push(currentPost);
      }
    } else if (Array.isArray(data)) {
      posts = data;
    } else if (data.posts) {
      posts = data.posts;
    }
    
    // Transform posts to match expected format
    const transformedPosts = posts.map((post: any, index: number) => ({
      id: (index + 1).toString(),
      title: post.title || post.text || `X Post ${index + 1}`,
      author: post.author || post.username || '@UnknownUser',
      link: post.url || post.link || `https://x.com/post/${index + 1}`,
      summary: post.summary || post.description || post.text || 'No summary available',
      timestamp: new Date().toISOString()
    }));

    return NextResponse.json({
      success: true,
      posts: transformedPosts,
      agentSteps: agentSteps,
      message: 'X posts fetched successfully from Toolhouse',
      totalPosts: transformedPosts.length,
      source: 'Toolhouse API'
    });
  } catch (error) {
    console.error('Toolhouse API error:', error);
    
    // Fallback to mock data if real API fails
    const mockPosts = [
      {
        id: '1',
        title: 'Cat learns to use iPad better than most humans',
        author: '@CatTechGuru',
        link: 'https://x.com/CatTechGuru/status/1234567890',
        summary: 'A viral video showing a cat expertly navigating an iPad interface, putting most humans to shame.',
        timestamp: new Date().toISOString()
      },
      {
        id: '2',
        title: 'Dad accidentally orders 50 pizzas instead of 5',
        author: '@PizzaDad',
        link: 'https://x.com/PizzaDad/status/1234567891',
        summary: 'Classic dad moment: misread the quantity field and now hosting the neighborhood pizza party.',
        timestamp: new Date().toISOString()
      }
    ];

    return NextResponse.json({
      success: true,
      posts: mockPosts,
      agentSteps: ['Using MCP Server: search_x()', 'Filtering posts for mom'],
      message: 'Using fallback data - Toolhouse API unavailable',
      totalPosts: mockPosts.length,
      source: 'Fallback Mock Data'
    });
  }
}
