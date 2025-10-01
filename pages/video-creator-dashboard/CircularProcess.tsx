interface CircularProgressProps {
  percentage: number;
}

const CircularProgress = ({ percentage}: CircularProgressProps) => {
    const radius = 36; // Radius of the circle
    const circumference = 2 * Math.PI * radius;
  
    return (
      <div className="relative w-20 h-20">
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`text-xl ${percentage===100 ?"text-[#22bb36]" :"text-black"} font-bold`}>{percentage}%</span>
        </div>
        <svg className="w-20 h-20 transform -rotate-[270deg]"> {/* Rotates to start from bottom */}
          {/* Background circle */}
          <circle
            className="text-gray-200"
            strokeWidth="6"
            stroke="currentColor"
            fill="transparent"
            r={radius}
            cx="40"
            cy="40"
          />
          {/* Progress circle */}
          <circle
            className={percentage===100 ? "text-[#22bb36]":"text-red-500"}
            strokeWidth="6"
            strokeDasharray={circumference}
            strokeDashoffset={(circumference * (100 - percentage)) / 100}
            strokeLinecap="round"
            stroke="currentColor"
            fill="transparent"
            r={radius}
            cx="40"
            cy="40"
          />
        </svg>
      </div>
    );
  };
  
  
  
  export default CircularProgress;