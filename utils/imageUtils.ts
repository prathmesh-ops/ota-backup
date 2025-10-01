// utils/imageUtils.ts

const SERVER_URL = `${process.env.NEXT_PUBLIC_API_URL || ""}/${
  process.env.NEXT_PUBLIC_VERSION || ""
}`;
export const isDataURL = (url: string): boolean => {
    return url.startsWith("data:image");
  };
  
  export const fetchBlobFromURL = async (url: string): Promise<Blob> => {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error("Failed to fetch image");
    }
    return response.blob();
  };
  
  export const dataURLtoBlob = (dataURL: string): Blob | Promise<Blob> => {
    if (isDataURL(dataURL)) {
      try {
        const byteString = atob(dataURL?.split(",")[1]);
        const ab = new ArrayBuffer(byteString.length);
        const ia = new Uint8Array(ab);
        for (let i = 0; i < byteString.length; i++) {
          ia[i] = byteString.charCodeAt(i);
        }
        return new Blob([ab], { type: "image/png" });
      } catch (error) {
        throw new Error("Invalid data URL");
      }
    } else {
      return fetchBlobFromURL(dataURL);
    }
  };
  
  export const fetchPresignedUrl = async (key: string): Promise<string> => {
    const url=`${SERVER_URL}/api/storage/presigned-url`
    const response = await fetch(
      url,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ key }),
      }
    );
    const data = await response.json();
    return data?.data?.presigndeUrl;
  };
  
  export const uploadFileToPresignedUrl = async (url: string, file: Blob): Promise<string> => {
    const response = await fetch(url, {
      method: "PUT",
      headers: {
        "Content-Type": file.type,
      },
      body: file,
    });
    if (response.ok) {
      return url?.split("?")[0];
    } else {
      throw new Error("Error uploading image");
    }
  };
  