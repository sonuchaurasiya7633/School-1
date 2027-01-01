import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import Notice from '@/models/Notice';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    
    // Public notices for all or students
    const notices = await Notice.find({ targetRole: { $in: ['all', 'student'] } })
      .populate('author', 'name role')
      .populate('class', 'name grade')
      .sort({ isPinned: -1, createdAt: -1 })
      .limit(6)
      .lean();

    return NextResponse.json(
      { success: true, notices },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
        },
      }
    );
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
