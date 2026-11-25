import { NextResponse } from 'next/server';
import * as fs from 'fs';
import * as path from 'path';

const ALLOWED_FILES: Record<string, string> = {
  'llms.txt': path.join(process.cwd(), 'public', 'llms.txt'),
  'llms-full.txt': path.join(process.cwd(), 'public', 'llms-full.txt'),
  'robots.txt': path.join(process.cwd(), 'public', 'robots.txt'),
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const fileKey = searchParams.get('file') || 'llms.txt';

  const filePath = ALLOWED_FILES[fileKey];
  if (!filePath || !fs.existsSync(filePath)) {
    return NextResponse.json({ error: '요청한 GEO 파일이 존재하지 않습니다.' }, { status: 404 });
  }

  const content = fs.readFileSync(filePath, 'utf-8');
  return NextResponse.json({ file: fileKey, content });
}

export async function POST(request: Request) {
  try {
    const { file, content } = await request.json();

    const filePath = ALLOWED_FILES[file];
    if (!filePath) {
      return NextResponse.json({ error: '허용되지 않은 파일 대상입니다.' }, { status: 400 });
    }

    if (!content || typeof content !== 'string') {
      return NextResponse.json({ error: '유효한 파일 내용이 필요합니다.' }, { status: 400 });
    }

    // 보안 가드레일: 민감정보 및 악성 패턴 삽입 방지 검사
    const sensitiveRegex = /(?:AKIA[0-9A-Z]{16}|ghp_[0-9a-zA-Z]{36}|\b\d{6}-[1-4]\d{6}\b)/;
    if (sensitiveRegex.test(content)) {
      return NextResponse.json(
        { error: '보안 가드레일 위반: 민감정보 또는 API 키 패턴이 감지되어 저장이 거부되었습니다.' },
        { status: 422 }
      );
    }

    fs.writeFileSync(filePath, content, 'utf-8');

    // 루트 llms.txt 동기화
    if (file === 'llms.txt') {
      const rootLlms = path.join(process.cwd(), 'llms.txt');
      fs.writeFileSync(rootLlms, content, 'utf-8');
    }

    return NextResponse.json({
      success: true,
      message: `${file} 파일이 성공적으로 갱신되었습니다.`,
      updatedAt: new Date().toISOString(),
    });
  } catch (err: any) {
    return NextResponse.json({ error: '파일 저장 중 오류 발생', details: err.message }, { status: 500 });
  }
}
