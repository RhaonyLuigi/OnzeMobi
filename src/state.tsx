import React, {
  createContext,
  useContext,
  useEffect,
  useCallback,
  useState,
} from "react";
import { useGlobalSearchParams, usePathname, useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  newTrip,
  createDemoPlan,
  type TripConversation,
} from "./features/trip";
import { calculateCharge, chargeSnapshot } from "./features/charging";
import { deliverBatteryAlarm } from "./features/batteryAlarm";
export const routes = [
  "splash",
  "login",
  "signup",
  "recovery",
  "home",
  "map",
  "qr",
  "simulation",
  "configure",
  "summary",
  "charging",
  "success",
  "profile",
  "garage",
  "trip",
] as const;
export type Route = (typeof routes)[number];
export const accountRoutes: readonly Route[] = [
  "qr",
  "configure",
  "summary",
  "charging",
  "success",
  "profile",
  "garage",
  "trip",
];
export type Vehicle = {
  id: string;
  brand: string;
  model: string;
  year: string;
  plate: string;
  connector: string;
  capacity: number;
  battery: number;
  range: number;
  maxAcKw?: number;
  maxDcKw?: number;
};
export type Charge = {
  id: string;
  station: string;
  energy: number;
  minutes: number;
  cost: number;
  date: string;
  vehicle?: Vehicle;
  initialBattery?: number;
  targetBattery?: number;
  connector?: string;
  powerKw?: number;
  pricePerKwh?: number;
  chargerId?: string;
  demoProgress?: number;
  completedAt?: string;
  paymentLast4?: string;
};
export type Sheet =
  | "simulation-vehicle"
  | "garage"
  | "alarm"
  | "receipt"
  | "vehicle-picker"
  | "vehicle-form"
  | "manual-code"
  | "payment"
  | "account"
  | "plans"
  | "history"
  | "settings"
  | "help"
  | "notifications"
  | "details"
  | "google"
  | "terms"
  | "recovery-sent"
  | null;
export const sampleVehicle: Vehicle = {
  id: "preview",
  brand: "Veículo",
  model: "de exemplo",
  year: "2023",
  plate: "",
  connector: "Tipo 2",
  capacity: 60,
  battery: 62,
  range: 280,
  maxAcKw: 7.4,
  maxDcKw: 60,
};
export const stations = [
  {
    id: 0,
    name: "Taguatinga Shopping",
    available: 4,
    price: 2.2,
    node: "214:499",
    image: "imgImage11",
    area: "Taguatinga Sul · Brasília, DF",
    hours: "08h às 22h",
    amenities: ["Alimentação", "Banheiros", "Estacionamento"],
    connectors: [
      { type: "Tipo 2", powerKw: 22, available: 2 },
      { type: "CCS 2", powerKw: 150, available: 2 },
    ],
    x: 125,
    y: 280,
  },
  {
    id: 1,
    name: "Estacionamento Assaí",
    available: 2,
    price: 2.0,
    node: "228:196",
    image: "imgImages1",
    area: "Águas Claras · Brasília, DF",
    hours: "07h às 22h",
    amenities: ["Mercado", "Banheiros", "Estacionamento"],
    connectors: [
      { type: "Tipo 2", powerKw: 22, available: 1 },
      { type: "CCS 2", powerKw: 60, available: 1 },
    ],
    x: 295,
    y: 405,
  },
  {
    id: 2,
    name: "Trade Center",
    available: 1,
    price: 1.89,
    node: "228:282",
    image: "imgImages11",
    area: "Taguatinga Centro · Brasília, DF",
    hours: "24 horas",
    amenities: ["Café", "Banheiros", "Estacionamento"],
    connectors: [{ type: "Tipo 2", powerKw: 22, available: 1 }],
    x: 265,
    y: 190,
  },
];
type Saved = {
  authenticated: boolean;
  guestVehicle: Vehicle | null;
  vehicles: Vehicle[];
  selected: string | null;
  profile: { name: string; email: string };
  history: Charge[];
  active: boolean;
  /** Last 4 digits of the primary (selected) demo card. */
  card: string;
  /** All saved demo cards (last 4 digits); always contains `card`. */
  cards: string[];
  session: Charge | null;
  notifications: boolean;
  trip: TripConversation;
  draft: {
    station: number | null;
    target: number;
    connector: string;
    power: number;
    time: string;
  };
  alarm: { sessionId: string; threshold: number; triggered: boolean } | null;
};
const initial: Saved = {
  authenticated: false,
  guestVehicle: null,
  vehicles: [],
  selected: null,
  // Empty profile: screens show placeholders instead of fake values.
  profile: { name: "", email: "" },
  history: [],
  active: false,
  card: "1234",
  cards: ["1234"],
  session: null,
  notifications: true,
  trip: newTrip(),
  draft: {
    station: null,
    target: 80,
    connector: "CCS 2",
    power: 60,
    time: "14:25",
  },
  alarm: null,
};
function useAppState() {
  const router = useRouter();
  const params = useGlobalSearchParams<{ next?: string }>();
  const authDestination: Route =
    routes.includes(params.next as Route) &&
    !["splash", "login", "signup", "recovery"].includes(params.next ?? "")
      ? (params.next as Route)
      : "home";
  const pathname = usePathname();
  const pathRoute = pathname.replace(/^\//, "") as Route;
  const route: Route =
    pathname === "/" ? "home" : routes.includes(pathRoute) ? pathRoute : "home";
  const [saved, setSaved] = useState<Saved>(initial);
  const [ready, setReady] = useState(false);
  const [sheet, setSheetState] = useState<Sheet>(null);
  const [editing, setEditing] = useState<Vehicle | null>(null);
  const [vehicleFormReturn, setVehicleFormReturn] = useState<
    "garage" | "vehicle-picker" | null
  >(null);
  const [receipt, setReceipt] = useState<Charge | null>(null);
  const [alarmRinging, setAlarmRinging] = useState(false);
  const [clock, setClock] = useState(() => Date.now());
  const { station, target, power, time, connector } = saved.draft;
  const setDraft = (patch: Partial<Saved["draft"]>) =>
    setSaved((s) => ({ ...s, draft: { ...s.draft, ...patch } }));
  const setStation = (station: number | null) => setDraft({ station });
  const setTarget = (target: number) =>
    setDraft({ target: Math.max(0, Math.min(100, target)) });
  const setPower = (power: number) => setDraft({ power });
  const setTime = (time: string) => setDraft({ time });
  const setConnector = (connector: string) => setDraft({ connector });
  const [toast, setToast] = useState("");
  const session = saved.session;
  const setSession = (session: Charge) => setSaved((s) => ({ ...s, session }));
  const authenticated = saved.authenticated;
  const selected = authenticated
    ? (saved.vehicles.find((v) => v.id === saved.selected) ?? null)
    : null;
  const simulationVehicle = selected ?? saved.guestVehicle;
  const simReady = !!simulationVehicle;
  const vehicle = simulationVehicle ?? sampleVehicle;
  const current = simulationVehicle?.battery ?? 0;
  const setCurrent = (battery: number) =>
    setSaved((s) => ({
      ...s,
      guestVehicle:
        !selected && s.guestVehicle
          ? {
              ...s.guestVehicle,
              battery: Math.round(Math.max(0, Math.min(100, battery))),
            }
          : s.guestVehicle,
      vehicles: s.vehicles.map((v) =>
        selected && v.id === s.selected
          ? { ...v, battery: Math.round(Math.max(0, Math.min(100, battery))) }
          : v,
      ),
    }));
  const selectedStation = station === null ? null : (stations[station] ?? null);
  const stationConnector = selectedStation?.connectors.find(
    (c) => c.type === connector,
  );
  const tariff = selectedStation?.price ?? 2.2;
  const quote = calculateCharge(
    vehicle,
    target,
    connector,
    selectedStation ? (stationConnector?.powerKw ?? 0) : power,
    tariff,
  );
  const { energy, minutes, cost } = quote;
  const liveCharge = chargeSnapshot(
    session,
    {
      vehicle,
      energy,
      minutes,
      cost,
      target,
      connector,
    },
    clock,
  );
  useEffect(() => {
    AsyncStorage.getItem("onze-mobi:v1")
      .then((value) => {
        if (value) {
          try {
            const data = JSON.parse(value);
            // Older versions stored the placeholders "Nome" and
            // "Seunome@gmail.com" as real values; treat them as empty.
            const profile = {
              name:
                data.profile?.name === "Nome" ? "" : (data.profile?.name ?? ""),
              email:
                data.profile?.email === "Seunome@gmail.com"
                  ? ""
                  : (data.profile?.email ?? ""),
            };
            // Older versions had a single card; keep it as the first one.
            const card: string = data.card ?? initial.card;
            const cards: string[] = Array.isArray(data.cards)
              ? data.cards
              : [card];
            setSaved({
              ...initial,
              ...data,
              profile,
              card,
              cards: cards.includes(card) ? cards : [card, ...cards],
              vehicles: (data.vehicles ?? []).filter(
                (v: Vehicle) => v.id !== "preview",
              ),
              selected: data.selected === "preview" ? null : data.selected,
              draft: { ...initial.draft, ...data.draft },
            });
          } catch {}
        }
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);
  useEffect(() => {
    if (ready)
      AsyncStorage.setItem("onze-mobi:v1", JSON.stringify(saved)).catch(
        () => {},
      );
  }, [saved, ready]);
  useEffect(() => {
    if (!saved.active) return;
    const timer = setInterval(() => setClock(Date.now()), 3000);
    return () => clearInterval(timer);
  }, [saved.active]);
  useEffect(() => {
    const alarm = saved.alarm;
    if (
      !ready ||
      !authenticated ||
      !saved.active ||
      !alarm ||
      alarm.triggered ||
      alarm.sessionId !== session?.id ||
      liveCharge.battery < alarm.threshold
    )
      return;
    const timer = setTimeout(() => {
      setSaved((s) =>
        s.alarm?.sessionId === alarm.sessionId
          ? { ...s, alarm: { ...s.alarm, triggered: true } }
          : s,
      );
      setAlarmRinging(true);
      void deliverBatteryAlarm(alarm.threshold);
    }, 0);
    return () => clearTimeout(timer);
  }, [
    ready,
    authenticated,
    saved.active,
    saved.alarm,
    session?.id,
    liveCharge.battery,
  ]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 3500);
    return () => clearTimeout(t);
  }, [toast]);
  const go = useCallback(
    (next: Route) => {
      setSheetState(null);
      if (!authenticated && accountRoutes.includes(next)) {
        router.push({ pathname: "/login", params: { next } });
      } else if (["login", "signup", "recovery"].includes(next)) {
        router.push({
          pathname: `/${next}` as "/login",
          params: { next: authDestination },
        });
      } else router.push(next === "splash" ? "/" : `/${next}`);
    },
    [router, authenticated, authDestination],
  );
  const requestLogin = (next: Route) => {
    setSheetState(null);
    if (authenticated) go(next);
    else router.push({ pathname: "/login", params: { next } });
  };
  const setSheet = (next: Sheet) => {
    if (
      !authenticated &&
      next &&
      !["simulation-vehicle", "terms", "google", "recovery-sent"].includes(next)
    ) {
      if (next === "vehicle-picker") setSheetState("simulation-vehicle");
      else requestLogin("profile");
      return;
    }
    setSheetState(next);
  };
  const signIn = (profile: Saved["profile"]) => {
    setSheetState(null);
    setSaved((s) => ({ ...s, authenticated: true, profile }));
    router.replace(`/${authDestination}`);
  };
  const signOut = () => {
    setSheetState(null);
    setAlarmRinging(false);
    setSaved((s) => ({ ...s, authenticated: false }));
    router.replace("/home");
  };
  const setGuestVehicle = (vehicle: Vehicle) => {
    setSaved((s) => ({
      ...s,
      guestVehicle: vehicle,
      draft: {
        ...s.draft,
        station: null,
        target: Math.max(80, vehicle.battery),
        connector: vehicle.connector,
        power: vehicle.connector === "Tipo 2" ? 22 : 60,
      },
    }));
    setSheetState(null);
  };
  const back = () => {
    if (sheet) {
      setSheet(null);
      return;
    }
    if (router.canGoBack()) router.back();
    else router.replace("/home");
  };
  const update = (patch: Partial<Saved>) =>
    setSaved((s) => ({ ...s, ...patch }));
  const start = () => {
    if (!authenticated) {
      requestLogin("summary");
      return;
    }
    if (!selected) {
      setSheet("vehicle-picker");
      return;
    }
    if (!selectedStation) {
      go("map");
      return;
    }
    if (!stationConnector || quote.powerKw <= 0) {
      setToast("Escolha um conector compatível com seu veículo.");
      return;
    }
    if (saved.active) {
      setToast("Você já tem uma recarga em andamento.");
      go("charging");
      return;
    }
    if (target <= selected.battery || energy <= 0) {
      setToast("Selecione uma carga acima da bateria atual.");
      go("configure");
      return;
    }
    const charge: Charge = {
      id: Date.now().toString(),
      station: stations[station ?? 0].name,
      energy,
      minutes,
      cost,
      date: new Date().toISOString(),
      vehicle: { ...vehicle },
      initialBattery: vehicle.battery,
      targetBattery: target,
      connector,
      powerKw: quote.powerKw,
      pricePerKwh: tariff,
      chargerId: `ONZE-${String((station ?? 0) + 1).padStart(3, "0")}`,
      paymentLast4: saved.card,
      demoProgress: 0,
    };
    setSession(charge);
    setClock(Date.now());
    update({ active: true, alarm: null });
    go("charging");
  };
  const finish = () => {
    if (!session || !saved.active) {
      setSheet(null);
      setToast("Não há uma recarga ativa para concluir.");
      return;
    }
    const charge: Charge = {
      ...(session ?? {
        id: Date.now().toString(),
        station: stations[station ?? 0].name,
        energy,
        minutes,
        cost,
        date: new Date().toISOString(),
      }),
      completedAt: new Date().toISOString(),
      demoProgress: 1,
    };
    setSession(charge);
    setSaved((s) => ({
      ...s,
      active: false,
      alarm: null,
      vehicles: s.vehicles.map((v) =>
        v.id === charge.vehicle?.id
          ? { ...v, battery: charge.targetBattery ?? v.battery }
          : v,
      ),
      history: [charge, ...s.history.filter((c) => c.id !== charge.id)],
    }));
    setReceipt(charge);
    go("success");
  };
  const choose = (v: Vehicle, closeSheet = true) => {
    setSaved((saved) => ({
      ...saved,
      selected: v.id,
      draft: {
        ...saved.draft,
        station: null,
        connector: v.connector,
        target: Math.min(100, Math.max(80, v.battery + 1)),
      },
      trip: saved.trip.plan
        ? {
            ...saved.trip,
            plan: createDemoPlan({
              origin: saved.trip.origin,
              destination: saved.trip.destination,
              priority: saved.trip.priority,
              vehicle: v,
            }),
          }
        : saved.trip,
    }));
    if (closeSheet) setSheet(null);
  };
  const openVehicleForm = (
    vehicle: Vehicle | null = null,
    returnTo: "garage" | "vehicle-picker" | null = null,
  ) => {
    if (!authenticated) {
      requestLogin("garage");
      return;
    }
    setEditing(vehicle ?? (!selected ? saved.guestVehicle : null));
    setVehicleFormReturn(returnTo);
    setSheet("vehicle-form");
  };
  const saveVehicle = (v: Vehicle) => {
    const preserveSimulation =
      v.id === "guest-simulation" &&
      !saved.vehicles.some((old) => old.id === v.id);
    setSaved((s) => ({
      ...s,
      vehicles: s.vehicles.some((old) => old.id === v.id)
        ? s.vehicles.map((old) => (old.id === v.id ? v : old))
        : [...s.vehicles, v],
      selected: v.id,
      draft: {
        ...s.draft,
        station: preserveSimulation ? s.draft.station : null,
        connector: v.connector,
        target: Math.min(
          100,
          Math.max(preserveSimulation ? s.draft.target : 80, v.battery + 1),
        ),
      },
    }));
    setSheet(vehicleFormReturn);
  };
  const openReceipt = (charge: Charge | null = session) => {
    setReceipt(charge);
    setSheet("receipt");
  };
  const advanceDemo = (battery: number) => {
    if (!session || !saved.active) return;
    const start = session.initialBattery ?? vehicle.battery;
    const end = session.targetBattery ?? target;
    const elapsedProgress =
      (Date.now() - new Date(session.date).getTime()) /
      Math.max(1, session.minutes * 60000);
    setSession({
      ...session,
      demoProgress: Math.max(
        0,
        Math.min(1, (battery - start) / Math.max(1, end - start)) -
          elapsedProgress,
      ),
    });
    setClock(Date.now());
  };
  return {
    route,
    authenticated,
    authDestination,
    requestLogin,
    signIn,
    signOut,
    simulationVehicle,
    setGuestVehicle,
    go,
    back,
    saved,
    update,
    ready,
    sheet,
    setSheet,
    editing,
    setEditing,
    station,
    setStation,
    target,
    setTarget,
    current,
    setCurrent,
    simReady,
    power,
    setPower,
    time,
    setTime,
    toast,
    setToast,
    session,
    selected,
    vehicle,
    energy,
    minutes,
    cost,
    start,
    finish,
    choose,
    connector,
    setConnector,
    liveCharge,
    selectedStation,
    stationConnector,
    tariff,
    quote,
    openVehicleForm,
    saveVehicle,
    vehicleFormReturn,
    receipt,
    openReceipt,
    alarmRinging,
    setAlarmRinging,
    advanceDemo,
  };
}
type AppContext = ReturnType<typeof useAppState>;
const Context = createContext<AppContext | null>(null);
export function AppProvider({ children }: React.PropsWithChildren) {
  return <Context.Provider value={useAppState()}>{children}</Context.Provider>;
}
export function useApp() {
  const ctx = useContext(Context);
  if (!ctx) throw new Error("AppProvider missing");
  return ctx;
}
export const money = (value: number) =>
  `R$ ${value.toFixed(2).replace(".", ",")}`;
export const decimal = (value: number) => String(value).replace(".", ",");
