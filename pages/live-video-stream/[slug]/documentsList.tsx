import React from 'react';
import { File, FileText, FileImage } from 'lucide-react';
import DocumentCard from '@/components/cards-layout/DocumentCrd';
import NodataImage from '@/components/common/NodataImage';

// Sample document data
const allDocuments = [
  {
    id: '1',
    name: 'Annual Report 2023',
    type: 'PDF',
    size: '4.2 MB',
    date: 'Updated 2 days ago',
    icon: <FileText size={24} className="document-icon text-blue-500/70" />
  },
  {
    id: '2',
    name: 'Financial Statement Q4',
    type: 'XLSX',
    size: '1.8 MB',
    date: 'Updated 1 week ago',
    icon: <File size={24} className="document-icon text-green-500/70" />
  },
  {
    id: '3',
    name: 'Company Logo',
    type: 'PNG',
    size: '2.3 MB',
    date: 'Updated yesterday',
    icon: <FileImage size={24} className="document-icon text-orange-500/70" />
  },
  {
    id: '4',
    name: 'User Research Results',
    type: 'PDF',
    size: '3.1 MB',
    date: 'Updated 3 hours ago',
    icon: <FileText size={24} className="document-icon text-blue-500/70" />
  },
  {
    id: '5',
    name: 'Company Guidelines',
    type: 'PDF',
    size: '2.4 MB',
    date: 'Updated 1 month ago',
    icon: <FileText size={24} className="document-icon text-blue-500/70" />
  },
  {
    id: '6',
    name: 'Product Banner',
    type: 'JPG',
    size: '3.7 MB',
    date: 'Updated 5 days ago',
    icon: <FileImage size={24} className="document-icon text-purple-500/70" />
  }
];

// Filter documents to only show PDF, JPG, and PNG files
const documents = allDocuments.filter(doc => 
  ['PDF', 'JPG', 'PNG'].includes(doc.type)
);

const DocumentsList = ({videoDetails}:any) => {
  return (
    <>
    <div className="grid grid-cols-1 md:grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-4 animate-fade-in mt-4">
      {videoDetails?.attachments?.map((doc:any, index:any) => (
        <DocumentCard 
          key={doc.id}
          {...doc}
          className={`animate-slide-up delay-${index}`}
          videoDetails={videoDetails}
        />
      ))}

    </div>
     {videoDetails?.attachments?.length ===0 && <div className='flex flex-row justify-center items-center w-full'><NodataImage message="No Downloads found." /></div>}
    </>
  );
};

export default DocumentsList;
