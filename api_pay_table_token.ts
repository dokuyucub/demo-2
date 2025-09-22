import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function GET(
  request: NextRequest,
  { params }: { params: { tableToken: string } }
) {
  try {
    const tableToken = params.tableToken

    if (!tableToken) {
      return NextResponse.json(
        { error: 'Table token is required' },
        { status: 400 }
      )
    }

    // Find table by token
    const { data: table, error: tableError } = await supabaseAdmin
      .from('tables')
      .select('id, table_number')
      .eq('table_token', tableToken)
      .eq('is_active', true)
      .single()

    if (tableError || !table) {
      return NextResponse.json(
        { error: 'Table not found or inactive' },
        { status: 404 }
      )
    }

    // Get the active (pending) order for this table
    const { data: orders, error: orderError } = await supabaseAdmin
      .from('orders')
      .select(`
        *,
        order_items (
          *,
          product:products (*)
        )
      `)
      .eq('table_id', table.id)
      .eq('status', 'pending')
      .order('created_at', { ascending: false })
      .limit(1)

    if (orderError) {
      throw orderError
    }

    const order = orders?.[0] || null

    return NextResponse.json({
      table: {
        id: table.id,
        table_number: table.table_number,
        table_token: tableToken
      },
      order
    })
  } catch (error: any) {
    console.error('Error fetching order:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}