import { NextResponse } from 'next/server';
import * as fs from 'fs';
import * as path from 'path';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const filePath = path.join(process.cwd(), 'src', 'docs-data', `${slug}.md`);

  if (!fs.existsSync(filePath)) {
    return new NextResponse('Document not found', { status: 404 });
  }

  const rawMarkdown = fs.readFileSync(filePath, 'utf-8');

  return new NextResponse(rawMarkdown, {
    status: 200,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'X-AI-Citation-Source': `https://medisecurelabs.io/docs/${slug}`,
      'X-Entity-Name': 'MediSecureLabs (메디시큐어랩스)',
    },
  });
}
