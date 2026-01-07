import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const { order_id, amount } = await request.json()

    if (!order_id || !amount) {
      return NextResponse.json(
        { error: 'Order ID and amount are required' },
        { status: 400 }
      )
    }

    // Verify order exists and is pending
    const { data: order, error: orderError } = await supabaseAdmin
      .from('orders')
      .select('id, status, total_amount')
      .eq('id', order_id)
      .single()

    if (orderError || !order) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      )
    }

    if (order.status !== 'pending') {
      return NextResponse.json(
        { error: 'Order is not in pending status' },
        { status: 400 }
      )
    }

    // Mock payment processing - 80% success rate for demo
    const paymentSuccess = Math.random() > 0.2
    const transactionId = `txn_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`

    if (paymentSuccess) {
      // Update order status to paid
      const { error: updateOrderError } = await supabaseAdmin
        .from('orders')
        .update({
          status: 'paid',
          updated_at: new Date().toISOString()
        })
        .eq('id', order_id)

      if (updateOrderError) {
        throw updateOrderError
      }

      // Create payment record
      const { error: paymentError } = await supabaseAdmin
        .from('payments')
        .insert({
          order_id: order_id,
          amount: amount,
          status: 'paid',
          payment_method: 'mock_card',
          transaction_id: transactionId,
        })

      if (paymentError) {
        throw paymentError
      }

      return NextResponse.json({
        success: true,
        transaction_id: transactionId,
        message: 'Payment processed successfully'
      })
    } else {
      // Payment failed - create failed payment record
      const { error: paymentError } = await supabaseAdmin
        .from('payments')
        .insert({
          order_id: order_id,
          amount: amount,
          status: 'failed',
          payment_method: 'mock_card',
          transaction_id: transactionId,
        })

      if (paymentError) {
        console.error('Error creating failed payment record:', paymentError)
      }

      return NextResponse.json({
        success: false,
        transaction_id: transactionId,
        message: 'Payment was declined. Please try again or use a different payment method.'
      })
    }
  } catch (error: any) {
    console.error('Error processing payment:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}