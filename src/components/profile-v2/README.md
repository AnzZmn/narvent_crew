# Narvent Profile v2: Expo / React Native (StyleSheet only, no NativeWind)

This is the **Profile** tab, laid out like a LinkedIn profile: an intro card (cover band, photo, name, headline, rating · jobs, Narvent Id, **Edit profile** / **Add section**), "Suggested for you", then one card per section — Your work, About, Work on Narvent, Education, Skills, Documents, Personal details, Payouts, Emergency contact — each with **+** / pencil on the right. Pages open from it: **Edit profile** (About · Personal · Address · Education), **Add to profile**, **Work on Narvent**, **Skills & experience**, **Bank details** and **Documents**.

There's no QR on the profile: workers on QR-attendance jobs show it from their Ongoing screen (**Show my QR**). Pass `work` (recent Narvent jobs and earnings) to fill "Your work" and "Work on Narvent".

- **iPhone**: liquid glass, with blur cards, a frosted sticky header, gradient buttons and the Worker Home lavender background.
- **Android**: flat, with white cards on `#F6F5FC` and solid violet buttons.

The variant is chosen from `Platform.OS`. You can force one with `variant="glass" | "flat"`.

Every component is its own file, and every style is a plain `StyleSheet.create`.

```
profile-v2/
  index.ts                 public exports
  ProfileFlow.tsx          drop-in: profile + its pages + toast + state
  ProfileScreen.tsx        the scrolling profile (stateless)
  profileRows.ts           data → rows for each tab (labels, order, half/full width)
  types.ts                 ProfileData and friends
  sampleData.ts            mockup data
  catalog.ts               trades, skill suggestions, languages, tools
  services/
    profileServices.ts     IFSC lookup, photo pickers, bank-removal OTP (+ validators)
  pages/
    EditProfilePage.tsx  AddSectionPage.tsx  WorkHistoryPage.tsx
    SkillsPage.tsx  BankPage.tsx  DocumentsPage.tsx
  components/
  (theme, icons, GradientFill, buttons, toast, tab bar … are shared: see src/components/ui/README.md)
    Card.tsx  SoftPill.tsx  OutlineButton.tsx  HeaderAction.tsx
    PageHeader.tsx  SectionTitle.tsx  InfoNote.tsx
    TextField.tsx  Segmented.tsx  SelectChip.tsx  SkillTag.tsx  DashedChip.tsx
    ProfileIntro.tsx  SuggestedCard.tsx  SectionCard.tsx (+ ItemRow, IconButton, FooterLink)
    FieldGrid.tsx  FieldCell.tsx
    Stepper.tsx  WorkCard.tsx  WorkForm.tsx
    PhotoSlot.tsx
    SlidePage.tsx  BottomSheet.tsx  UploadSheet.tsx
```

---

## 1. Install

```sh
npx expo install expo-blur react-native-svg react-native-safe-area-context expo-clipboard
# for real document photos (step 5)
npx expo install expo-image-picker
```

The app root must already be wrapped in `SafeAreaProvider`, which the existing tabs setup does. No other native setup is needed: animations use the built-in `Animated` API, not Reanimated.

## 2. Put the folder in place

Copy `profile-v2/` next to the folders you already have:

```
your-app/
  app/
    (tabs)/
      _layout.tsx
      index.tsx
      profile.tsx        ← the only file you must change
  profile-v2/       ← new
  tab-loading/
  worker-home/
  TabOverlay.tsx
  tabTransition.ts
  SwipeTabs.tsx
```

`ProfileFlow.tsx` imports the tab bar from `src/components/ui/tabbar/TabBar` (only drawn when `hideTabBar` is false).

## 3. Swap the Profile tab: `app/(tabs)/profile.tsx`

Before:

```tsx
import {MyProfileFlow, sampleProfile, ProfileData} from '../../expo-my-profile';
…
{data && <MyProfileFlow data={data} hideTabBar onOverlayChange={setOverlay} />}
```

After:

```tsx
import React from 'react';
import {ProfileFlow, ProfileData, sampleProfile} from '../../profile-v2';
import {ProfileSkeleton, TabLoadGate, useTabData} from '../../tab-loading';
import {useTabOverlay} from '../../TabOverlay';
import {SwipeTabs} from '../../SwipeTabs';
import {api} from '../../lib/api';            // your client
import {services} from '../../lib/profileServices'; // step 5

const fetchProfile = (): Promise<ProfileData> => api.getProfile().then(toProfileData); // step 4

export default function ProfileTab() {
  const setOverlay = useTabOverlay();
  const {data, loading, ready} = useTabData(fetchProfile, {refetchOnFocus: true});
  return (
    <SwipeTabs tab="profile">
      <TabLoadGate loading={loading} ready={ready} skeleton={<ProfileSkeleton />}>
        {data && (
          <ProfileFlow
            data={data}
            hideTabBar                       // the layout draws the bar
            onOverlayChange={setOverlay}     // hides it while a page / sheet is open
            services={services}
            onSaveProfile={d => api.updateProfile(d)}
            onSaveSkills={s => api.updateSkills(s)}
            onSaveBank={b => api.updatePayout(b)}
            onUploadDocument={u => api.uploadDocument(u)}
            onEditPhoto={pickProfilePhoto}
            onAddMissing={id => id === 'emergency' && router.push('/emergency-contact')}
          />
        )}
      </TabLoadGate>
    </SwipeTabs>
  );
}
```

To try it with mock data first, render `<ProfileFlow hideTabBar onOverlayChange={setOverlay} />` with no props.

## 4. `app/(tabs)/_layout.tsx`: what changes

**Nothing is required.** The layout already does what Profile v2 expects:

| Layout already… | Profile v2 relies on it because… |
|---|---|
| renders one `TabBar` for both tabs | `hideTabBar` stops `ProfileFlow` drawing a second one |
| hides that bar when `overlay` is true | `onOverlayChange(true)` fires while any profile page (Edit profile, Add to profile, Work on Narvent, Skills, Bank, Documents) is open, so the bar never sits on top of a page |
| keeps both tabs mounted (`lazy: false`) | profile state (active tab, edit mode, open page) survives Home ⇄ Profile switches |
| sets `sceneStyle: {backgroundColor: 'transparent'}` | the new screen paints its own gradient (iOS) or `#F6F5FC` (Android) |

There are two optional tidy-ups.

**a. Import the bar from the new package**, so the layout only references one profile package:

```diff
- import {TabBar} from '../../expo-my-profile';
+ import {TabBar} from '../../profile-v2';
```

This is the same component, re-exported.

**b. Turn off tab-swipe while editing.** `SwipeTabs` already stops while `overlay` is true. If you also want it off in Edit mode, add an `onEditChange` prop that calls `setOverlay` without hiding the bar. Edit mode is plain state inside `ProfileFlow` (`draft !== null`).

Full layout for reference. Only the import line differs from the current file:

```tsx
import React, {useEffect, useState} from 'react';
import {AccessibilityInfo} from 'react-native';
import {Tabs} from 'expo-router';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {TabBar} from '../../profile-v2';
import {TabOverlayContext, TabOverlayOpenContext} from '../../TabOverlay';
import {tabFade, tabTransition} from '../../tabTransition';

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const [overlay, setOverlay] = useState(false);
  const bottom = Math.max(insets.bottom, 10) + 14;
  const [reduceMotion, setReduceMotion] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => sub.remove();
  }, []);

  return (
    <TabOverlayContext.Provider value={setOverlay}>
      <TabOverlayOpenContext.Provider value={overlay}>
        <Tabs
          backBehavior="history"
          screenOptions={{
            headerShown: false,
            lazy: false,
            ...(reduceMotion ? tabFade : tabTransition),
            sceneStyle: {backgroundColor: 'transparent'},
          }}
          tabBar={({state, navigation}) =>
            overlay ? null : (
              <TabBar
                active={state.routes[state.index].name === 'profile' ? 'profile' : 'home'}
                bottom={bottom}
                onChange={t => {
                  const name = t === 'profile' ? 'profile' : 'index';
                  if (state.routes[state.index].name !== name) navigation.navigate(name);
                }}
              />
            )
          }>
          <Tabs.Screen name="index" />
          <Tabs.Screen name="profile" />
        </Tabs>
      </TabOverlayOpenContext.Provider>
    </TabOverlayContext.Provider>
  );
}
```

The bottom padding matches: `ProfileFlow` reserves `58 + max(insets.bottom, 10) + 14 + 24`, which is the same `bottom` formula the layout uses for the bar.

## 5. Replace the placeholder data and services

### Map your API onto `ProfileData`

Every field is typed in `types.ts`. A typical mapper:

```ts
import {ProfileData} from '../profile-v2';

export function toProfileData(r: ApiProfile): ProfileData {
  return {
    name: r.full_name,
    initials: r.full_name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase(),
    photoUri: r.photo_url ?? undefined,
    nuId: r.nu_id,
    verified: r.kyc_status === 'verified',
    workDone: r.completed_jobs / Math.max(1, r.assigned_jobs), // 0–1 → photo ring
    rating: r.rating,
    jobs: r.completed_jobs,
    personal: {fullName: r.full_name, dob: r.dob, gender: r.gender, phone: r.phone, email: r.email},
    address: {line: r.address_line, city: r.city, pin: r.pin, district: r.district, state: r.state},
    education: r.education.map(e => ({id: e.id, /* … */ studying: e.in_progress, /* … */})),
    bank: {
      accounts: r.bank_accounts.map(a => ({
        id: a.id,
        holder: a.account_holder,
        accountNumber: a.account_number,   // send masked if you prefer: only the last 4 are shown
        ifsc: a.ifsc, bankName: a.bank_name, branch: a.branch,
        accountType: a.account_type,
        status: a.verified ? 'verified' : 'review', // set by Narvent's team
      })),
      defaultAccountId: r.payout_account_id,
    },
    // only the documents the worker added; status 'review' until your team approves it
    documents: r.documents.map(d => ({
      ...DOCUMENT_TYPES.find(t => t.id === d.type)!,
      number: d.masked_number, expiry: d.expiry,
      frontUri: d.front_url, backUri: d.back_url,
      status: d.verified ? 'verified' : 'review',
      submittedAt: d.submitted_at,
    })),
    skills: r.skills ? {trade: r.skills.trade, years: r.skills.years, skills: r.skills.tags, languages: r.skills.languages, tools: r.skills.tools, history: r.skills.history} : null,
    completion: {total: r.completion.total, missing: r.completion.missing}, // [{id, label, sub}]
  };
}
```

`DOCUMENT_TYPES` (catalog.ts) holds every document type a worker can add: name, `required`, `hasBack`, `hasExpiry`, `icon`, `numberLabel`, `numberPlaceholder` and `hint`. The Documents page starts empty; "Add document" offers the types not added yet (required first). Each needs a front and back photo (capture or upload). A submitted document is `'review'` until your team verifies it; a `'verified'` one can't be replaced or deleted. `onUploadDocument` receives each submission, `onDeleteDocument` a deletion (only documents under review, after the Undo toast passes). Dev builds show a "simulate verification" link.

### Services (`services` prop)

```ts
import * as ImagePicker from 'expo-image-picker';
import {ProfileServices} from '../profile-v2';

export const services: Partial<ProfileServices> = {
  // lookupIfsc: default already calls https://ifsc.razorpay.com/{IFSC} (free, no key)
  pickDocumentPhoto: async () => {
    const res = await ImagePicker.launchCameraAsync({quality: 0.7, allowsEditing: true});
    // or launchImageLibraryAsync; ask the user with an ActionSheet first
    return res.canceled ? null : res.assets[0].uri;
  },
};
```

- **IFSC**: the built-in default works as is. Any well-formed 11-character code is looked up after a 350 ms pause. Save stays disabled until a branch is found.
- **Photos**: the default returns `mock://` uris so the flow can be clicked through. A real `file://` uri shows as the photo inside the slot.
- **Bank accounts**: an added account can't be edited in the app and arrives as `status: 'review'`. Narvent's team verifies it on the backend (penny-drop or manual check) and the next profile fetch brings it back as `'verified'`. Only verified accounts can be chosen under "Payouts go to". Payouts go to bank accounts only (no UPI). Removing an account asks "Are you sure?" and then a WhatsApp code (`sendBankRemovalOtp` / `verifyBankRemovalOtp`; the defaults are mocks that accept 123456); the account receiving payouts can't be removed. Dev builds show a "simulate verification" link on accounts under review.

### Save callbacks

| Prop | Called when | Payload |
|---|---|---|
| `onSaveProfile` | Done is tapped in edit mode | `EditDraft` (personal, address, education) |
| `onSaveSkills` | Save on the Skills page | `SkillsData` |
| `onSaveBank` | Adding or removing an account, or changing where payouts go (each saves at once) | the whole `BankDetails`; a new account is the last in `accounts`, with `status: 'review'` |
| `onUploadDocument` | Submit in the upload sheet | `DocumentUpload` (`frontUri`, `backUri?`, `number`, `expiry?`) |
| `onAddMissing` | Add in Profile completion (not `skills`) | item id |
| `onEditPhoto` | camera badge on the photo | — |
| `onCopyId` | Narvent Id chip (default: `expo-clipboard`) | the id |

Each save can return a Promise:

- **Resolve**: local state updates, the page closes and a toast confirms.
- **Throw**: a "Couldn't save. Try again." toast shows, and the page or sheet stays open with the user's input intact.

After a successful upload, the document shows **Under review** until your next `data` refresh says `verified`.

## 6. Fonts (optional)

The design uses DM Sans and DM Mono. Load them with `expo-font` / `@expo-google-fonts/dm-sans`, then fill `FAMILY` in `src/components/ui/theme.ts`:

```ts
export const FAMILY = {'400': 'DMSans_400Regular', '500': 'DMSans_500Medium', '600': 'DMSans_600SemiBold', '700': 'DMSans_700Bold'};
export const MONO = 'DMMono_500Medium';
```

Until then, system fonts are used.

## Notes

- **Glass scope**: when `ProfileFlow` draws its own bar, it uses the Discover `TabBar`; a `variant` prop is passed to it too.
- **Sticky header**: `PageHeader` floats over each ScrollView, so on iOS content blurs as it scrolls beneath it. Scroll content is padded by `insets.top + HEADER_H`.
- **Android back**: it closes the open sheet first, then the open page. On the profile itself it falls through to the navigator.
- **Edit mode**: only Personal, Address and Education become inputs. Verified values (the certificate) and the whole ID & Bank tab stay locked, and change only through their own pages.
- **Profile skeleton**: `ProfileSkeleton` in `tab-loading` is built from this kit's `ScreenBackground`, `PageHeader`, `Card`, `Segmented` and theme, with the same spacing as `ProfileScreen`.
- **Old package**: `expo-my-profile/` has been removed. `Avatar` lives in `src/components/ui/`, the logo in `assets/images/narvent-mark.png`.
