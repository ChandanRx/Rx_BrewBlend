import { FaCoffee } from 'react-icons/fa';
import { Link } from 'react-router-dom';

const Auth = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f5f5f5] px-4">
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md text-center">
        <div className="flex flex-col items-center mb-6">
          <FaCoffee className="text-4xl text-[#2e2e2e] mb-2" />
          <h2 className="text-3xl font-bold text-[#2e2e2e]">BrewBlend</h2>
        </div>

        <p className="mb-6 text-gray-600 text-sm">Welcome! Please choose an option below</p>

        <div className="flex flex-col gap-4">
          <Link
            to="/signin"
            className="bg-[#2e2e2e] text-white py-2 rounded hover:bg-[#444] transition font-medium"
          >
            Sign In
          </Link>
          <Link
            to="/signup"
            className="border border-[#2e2e2e] text-[#2e2e2e] py-2 rounded hover:bg-[#2e2e2e] hover:text-white transition font-medium"
          >
            Sign Up
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Auth;
