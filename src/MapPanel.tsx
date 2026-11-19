import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Animated,
  Easing,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from "react-native";

export default function MapPanel({
  availableHeight,
  reduceMotion,
  selectionKey,
  header,
  children,
}: React.PropsWithChildren<{
  availableHeight: number;
  reduceMotion: boolean;
  selectionKey: number | null;
  header: React.ReactNode;
}>) {
  const low = Math.min(124, availableHeight * 0.3);
  const middle = Math.max(low, Math.min(355, availableHeight * 0.59));
  const high = Math.max(middle, availableHeight - 104);
  const [height] = useState(() => new Animated.Value(middle));
  const [position, setPosition] = useState(1);
  const [collapsed, setCollapsed] = useState(false);
  const settle = useCallback(
    (index: number) => {
      setPosition(index);
      setCollapsed(index === 0);
      Animated.timing(height, {
        toValue: [low, middle, high][index],
        duration: reduceMotion ? 0 : 260,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }).start();
    },
    [height, low, middle, high, reduceMotion],
  );

  useEffect(() => {
    const frame = requestAnimationFrame(() => settle(1));
    return () => {
      cancelAnimationFrame(frame);
      height.stopAnimation();
    };
  }, [selectionKey, settle, height]);

  const responder = useMemo(() => {
    let start = middle;
    const finish = (distance: number, velocity: number) => {
      const projected =
        Math.max(low, Math.min(high, start - distance)) -
        Math.max(-2, Math.min(2, velocity)) * 150;
      const points = [low, middle, high];
      settle(
        points.reduce(
          (best, point, index) =>
            Math.abs(point - projected) < Math.abs(points[best] - projected)
              ? index
              : best,
          0,
        ),
      );
    };
    return PanResponder.create({
      onMoveShouldSetPanResponderCapture: (_, gesture) =>
        Math.abs(gesture.dy) > 6 && Math.abs(gesture.dy) > Math.abs(gesture.dx),
      onPanResponderGrant: () => {
        height.stopAnimation((value) => {
          start = value;
        });
        setCollapsed(false);
      },
      onPanResponderMove: (_, gesture) => {
        height.setValue(Math.max(low, Math.min(high, start - gesture.dy)));
      },
      onPanResponderRelease: (_, gesture) => finish(gesture.dy, gesture.vy),
      onPanResponderTerminate: (_, gesture) => finish(gesture.dy, 0),
      onPanResponderTerminationRequest: () => false,
    });
  }, [height, low, middle, high, settle]);

  const webGesture = useRef({ active: false, start: 0, y: 0, moved: false });
  const webHandlers = {
    onPointerDown: (event: React.PointerEvent<HTMLElement>) => {
      if (event.button !== 0) return;
      const gesture = webGesture.current;
      gesture.active = true;
      gesture.moved = false;
      gesture.y = event.clientY;
      height.stopAnimation((value) => {
        gesture.start = value;
      });
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    onPointerMove: (event: React.PointerEvent<HTMLElement>) => {
      const gesture = webGesture.current;
      if (!gesture.active) return;
      const distance = gesture.y - event.clientY;
      if (Math.abs(distance) <= 6 && !gesture.moved) return;
      gesture.moved = true;
      setCollapsed(false);
      height.setValue(Math.max(low, Math.min(high, gesture.start + distance)));
    },
    onPointerUp: (event: React.PointerEvent<HTMLElement>) => {
      const gesture = webGesture.current;
      if (!gesture.active) return;
      gesture.active = false;
      if (gesture.moved) {
        const value = Math.max(
          low,
          Math.min(high, gesture.start + gesture.y - event.clientY),
        );
        const points = [low, middle, high];
        settle(
          points.reduce(
            (best, point, index) =>
              Math.abs(point - value) < Math.abs(points[best] - value)
                ? index
                : best,
            0,
          ),
        );
      }
      if (!gesture.moved) settle((position + 1) % 3);
      gesture.moved = true;
      setTimeout(() => {
        gesture.moved = false;
      }, 0);
    },
    onPointerCancel: () => {
      webGesture.current.active = false;
      settle(position);
    },
  };

  const handle = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        position === 2
          ? "Recolher painel de eletropostos"
          : "Expandir painel de eletropostos"
      }
      accessibilityHint="Arraste para cima ou para baixo, ou toque para mudar a altura."
      accessibilityState={{ expanded: !collapsed }}
      onPress={() => {
        if (!webGesture.current.moved) settle((position + 1) % 3);
      }}
      style={styles.handleButton}
    >
      <View style={styles.handle} />
    </Pressable>
  );
  return (
    <Animated.View style={[styles.panel, { height }]} testID="station-panel">
      {Platform.OS === "web" ? (
        <div
          {...webHandlers}
          style={{ touchAction: "none", cursor: "ns-resize", height: 36 }}
          data-testid="station-panel-handle"
        >
          {handle}
        </div>
      ) : (
        <View
          {...responder.panHandlers}
          style={{ height: 36 }}
          testID="station-panel-handle"
        >
          {handle}
        </View>
      )}
      <View style={styles.header}>{header}</View>
      <View style={[styles.body, collapsed && { display: "none" }]}>
        {children}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  panel: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    backgroundColor: "white",
    boxShadow: "0px -5px 25px #28485812",
    overflow: "hidden",
    paddingBottom: 7,
  },
  handleButton: {
    width: "100%",
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  handle: { width: 37, height: 4, borderRadius: 4, backgroundColor: "#c8d9e3" },
  header: { paddingHorizontal: 20, paddingBottom: 13 },
  body: { flex: 1, minHeight: 0 },
});
