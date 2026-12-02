import PageWrapper from '@/components/layout/PageWrapper'
import PatientDetailedView from '@/components/patient/PatientDetailedView'
import React from 'react'

const Page = async ({ params }) => {
  const { id } = await params

  return (
    <PageWrapper>
      <PatientDetailedView id={id} />
    </PageWrapper>
  )
}

export default Page
