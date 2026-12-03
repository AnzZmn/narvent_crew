import { ExpoConfig, ConfigContext } from "expo/config";
import { withAndroidManifest } from "expo/config-plugins";

function withCleartextTraffic(config: ExpoConfig): ExpoConfig {
  return withAndroidManifest(config, (config) => {
    const application = config.modResults.manifest.application?.[0];

    if (application) {
      application.$ = {
        ...application.$,
        "android:usesCleartextTraffic": "true",
      };
    }

    return config;
  });
}

export default ({ config }: ConfigContext): ExpoConfig =>
  withCleartextTraffic({
    ...config,
    name: "NarventCrew",
    slug: "NarventCrew",
    extra: {
      ...config.extra,
      eas: {
        ...config.extra?.eas,
        projectId: "badddabd-4c47-4e1f-9bc2-e8acd0d3280b",
      },
    },
    version: "1.0.0",
    orientation: "portrait",
    icon: "./assets/images/icon.png",
    scheme: "narventcrew",
    userInterfaceStyle: "automatic",

    ios: {
      ...config.ios,
      icon: "./assets/expo.icon",
      bundleIdentifier: "com.narvent.narventcrew",
      infoPlist: {
        NSLocationWhenInUseUsageDescription:
          "Narvent uses your location to show work near you and to geotag your sign-in, sign-off and proof photos",
      },
    },

    android: {
      ...config.android,
      adaptiveIcon: {
        backgroundColor: "#E6F4FE",
        foregroundImage: "./assets/images/android-icon-foreground.png",
        backgroundImage: "./assets/images/android-icon-background.png",
        monochromeImage: "./assets/images/android-icon-monochrome.png",
      },
      predictiveBackGestureEnabled: false,
      package: "com.narvent.narventcrew",
      permissions: ["ACCESS_COARSE_LOCATION", "ACCESS_FINE_LOCATION"],
    },

    web: {
      output: "static",
      favicon: "./assets/images/favicon.png",
    },

    plugins: [
      "expo-sqlite",
      "expo-router",
      [
        "expo-splash-screen",
        {
          image: "./assets/images/Splash.png",
          resizeMode: "contain",
          backgroundColor: "#7D69FF",
        },
      ],
      "@react-native-community/datetimepicker",
      [
        "expo-location",
        {
          locationWhenInUsePermission:
            "Narvent uses your location to show work near you and to geotag your sign-in, sign-off and proof photos",
        },
      ],
      [
        "expo-camera",
        {
          cameraPermission:
            "Narvent uses the camera for your profile photo, sign-in and sign-off selfies, job proof photos and to scan your team's attendance QR codes",
          microphonePermission: false,
          recordAudioAndroid: false,
        },
      ],
      [
        "expo-image-picker",
        {
          cameraPermission:
            "Narvent uses the camera for your profile photo, sign-in and sign-off selfies, job proof photos and to scan your team's attendance QR codes",
          photosPermission:
            "Narvent lets you pick your profile photo and upload proof photos for your assignment from your gallery",
          microphonePermission: false,
        },
      ],
      [
        "react-native-maps",
        {
          androidGoogleMapsApiKey: process.env.MAPS_ANDROID_API_KEY,
        },
      ],
      [
        "expo-build-properties",
        {
          ios: {
            enableSceneSupport: true,
          },
        },
      ],
    ],

    experiments: {
      typedRoutes: true,
      reactCompiler: true,
    },
  });
