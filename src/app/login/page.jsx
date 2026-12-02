'use client';

import React, { useState } from 'react';
import { useT } from '@/lib/i18n/useT';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { showAlert } from '@/utils/sweetalert';
import { useLoginMutation } from '@/features/api/authApi';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import LanguageToggleButton from '@/components/reuseableComponents/LanguageToggleButton';
import { Input } from '@/components/ui/input';
import { decode } from 'jsonwebtoken';
import { useDispatch } from 'react-redux';
import { setLoginData } from '@/features/slices/loginSlice';

export default function Login() {
  const t = useT('public');
  const dispatch = useDispatch();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  const [login, { isLoading }] = useLoginMutation();

  const handleLogin = async () => {
    // Validate username/password
    if (!username.trim() || !password.trim()) {
      showAlert('error', t('login.page.invalidCredentials'));
      return;
    }
    try {
      const { data } = await login({ username: username.trim(), password: password.trim(), }).unwrap();
      dispatch(
        setLoginData({
          accessToken: data.accessToken,
          refreshToken: data.refreshToken,
          entities: data.entities,
        })
      );

      router.push(`/login/role?accessToken=${encodeURIComponent(data?.accessToken)}&refreshToken=${encodeURIComponent(data?.refreshToken)}`);
    } catch {
      // ❌ no need for manual error handling here
    }

  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleLogin();
    }
  };

  return (
    <div className="flex flex-col lg:flex-row w-full h-screen p-3 gap-5 overflow-hidden">
 
      {/* LE FT IMAGE SECTION */} 
     <div className="hidden xl:flex w-1/2 relative justify-start items-start rounded-2xl overflow-hidden">
        <img
          src="/images/login.png"
          alt={t('login.shared.loginImageAlt')}
          className="w-full h-full object-cover object-top"
        />
        <img
          src="/images/logo.png"
          alt={t('login.shared.logoAlt')}
          className="absolute top-3 start-3 xl:w-25 lg:w-13"
        />
      </div>

      {/* RIGHT LOGIN SECTION */}
      <div className="w-full xl:w-1/2 h-full bg-white flex items-center justify-center overflow-hidden relative">
        {/* Logo for mobile */}
        <div className="xl:hidden absolute top-3 start-3 w-20">
          <img src="/images/logo.png" alt={t('login.shared.logoAlt')} />
        </div>
        {/* Language toggle */}
        <div className="absolute top-3 end-3">
          <LanguageToggleButton variant="danger" />
        </div>
        <div
          className="px-10 md:px-13 xl:py-5 pt-4 lg:py-8 md:py-5 w-full max-w-xl mx-auto md:mt-20 mt-50
             max-h-screen overflow-y-auto scrollbar-none pb-10"
        >
          <h1 className={`text-primary text-[23px] md:text-[25px] lg:text-[30px] xl:text-[30px] text-center font-bold mb-2`}>
            {t('login.page.welcomeBack')}
          </h1>

          <p className="text-center pb-6">
            {t('login.page.subtitle')}
          </p>

          {/* Username */}
          <div className="mb-6 mt-8 w-full text-start">
            <label className="block text-gray-700 mb-2 font-16">{t('login.page.username')}</label>
            <Input
              required
              type="text"
              placeholder={t('login.page.usernamePlaceholder')}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              onKeyPress={handleKeyPress}
              className="text-start"
            />
          </div>

          {/* Password */}
          <div className="mb-3 text-start">
            <label className="block text-gray-700 mb-2 font-16">{t('login.page.password')}</label>
            <div className="relative">
              <Input
                required
                type={showPassword ? 'text' : 'password'}
                placeholder={t('login.page.passwordPlaceholder')}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyPress={handleKeyPress}
                className="text-start"
              />

              {/* Eye icon */}
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? t('login.page.hidePassword') : t('login.page.showPassword')}
                className="absolute text-xl top-1/2 -translate-y-1/2 cursor-pointer end-3 text-gray-600 hover:text-[#39A9B3] transition-colors"
              >
                {showPassword ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>
          </div>

          {/* Forgot password */}
          <div className="mb-4 text-sm text-end text-gray-600">
            <Link href="/login/forgotPassword" className="font-16 buttononlyhover">
              {t('login.page.forgotPassword')}
            </Link>
          </div>

          {/* Login button */}
          <Button
            variant="danger"
            disabled={!password || !username || isLoading}
            onClick={handleLogin}
            className="w-full my-8 "
          >
            {isLoading ? t('login.page.signingIn') : t('login.page.signIn')}
          </Button>

        </div>
      </div>
    </div>
  );

}