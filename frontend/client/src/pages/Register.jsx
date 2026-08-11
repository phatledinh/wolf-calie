import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { register } from '../services/authApi';

const Register = () => {
    const navigate = useNavigate();
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [phone, setPhone] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);

    const handleRegister = async (e) => {
        e.preventDefault();
        
        if (!firstName || !lastName || !phone || !email || !password) {
            setError("Vui lòng điền đầy đủ các thông tin bắt buộc");
            return;
        }

        try {
            setLoading(true);
            setError('');
            setSuccess('');
            
            const name = `${firstName} ${lastName}`.trim();
            await register({
                name,
                email,
                password,
                phone
            });
            
            setSuccess("Đăng ký thành công! Đang chuyển hướng...");
            setTimeout(() => {
                navigate("/login");
            }, 1500);
        } catch (err) {
            setError(err.message || "Đăng ký thất bại. Vui lòng thử lại.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <div className="container mx-auto">
                <div className="bg-gray-300 w-full h-[1px]"></div>
                <ul className="py-2 px-4 md:px-16 lg:px-36 flex gap-2 text-[14px]">
                    <li className="text-[#00A993] after:content-['/'] after:ml-2 after:text-gray-500">
                        <Link to="/">Trang chủ</Link>
                    </li>
                    <li className="text-gray-500">Đăng ký tài khoản</li>
                </ul>
                <div className="bg-gray-300 w-full h-[1px]"></div>
            </div>

            <div className="container mx-auto py-10 px-4 md:px-16 lg:px-36 min-h-[500px] flex justify-center">
                <div className="w-full max-w-[500px] bg-white p-8 rounded-lg border border-gray-100 shadow-[0_0_15px_rgba(0,0,0,0.05)]">
                    <h1 className="text-center text-[22px] font-medium mb-6 text-gray-800">Đăng ký tài khoản</h1>
                    
                    <form className="space-y-4" onSubmit={handleRegister}>
                        {error && (
                            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative text-sm">
                                {error}
                            </div>
                        )}
                        {success && (
                            <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative text-sm">
                                {success}
                            </div>
                        )}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Họ<span className="text-red-500">*</span></label>
                            <input 
                                type="text" 
                                value={firstName}
                                onChange={(e) => setFirstName(e.target.value)}
                                placeholder="Nhập Họ" 
                                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[#00A993]"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Tên<span className="text-red-500">*</span></label>
                            <input 
                                type="text" 
                                value={lastName}
                                onChange={(e) => setLastName(e.target.value)}
                                placeholder="Nhập Tên" 
                                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[#00A993]"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Số điện thoại<span className="text-red-500">*</span></label>
                            <input 
                                type="text" 
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                placeholder="Nhập Số điện thoại" 
                                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[#00A993]"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Email<span className="text-red-500">*</span></label>
                            <input 
                                type="email" 
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Nhập Địa chỉ Email" 
                                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[#00A993]"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Mật khẩu<span className="text-red-500">*</span></label>
                            <input 
                                type="password" 
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Nhập Mật khẩu" 
                                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[#00A993]"
                            />
                        </div>
                        
                        <button 
                            type="submit" 
                            disabled={loading}
                            className={`w-full bg-[#E5F5F3] text-[#00A993] font-bold py-3 rounded-md mt-6 transition ${loading ? 'opacity-70 cursor-not-allowed' : 'hover:bg-[#d4efeb]'}`}
                        >
                            {loading ? "ĐANG XỬ LÝ..." : "TẠO TÀI KHOẢN"}
                        </button>
                    </form>
                    
                    <div className="mt-8">
                        <div className="relative flex py-2 items-center">
                            <div className="flex-grow border-t border-gray-200"></div>
                            <span className="flex-shrink-0 mx-4 text-gray-700 font-medium text-sm">Hoặc đăng nhập qua</span>
                            <div className="flex-grow border-t border-gray-200"></div>
                        </div>
                        
                        <div className="flex justify-center gap-2 mt-4">
                            <button className="bg-[#3B5998] text-white px-6 py-2 rounded-md flex items-center justify-center text-xs font-medium w-[120px] hover:bg-blue-800 transition">
                                <i className="fa-brands fa-facebook-f mr-2"></i> Facebook
                            </button>
                            <button className="bg-[#EA4335] text-white px-6 py-2 rounded-md flex items-center justify-center text-xs font-medium w-[120px] hover:bg-red-700 transition">
                                <i className="fa-brands fa-google mr-2"></i> Google
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;
