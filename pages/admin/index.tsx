import AdminNav from '@/components/AdminNav'
import React from 'react'

const Index = () => {
   
  function handleCloseModal(): void {
    throw new Error('Function not implemented.')
  }

  function handleOpenModal(): void {
    throw new Error('Function not implemented.')
  }

  return (
    <div>
       <AdminNav
          handleOpenModal={handleOpenModal}
          handleCloseModal={handleCloseModal}
        />
    </div>
  )
}

export default Index