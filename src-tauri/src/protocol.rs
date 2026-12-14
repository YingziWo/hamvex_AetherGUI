//! Canonical protocol/privacy-chain model shared by settings, process spawn, and the UI.

use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, Default)]
#[allow(dead_code)]
pub enum PsiphonTransport {
    #[default]
    Auto,
    Direct,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, Default)]
pub enum GoolMode {
    #[default]
    Masque,
    Classic,
}

impl GoolMode {
    pub fn as_str(&self) -> &'static str {
        match self {
            Self::Masque => "masque",
            Self::Classic => "classic",
        }
    }

    pub fn parse(value: &str) -> Self {
        match value {
            "classic" | "wiw" | "wg" => Self::Classic,
            _ => Self::Masque,
        }
    }

    pub fn env_value(&self) -> Option<&'static str> {
        match self {
            Self::Masque => None,
            Self::Classic => Some("classic"),
        }
    }
}

impl PsiphonTransport {
    #[allow(dead_code)]
    pub fn as_str(&self) -> &'static str {
        match self {
            Self::Auto => "auto",
            Self::Direct => "direct",
        }
    }
    #[allow(dead_code)]
    pub fn parse(value: &str) -> Option<Self> {
        match value {
            "auto" => Some(Self::Auto),
            "direct" => Some(Self::Direct),
            _ => None,
        }
    }
}

/// Which privacy chain (if any) the selected protocol rides.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, Default)]
pub enum PrivacyChain {
    #[default]
    None,
    Psiphon,
    Tor,
    OpenVpn,
}

/// The 23-entry product protocol set (11 native + 12 Mihomo/AWG/OpenVPN/vpnGate/Proton).
pub const PROTOCOLS: [&str; 23] = [
    "masque",
    "wg",
    "gool",
    "smart",
    "mim",
    "mihomo",
    "awg",
    "openvpn",
    "vpngate",
    "proton-guest",
    "proton-user",
    "wg+psiphon",
    "gool+psiphon",
    "masque+psiphon",
    "awg+psiphon",
    "wg+tor",
    "gool+tor",
    "masque+tor",
    "awg+openvpn",
    "masque+openvpn",
    "awg+ovpngate",
    "wg+ovpngate",
    "masque+ovpngate",
];

/// Display order in the UI dropdown.
pub const DISPLAY_ORDER: [&str; 23] = [
    "smart",
    "masque",
    "wg",
    "gool",
    "mim",
    "mihomo",
    "awg",
    "openvpn",
    "vpngate",
    "proton-guest",
    "proton-user",
    "masque+psiphon",
    "wg+psiphon",
    "gool+psiphon",
    "awg+psiphon",
    "masque+tor",
    "wg+tor",
    "gool+tor",
    "awg+openvpn",
    "masque+openvpn",
    "awg+ovpngate",
    "wg+ovpngate",
    "masque+ovpngate",
];

pub const DEFAULT_PROTOCOL: &str = "wg+psiphon";

pub const PUBLIC_HTTP: &str = "127.0.0.1:1818";
pub const PUBLIC_SOCKS: &str = "127.0.0.1:1819";
pub const INTERNAL_SOCKS_PREFERRED: &str = "127.0.0.1:18193";
pub const PSIPHON_SOCKS: &str = "127.0.0.1:1822";
pub const PSIPHON_HTTP: &str = "127.0.0.1:1824";
pub const TOR_SOCKS: &str = "127.0.0.1:1821";
pub const TOR_HTTP: &str = "127.0.0.1:1825";
pub const OPENVPN_SOCKS: &str = "127.0.0.1:1826";
pub const OPENVPN_HTTP: &str = "127.0.0.1:1827";

pub fn is_known(protocol: &str) -> bool {
    PROTOCOLS.contains(&protocol)
}

pub fn base_protocol(protocol: &str) -> &str {
    match protocol {
        "wg+psiphon" | "wg+tor" | "wg+ovpngate" => "wg",
        "gool+psiphon" | "gool+tor" => "gool",
        "masque+psiphon" | "masque+tor" | "masque+openvpn" | "masque+ovpngate" => "masque",
        "awg+psiphon" | "awg+openvpn" | "awg+ovpngate" => "awg",
        other => other,
    }
}

pub fn privacy_chain(protocol: &str) -> PrivacyChain {
    match protocol {
        "wg+psiphon" | "gool+psiphon" | "masque+psiphon" | "awg+psiphon" => PrivacyChain::Psiphon,
        "wg+tor" | "gool+tor" | "masque+tor" => PrivacyChain::Tor,
        "awg+openvpn" | "masque+openvpn" | "awg+ovpngate" | "wg+ovpngate" | "masque+ovpngate" => {
            PrivacyChain::OpenVpn
        }
        _ => PrivacyChain::None,
    }
}

#[allow(dead_code)]
pub fn combined_protocol(base: &str, chain: PrivacyChain) -> Option<&'static str> {
    match (base, chain) {
        ("wg", PrivacyChain::Psiphon) => Some("wg+psiphon"),
        ("gool", PrivacyChain::Psiphon) => Some("gool+psiphon"),
        ("masque", PrivacyChain::Psiphon) => Some("masque+psiphon"),
        ("awg", PrivacyChain::Psiphon) => Some("awg+psiphon"),
        ("wg", PrivacyChain::Tor) => Some("wg+tor"),
        ("gool", PrivacyChain::Tor) => Some("gool+tor"),
        ("masque", PrivacyChain::Tor) => Some("masque+tor"),
        ("awg", PrivacyChain::OpenVpn) => Some("awg+openvpn"),
        ("masque", PrivacyChain::OpenVpn) => Some("masque+openvpn"),
        _ => None,
    }
}

pub fn masque_transport_applicable(protocol: &str) -> bool {
    matches!(base_protocol(protocol), "masque" | "mim")
}

pub fn gool_mode_applicable(protocol: &str) -> bool {
    base_protocol(protocol) == "gool"
}

pub fn scan_mode_label(stored: &str) -> &'static str {
    match stored {
        "turbo" => "Turbo",
        "balanced" => "Balanced",
        "thorough" => "Thorough",
        "stealth" => "Verified",
        "ironclad" => "Ironclad",
        _ => "Balanced",
    }
}

pub fn proxy_mode_visible(protocol: &str) -> bool {
    privacy_chain(protocol) == PrivacyChain::None
}

pub const PSIPHON_STARTUP_ALLOWANCE_SECS: u64 = 120;
pub const TOR_STARTUP_ALLOWANCE_SECS: u64 = 300;
pub const OPENVPN_STARTUP_ALLOWANCE_SECS: u64 = 60;
#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn transport_parsing() {
        assert_eq!(PsiphonTransport::parse("auto"), Some(PsiphonTransport::Auto));
        assert_eq!(PsiphonTransport::parse("direct"), Some(PsiphonTransport::Direct));
        assert_eq!(PsiphonTransport::parse("cdn"), None);
    }

    #[test]
    fn extra_protocol_mapping() {
        assert_eq!(base_protocol("awg+openvpn"), "awg");
        assert_eq!(base_protocol("masque+openvpn"), "masque");
        assert_eq!(privacy_chain("awg+openvpn"), PrivacyChain::OpenVpn);
        assert_eq!(privacy_chain("awg+psiphon"), PrivacyChain::Psiphon);
    }
}
