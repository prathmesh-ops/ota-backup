import React, { useEffect } from 'react';
import { useGlobal } from '@/context/gloabl-context';
import LiveStreamEndedModal from './LiveStreamEndedModal';
import { ACCOUNT_TYPE, getAccountType } from '@/constants/utils/apiUtils';

const LiveStreamEndedHandler: React.FC = () => {
  const { liveStreamStatus, setLiveStreamStatus } = useGlobal();
  
  const handleCloseModal = () => {
    setLiveStreamStatus({
      isEnded: false,
      streamTitle: '',
      streamName: '',
      streamId: '',
    });
  };

  // Only show the modal for users with account_type "watcher"
  const accountType = getAccountType();
  const shouldShowModal = liveStreamStatus.isEnded && accountType === ACCOUNT_TYPE.WATCHER;

  return (
    <>
      {shouldShowModal && (
        <LiveStreamEndedModal
          isOpen={true}
          onClose={handleCloseModal}
          streamTitle={liveStreamStatus.streamTitle}
          streamName={liveStreamStatus.streamName}
        />
      )}
    </>
  );
};

export default LiveStreamEndedHandler;
