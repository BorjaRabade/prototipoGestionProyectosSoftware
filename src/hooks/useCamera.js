import { useRef, useCallback, useState } from 'react';

export function useCamera() {
  const videoRef = useRef(null);
  const canvasRef = useRef(document.createElement('canvas'));
  const [stream, setStream] = useState(null);
  const [error, setError] = useState(null);

  const startCamera = useCallback(async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("Modo seguro (HTTPS) o entorno requerido no detectado. El navegador bloqueó la API.");
      }
      
      let mediaStream;
      try {
        // Usar ideal en vez de string directo para evitar OverconstrainedError en algunos móviles oscuros
        mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } }
        });
      } catch (fallbackErr) {
        console.warn("Fallback a cámara genérica:", fallbackErr);
        mediaStream = await navigator.mediaDevices.getUserMedia({ video: true });
      }

      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        await videoRef.current.play().catch(e => {
          if (e.name !== 'AbortError') throw e;
        });
      }
    } catch (err) {
      if (err.name === 'AbortError') return;
      setError(`Detalle del error: ${err.name} - ${err.message}`);
      console.error(err);
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  }, [stream]);

  const capturePhoto = useCallback(() => {
    if (!videoRef.current) return null;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    
    // Calculate dimensions maintaining aspect ratio, max 1024px
    let width = video.videoWidth;
    let height = video.videoHeight;
    const MAX_DIM = 1024;

    if (width > height) {
      if (width > MAX_DIM) {
        height *= MAX_DIM / width;
        width = MAX_DIM;
      }
    } else {
      if (height > MAX_DIM) {
        width *= MAX_DIM / height;
        height = MAX_DIM;
      }
    }

    canvas.width = width;
    canvas.height = height;
    
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, width, height);
    
    // Convert to base64 jpeg
    return canvas.toDataURL('image/jpeg', 0.8);
  }, []);

  return { videoRef, startCamera, stopCamera, capturePhoto, error, isCapturing: !!stream };
}
