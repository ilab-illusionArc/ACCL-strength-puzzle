import html2canvas from 'html2canvas';

export const shareContent = async (data: { title?: string; text?: string; url?: string }) => {
  // Validate URL: If window.location is not http/https (e.g. about:blank), use a default
  const currentUrl = (window.location.protocol.startsWith('http')) 
    ? window.location.href 
    : 'https://www.akijcement.com';

  const shareData = {
    title: data.title || 'AKIJ Cement Strength Puzzle',
    text: data.text || 'Join the challenge!',
    url: data.url || currentUrl,
  };

  try {
    // Check if navigator.share is supported
    if (navigator.share) {
      await navigator.share(shareData);
    } else {
      // Fallback: Copy to clipboard
      await navigator.clipboard.writeText(`${shareData.text}\n${shareData.url}`);
      alert('Link copied to clipboard!');
    }
  } catch (error) {
    console.debug('Share interaction cancelled or failed:', error);
  }
};

const fetchImageAsBase64 = async (url: string): Promise<string> => {
  try {
    const proxyUrl = `https://corsproxy.io/?${encodeURIComponent(url)}`;
    const response = await fetch(proxyUrl);
    const blob = await response.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch (err) {
    console.error('Failed to load image for screenshot:', err);
    return '';
  }
};

export const shareScreenShot = async (element: HTMLElement | null, title: string, text: string) => {
  if (!element) {
    console.warn("No element provided for screenshot");
    await shareContent({ title, text });
    return;
  }

  try {
    // 1. Pre-fetch all images in the target element as Base64 to bypass CORS during canvas generation
    const imgElements = element.querySelectorAll('img');
    const imageReplacements = new Map<string, string>(); // src -> base64

    // Use a loading indicator if you had one, for now we just await
    await Promise.all(Array.from(imgElements).map(async (img) => {
      if (img.src && img.src.startsWith('http')) {
        const base64 = await fetchImageAsBase64(img.src);
        if (base64) {
          imageReplacements.set(img.src, base64);
        }
      }
    }));

    // 2. Capture screenshot
    const canvas = await html2canvas(element, {
      useCORS: true,
      scale: 2, // High quality
      backgroundColor: '#e5e5e5', 
      onclone: (clonedDoc) => {
        // A. Replace Images with Base64
        const clonedImages = clonedDoc.getElementsByTagName('img');
        for (let i = 0; i < clonedImages.length; i++) {
          const img = clonedImages[i];
          // We check against the original src (which is preserved in the clone usually, or we match by index if needed, but Map is safer)
          if (imageReplacements.has(img.src)) {
            img.src = imageReplacements.get(img.src)!;
          }
        }

        // B. Hide Buttons for cleaner image
        const buttons = clonedDoc.querySelectorAll('button');
        buttons.forEach(btn => {
            (btn as HTMLElement).style.display = 'none';
        });

        // C. Add Branding Footer
        const wrapper = clonedDoc.querySelector('.screenshot-target');
        if (wrapper) {
            const footer = clonedDoc.createElement('div');
            footer.innerHTML = `
              <div style="margin-top: 24px; padding-top: 16px; border-top: 2px solid #203DA5; width: 100%;">
                <div style="font-weight: 700; color: #203DA5; text-transform: uppercase; font-size: 16px; letter-spacing: 0.1em;">
                  AKIJ CEMENT
                </div>
                <div style="font-size: 12px; color: #6b7280; margin-top: 4px;">Strength Puzzle Challenge</div>
              </div>
            `;
            wrapper.appendChild(footer);
            
            // Adjust styling for card look
            (wrapper as HTMLElement).style.padding = '40px';
            (wrapper as HTMLElement).style.backgroundColor = '#f3f4f6';
            (wrapper as HTMLElement).style.backgroundImage = 'linear-gradient(135deg, #f3f4f6 0%, #d1d5db 100%)';
            (wrapper as HTMLElement).style.height = 'auto'; // Allow expansion
            (wrapper as HTMLElement).style.minHeight = 'auto';
        }
      }
    });

    const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.85));
    if (!blob) throw new Error('Blob creation failed');
    
    const file = new File([blob], 'akij-victory.jpg', { type: 'image/jpeg' });
    
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({
        title,
        text,
        files: [file]
      });
    } else {
      throw new Error('File sharing not supported');
    }

  } catch (error) {
    console.warn("Screenshot generation/sharing failed:", error);
    // Fallback to text share
    await shareContent({ title, text });
  }
};