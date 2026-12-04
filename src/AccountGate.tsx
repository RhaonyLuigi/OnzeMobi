import React from "react";
import { ActivityIndicator, View } from "react-native";
import { Redirect } from "expo-router";
import { useApp } from "./state";
import { colors } from "./design/theme";

// Navigation gating for the local demonstration. Production requires server authentication.
export default function AccountGate({ children }: React.PropsWithChildren) {
  const app = useApp();
  if (!app.ready)
    return (
      <View style={{ flex: 1, justifyContent: "center" }}>
        <ActivityIndicator color={colors.cyan} />
      </View>
    );
  if (!app.authenticated)
    return (
      <Redirect href={{ pathname: "/login", params: { next: app.route } }} />
    );
  return <>{children}</>;
}
