import React from 'react'
import PlansTable from './planTable'

const Index = () => {
  return (
    <div>
        <div className='text-white text-[24px] font-bold'>Plans</div>
        <div className='bg-white mt-4 rounded-xl'>
            <PlansTable/>
        </div>
    </div>
  )
}

export default Index