import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { Animated, FlatList, StyleSheet, View } from "react-native";
import JobCard from "./JobCard";
import { EASE, SLIDE_MS } from "../../ui/theme";
import type { Booking, Job } from "../types";

export type JobCarouselHandle = {
  scrollToIndex: (i: number, animated?: boolean) => void;
};

type Props = {
  jobs: Job[];
  width: number;
  bottom: number;
  distances: Record<string, string>;
  bookings: Record<string, Booking>;
  onIndexChange: (i: number) => void;
  onDirections: (job: Job) => void;
  onView: (job: Job) => void;
  onLayoutHeight?: (h: number) => void;
  /** Slide the row out (e.g. while the job sheet is open). Stays mounted so scroll position is kept. */
  hidden?: boolean;
};

const SIDE = 24;
const GAP = 10;

/** Snapping card row. Swiping settles on a card → onIndexChange → the map pans to that pin. */
const JobCarousel = forwardRef<JobCarouselHandle, Props>(function JobCarousel(
  {
    jobs,
    width,
    bottom,
    distances,
    bookings,
    onIndexChange,
    onDirections,
    onView,
    onLayoutHeight,
    hidden = false,
  },
  ref,
) {
  const list = useRef<FlatList<Job>>(null);
  const [shown] = useState(() => new Animated.Value(hidden ? 0 : 1));

  useEffect(() => {
    Animated.timing(shown, {
      toValue: hidden ? 0 : 1,
      duration: SLIDE_MS,
      easing: EASE,
      useNativeDriver: true,
    }).start();
  }, [hidden, shown]);
  const cardW = width - SIDE * 2;
  const stride = cardW + GAP;

  useImperativeHandle(
    ref,
    () => ({
      scrollToIndex: (i, animated = true) =>
        list.current?.scrollToOffset({
          offset: Math.max(0, i) * stride,
          animated,
        }),
    }),
    [stride],
  );

  const renderItem = useCallback(
    ({ item }: { item: Job }) => (
      <JobCard
        job={item}
        width={cardW}
        distance={distances[item.id]}
        booking={bookings[item.id]}
        onDirections={onDirections}
        onView={onView}
      />
    ),
    [cardW, distances, bookings, onDirections, onView],
  );

  return (
    <Animated.View
      pointerEvents={hidden ? "none" : "box-none"}
      accessibilityElementsHidden={hidden}
      importantForAccessibility={hidden ? "no-hide-descendants" : "auto"}
      style={[
        styles.wrap,
        {
          bottom,
          opacity: shown,
          transform: [
            {
              translateY: shown.interpolate({
                inputRange: [0, 1],
                outputRange: [bottom + 220, 0],
              }),
            },
          ],
        },
      ]}
      onLayout={(e) => onLayoutHeight?.(e.nativeEvent.layout.height)}
    >
      <FlatList
        ref={list}
        horizontal
        data={jobs}
        keyExtractor={(j) => j.id}
        renderItem={renderItem}
        showsHorizontalScrollIndicator={false}
        snapToInterval={stride}
        snapToAlignment="start"
        decelerationRate="fast"
        disableIntervalMomentum
        contentContainerStyle={styles.content}
        ItemSeparatorComponent={Sep}
        getItemLayout={(_, i) => ({
          length: stride,
          offset: stride * i,
          index: i,
        })}
        onMomentumScrollEnd={(e) =>
          onIndexChange(Math.round(e.nativeEvent.contentOffset.x / stride))
        }
        // room for the card shadow
        style={styles.list}
      />
    </Animated.View>
  );
});

const Sep = () => <View style={{ width: GAP }} />;

export default JobCarousel;

const styles = StyleSheet.create({
  wrap: { position: "absolute", left: 0, right: 0, zIndex: 4 },
  list: { overflow: "visible" },
  content: { paddingHorizontal: SIDE, paddingVertical: 8 },
});
