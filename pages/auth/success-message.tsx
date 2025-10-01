import { Check } from "lucide-react";
import Button from '@/components/Button';

const SuccessMessage = () => {
    return (
        <div className="h-[calc(100vh-64px)] flex items-center justify-center p-4 bg-gradient-to-br from-gray-50 to-gray-100 bg-cover bg-center" style={{ backgroundImage: 'url("/images/ota-bg.png")' }}>
            <div className="w-full max-w-md mx-auto">
                <div className="bg-white rounded-xl shadow-lg p-10 space-y-4">
                    {/* Checkmark circle with animation */}
                    <div className="relative w-16 h-16 mx-auto">
                        <div className="absolute inset-0 bg-[#F2FCE2] rounded-full animate-scale-up" />
                        <div className="absolute inset-0 flex items-center justify-center">
                            <Check className="w-8 h-8 text-[#4CAF50]" />
                        </div>

                        {/* Decorative dots */}
                        <div className="absolute -top-1 -right-1 w-2 h-2 bg-[#E3F2FD] rounded-full animate-float" />
                        <div className="absolute -bottom-2 -left-1 w-3 h-3 bg-[#FCE4EC] rounded-full animate-float-delayed" />
                    </div>

                    {/* Text content */}
                    <div className="text-center space-y-2">
                        <h3 className="text-largeHeading font-extrabold mb-1 text-gray-800 ">Successfully Updated</h3>
                        <p className="text-gray-600 text-sm !mb-3">Password has been successfully updated.</p>
                    </div>

                    {/* Button */}
                    <Button
                        type="button"
                        className="w-full bg-[#ea384c] hover:bg-[#d62d3f] transition-colors duration-300"
                    >
                        Go to Dashboard
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default SuccessMessage;