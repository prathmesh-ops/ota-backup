import Image from "next/image";

interface NodataImageProps {
  message: string;
  textColor?: string; // Optional textColor prop
}
 const NodataImage = ({ message, textColor = "text-slate-700" }: NodataImageProps) => {
  return (
    <div className="bg-trans~parent p-8 rounded-lg text-center h-[200px] flex items-center justify-center flex-col">
      <Image
        src="/images/empty_model.png" // Replace with your image path
        alt="No Data"
        objectFit="none"
        width={200}
        height={200}
      />
      <h2 className={`text-xl font-semibold mb-4  mt-7 ${textColor}`}>
        {message}
      </h2>
    </div>
  );
};
export default NodataImage;