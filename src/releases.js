// Verified repository URLs. No credentials or GitHub API calls are needed in the browser.
export const githubUrl = 'https://github.com/VoiceSpace';
export const botUrl = 'https://t.me/VoiceSpaceRobot';
export const platformPickerUrl = '/product/#platforms';

function release(repository, tag, file, label) {
  const base = `${githubUrl}/${repository}/releases`;
  return { download: `${base}/download/${tag}/${file}`, notes: `${base}/tag/${tag}`, label };
}

export const releases = {
  Windows: release('VoiceSpacePC', 'v0.1.0', 'VoiceSpace_0.1.0_x64-setup.exe', 'EXE · x64'),
  macOS: release('VoiceSpaceMacOS', 'v0.1.0', 'VoiceSpace_0.1.0_aarch64.dmg', 'DMG · Apple Silicon'),
  Android: release('VoiceSpaceAndroid', 'v1.3', 'VoiceSpace-1.3.apk', 'APK · отладочная сборка'),
  iOS: release('VoiceSpaceIOS', 'v1.3', 'VoiceSpace_1.3_unsigned.ipa', 'IPA · без подписи'),
};

export function preferredPlatform(platforms) {
  const requested = new URLSearchParams(location.search).get('platform');
  if (platforms.includes(requested)) return requested;
  const detected = detectPlatform();
  return platforms.includes(detected) ? detected : null;
}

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
