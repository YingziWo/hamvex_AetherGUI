package com.firstham.aethergui;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

final class ProtocolOrder {
    static final int MASQUE = 0;
    static final int WIREGUARD = 1;
    static final int GOOL = 2;
    static final int SMART = 3;
    static final int MIM = 4;
    static final int MASQUE_PSIPHON = 5;
    static final int WIREGUARD_PSIPHON = 6;
    static final int GOOL_PSIPHON = 7;
    static final int MASQUE_TOR = 8;
    static final int WIREGUARD_TOR = 9;
    static final int GOOL_TOR = 10;
    static final int MIHOMO = 11;
    static final int AWG = 12;
    static final int AWG_PSIPHON = 13;

    private static final int[] FULL_ORDER = {
            SMART, MASQUE, WIREGUARD, GOOL, MIM, MIHOMO, AWG,
            MASQUE_PSIPHON, WIREGUARD_PSIPHON, GOOL_PSIPHON, AWG_PSIPHON,
            MASQUE_TOR, WIREGUARD_TOR, GOOL_TOR
    };

    static List<Integer> displayIndices(boolean proxyMode, boolean torAvailable) {
        List<Integer> order = new ArrayList<>(FULL_ORDER.length);
        for (int index : FULL_ORDER) {
            if (proxyMode && (isPsiphonCombined(index) || isTorCombined(index))) continue;
            if (!torAvailable && isTorCombined(index)) continue;
            order.add(index);
        }
        return Collections.unmodifiableList(order);
    }

    static boolean isPsiphonCombined(int index) {
        return index >= MASQUE_PSIPHON && index <= GOOL_PSIPHON || index == AWG_PSIPHON;
    }

    static boolean isTorCombined(int index) {
        return index >= MASQUE_TOR && index <= GOOL_TOR;
    }

    static int baseIndex(int index) {
        switch (index) {
            case MASQUE_PSIPHON: case MASQUE_TOR: return MASQUE;
            case WIREGUARD_PSIPHON: case WIREGUARD_TOR: return WIREGUARD;
            case GOOL_PSIPHON: case GOOL_TOR: return GOOL;
            case AWG_PSIPHON: return AWG;
            default: return index;
        }
    }

    static boolean masqueTransportApplicable(int index) {
        int base = baseIndex(index);
        return base == MASQUE || base == MIM;
    }

    static String storageKeyForIndex(int index) {
        switch (index) {
            case SMART: return "smart";
            case WIREGUARD: return "wg";
            case GOOL: return "gool";
            case MIM: return "mim";
            case MIHOMO: return "mihomo";
            case AWG: return "awg";
            case MASQUE_PSIPHON: return "masque+psiphon";
            case WIREGUARD_PSIPHON: return "wg+psiphon";
            case GOOL_PSIPHON: return "gool+psiphon";
            case AWG_PSIPHON: return "awg+psiphon";
            case MASQUE_TOR: return "masque+tor";
            case WIREGUARD_TOR: return "wg+tor";
            case GOOL_TOR: return "gool+tor";
            default: return "masque";
        }
    }

    private ProtocolOrder() { }
}
