import { FaCoffee } from 'react-icons/fa';

const Loader = () => {
  return (
    <div className="flex items-center justify-center min-h-[70vh] bg-[#f4f4f4] text-[#2e2e2e]">
      <div className="relative flex items-center justify-center w-10 h-10">
        <div className="w-10 h-10 rounded-full border-2 border-[#e0e0e0] border-t-[#2e2e2e] border-b-[#2e2e2e] animate-spin" />
        <FaCoffee className="absolute text-sm text-[#2e2e2e]" />
      </div>
    </div>
  );
};

export default Loader;
