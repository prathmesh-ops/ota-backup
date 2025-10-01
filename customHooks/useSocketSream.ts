// import { useGlobal } from '@/context/gloabl-context';
// import { useRef, useState } from 'react';
// import { io, Socket } from 'socket.io-client';
 
// interface StreamData {
//   playbackId: string;
//   streamId: string;
//   streamKey: string;
//   video_id: number;
//   video_title: string;
//   access_type: string;
// }
 
// export const useSocketStream = (videoRef: React.RefObject<HTMLVideoElement>) => {
//   const socketRef = useRef<Socket | null>(null);
//   const mediaRecorderRef = useRef<MediaRecorder | null>(null);
//   const [streamData, setStreamData] = useState<StreamData | null>(null);
//   const [isStreaming, setIsStreaming] = useState(false);
//   const BaseUrl = process.env.NEXT_PUBLIC_CLIENT_URL;
//    const { setRefreshChannel,setLiveData } = useGlobal();
 
//    const connectSocket = async (formData: any,videoPreviewRef:any) => {
//     socketRef.current = io('http://192.168.1.37:3002'
//       ,
//        {
//       auth: { ...formData }
//     }
//   );

//     socketRef.current.on('connect', async () => {
//       const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
//       if (videoPreviewRef.current) {
//         videoPreviewRef.current.srcObject = stream;
//       }
//       mediaRecorderRef.current = new MediaRecorder(stream, {
//         mimeType: 'video/webm; codecs=vp8,opus',
//       });

//       mediaRecorderRef.current.ondataavailable = (event) => {
//         if (event.data.size > 0 && socketRef.current?.connected) {
//           event.data.arrayBuffer().then(buffer => {
//             socketRef.current?.emit('message', buffer);
//           });
//         }
//       };

//       mediaRecorderRef.current.start(2000);
//     });

//     socketRef.current.on('message', (msg: string) => {
//       const { playbackId, streamId, streamKey, video_id, video_title, access_type } = JSON.parse(msg);

//       setLiveData(msg);
//     });
//   };
  
 
 
//   const stopStreaming = () => {
//     mediaRecorderRef.current?.stop();
//     socketRef.current?.disconnect();
//     setIsStreaming(false);
//   };
 
//   return {
//     connectSocket,
//     stopStreaming,
//     streamData,
//     isStreaming,
//     socket: socketRef.current,
    
//   };
// };