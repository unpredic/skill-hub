import { NextResponse } from 'next/server';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { url } = body;

        if (!url) {
            return NextResponse.json({ error: 'Missing url' }, { status: 400 });
        }

        // Try to parse the URL
        let host = '';
        let projectPath = '';
        try {
            const parsed = new URL(url);
            host = parsed.origin; // e.g., https://gitlab.example.com
            // remove leading slash and trailing .git
            projectPath = parsed.pathname.replace(/^\//, '').replace(/\.git$/, '');
        } catch {
            return NextResponse.json({ error: 'Invalid URL format' }, { status: 400 });
        }

        const token = process.env.GITLAB_PRIVATE_TOKEN;
        if (!token) {
            // If no token is configured, we can still return a graceful fallback 
            // where we extract the project name from the URL path.
            const fallbackName = projectPath.split('/').pop() || '';
            return NextResponse.json({
                name: fallbackName,
                description: ''
            });
        }

        // URL encode the project path for GitLab API
        const encodedPath = encodeURIComponent(projectPath);
        const gitlabApiUrl = `${host}/api/v4/projects/${encodedPath}`;

        const response = await fetch(gitlabApiUrl, {
            headers: {
                'PRIVATE-TOKEN': token
            }
        });

        if (!response.ok) {
            // If gitlab fetch fails (e.g. project not found or token invalid)
            // gracefully fall back to just parsing the name from the url
            const fallbackName = projectPath.split('/').pop() || '';
            return NextResponse.json({ name: fallbackName, description: '' });
        }

        const data = await response.json();

        return NextResponse.json({
            name: data.name || projectPath.split('/').pop(),
            description: data.description || ''
        });

    } catch (error) {
        console.error('Error fetching gitlab info:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
