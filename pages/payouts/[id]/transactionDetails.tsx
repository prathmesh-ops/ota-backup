import React from 'react'
import TransactionHistory from './transactionHistory'

const TransactionsDetails = () => {
  return (
    <div className='mt-2'>
        <div className='text-white text-[24px] font-bold'>Transactions</div>
        <div className='bg-white mt-4 rounded-xl'>

        <TransactionHistory/>
        </div>
    </div>
  )
}

export default TransactionsDetails