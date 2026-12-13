// Verified repository URLs. No credentials or GitHub API calls are needed in the browser.
export const githubUrl = 'https://github.com/VoiceSpace';
export const releases = {
  Windows: `${githubUrl}/VoiceSpacePC/releases`,
  macOS: `${githubUrl}/VoiceSpaceMacOS/releases`,
  Android: `${githubUrl}/VoiceSpaceAndroid/releases`,
  iOS: `${githubUrl}/VoiceSpaceIOS/releases`,
};

export const botUrl = 'https://t.me/VoiceSpaceRobot';

export function detectPlatform(device = navigator) {
  const ua = device.userAgent || '';
  const platform = device.userAgentData?.platform || device.platform || '';
  if (/Android/i.test(ua) || /Android/i.test(platform)) return 'Android';
  if (/iPhone|iPad|iPod/i.test(ua) || /iOS/i.test(platform) || (/Mac/i.test(platform) && device.maxTouchPoints > 1)) return 'iOS';
  if (/Win/i.test(platform) || /Windows/i.test(ua)) return 'Windows';
  if (/Mac/i.test(platform) || /Macintosh/i.test(ua)) return 'macOS';
  return null;
}

export function productPath(platform = detectPlatform()) {
  if (platform === 'Windows' || platform === 'macOS') return '/product/app/';
  if (platform === 'Android' || platform === 'iOS') return '/product/mobile/';
  // Unsupported or unrecognized devices get an honest choice, not a Windows installer.
  return '/product/';
}

export function platformProductPath(platform) {
  return `${productPath(platform)}?platform=${encodeURIComponent(platform)}`;
}
