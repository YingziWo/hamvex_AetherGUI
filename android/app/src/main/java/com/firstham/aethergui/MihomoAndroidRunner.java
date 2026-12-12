package com.firstham.aethergui;

import android.content.Context;
import android.content.Intent;

import java.io.File;
import java.io.FileWriter;
import java.util.HashMap;
import java.util.Map;

public final class MihomoAndroidRunner {
    private MihomoAndroidRunner() {}

    public static boolean usesMihomo(String protocol) {
        return "mihomo".equals(protocol) || "awg".equals(protocol) || "awg+psiphon".equals(protocol);
    }

    public static File prepareConfig(Context context, Intent request, String socksBind, Integer httpPort) throws Exception {
        String protocol = request.getStringExtra("protocol");
        if (protocol == null) protocol = "";
        File dir = new File(context.getFilesDir(), "mihomo");
        if (!dir.exists()) dir.mkdirs();
        File configFile = new File(dir, "config.yaml");

        int socksPort = extractPort(socksBind, 1819);
        StringBuilder yaml = new StringBuilder();
        yaml.append("mixed-port: 0\n");
        yaml.append("socks-port: ").append(socksPort).append("\n");
        if (httpPort != null && httpPort > 0) {
            yaml.append("port: ").append(httpPort).append("\n");
        }
        yaml.append("bind-address: \"127.0.0.1\"\n");
        yaml.append("log-level: info\n");
        yaml.append("ipv6: false\n");
        yaml.append("external-controller: \"127.0.0.1:19090\"\n");

        if ("mihomo".equals(protocol)) {
            String raw = request.getStringExtra("mihomoConfig");
			if (raw == null) raw = context.getSharedPreferences("aether", Context.MODE_PRIVATE).getString("mihomoConfig", "");
            if (raw == null || !raw.contains("proxies:")) {
                throw new IllegalArgumentException("请先在配置中粘贴有效的 Mihomo/Clash YAML（需包含 proxies:）");
            }
            yaml.append("mode: rule\n\n");
            for (String line : raw.split("\\r?\\n")) {
                String t = line.trim();
                if (t.startsWith("port:") || t.startsWith("socks-port:") || t.startsWith("mixed-port:")
                        || t.startsWith("redir-port:") || t.startsWith("tproxy-port:") || t.startsWith("external-controller:")) {
                    continue;
                }
                yaml.append(line).append('\n');
            }
        } else {
            String awgRaw = request.getStringExtra("awgConfig");
			if (awgRaw == null) awgRaw = context.getSharedPreferences("aether", Context.MODE_PRIVATE).getString("awgConfig", "");
            if (awgRaw == null || awgRaw.trim().isEmpty()) {
                throw new IllegalArgumentException("请先粘贴 AmneziaWG (.conf) 配置内容后再连接");
            }
            String proxyBlock = parseAwgToMihomoProxy(awgRaw);
            yaml.append("mode: global\n\n");
            yaml.append("proxies:\n").append(proxyBlock).append('\n');
            yaml.append("proxy-groups:\n");
            yaml.append("  - name: GLOBAL\n");
            yaml.append("    type: select\n");
            yaml.append("    proxies:\n");
            yaml.append("      - awg-out\n");
        }

        try (FileWriter writer = new FileWriter(configFile, false)) {
            writer.write(yaml.toString());
        }
        return configFile;
    }

    private static String parseAwgToMihomoProxy(String conf) {
        Map<String, String> kv = new HashMap<>();
        for (String rawLine : conf.split("\\r?\\n")) {
            String line = rawLine.trim();
            if (line.isEmpty() || line.startsWith("#") || line.startsWith(";") || line.startsWith("[")) continue;
            int eq = line.indexOf('=');
            if (eq > 0) {
                kv.put(line.substring(0, eq).trim().toLowerCase(), line.substring(eq + 1).trim());
            }
        }
        String priv = kv.get("privatekey");
        String pub = kv.get("publickey");
        String endpoint = kv.get("endpoint");
        if (priv == null || priv.isEmpty()) throw new IllegalArgumentException("AWG 配置缺少 PrivateKey");
        if (pub == null || pub.isEmpty()) throw new IllegalArgumentException("AWG 配置缺少 PublicKey");
        if (endpoint == null || !endpoint.contains(":")) throw new IllegalArgumentException("AWG 配置缺少有效的 Endpoint");

        int lastColon = endpoint.lastIndexOf(':');
        String server = endpoint.substring(0, lastColon).replace("[", "").replace("]", "");
        int port = Integer.parseInt(endpoint.substring(lastColon + 1));

        String addrRaw = kv.getOrDefault("address", "10.8.1.2/32");
        String ipv4 = "10.8.1.2";
        for (String part : addrRaw.split(",")) {
            String p = part.trim();
            if (!p.contains(":")) {
                ipv4 = p.contains("/") ? p.substring(0, p.indexOf('/')) : p;
                break;
            }
        }
        String mtu = kv.getOrDefault("mtu", "1360");
        String psk = kv.getOrDefault("presharedkey", "");

        StringBuilder sb = new StringBuilder();
        sb.append("  - name: \"awg-out\"\n");
        sb.append("    type: wireguard\n");
        sb.append("    server: \"").append(server).append("\"\n");
        sb.append("    port: ").append(port).append("\n");
        sb.append("    ip: \"").append(ipv4).append("\"\n");
        sb.append("    private-key: \"").append(priv).append("\"\n");
        sb.append("    public-key: \"").append(pub).append("\"\n");
        sb.append("    mtu: ").append(mtu).append("\n");
        sb.append("    udp: true\n");
        if (!psk.isEmpty()) {
            sb.append("    preshared-key: \"").append(psk).append("\"\n");
        }
        String[] amneziaKeys = {"jc", "jmin", "jmax", "s1", "s2", "h1", "h2", "h3", "h4"};
        StringBuilder opt = new StringBuilder();
        for (String k : amneziaKeys) {
            if (kv.containsKey(k)) {
                opt.append("      ").append(k).append(": ").append(kv.get(k)).append("\n");
            }
        }
        if (opt.length() > 0) {
            sb.append("    amnezia-option:\n").append(opt);
        }
        return sb.toString();
    }

    private static int extractPort(String addr, int fallback) {
        if (addr == null || !addr.contains(":")) return fallback;
        try {
            return Integer.parseInt(addr.substring(addr.lastIndexOf(':') + 1));
        } catch (NumberFormatException e) {
            return fallback;
        }
    }
}
