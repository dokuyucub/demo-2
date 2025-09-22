import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { v4 as uuidv4 } from 'uuid'

export async function POST(request: NextRequest) {
  try {
    const { table_number } = await request.json()

    if (!table_number || !table_number.trim()) {
      return NextResponse.json(
        { error: 'Table number is required' },
        { status: 400 }
      )
    }

    // For demo purposes, we'll use the first business in the database
    const { data: businesses, error: businessError } = await supabaseAdmin
      .from('business')
      .select('id')
      .limit(1)

    if (businessError || !businesses || businesses.length === 0) {
      return NextResponse.json(
        { error: 'No business found' },
        { status: 404 }
      )
    }

    const businessId = businesses[0].id

    // Generate unique table token
    const tableToken = uuidv4()

    // Insert new table
    const { data: table, error } = await supabaseAdmin
      .from('tables')
      .insert({
        business_id: businessId,
        table_number: table_number.trim(),
        table_token: tableToken,
        is_active: true,
      })
      .select()
      .single()

    if (error) {
      if (error.code === '23505') { // Unique constraint violation
        return NextResponse.json(
          { error: 'A table with this number already exists' },
          { status: 409 }
        )
      }
      throw error
    }

    return NextResponse.json({ table }, { status: 201 })
  } catch (error: any) {
    console.error('Error creating table:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}