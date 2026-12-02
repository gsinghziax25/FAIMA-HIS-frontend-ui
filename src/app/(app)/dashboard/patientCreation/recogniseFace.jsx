'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ScanFace } from 'lucide-react';
import { useT } from '@/lib/i18n/useT';
import { useLazyHasPatientConsentQuery } from '@/features/api/patientConsentApi';

const RECOGNITION_URL = 'http://192.168.2.38:5000/api/HIS/user-recognition/';

export default function RecognisePatient() {
  const t = useT('patient');
  const router = useRouter();
  const [checkConsent] = useLazyHasPatientConsentQuery();
  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState('camera'); // camera | processing | error | blocked
  // Either a key under patient.recognise.* (our own messages) or a raw service message.
  const [errorMsg, setErrorMsg] = useState({ key: '', raw: '' });
  const [blockedKey, setBlockedKey] = useState('blockedBody');
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  // Start camera whenever modal opens or user retries
  useEffect(() => {
    if (!open || phase !== 'camera') return;
    let cancelled = false;

    navigator.mediaDevices
      ?.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } } })
      .then((stream) => {
        if (cancelled) return stream.getTracks().forEach((t) => t.stop());
        streamRef.current = stream;
        if (videoRef.current) videoRef.current.srcObject = stream;
      })
      .catch(() => {
        if (!cancelled) {
          setErrorMsg({ key: 'cameraDenied', raw: '' });
          setPhase('error');
        }
      });

    return () => { cancelled = true; };
  }, [open, phase]);

  // Stop stream on unmount
  useEffect(() => () => stopStream(), []);

  function stopStream() {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }

  function openModal() {
    setPhase('camera');
    setErrorMsg({ key: '', raw: '' });
    setOpen(true);
  }

  function closeModal() {
    stopStream();
    setOpen(false);
  }

  async function capture() {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    // Draw un-mirrored frame (mirror is CSS only)
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0);

    const dataURL = canvas.toDataURL('image/jpeg', 0.92);
    const base64 = dataURL.split(',')[1];

    stopStream();
    setPhase('processing');

    try {
      const res = await fetch(RECOGNITION_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: base64, threshold: 0.5 }),
      });
      if (!res.ok) throw new Error(`API error ${res.status}`);

      const { status, data, message } = await res.json();
      if (status === 'match' && data?.length) {
        const best = data.reduce((a, b) => (b.score > a.score ? b : a));
        // Photo / biometric consent gate (PDPL): never reveal or open a patient whose consent is not effectively granted.
        let granted = false;
        let verifyFailed = false;
        try {
          const res = await checkConsent({ patientId: best.patient_id, type: 'PhotoBiometric' }, false).unwrap();
          granted = !!res?.granted;
        } catch {
          verifyFailed = true;
        }
        if (!granted) {
          setBlockedKey(verifyFailed ? 'checkFailed' : 'blockedBody');
          setPhase('blocked');
          return;
        }
        closeModal();
        router.push(`/dashboard/patientCreation/create?id=${best.patient_id}`);
      } else if (message === 'No face detected') {
        sessionStorage.setItem('faima_face_capture', dataURL);
        // setPhase('camera')
        router.push('/dashboard/patientCreation/create?newFace=1');
        // return;
      } else {
        // No match — store image so create page can pre-fill photo
        sessionStorage.setItem('faima_face_capture', dataURL);
        closeModal();
        router.push('/dashboard/patientCreation/create?newFace=1');
      }
    } catch (e) {
      setErrorMsg(e.message ? { key: '', raw: e.message } : { key: 'serviceUnreachable', raw: '' });
      setPhase('error');
    }
  }

  return (
    <>
      {/* ── Trigger ── */}
      <button
        onClick={openModal}
        className="inline-flex items-center gap-2 border-2 border-red-400 rounded-lg  px-4 py-1.5 text-sm font-medium text-red-600 active:bg-red-700 transition-colors"
      >
        <ScanFace />
        {t('recognise.button')}
      </button>

      {/* ── Modal ── */}
      {open && (
        <div
          className="fixed inset-0 z-100 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={(e) => e.target === e.currentTarget && closeModal()}
        >
          <div className="w-full max-w-sm rounded-2xl bg-white shadow-2xl overflow-hidden">

            {/* Header */}
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <h2 className="text-sm font-semibold text-gray-900">{t('recognise.title')}</h2>
              <button onClick={closeModal} aria-label={t('common.close')} className="rounded p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors">
                <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Camera */}
            {phase === 'camera' && (
              <div className="flex flex-col items-center gap-4 p-5">
                <div className="relative w-full overflow-hidden rounded-xl bg-zinc-900 aspect-[4/3]">
                  <video
                    ref={videoRef}
                    autoPlay playsInline muted
                    className="h-full w-full object-cover"
                    style={{ transform: 'scaleX(-1)' }}
                  />
                  {/* Face guide */}
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <div className="rounded-full border-2 border-white/60" style={{ width: '44%', height: '68%' }} />
                  </div>
                </div>
                <p className="text-xs text-gray-400 text-center">{t('recognise.hint')}</p>
                <button
                  onClick={capture}
                  className="w-full rounded-lg bg-black py-2.5 text-sm font-medium text-white hover:bg-zinc-800 active:bg-zinc-900 transition-colors"
                >
                  {t('recognise.capture')}
                </button>
              </div>
            )}

            {/* Processing */}
            {phase === 'processing' && (
              <div className="flex flex-col items-center gap-4 py-12 px-5">
                <div className="relative h-14 w-14">
                  <div className="absolute inset-0 rounded-full border-4 border-gray-100 border-t-black animate-spin" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <svg className="h-5 w-5 text-gray-300" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                      <circle cx="12" cy="8" r="4" /><path strokeLinecap="round" d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
                    </svg>
                  </div>
                </div>
                <div className="text-center">
                  <p className="font-medium text-gray-900 text-sm">{t('recognise.scanning')}</p>
                  <p className="text-xs text-gray-400 mt-1">{t('recognise.matching')}</p>
                </div>
              </div>
            )}

            {/* Blocked: matched patient has no (or withdrawn) photo / biometric consent. Nothing about the patient is shown. */}
            {phase === 'blocked' && (
              <div className="flex flex-col items-center gap-4 py-10 px-5">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-50">
                  <svg className="h-6 w-6 text-amber-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" d="M12 9v3.75m0 3.75h.008M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                  </svg>
                </div>
                <div className="text-center">
                  <p className="font-medium text-gray-900 text-sm">{t('registration.consent.recognise.blockedTitle')}</p>
                  <p className="text-xs text-gray-500 mt-1">{t(`registration.consent.recognise.${blockedKey}`)}</p>
                </div>
                <button
                  onClick={closeModal}
                  className="rounded-lg bg-black px-6 py-2 text-sm font-medium text-white hover:bg-zinc-800 transition-colors"
                >
                  {t('common.close')}
                </button>
              </div>
            )}

            {/* Error */}
            {phase === 'error' && (
              <div className="flex flex-col items-center gap-4 py-10 px-5">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50">
                  <svg className="h-6 w-6 text-red-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" d="M12 9v3.75m0 3.75h.008M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                  </svg>
                </div>
                <div className="text-center">
                  <p className="font-medium text-gray-900 text-sm">{t('recognise.errorTitle')}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    {errorMsg.key ? t(`recognise.${errorMsg.key}`) : errorMsg.raw}
                  </p>
                </div>
                <button
                  onClick={() => { setErrorMsg({ key: '', raw: '' }); setPhase('camera'); }}
                  className="rounded-lg bg-black px-6 py-2 text-sm font-medium text-white hover:bg-zinc-800 transition-colors"
                >
                  {t('recognise.tryAgain')}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      <canvas ref={canvasRef} className="hidden" />
    </>
  );
}