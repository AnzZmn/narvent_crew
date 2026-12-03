import type {IconName} from '../ui/icons';

export type SettingsPageId = 'notifications' | 'about' | 'terms' | 'privacy' | 'contact';

export type Block =
  | {type: 'hero'; tagline: string}
  | {type: 'meta'; text: string}
  /** heading starts a section, subheading a part of one; leave both out for a follow-on paragraph */
  | {type: 'text'; heading?: string; subheading?: string; body?: string}
  | {type: 'list'; items: string[]}
  | {type: 'row'; icon: IconName; title: string; value: string; status?: 'Verified' | 'Pending'; onPress?: () => void}
  | {type: 'field'; key: string; label: string; value: string; keyboardType?: 'default' | 'phone-pad' | 'email-address' | 'number-pad'; autoCapitalize?: 'none' | 'words' | 'characters'}
  /** the notifications switch; its value comes from Settings' notificationsOn */
  | {type: 'toggle'; title: string; sub?: string}
  | {type: 'note'; text: string}
  | {type: 'button'; label: string};

export type SettingsPage = {title: string; blocks: Block[]};

/** tile = icon tile background, ink = icon colour */
export type SettingsRowDef = {id: SettingsPageId; icon: IconName; label: string; sub: string; tile: string; ink: string};
