// Window Management API (Chrome/Edge). У TypeScript 5.8 цих типів ще немає.
interface ScreenDetailed extends Screen {
  readonly availLeft: number;
  readonly availTop: number;
  readonly left: number;
  readonly top: number;
  readonly isPrimary: boolean;
  readonly isInternal: boolean;
  readonly label: string;
}

interface ScreenDetails {
  readonly currentScreen: ScreenDetailed;
  readonly screens: readonly ScreenDetailed[];
}

interface Window {
  getScreenDetails?: () => Promise<ScreenDetails>;
}
