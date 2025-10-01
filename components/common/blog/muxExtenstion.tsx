import MuxPlayer from "@mux/mux-player-react";
import { Node, mergeAttributes } from "@tiptap/core";
import { ReactNodeViewRenderer } from "@tiptap/react";
import { NodeViewWrapper } from "@tiptap/react";
import { useRef } from "react";

export interface MuxVideoOptions {
  HTMLAttributes: Record<string, any>;
}

const MuxVideoComponent = (props: any) => {
    const wrapperRef = useRef<HTMLDivElement>(null);
  const { node } = props;
  const { playbackId, poster, metadata } = node.attrs;
  const metadataString=JSON.stringify(metadata)
  const handlePlay = () => {
    
    if (wrapperRef.current) {
        const accessType = wrapperRef.current.dataset.accessType;
        const privacyType = wrapperRef.current.dataset.privacyType;
        
        
      }
    // Custom logic based on access_type
  };
  return (
    <NodeViewWrapper
    ref={wrapperRef}
    data-access-type={metadata.access_type}
  data-privacy-type={metadata.privacy_type}
    className="mux-video-player my-4">
      <MuxPlayer
        streamType="on-demand"
        playbackId={playbackId}
        poster={poster}
        onPlay={handlePlay}
        metadata={{
            ...metadata,
          }}
        style={{ aspectRatio: 16 / 9 }}
      />
    </NodeViewWrapper>
  );
};

const MuxVideo = Node.create<MuxVideoOptions>({
  name: "muxVideo",
  group: "block",
  atom: true,
  draggable: true,

  addAttributes() {
    return {
      playbackId: "",
      poster: "",
      metadata: "",
    };
  },

  parseHTML() {
    return [
      {
        tag: "mux-player",
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    return ["mux-player", mergeAttributes(HTMLAttributes)];
  },

  addNodeView() {
    return ReactNodeViewRenderer(MuxVideoComponent);
  },
});

export default MuxVideo;
