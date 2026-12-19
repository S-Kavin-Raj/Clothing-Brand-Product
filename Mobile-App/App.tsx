import React, { useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";

const COLORS = {
  ink: "#111111",
  charcoal: "#252525",
  white: "#FFFFFF",
  cream: "#F8F6F1",
  beige: "#D8C7AE",
  line: "#DEDBD6",
  muted: "#625D57",
  iyal: "#3B2418",
  blooms: "#72253C",
};

type BrandId = "iyal" | "blooms";
type Tab = "Home" | "Shop" | "Wishlist" | "Bag" | "Profile";

const PRODUCTS = [
  { id: "iyal-tee-01", brand: "iyal" as BrandId, name: "Placeholder Classic Crew Tee", price: 999 },
  { id: "iyal-ovr-02", brand: "iyal" as BrandId, name: "Placeholder Relaxed Oversized Tee", price: 1199 },
  { id: "blooms-tee-01", brand: "blooms" as BrandId, name: "Placeholder Editorial Fitted Tee", price: 1099 },
  { id: "blooms-cas-02", brand: "blooms" as BrandId, name: "Placeholder Refined Everyday Top", price: 1399 },
];

export default function App() {
  const [tab, setTab] = useState<Tab>("Home");
  const [brandFilter, setBrandFilter] = useState<"all" | BrandId>("all");
  const [bag, setBag] = useState<string[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);

  const visible = PRODUCTS.filter(
    (p) => brandFilter === "all" || p.brand === brandFilter,
  );

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar style="dark" />

      {/* Header matching Web-Storefront */}
      <View style={styles.header}>
        <Text style={[styles.wordmark, { color: COLORS.iyal }]}>IYAL</Text>
        <Text style={styles.divider}>|</Text>
        <Text style={[styles.wordmark, { color: COLORS.blooms }]}>BLOOMS</Text>
      </View>

      <ScrollView style={styles.body} contentContainerStyle={styles.bodyContent}>
        {tab === "Home" && (
          <>
            <View style={styles.heroPanelIyal}>
              <Text style={styles.heroTitle}>IYAL CLOTHING</Text>
              <Text style={styles.heroTag}>NATURALLY YOU.</Text>
              <TouchableOpacity
                style={styles.heroBtn}
                onPress={() => { setBrandFilter("iyal"); setTab("Shop"); }}
              >
                <Text style={styles.heroBtnText}>SHOP IYAL</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.heroPanelBlooms}>
              <Text style={styles.heroTitle}>BLOOMS FASHION HAVEN</Text>
              <Text style={styles.heroTag}>Every Style Blooms. Every Individual Shines.</Text>
              <TouchableOpacity
                style={styles.heroBtn}
                onPress={() => { setBrandFilter("blooms"); setTab("Shop"); }}
              >
                <Text style={styles.heroBtnText}>SHOP BLOOMS</Text>
              </TouchableOpacity>
            </View>
          </>
        )}

        {tab === "Shop" && (
          <View style={styles.section}>
            <View style={styles.filterRow}>
              {(["all", "iyal", "blooms"] as const).map((b) => (
                <TouchableOpacity
                  key={b}
                  style={[styles.chip, brandFilter === b && styles.chipActive]}
                  onPress={() => setBrandFilter(b)}
                >
                  <Text style={[styles.chipText, brandFilter === b && { color: COLORS.white }]}>
                    {b === "all" ? "ALL" : b === "iyal" ? "IYAL" : "BLOOMS"}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            {visible.map((p) => (
              <View key={p.id} style={styles.card}>
                <Text
                  style={[
                    styles.eyebrow,
                    { color: p.brand === "iyal" ? COLORS.iyal : COLORS.blooms },
                  ]}
                >
                  {p.brand === "iyal" ? "IYAL CLOTHING" : "BLOOMS FASHION HAVEN"}
                </Text>
                <Text style={styles.cardTitle}>{p.name}</Text>
                <Text style={styles.muted}>₹{p.price} (placeholder)</Text>
                <View style={styles.cardActions}>
                  <TouchableOpacity
                    style={styles.outlineBtn}
                    onPress={() =>
                      setWishlist((w) =>
                        w.includes(p.id) ? w.filter((x) => x !== p.id) : [...w, p.id],
                      )
                    }
                  >
                    <Text style={styles.outlineBtnText}>
                      {wishlist.includes(p.id) ? "SAVED" : "WISHLIST"}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.solidBtn}
                    onPress={() => setBag((b) => [...b, p.id])}
                  >
                    <Text style={styles.solidBtnText}>ADD TO BAG</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}

        {tab === "Wishlist" && (
          <View style={styles.section}>
            <Text style={styles.heading}>Wishlist ({wishlist.length})</Text>
            {!wishlist.length ? (
              <Text style={styles.muted}>No saved pieces yet.</Text>
            ) : (
              PRODUCTS.filter((p) => wishlist.includes(p.id)).map((p) => (
                <View key={p.id} style={styles.card}>
                  <Text style={styles.cardTitle}>{p.name}</Text>
                </View>
              ))
            )}
          </View>
        )}

        {tab === "Bag" && (
          <View style={styles.section}>
            <Text style={styles.heading}>Shopping Bag ({bag.length})</Text>
            <Text style={styles.muted}>
              Connects to `/api/v1/checkout` for server-verified PayU sandbox checkout.
            </Text>
          </View>
        )}

        {tab === "Profile" && (
          <View style={styles.section}>
            <Text style={styles.heading}>Profile</Text>
            <Text style={styles.muted}>
              FASHION HAVEN — IYAL CLOTHING &amp; BLOOMS FASHION HAVEN (React Native + Expo).
            </Text>
          </View>
        )}
      </ScrollView>

      {/* 5-Tab Bottom Navigation matching Web */}
      <View style={styles.tabs}>
        {(["Home", "Shop", "Wishlist", "Bag", "Profile"] as Tab[]).map((t) => (
          <TouchableOpacity key={t} style={styles.tabBtn} onPress={() => setTab(t)}>
            <Text style={[styles.tabLabel, tab === t && styles.tabLabelActive]}>
              {t === "Bag" && bag.length ? `Bag (${bag.length})` : t}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.white },
  header: {
    height: 60,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderBottomWidth: 1,
    borderBottomColor: COLORS.line,
    gap: 12,
  },
  wordmark: { fontSize: 18, fontWeight: "600", letterSpacing: 3 },
  divider: { color: COLORS.line, fontSize: 18 },
  body: { flex: 1 },
  bodyContent: { paddingBottom: 24 },
  heroPanelIyal: {
    backgroundColor: COLORS.iyal,
    padding: 36,
    minHeight: 280,
    justifyContent: "flex-end",
    alignItems: "center",
    gap: 10,
  },
  heroPanelBlooms: {
    backgroundColor: COLORS.blooms,
    padding: 36,
    minHeight: 280,
    justifyContent: "flex-end",
    alignItems: "center",
    gap: 10,
  },
  heroTitle: { color: COLORS.white, fontSize: 26, fontWeight: "500", letterSpacing: 2 },
  heroTag: { color: COLORS.cream, fontSize: 11, letterSpacing: 3 },
  heroBtn: { backgroundColor: COLORS.white, paddingHorizontal: 22, paddingVertical: 12, borderRadius: 6, marginTop: 8 },
  heroBtnText: { color: COLORS.ink, fontSize: 11, fontWeight: "600", letterSpacing: 1.5 },
  section: { padding: 16, gap: 12 },
  heading: { fontSize: 24, fontWeight: "500", color: COLORS.ink },
  filterRow: { flexDirection: "row", gap: 8, marginBottom: 4 },
  chip: { borderWidth: 1, borderColor: COLORS.line, borderRadius: 4, paddingHorizontal: 14, paddingVertical: 8 },
  chipActive: { backgroundColor: COLORS.ink, borderColor: COLORS.ink },
  chipText: { fontSize: 11, fontWeight: "600", letterSpacing: 1, color: COLORS.ink },
  card: { borderWidth: 1, borderColor: COLORS.line, borderRadius: 6, padding: 16, gap: 6, backgroundColor: COLORS.white },
  eyebrow: { fontSize: 10, fontWeight: "700", letterSpacing: 1.4 },
  cardTitle: { fontSize: 15, fontWeight: "500", color: COLORS.ink },
  muted: { color: COLORS.muted, fontSize: 13 },
  cardActions: { flexDirection: "row", gap: 8, marginTop: 8 },
  outlineBtn: { flex: 1, borderWidth: 1, borderColor: COLORS.ink, borderRadius: 4, paddingVertical: 10, alignItems: "center" },
  outlineBtnText: { fontSize: 11, fontWeight: "600", color: COLORS.ink },
  solidBtn: { flex: 1, backgroundColor: COLORS.ink, borderRadius: 4, paddingVertical: 10, alignItems: "center" },
  solidBtnText: { fontSize: 11, fontWeight: "600", color: COLORS.white },
  tabs: { height: 60, flexDirection: "row", borderTopWidth: 1, borderTopColor: COLORS.line, backgroundColor: COLORS.white },
  tabBtn: { flex: 1, alignItems: "center", justifyContent: "center" },
  tabLabel: { fontSize: 11, color: COLORS.muted, fontWeight: "500" },
  tabLabelActive: { color: COLORS.ink, fontWeight: "700" },
});
