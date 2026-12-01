import type { DeveloperContactLink } from '../types/app';

export const APP_VERSION = '2.10.6';
export const APP_DEVELOPER_NAME = 'کامیل میرزائی';
export const APP_DEVELOPER_TELEGRAM_HANDLE = '@kaminfo1';
export const APP_DEVELOPER_TELEGRAM_URL = 'https://t.me/kaminfo1';
export const APP_DEVELOPER_RUBIKA_HANDLE = '@kaminfo';
export const APP_DEVELOPER_RUBIKA_URL = 'https://rubika.ir/kaminfo';

export const DEFAULT_DEVELOPER_LINKS: DeveloperContactLink[] = [
  {
    platform: 'rubika',
    label: 'روبیکا',
    handle: APP_DEVELOPER_RUBIKA_HANDLE,
    url: APP_DEVELOPER_RUBIKA_URL,
  },
  {
    platform: 'telegram',
    label: 'تلگرام',
    handle: APP_DEVELOPER_TELEGRAM_HANDLE,
    url: APP_DEVELOPER_TELEGRAM_URL,
  },
];
