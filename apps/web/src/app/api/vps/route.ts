import { NextResponse } from 'next/server';
import { getVpsPlans } from '@/modules/vps/service';

export async function GET() {
  try {
    const plans = await getVpsPlans();
    return NextResponse.json(plans);
  } catch (error) {
    console.error('Failed to fetch VPS plans:', error);
    return NextResponse.json({ error: 'Failed to fetch VPS plans' }, { status: 500 });
  }
}
