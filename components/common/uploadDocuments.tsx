// @ts-nocheck
/* eslint-disable */
import React, { useCallback, useEffect, useState, useRef } from "react";
import { useDropzone } from "react-dropzone";
import { AnimatePresence } from "framer-motion";
import {
  File,
  X,
  FileImage,
  FileText,
  Pencil,
  Check,
  Upload,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {  toast } from "react-toastify";
import { Tooltip } from "react-tooltip";
import {
  dataURLtoBlob,
  fetchPresignedUrl,
  uploadFileToPresignedUrl,
} from "@/utils/imageUtils";

interface FileWithPreview {
  file_name: string;
  original_name?: string;
  file_url: string;
  size?: number;
  type?: string;
}

interface DocumentUploadProps {
  attachments: FileWithPreview[];
  setAttachments: React.Dispatch<React.SetStateAction<FileWithPreview[]>>;
  maxFiles?: number;
  maxSize?: number;
  setDisableButton?: any;
  isBlog?:any;
}

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
const ACCEPTED_FILE_TYPES = {
  "application/pdf": [".pdf"],
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "application/vnd.ms-excel": [".xls"],
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
  "application/msword": [".doc"],
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
  "text/csv": [".csv"],
  "application/vnd.ms-powerpoint": [".ppt"],
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": [".pptx"]
};



export const DocumentUpload: React.FC<DocumentUploadProps> = ({
  attchements: attachments = [],
  setAttchments: setAttachments,
  maxFiles = 10,
  setDisableButton,
  isBlog=false
}) => {
  const [files, setFiles] = useState<FileWithPreview[]>([]);
  const [previewFile, setPreviewFile] = useState<FileWithPreview | null>(null);
  const [editingFile, setEditingFile] = useState<string | null>(null);
  const [newFileName, setNewFileName] = useState<string>("");
  const inputRef = useRef<HTMLInputElement>(null);
  const maxSize = 50 * 1024 * 1024; // 50MB

  // Focus input when editing starts
  useEffect(() => {
    if (editingFile && inputRef.current) {
      inputRef.current.focus();
    }
  }, [editingFile]);

  // Sync files state with attachments prop - ONLY when attachments change from outside
  useEffect(() => {
    // Only update if they're different to avoid infinite loop
    if (JSON.stringify(files) !== JSON.stringify(attachments)) {
      setFiles(attachments);
    }
  }, [attachments]);

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      setDisableButton(true);
      if (files.length + acceptedFiles.length > maxFiles) {
        toast.error(`You can only upload up to ${maxFiles} files.`);
        return;
      }

      const validFiles = acceptedFiles.filter((file) => file.size <= maxSize);

      if (validFiles.length < acceptedFiles.length) {
        toast.warning(`Some files were too large and were not uploaded.`);
      }

      for (const file of validFiles) {
        try {
          // Show loading toast
          const loadingToastId = toast.loading(`Uploading ${file.name}...`);

          const key = `video_attachments/${file.name}`;
          const presignedUrl = await fetchPresignedUrl(key);
          const s3Url = await uploadFileToPresignedUrl(presignedUrl, file);

          const newFile = {
            file_name: file.name,
            file_url: s3Url,
          };

          setFiles((prevFiles) => {
            if (prevFiles?.length >= maxFiles) return prevFiles; // Ensure limit in case of async updates
            return [...prevFiles, newFile];
          });

          setAttachments((prevFiles) => {
            if (prevFiles?.length >= maxFiles) return prevFiles;
            return [...prevFiles, newFile];
          });

          // Update success toast
          toast.update(loadingToastId, {
            render: `${file.name} uploaded successfully`,
            type: "success",
            isLoading: false,
            autoClose: 3000,
          });
          setDisableButton(false);
        } catch (error) {
          toast.error(`Error uploading ${file.name}. Please try again.`);

          setDisableButton(false);
        }
      }
    },
    [files, maxFiles, setAttachments]
  );

  const removeFile = (name: string) => {
    const updatedFiles = files.filter((file) => file.file_name !== name);
    setFiles(updatedFiles);
    setAttachments(updatedFiles);

    // If removing the file being previewed, close preview
    if (previewFile?.file_name === name) {
      setPreviewFile(null);
    }

    // If removing the file being edited, cancel edit
    if (editingFile === name) {
      setEditingFile(null);
    }

    toast.info(`File ${name} removed`);
  };

  const startRenameFile = (file: FileWithPreview, e: React.MouseEvent) => {
    e.stopPropagation();

    // Extract the file name without extension to allow users to only edit the name part
    const fileNameParts = file.file_name.split(".");
    const extension = fileNameParts.pop(); // Remove the extension
    const nameWithoutExtension = fileNameParts.join("."); // Rejoin in case there were multiple dots

    setEditingFile(file.file_name);
    setNewFileName(nameWithoutExtension); // Set only the name without extension
  };

  const saveNewFileName = (originalName: string) => {
    if (!newFileName.trim()) {
      toast.error("File name cannot be empty");
      return;
    }

    // Get the original extension
    const originalExt = originalName.split(".").pop();

    // Always append the original extension to the new name
    const finalName = `${newFileName.trim()}.${originalExt}`;

    setFiles((prevFiles) =>
      prevFiles.map((file) =>
        file.file_name === originalName
          ? { ...file, file_name: finalName }
          : file
      )
    );

    setAttachments((prevFiles) =>
      prevFiles.map((file) =>
        file.file_name === originalName
          ? { ...file, file_name: finalName }
          : file
      )
    );

    setEditingFile(null);
    toast.success(`File renamed to ${finalName}`);
  };

  const cancelRename = () => {
    setEditingFile(null);
    setNewFileName("");
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPTED_FILE_TYPES,
    maxSize: maxSize,
  });

  const handleFileClick = (file: FileWithPreview) => {
    // Don't open preview if file is being edited
    if (editingFile === file.file_name) return;

    // Check file type for preview
    const isImage =
      file.file_url.includes(".png") ||
      file.file_url.includes(".jpg") ||
      file.file_url.includes(".jpeg");

    if (isImage) {
      setPreviewFile(file);
    } else {
      // For PDFs, open in a new tab
      window.open(file.file_url, "_blank", "noopener,noreferrer");
    }
  };

  const closePreview = () => {
    setPreviewFile(null);
  };

  return (
    <div className={`w-full ${isBlog?"max-w-full":"max-w-3xl"} mx-auto space-y-6`}>
      <div
        {...getRootProps()}
        className={cn(
          "border-1 border rounded-xl p-2 transition-colors text-center cursor-pointer bg-[#F9FAFB] border-[#CFD8DC] py-4",
          "hover:border-primary/50 hover:bg-primary/5",
          isDragActive && "border-primary/80 bg-primary/5 scale-[1.02]"
        )}
      >
        <input {...getInputProps()} />
        <div className="space-y-2">
          <div
            className={cn("flex justify-center", isDragActive && "scale-110")}
          >
            <Upload className="mx-auto h-10 w-10 mt-2 text-gray-400" />
          </div>
          <div className="text-foreground/80 flex flex-row gap-1 justify-center">
            <p className="font-semibold text-sm text-gray-500">
              {isDragActive ? "Drop files here" : "Drag and Drop"}
            </p>
            <p className="text-sm font-semibold text-gray-500">
              or <span className="underline">Browse</span>
            </p>
          </div>
          <div className="text-xs text-foreground/50 mt-4 max-w-md mx-auto">
            Supported formats: PDF, JPG, PNG, XLSX, DOCS, CSV, PPTX (Max 50MB)
          </div>
        </div>
      </div>

      {files.length > 0 && (
        <div className="mt-6 animate-fade-in">
          <h3 className="text-sm font-medium text-foreground/70 mb-3 ml-1">
            Uploaded Files ({files.length}/{maxFiles})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-1 gap-3 h-[200px] overflow-y-auto">
            {files.map((file) => (
              <div
                key={`${file.file_name}-${file.file_url}`}
                className="relative group bg-card rounded-lg max-h-[75px] border shadow-sm p-3 hover:shadow-md transition-all duration-200 animate-fade-in"
              >
                {/* Actions */}
                <div className="absolute right-2 top-2 flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      startRenameFile(file, e);
                    }}
                    className="p-1.5 rounded-full bg-secondary text-secondary-foreground hover:bg-secondary/80 transition-colors hover:scale-110 active:scale-90"
                    data-tooltip-id="file-action-tooltip"
                    data-tooltip-content="Rename file"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      removeFile(file.file_name);
                    }}
                    className="p-1.5 rounded-full bg-destructive/10 text-destructive hover:bg-destructive/20 transition-colors hover:scale-110 active:scale-90"
                    data-tooltip-id="file-action-tooltip"
                    data-tooltip-content="Remove file"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* File content area */}
                <div
                  className={cn(
                    "flex items-start space-x-3 h-full",
                    editingFile !== file.file_name && "cursor-pointer"
                  )}
                  onClick={() =>
                    editingFile !== file.file_name && handleFileClick(file)
                  }
                >
                  {/* File thumbnail/icon */}
                  <div className="flex-shrink-0">
                    {file.file_url.includes(".png") ||
                    file.file_url.includes(".jpg") ||
                    file.file_url.includes(".jpeg") ? (
                      <div className="relative w-12 h-12 rounded-md overflow-hidden border bg-muted/30">
                        <img
                          src={file.file_url}
                          alt={file.file_name}
                          className="w-full h-full object-contain"
                        />
                      </div>
                    ) : (
                      <div className="w-12 h-12 rounded-md bg-primary/10 flex items-center justify-center">
                        <FileText className="w-6 h-6 text-primary/70" />
                      </div>
                    )}
                  </div>

                  {/* File details */}
                  <div className="flex-1 min-w-0 h-full">
                    {editingFile === file.file_name ? (
                      <div
                        className="flex items-center space-x-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="w-full relative flex items-center">
                          <input
                            ref={inputRef}
                            type="text"
                            value={newFileName}
                            onChange={(e) => setNewFileName(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter")
                                saveNewFileName(file.file_name);
                              if (e.key === "Escape") cancelRename();
                              e.stopPropagation();
                            }}
                            className="w-full px-2 py-1 text-sm border rounded focus:outline-none focus:ring-2 focus:ring-primary/50"
                            autoFocus
                            onClick={(e) => e.stopPropagation()}
                          />
                          <span className="absolute right-2 text-sm text-gray-500 pointer-events-none">
                            .{file.file_name.split(".").pop()}
                          </span>
                        </div>
                        <div className="absolute flex flex-row gap-2 -bottom-[1px] right-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              cancelRename();
                            }}
                            className="p-1 rounded-full bg-muted text-muted-foreground hover:bg-muted/80 hover:scale-110 active:scale-90"
                          >
                            <X className="h-4 w-4" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              saveNewFileName(file.file_name);
                            }}
                            className="p-1 rounded-full bg-primary/10 text-primary hover:bg-primary/20 hover:scale-110 active:scale-90"
                          >
                            <Check className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center h-full">
                        <p
                          className="text-sm font-medium text-foreground truncate"
                          title={file.file_name}
                        >
                          {file.file_name}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tooltips */}
      <Tooltip id="file-action-tooltip" className="z-50" offset={30} />
      <Tooltip id="file-tooltip" className="z-50 mt-6" offset={30} />

      {/* Preview Modal */}
      {previewFile && previewFile.file_url && (
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-6 animate-fade-in"
          onClick={closePreview}
        >
          <div
            className="relative max-w-full max-h-full rounded-xl overflow-hidden shadow-2xl animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={previewFile.file_url}
              alt={previewFile.file_name}
              className="max-w-full max-h-[85vh] object-contain bg-black/50"
            />
            <button
              onClick={closePreview}
              className="absolute top-4 right-4 bg-black/50 backdrop-blur-sm rounded-full p-2 text-white/90 hover:bg-black/70 transition-colors hover:scale-110 active:scale-90"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="absolute bottom-0 inset-x-0 bg-black/50 backdrop-blur-sm py-3 px-4 text-white/90">
              <p className="text-sm font-medium truncate">
                {previewFile.file_name}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Toast container */}
      {/* <ToastContainer
        position="bottom-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      /> */}
    </div>
  );
};

export default DocumentUpload;
