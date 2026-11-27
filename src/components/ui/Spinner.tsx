//ui/Spinner.tsx
'use client';
import { BallTriangle } from "react-loader-spinner";

const Spinner: React.FC = () => {
  return (
    <div className="flex justify-center items-center min-h-[500px] max-h-screen">
      <BallTriangle
        height={80}
        width={80}
        color="#003A70"
        ariaLabel="loading"
      />
    </div>
      //<div className="w-16 h-16 border-4 border-t-4 border-primary border-solid rounded-full animate-spin"></div>
  );
};

export default Spinner;