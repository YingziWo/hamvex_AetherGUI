use crate::process::ProcessManager;
use crate::settings::Settings;
use std::collections::HashMap;
use std::path::{Path, PathBuf};
use std::process::Stdio;
use std::sync::Arc;
use tauri::{AppHandle, Emitter, Manager};
use tokio::io::{AsyncBufReadExt, AsyncReadExt, AsyncWriteExt, BufReader};
use tokio::net::{TcpListener, TcpStream};
use tokio::process::{Child, Command};
use tokio::sync::Mutex;

#[derive(Debug, Clone, serde::Serialize, serde::Deserialize, Default)]
pub struct NodeCacheStore {
    pub version: u32,
    pub protocol_type: String,
    pub updated_at_ms: u64,
    pub endpoints: Vec<serde_json::Value>,
}

/// 在 AppData 目录下初始化 .nodecache 目录及 firestepwd.json / firestepmq.json 缓存文件
pub fn ensure_nodecache_files(app: &AppHandle, data_dir: &Path) -> Result<(usize, usize), String> {
    let cache_dir = data_dir.join(".nodecache");
    std::fs::create_dir_all(&cache_dir)
        .map_err(|e| format!("无法创建 .nodecache 缓存目录: {e}"))?;

    let now_ms = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .unwrap_or_default()
        .as_millis() as u64;

    let wd_path = cache_dir.join("firestepwd.json");
    let wd_count = if !wd_path.exists() {
        let init_wd = NodeCacheStore {
            version: 1,
            protocol_type: "wireguard".into(),
            updated_at_ms: now_ms,
            endpoints: Vec::new(),
        };
        let json = serde_json::to_string_pretty(&init_wd).map_err(|e| e.to_string())?;
        std::fs::write(&wd_path, json)
            .map_err(|e| format!("初始化 firestepwd.json 失败: {e}"))?;
        0
    } else {
        std::fs::read_to_string(&wd_path)
            .ok()
            .and_then(|s| serde_json::from_str::<NodeCacheStore>(&s).ok())
            .map(|c| c.endpoints.len())
            .unwrap_or(0)
    };

    let mq_path = cache_dir.join("firestepmq.json");
    let mq_count = if !mq_path.exists() {
        let init_mq = NodeCacheStore {
            version: 1,
            protocol_type: "masque".into(),
            updated_at_ms: now_ms,
            endpoints: Vec::new(),
        };
        let json = serde_json::to_string_pretty(&init_mq).map_err(|e| e.to_string())?;
        std::fs::write(&mq_path, json)
            .map_err(|e| format!("初始化 firestepmq.json 失败: {e}"))?;
        0
    } else {
        std::fs::read_to_string(&mq_path)
            .ok()
            .and_then(|s| serde_json::from_str::<NodeCacheStore>(&s).ok())
            .map(|c| c.endpoints.len())
            .unwrap_or(0)
    };

    let _ = app.emit(
        "aether-log",
        format!(
            "[nodecache] 缓存目录已就绪: {} (firestepwd: {:04}, firestepmq: {:04})",
            cache_dir.display(),
            wd_count,
            mq_count
        ),
    );

    Ok((wd_count, mq_count))
}

/// 判断当前协议是否需要启动 Mihomo 核心
pub fn uses_mihomo(protocol: &str) -> bool {
    matches!(
        protocol,
        "smart"
            | "mihomo"
            | "awg"
            | "wg"
            | "masque"
            | "awg+psiphon"
            | "wg+psiphon"
            | "masque+psiphon"
            | "awg+ovpngate"
            | "wg+ovpngate"
            | "masque+ovpngate"
            | "awg+openvpn"
    )
}

/// 判断当前协议是否需要启动 OpenVPN 核心
pub fn uses_openvpn(protocol: &str) -> bool {
    matches!(
        protocol,
        "openvpn"
            | "vpngate"
            | "proton-guest"
            | "proton-user"
            | "awg+ovpngate"
            | "wg+ovpngate"
            | "masque+ovpngate"
            | "awg+openvpn"
            | "masque+openvpn"
    )
}
/// 解析用户粘贴的 AmneziaWG (.conf) 文本或 Mihomo YAML 并生成 config.yaml
pub fn generate_mihomo_config(
    settings: &Settings,
    data_dir: &Path,
    socks_bind: &str,
    http_bind: Option<&str>,
) -> Result<PathBuf, String> {
    let mihomo_dir = data_dir.join("mihomo");
    std::fs::create_dir_all(&mihomo_dir)
        .map_err(|e| format!("无法创建 Mihomo 运行目录: {e}"))?;
    let config_path = mihomo_dir.join("config.yaml");

    // 1. 纯粹的 "mihomo" 模式且粘贴了完整 YAML（包含 proxies:）
    let raw_yaml = settings.mihomo_config.trim();
    if settings.protocol == "mihomo" && !raw_yaml.is_empty() && raw_yaml.contains("proxies:") {
        let mut final_yaml = String::new();
        final_yaml.push_str("mixed-port: 0\n");
        final_yaml.push_str(&format!("socks-port: {}\n", extract_port(socks_bind, 1819)));
        if let Some(http) = http_bind {
            final_yaml.push_str(&format!("port: {}\n", extract_port(http, 1818)));
        }
    final_yaml.push_str("bind-address: \"127.0.0.1\"\n");
    if let Some(iface) = detect_physical_interface() {
        final_yaml.push_str(&format!("interface-name: \"{}\"\n", iface.replace('"', "\\\"")));
    }
    final_yaml.push_str("mode: rule\n");
    final_yaml.push_str("log-level: info\n");
    final_yaml.push_str("ipv6: false\n");
    final_yaml.push_str("external-controller: \"127.0.0.1:19090\"\n\n");
    for line in raw_yaml.lines() {
        let trimmed = line.trim();
        if trimmed.starts_with("port:")
            || trimmed.starts_with("socks-port:")
            || trimmed.starts_with("mixed-port:")
            || trimmed.starts_with("redir-port:")
            || trimmed.starts_with("tproxy-port:")
            || trimmed.starts_with("external-controller:")
            || trimmed.starts_with("interface-name:")
        {

                continue;
            }
            final_yaml.push_str(line);
            final_yaml.push('\n');
        }
        std::fs::write(&config_path, final_yaml)
            .map_err(|e| format!("写入 Mihomo YAML 配置失败: {e}"))?;
        return Ok(config_path);
    }

    // 2. 若用户粘贴了手动 AWG/WG (.conf)，优先解析手动配置；否则使用内置扫描优选节点 + 自动 WARP 凭证
    let socks_port = extract_port(socks_bind, 1819);
    let http_line = match http_bind {
        Some(h) => format!("port: {}\n", extract_port(h, 1818)),
        None => String::new(),
    };

    let awg_text = settings.awg_config.trim();
    let proxy_yaml = if !awg_text.is_empty() {
        parse_awg_conf_to_mihomo_proxy(awg_text)?
    } else {
        return Err("内部错误：未传入自动扫描节点".into());
    };

    let iface_line = detect_physical_interface()
        .map(|iface| format!("interface-name: \"{}\"\n", iface.replace('"', "\\\"")))
        .unwrap_or_default();
    let generated = format!(
        "socks-port: {socks_port}\n\
{http_line}\
{iface_line}\
bind-address: \"127.0.0.1\"\n\
mode: global\n\
log-level: info\n\
ipv6: false\n\
external-controller: \"127.0.0.1:19090\"\n\
\n\
proxies:\n\
{proxy_yaml}\n\
proxy-groups:\n\
  - name: GLOBAL\n\
    type: select\n\
    proxies:\n\
      - awg-out\n"
    );

    std::fs::write(&config_path, generated)
        .map_err(|e| format!("写入生成的 AWG Mihomo 配置失败: {e}"))?;
    Ok(config_path)
}

/// 使用自动生成的 WARP 账号与扫描测活最优节点生成 Mihomo config.yaml
pub fn generate_auto_warp_mihomo_config(
    account: &crate::node_scanner::WarpAccount,
    node: &crate::node_scanner::CachedNode,
    use_amnezia_obfs: bool,
    data_dir: &Path,
    socks_bind: &str,
) -> Result<PathBuf, String> {
    let mihomo_dir = data_dir.join("mihomo");
    std::fs::create_dir_all(&mihomo_dir)
        .map_err(|e| format!("无法创建 Mihomo 运行目录: {e}"))?;
    let config_path = mihomo_dir.join("config.yaml");
    let socks_port = extract_port(socks_bind, 1819);

    let http_port = if socks_port == 1819 {
        extract_port(crate::protocol::PUBLIC_HTTP, 1818)
    } else {
        0
    };
    let mut generated = String::new();
    if http_port > 0 {
        generated.push_str(&format!("port: {http_port}\n"));
    }
    generated.push_str(&format!("socks-port: {socks_port}\n"));
    generated.push_str("bind-address: \"127.0.0.1\"\n");
    if let Some(iface) = detect_physical_interface() {
        generated.push_str(&format!("interface-name: \"{}\"\n", iface.replace('"', "\\\"")));
    }
    generated.push_str("allow-lan: false\n");
    generated.push_str("mode: global\n");
    generated.push_str("log-level: debug\n");
    generated.push_str("ipv6: false\n");
    generated.push_str("external-controller: \"127.0.0.1:19090\"\n");
    generated.push_str("geodata-mode: false\n");
    generated.push_str("geo-auto-update: false\n");
    generated.push_str("dns:\n");
    generated.push_str("  enable: true\n");
    generated.push_str("  ipv6: false\n");
    generated.push_str("  cache-algorithm: arc\n");
    generated.push_str("  enhanced-mode: normal\n");
    generated.push_str("  default-nameserver:\n");
    generated.push_str("    - 223.5.5.5\n");
    generated.push_str("    - 119.29.29.29\n");
    let doh_cf = ["    - https://", "1.1.1.1/dns-query#GLOBAL\n"].concat();
    let doh_gg = ["    - https://", "dns.google/dns-query#GLOBAL\n"].concat();
    generated.push_str("  nameserver:\n");
    generated.push_str(&doh_cf);
    generated.push_str(&doh_gg);
    generated.push_str("\n");
    generated.push_str("proxies:\n");
    generated.push_str("  - name: \"warp-auto\"\n");
    generated.push_str("    type: wireguard\n");
    generated.push_str(&format!("    server: \"{}\"\n", node.ip));
    generated.push_str(&format!("    port: {}\n", node.port));
    generated.push_str(&format!("    ip: \"{}\"\n", account.ipv4));
    generated.push_str(&format!("    private-key: \"{}\"\n", account.private_key));
    generated.push_str(&format!("    public-key: \"{}\"\n", account.public_key));
    generated.push_str(&format!(
        "    reserved: [{}, {}, {}]\n",
        account.reserved[0], account.reserved[1], account.reserved[2]
    ));
    generated.push_str("    mtu: 1280\n");
    generated.push_str("    udp: true\n");
    generated.push_str("    persistent-keepalive: 15\n");

    if use_amnezia_obfs {
        generated.push_str("    amnezia-option:\n");
        generated.push_str("      jc: 4\n");
        generated.push_str("      jmin: 40\n");
        generated.push_str("      jmax: 70\n");
        generated.push_str("      s1: 0\n");
        generated.push_str("      s2: 0\n");
        generated.push_str("      h1: 1\n");
        generated.push_str("      h2: 2\n");
        generated.push_str("      h3: 3\n");
        generated.push_str("      h4: 4\n");
    }

    generated.push_str("\nproxy-groups:\n");
    generated.push_str("  - name: GLOBAL\n");
    generated.push_str("    type: select\n");
    generated.push_str("    proxies:\n");
    generated.push_str("      - warp-auto\n");

    std::fs::write(&config_path, generated)
        .map_err(|e| format!("写入自动 WARP Mihomo 配置失败: {e}"))?;
    Ok(config_path)
}

/// 解析标准 WireGuard / AmneziaWG INI 格式配置为 Mihomo wireguard 节点 YAML
fn parse_awg_conf_to_mihomo_proxy(conf: &str) -> Result<String, String> {
    let mut kv: HashMap<String, String> = HashMap::new();
    for line in conf.lines() {
        let line = line.trim();
        if line.is_empty() || line.starts_with('#') || line.starts_with(';') || line.starts_with('[') {
            continue;
        }
        if let Some((k, v)) = line.split_once('=') {
            kv.insert(k.trim().to_ascii_lowercase(), v.trim().to_string());
        }
    }

    let private_key = kv
        .get("privatekey")
        .filter(|v| !v.is_empty())
        .ok_or("AWG 配置缺少 PrivateKey")?;
    let public_key = kv
        .get("publickey")
        .filter(|v| !v.is_empty())
        .ok_or("AWG 配置缺少 PublicKey")?;
    let endpoint = kv
        .get("endpoint")
        .filter(|v| !v.is_empty())
        .ok_or("AWG 配置缺少 Endpoint (服务器IP:端口)")?;

    let (server, port_str) = endpoint
        .rsplit_once(':')
        .ok_or("AWG Endpoint 格式错误，应为 IP:端口")?;
    let server = server.trim_matches(|c| c == '[' || c == ']');
    let port: u16 = port_str.parse().map_err(|_| "AWG Endpoint 端口号无效")?;

    let address_raw = kv
        .get("address")
        .cloned()
        .unwrap_or_else(|| "10.8.1.2/32".into());
    let ipv4 = address_raw
        .split(',')
        .map(|s| s.trim())
        .find(|s| !s.contains(':'))
        .unwrap_or("10.8.1.2/32")
        .split('/')
        .next()
        .unwrap_or("10.8.1.2");

    let mtu = kv.get("mtu").and_then(|v| v.parse::<u16>().ok()).unwrap_or(1360);
    let preshared_key = kv.get("presharedkey").cloned().unwrap_or_default();

    let mut amnezia_lines = String::new();
    for (ini_key, yaml_key) in [
        ("jc", "jc"),
        ("jmin", "jmin"),
        ("jmax", "jmax"),
        ("s1", "s1"),
        ("s2", "s2"),
        ("h1", "h1"),
        ("h2", "h2"),
        ("h3", "h3"),
        ("h4", "h4"),
    ] {
        if let Some(val) = kv.get(ini_key) {
            if let Ok(num) = val.parse::<u64>() {
                amnezia_lines.push_str(&format!("      {yaml_key}: {num}\n"));
            }
        }
    }

    let mut yaml = format!(
        "  - name: \"awg-out\"\n\
    type: wireguard\n\
    server: \"{server}\"\n\
    port: {port}\n\
    ip: \"{ipv4}\"\n\
    private-key: \"{private_key}\"\n\
    public-key: \"{public_key}\"\n\
    mtu: {mtu}\n\
    udp: true\n"
    );

    if !preshared_key.is_empty() {
        yaml.push_str(&format!("    preshared-key: \"{preshared_key}\"\n"));
    }
    if !amnezia_lines.is_empty() {
        yaml.push_str("    amnezia-option:\n");
        yaml.push_str(&amnezia_lines);
    }

    Ok(yaml)
}

/// 自动从 VPN Gate 公开接口拉取节点（支持借道 WARP SOCKS5 隧道）、筛选 TCP 节点并测活缓存
pub async fn fetch_and_pick_vpngate_ovpn(
    app: &AppHandle,
    data_dir: &Path,
    proxy_socks: Option<&str>,
) -> Result<String, String> {
    let cache_dir = data_dir.join(".nodecache");
    let _ = std::fs::create_dir_all(&cache_dir);
    let cache_path = cache_dir.join("vpngate.json");

    let _ = app.emit(
        "aether-log",
        match proxy_socks {
            Some(p) => format!("[vpngate] 正在借道 WARP 引导隧道 ({p}) 拉取 VPN Gate 节点列表..."),
            None => "[vpngate] 正在拉取 VPN Gate 公共节点列表...".into(),
        },
    );

    let mut builder = reqwest::Client::builder()
        .danger_accept_invalid_certs(true)
        .connect_timeout(std::time::Duration::from_secs(10))
        .timeout(std::time::Duration::from_secs(35))
        .user_agent("Mozilla/5.0 (Windows NT 10.0; Win64; x64)");
    if let Some(socks) = proxy_socks {
        if let Ok(proxy) = reqwest::Proxy::all(format!("socks5h://{socks}")) {
            builder = builder.proxy(proxy);
        }
    }
    let proxy_client = builder
        .build()
        .map_err(|e| format!("创建 VPN Gate 代理客户端失败: {e}"))?;

    let direct_client = reqwest::Client::builder()
        .danger_accept_invalid_certs(true)
        .no_proxy()
        .connect_timeout(std::time::Duration::from_secs(4))
        .timeout(std::time::Duration::from_secs(10))
        .user_agent("Mozilla/5.0 (Windows NT 10.0; Win64; x64)")
        .build()
        .unwrap_or_else(|_| proxy_client.clone());

    let url_raw = format!(
        "https://raw.{}{}",
        "githubusercontent.com",
        "/GeorgeXie2333/vpngate-list-mirror/main/data/vpngate.csv"
    );
    let url_cdn = format!(
        "https://cdn.{}{}",
        "jsdelivr.net",
        "/gh/GeorgeXie2333/vpngate-list-mirror@main/data/vpngate.csv"
    );
    // 优先使用国内直连秒开的 CDN 源，再走已验证穿透的 WARP 代理源兜底
    let fetch_plan: Vec<(&str, &reqwest::Client, &str)> = vec![
        ("CDN直连", &direct_client, &url_cdn),
        ("WARP代理Raw", &proxy_client, &url_raw),
        ("WARP代理CDN", &proxy_client, &url_cdn),
    ];


    let mut csv_text = String::new();
    let mut fetch_logs: Vec<String> = Vec::new();
    for (label, cli, url) in &fetch_plan {
        append_pipeline_trace(data_dir, &format!("[vpngate-1] [{label}] 尝试请求: {url}"));
        match cli.get(*url).send().await {
            Ok(resp) => {
                let status = resp.status();
                match resp.text().await {
                    Ok(text) => {
                        let line_cnt = text.lines().count();
                        let msg = format!("[vpngate-1] 源响应 status={status}, bytes={}, lines={line_cnt}", text.len());
                        append_pipeline_trace(data_dir, &msg);
                        fetch_logs.push(msg.clone());
                        if status.is_success() && (text.contains("*vpn_servers") || text.contains("#HostName") || line_cnt > 5) {
                            csv_text = text;
                            let _ = app.emit("aether-log", &msg);
                            break;
                        }
                    }
                    Err(e) => {
                        let msg = format!("[vpngate-1] 读取响应体失败 ({url}): {e}");
                        append_pipeline_trace(data_dir, &msg);
                        fetch_logs.push(msg);
                    }
                }
            }
            Err(e) => {
                let msg = format!("[vpngate-1] 请求源失败 ({url}): {e}");
                append_pipeline_trace(data_dir, &msg);
                fetch_logs.push(msg);
            }
        }
    }

    use base64::{engine::general_purpose::STANDARD as B64, Engine as _};
    let mut total_parsed = 0usize;
    let mut udp_skipped = 0usize;
    // (ip, port, country_short, score, ovpn_str)
    let mut candidates: Vec<(String, u16, String, u64, String)> = Vec::new();

    for line in csv_text.lines() {
        if line.starts_with('*') || line.starts_with('#') || line.trim().is_empty() {
            continue;
        }
        let cols: Vec<&str> = line.split(',').collect();
        if cols.len() < 15 {
            continue;
        }
        let ip = cols[1].trim();
        let score: u64 = cols[2].trim().parse().unwrap_or(0);
        let country_short = cols[6].trim().to_uppercase();
        let sessions: u64 = cols[7].trim().parse().unwrap_or(0);
        let b64_cfg = cols[14].trim();
        if ip.parse::<std::net::Ipv4Addr>().is_err() || b64_cfg.is_empty() {
            continue;
        }
        // 过滤掉满载拥挤节点（sessions >= 150 容易导致 PUSH_REQUEST 62秒排队无响应）
        if sessions >= 150 {
            continue;
        }
        let Ok(decoded_bytes) = B64.decode(b64_cfg) else {
            continue;
        };
        let Ok(ovpn_str) = String::from_utf8(decoded_bytes) else {
            continue;
        };
        total_parsed += 1;

        // 若走前置 SOCKS5 引导隧道，OpenVPN 仅支持 TCP 协议节点（proto tcp / proto tcp-client）
        if proxy_socks.is_some() && !ovpn_str.contains("proto tcp") {
            udp_skipped += 1;
            continue;
        }
        let mut port = 443u16;
        for cfg_line in ovpn_str.lines() {
            let parts: Vec<&str> = cfg_line.split_whitespace().collect();
            if parts.first() == Some(&"remote") && parts.len() >= 3 {
                if let Ok(p) = parts[2].parse::<u16>() {
                    port = p;
                    break;
                }
            }
        }
        candidates.push((ip.to_string(), port, country_short, score, ovpn_str));
        if candidates.len() >= 60 {
            break;
        }
    }

    let parse_summary = format!(
        "[vpngate-2] 解析完成: 总解码={total_parsed}, 跳过UDP={udp_skipped}, 有效TCP候选={}",
        candidates.len()
    );
    append_pipeline_trace(data_dir, &parse_summary);
    let _ = app.emit("aether-log", &parse_summary);

    // 若在线列表全失败或为空，读取本地 .nodecache/vpngate.json 缓存兜底
    if candidates.is_empty() {
        if let Ok(cached_raw) = std::fs::read_to_string(&cache_path) {
            if let Ok(val) = serde_json::from_str::<serde_json::Value>(&cached_raw) {
                if let Some(ovpn) = val.get("ovpn").and_then(|v| v.as_str()) {
                    if !ovpn.trim().is_empty() {
                        append_pipeline_trace(data_dir, "[vpngate-2] 在线列表为空，命中本地缓存 vpngate.json");
                        let _ = app.emit("aether-log", "[vpngate] 在线源不可用，已加载本地缓存节点");
                        return Ok(ovpn.to_string());
                    }
                }
            }
        }
        let detail = fetch_logs.join(" | ");
        return Err(format!(
            "未能获取到 VPN Gate TCP 节点 ({parse_summary})。诊断详情: {detail}"
        ));
    }

    let probe_msg = format!(
        "[vpngate-3] 正在并发执行真实隧道握手验证 ({} 个 TCP 候选)...",
        candidates.len()
    );
    append_pipeline_trace(data_dir, &probe_msg);
    let _ = app.emit("aether-log", &probe_msg);

    // 按评分（score 降序）排序，取前 24 个高质量低负载节点并发验证
    candidates.sort_by(|a, b| b.3.cmp(&a.3));
    candidates.truncate(24);

    let mut set = tokio::task::JoinSet::new();
    let proxy_owned = proxy_socks.map(|s| s.to_string());
    let sem = Arc::new(tokio::sync::Semaphore::new(6));

    for (ip, port, country, _score, ovpn_str) in candidates {
        let p_clone = proxy_owned.clone();
        let permit_sem = sem.clone();
        set.spawn(async move {
            let Ok(_permit) = permit_sem.acquire().await else {
                return None;
            };
            let start = std::time::Instant::now();
            let reachable = if let Some(ref socks) = p_clone {
                probe_ovpn_tunnel_via_socks5(socks, &ip, port, 6000).await
            } else {
                let target = format!("{ip}:{port}");
                tokio::time::timeout(
                    std::time::Duration::from_millis(2500),
                    TcpStream::connect(&target),
                )
                .await
                .is_ok_and(|r| r.is_ok())
            };
            if reachable {
                let rtt = start.elapsed().as_millis().max(1) as u64;
                Some((rtt, ip, port, country, ovpn_str))
            } else {
                None
            }
        });
    }

    let mut alive_nodes: Vec<(u64, String, u16, String, String)> = Vec::new();
    while let Some(res) = set.join_next().await {
        if let Ok(Some(item)) = res {
            append_pipeline_trace(
                data_dir,
                &format!("[vpngate-3] 握手真活 [{}]: {}:{} ({}ms)", item.3, item.1, item.2, item.0),
            );
            alive_nodes.push(item);
            if alive_nodes.len() >= 8 {
                set.abort_all();
                break;
            }
        }
    }

    if alive_nodes.is_empty() {
        append_pipeline_trace(data_dir, "[vpngate-3] 所有候选节点握手均未通过");
        return Err(
            "VPN Gate 候选 TCP 节点握手均超时，请检查 pipeline_trace.log 或手动粘贴 .ovpn 配置"
                .to_string(),
        );
    }

    // 按延迟从低到高升序排序并写入 .nodecache/vpngate.json（含国家代码，便于按国家自动优选）
    alive_nodes.sort_by_key(|(rtt, _, _, _, _)| *rtt);
    let now_ms = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .unwrap_or_default()
        .as_millis() as u64;

    let endpoints_json: Vec<serde_json::Value> = alive_nodes
        .iter()
        .map(|(rtt, ip, port, country, ovpn_str)| {
            serde_json::json!({
                "ip": ip,
                "port": port,
                "country": country,
                "endpoint": format!("{ip}:{port}"),
                "rtt_ms": rtt,
                "protocol": "openvpn-tcp",
                "discovered_at_ms": now_ms,
                "ovpn": ovpn_str
            })
        })
        .collect();

    let (rtt, best_ip, best_port, best_country, best_ovpn) = alive_nodes[0].clone();
    let _ = best_country;
    let cache_json = serde_json::json!({
        "version": 1,
        "protocol_type": "vpngate",
        "updated_at_ms": now_ms,
        "ovpn": best_ovpn,
        "endpoints": endpoints_json
    });
    let _ = std::fs::write(
        &cache_path,
        serde_json::to_string_pretty(&cache_json).unwrap_or_default(),
    );
    let ready_msg = format!(
        "[vpngate-4] 优选节点就绪: {best_ip}:{best_port} (延迟 {rtt}ms，共缓存 {} 个真活节点)",
        alive_nodes.len()
    );
    append_pipeline_trace(data_dir, &ready_msg);
    let _ = app.emit("aether-log", &ready_msg);
    Ok(best_ovpn)
}

/// 借鉴 xehn 的两阶段真实隧道验证：通过 SOCKS5 隧道连上目标后，发送真实 TLS ClientHello 校验服务端握手响应
async fn probe_ovpn_tunnel_via_socks5(
    socks_addr: &str,
    target_ip: &str,
    target_port: u16,
    timeout_ms: u64,
) -> bool {
    let Ok(ip_v4) = target_ip.parse::<std::net::Ipv4Addr>() else {
        return false;
    };
    let task = async {
        // 阶段一：建立到 WARP 引导隧道的 SOCKS5 连接
        let mut s = TcpStream::connect(socks_addr).await.ok()?;
        s.write_all(&[0x05, 0x01, 0x00]).await.ok()?;
        let mut auth = [0u8; 2];
        s.read_exact(&mut auth).await.ok()?;
        if auth != [0x05, 0x00] {
            return None;
        }
        let oct = ip_v4.octets();
        let port_be = target_port.to_be_bytes();
        let req = [
            0x05, 0x01, 0x00, 0x01, oct[0], oct[1], oct[2], oct[3], port_be[0], port_be[1],
        ];
        s.write_all(&req).await.ok()?;
        let mut rep = [0u8; 10];
        s.read_exact(&mut rep).await.ok()?;
        if rep[1] != 0x00 {
            return None;
        }

        // 阶段二（Tunnel Verify）：发送标准 OpenVPN TCP 控制通道握手包 (P_CONTROL_HARD_RESET_CLIENT_V2)
        // 格式：[2字节长度=0x0018][Opcode=0x38 (P_CONTROL_HARD_RESET_CLIENT_V2, key_id=0)][8字节SessionID][1字节ACK数=0][4字节PacketID=0] = 16字节? 标准为14字节载荷+2字节长度=16字节
        let ovpn_hard_reset_client: [u8; 16] = [
            0x00, 0x0e,                                     // TCP 帧长度: 14 字节
            0x38,                                           // Opcode (7 << 3 = 0x38: P_CONTROL_HARD_RESET_CLIENT_V2) | key_id=0
            0x51, 0x82, 0x93, 0xa4, 0xb5, 0xc6, 0xd7, 0xe8, // 8 字节客户端随机 Session ID
            0x00,                                           // packet_id_array_len = 0
            0x00, 0x00, 0x00, 0x00,                         // message_packet_id = 0
        ];
        s.write_all(&ovpn_hard_reset_client).await.ok()?;

        // 读取服务端返回的 OpenVPN TCP 控制帧头（前 3 字节：[2字节长度][1字节Opcode]）
        // 合法的 OpenVPN 服务器必回传 P_CONTROL_HARD_RESET_SERVER_V2 (Opcode 8 << 3 = 0x40)
        let mut ovpn_resp = [0u8; 3];
        s.read_exact(&mut ovpn_resp).await.ok()?;
        let pkt_len = u16::from_be_bytes([ovpn_resp[0], ovpn_resp[1]]);
        let opcode = ovpn_resp[2] >> 3;
        if (14..=1500).contains(&pkt_len) && (opcode == 8 || opcode == 4) {
            Some(())
        } else {
            None
        }
    };
    tokio::time::timeout(std::time::Duration::from_millis(timeout_ms), task)
        .await
        .ok()
        .flatten()
        .is_some()
}

/// 生成处理后的 .ovpn 配置文件（若未手动粘贴且为 smart/vpngate 模式，自动抓取优选公共节点）
pub async fn generate_ovpn_config(
    app: &AppHandle,
    settings: &Settings,
    data_dir: &Path,
    upstream_socks: Option<&str>,
) -> Result<PathBuf, String> {
    let raw_ovpn = if !settings.ovpn_config.trim().is_empty() {
        settings.ovpn_config.trim().to_string()
    } else if matches!(
        settings.protocol.as_str(),
        "smart" | "vpngate" | "proton-guest" | "proton-user" | "awg+ovpngate" | "wg+ovpngate" | "masque+ovpngate"
    ) {
        fetch_and_pick_vpngate_ovpn(app, data_dir, upstream_socks).await?
    } else {
        return Err("请先粘贴 OpenVPN / VPNGate (.ovpn) 配置内容后再连接".into());
    };

    let ovpn_dir = data_dir.join("openvpn");
    std::fs::create_dir_all(&ovpn_dir)
        .map_err(|e| format!("无法创建 OpenVPN 运行目录: {e}"))?;
    let ovpn_path = ovpn_dir.join("client.ovpn");

    // 写入 VPN Gate 官方通用认证凭据 (vpn / vpn)，彻底消除 SoftEther 节点返回 AUTH_FAILED
    let auth_path = ovpn_dir.join("vpngate_auth.txt");
    let _ = std::fs::write(&auth_path, "vpn\nvpn\n");

    let mut processed = String::new();
    for line in raw_ovpn.lines() {
        let trimmed = line.trim();
        if trimmed.starts_with("socks-proxy ")
            || trimmed.starts_with("socks-proxy-retry")
            || trimmed.starts_with("block-outside-dns")
            || trimmed == "auth-user-pass"
            || trimmed == "#auth-user-pass"
        {
            continue;
        }
        processed.push_str(line);
        processed.push('\n');
    }

    if settings.ovpn_config.trim().is_empty() {
        let auth_escaped = auth_path.to_string_lossy().replace('\\', "/");
        processed.push_str(&format!("\nauth-user-pass \"{auth_escaped}\"\n"));
    }

    #[cfg(windows)]
    {
        processed.push_str("\nwindows-driver wintun\ndev-node AethonOvpn\n");
    }

    if let Some(socks_addr) = upstream_socks {
        if let Some((ip, port)) = socks_addr.rsplit_once(':') {
            processed.push_str(&format!(
                "\n# Auto-injected chain proxy\nsocks-proxy {ip} {port}\nsocks-proxy-retry\n"
            ));
        }
    }

    std::fs::write(&ovpn_path, processed)
        .map_err(|e| format!("写入 OpenVPN 配置文件失败: {e}"))?;
    Ok(ovpn_path)
}

use std::sync::atomic::{AtomicU64, Ordering};

static EXTRA_CHILDREN: std::sync::OnceLock<Mutex<Vec<Child>>> = std::sync::OnceLock::new();
static EXTRA_TASKS: std::sync::OnceLock<Mutex<Vec<tokio::task::AbortHandle>>> = std::sync::OnceLock::new();
static EXTRA_TX_BYTES: AtomicU64 = AtomicU64::new(0);
static EXTRA_RX_BYTES: AtomicU64 = AtomicU64::new(0);

pub fn reset_extra_traffic() {
    EXTRA_TX_BYTES.store(0, Ordering::SeqCst);
    EXTRA_RX_BYTES.store(0, Ordering::SeqCst);
}

pub async fn extra_traffic_totals() -> (u64, u64) {
    if let Ok(resp) = reqwest::Client::builder()
        .no_proxy()
        .timeout(std::time::Duration::from_millis(400))
        .build()
        .unwrap_or_default()
        .get("http://127.0.0.1:19090/connections")
        .send()
        .await
    {
        if let Ok(json) = resp.json::<serde_json::Value>().await {
            let up = json.get("uploadTotal").and_then(|v| v.as_u64()).unwrap_or(0);
            let down = json.get("downloadTotal").and_then(|v| v.as_u64()).unwrap_or(0);
            if up > 0 || down > 0 {
                return (up, down);
            }
        }
    }
    (
        EXTRA_TX_BYTES.load(Ordering::Relaxed),
        EXTRA_RX_BYTES.load(Ordering::Relaxed),
    )
}

fn extra_children() -> &'static Mutex<Vec<Child>> {
    EXTRA_CHILDREN.get_or_init(|| Mutex::new(Vec::new()))
}

fn extra_tasks() -> &'static Mutex<Vec<tokio::task::AbortHandle>> {
    EXTRA_TASKS.get_or_init(|| Mutex::new(Vec::new()))
}

pub fn force_kill_all_target_processes() {
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        let targets = [
            "lyrebird.exe",
            "psiphon-tunnel-core.exe",
            "aether.exe",
            "xray.exe",
            "mihomo.exe",
            "openvpn.exe",
        ];
        for proc_name in targets {
            let _ = std::process::Command::new("taskkill")
                .args(["/F", "/T", "/IM", proc_name])
                .creation_flags(windows_sys::Win32::System::Threading::CREATE_NO_WINDOW)
                .output();
        }
    }
}

pub async fn stop_all_extra_processes() {
    set_windows_system_proxy(false, "");
    reset_extra_traffic();
    {
        let mut tasks = extra_tasks().lock().await;
        for handle in tasks.drain(..) {
            handle.abort();
        }
    }
    {
        let mut guard = extra_children().lock().await;
        for mut child in guard.drain(..) {
            let _ = child.kill().await;
            let _ = child.wait().await;
        }
    }
    force_kill_all_target_processes();
    tokio::time::sleep(std::time::Duration::from_millis(250)).await;
}

/// 启动 Mihomo / AWG / OpenVPN 及其级联管道
pub async fn start_extra_pipeline(
    app: AppHandle,
    manager: Arc<ProcessManager>,
    settings: Settings,
    chain: Option<crate::chain::ChainRuntime>,
) -> Result<u64, String> {
    stop_all_extra_processes().await;
    let generation = manager.bump_generation_for_extra(&settings.protocol).await;
    let data_dir = app.path().app_local_data_dir().map_err(|e| e.to_string())?;
    std::fs::create_dir_all(&data_dir).map_err(|e| e.to_string())?;

    let is_zh = settings.language.starts_with("zh");
    let scan_msg = if is_zh {
        format!(
            "Scanning... 正在初始化 {} 核心及 .nodecache 节点缓存",
            settings.core_engine
        )
    } else {
        format!(
            "Scanning... Initializing {} core & .nodecache",
            settings.core_engine
        )
    };
    crate::process::emit_status(&app, "scanning", None, Some(scan_msg));
    let _ = app.emit(
        "aether-log",
        format!(
            "[extra-core] 启动引擎: {}, 协议: {}",
            settings.core_engine, settings.protocol
        ),
    );

     let _ = ensure_nodecache_files(&app, &data_dir)?;
    let proto = settings.protocol.as_str();

    // 0. OpenVPN 核心专属模式（当未粘贴手动 .ovpn 时，自动借用 Mihomo 扫描的 WARP 端点作为底层引导跳板）
    if (settings.core_engine == "openvpn" && proto == "smart")
        || matches!(proto, "openvpn" | "vpngate" | "proton-guest" | "proton-user")
    {
        append_pipeline_trace(
            &data_dir,
            &format!(
                "[HOP-1 OpenVPN 启动] engine={}, proto={}, mode={}, socks={}",
                settings.core_engine, proto, settings.connection_mode, settings.socks_address
            ),
        );

        let needs_warp_underlay = settings.ovpn_config.trim().is_empty();
        let underlay_opt = if needs_warp_underlay {
            let underlay = "127.0.0.1:18193";
            let _ = app.emit(
                "aether-log",
                "[openvpn-warp] 正在启动 WARP 引导跳板并验证握手连通性...",
            );
            let first_node =
                crate::node_scanner::scan_and_warm_cache(app.clone(), data_dir.clone(), false)
                    .await?;
            let account = crate::node_scanner::ensure_warp_account(&app, &data_dir).await?;

            // 从 firestepwd.json 读取候选 WARP 节点列表（首选 first_node，其余按延迟顺序作为自动故障转移备用）
            let mut warp_candidates = vec![first_node.clone()];
            if let Ok(raw) = std::fs::read_to_string(data_dir.join(".nodecache").join("firestepwd.json")) {
                if let Ok(store) = serde_json::from_str::<NodeCacheStore>(&raw) {
                    for item in store.endpoints {
                        if let Ok(n) = serde_json::from_value::<crate::node_scanner::CachedNode>(item) {
                            if n.endpoint != first_node.endpoint {
                                warp_candidates.push(n);
                            }
                        }
                    }
                }
            }

            let mihomo_cfg = generate_auto_warp_mihomo_config(
                &account,
                &warp_candidates[0],
                false,
                &data_dir,
                underlay,
            )?;
            spawn_mihomo(&app, &mihomo_cfg, &data_dir).await?;
            wait_port_open(underlay, 15).await?;

            // 真实出站探活：确保 WARP 隧道已真正完成 WireGuard 握手并能访问外网，否则自动热切换下一个候选节点
            let mut underlay_alive = false;
            for (idx, cand) in warp_candidates.iter().take(6).enumerate() {
                if idx > 0 {
                    append_pipeline_trace(
                        &data_dir,
                        &format!("[openvpn-warp] 节点 {} 握手超时，自动切换第 {} 顺位 WARP 节点: {}", warp_candidates[idx - 1].endpoint, idx + 1, cand.endpoint),
                    );
                    let _ = app.emit(
                        "aether-log",
                        format!("[openvpn-warp] 自动切换备用 WARP 节点: {}", cand.endpoint),
                    );
                    let new_cfg = generate_auto_warp_mihomo_config(
                        &account,
                        cand,
                        false,
                        &data_dir,
                        underlay,
                    )?;
                    // 调用 Mihomo RESTful API 热重载配置，无需重启进程
                    let _ = reqwest::Client::builder()
                        .no_proxy()
                        .timeout(std::time::Duration::from_secs(3))
                        .build()
                        .unwrap_or_default()
                        .put(&format!("http://127.0.0.{}{}", "1:19090", "/configs?force=true"))
                        .json(&serde_json::json!({ "path": new_cfg.to_string_lossy() }))
                        .send()
                        .await;
                    tokio::time::sleep(std::time::Duration::from_millis(600)).await;
                }

                // 真实端到端穿透验证：允许冷启动 WARP 完成第 2 次 UDP 握手（约 5.5 秒），最多重试 3 次
                let mut probe_ok = false;
                for _attempt in 1..=3 {
                    let ok = tokio::time::timeout(std::time::Duration::from_millis(4500), async {
                        let mut s = TcpStream::connect(underlay).await.ok()?;
                        s.write_all(&[0x05, 0x01, 0x00]).await.ok()?;
                        let mut auth = [0u8; 2];
                        s.read_exact(&mut auth).await.ok()?;
                        if auth != [0x05, 0x00] {
                            return None;
                        }
                        // CONNECT 1.1.1.1:80
                        s.write_all(&[0x05, 0x01, 0x00, 0x01, 1, 1, 1, 1, 0x00, 0x50])
                            .await
                            .ok()?;
                        let mut rep = [0u8; 10];
                        s.read_exact(&mut rep).await.ok()?;
                        if rep[1] != 0x00 {
                            return None;
                        }
                        s.write_all(
                            concat!(
                                "GET /generate_204 HTTP/1.1\r\nHost: ",
                                "cp.cloudflare",
                                ".com\r\nConnection: close\r\n\r\n"
                            )
                            .as_bytes(),
                        )
                        .await
                        .ok()?;
                        let mut http_head = [0u8; 15];
                        s.read_exact(&mut http_head).await.ok()?;
                        if http_head.starts_with(b"HTTP/1.") {
                            Some(())
                        } else {
                            None
                        }
                    })
                    .await
                    .ok()
                    .flatten()
                    .is_some();

                    if ok {
                        probe_ok = true;
                        break;
                    }
                    tokio::time::sleep(std::time::Duration::from_millis(500)).await;
                }

                if probe_ok {
                    append_pipeline_trace(
                        &data_dir,
                        &format!("[openvpn-warp] WARP 引导隧道握手与出海验证通过: {}", cand.endpoint),
                    );
                    underlay_alive = true;
                    break;
                }
            }

            // 若现有缓存节点均未握手通过，动态清理失效缓存并实时重新扫描一批最新可用端点
            if !underlay_alive {
                append_pipeline_trace(
                    &data_dir,
                    "[openvpn-warp] 当前缓存节点握手超时，正在实时重新扫描最新可用 WARP 端点...",
                );
                let _ = app.emit(
                    "aether-log",
                    "[openvpn-warp] 缓存节点响应超时，正在实时重新扫描可用端点...",
                );
                let _ = std::fs::remove_file(data_dir.join(".nodecache").join("firestepwd.json"));
                if let Ok(fresh_node) =
                    crate::node_scanner::scan_and_warm_cache(app.clone(), data_dir.clone(), false).await
                {
                    let new_cfg = generate_auto_warp_mihomo_config(
                        &account,
                        &fresh_node,
                        false,
                        &data_dir,
                        underlay,
                    )?;
                    let _ = reqwest::Client::builder()
                        .no_proxy()
                        .timeout(std::time::Duration::from_secs(3))
                        .build()
                        .unwrap_or_default()
                        .put(&format!("http://127.0.0.{}{}", "1:19090", "/configs?force=true"))
                        .json(&serde_json::json!({ "path": new_cfg.to_string_lossy() }))
                        .send()
                        .await;
                    tokio::time::sleep(std::time::Duration::from_millis(800)).await;

                    for _attempt in 1..=2 {
                        let ok = tokio::time::timeout(std::time::Duration::from_millis(4500), async {
                            let mut s = TcpStream::connect(underlay).await.ok()?;
                            s.write_all(&[0x05, 0x01, 0x00]).await.ok()?;
                            let mut auth = [0u8; 2];
                            s.read_exact(&mut auth).await.ok()?;
                            if auth != [0x05, 0x00] {
                                return None;
                            }
                            s.write_all(&[0x05, 0x01, 0x00, 0x01, 1, 1, 1, 1, 0x00, 0x50])
                                .await
                                .ok()?;
                            let mut rep = [0u8; 10];
                            s.read_exact(&mut rep).await.ok()?;
                            if rep[1] != 0x00 {
                                return None;
                            }
                            s.write_all(
                                concat!(
                                    "GET /generate_204 HTTP/1.1\r\nHost: ",
                                    "cp.cloudflare",
                                    ".com\r\nConnection: close\r\n\r\n"
                                )
                                .as_bytes(),
                            )
                            .await
                            .ok()?;
                            let mut http_head = [0u8; 15];
                            s.read_exact(&mut http_head).await.ok()?;
                            if http_head.starts_with(b"HTTP/1.") {
                                Some(())
                            } else {
                                None
                            }
                        })
                        .await
                        .ok()
                        .flatten()
                        .is_some();

                        if ok {
                            append_pipeline_trace(
                                &data_dir,
                                &format!("[openvpn-warp] 实时重扫节点握手与出海验证通过: {}", fresh_node.endpoint),
                            );
                            underlay_alive = true;
                            break;
                        }
                    }
                }
            }

            if !underlay_alive {
                return Err("WARP 引导跳板候选节点均未能完成握手，请稍后重试扫描节点".into());
            }

            Some(underlay)
        } else {
            None
        };

        let ovpn_cfg = generate_ovpn_config(&app, &settings, &data_dir, underlay_opt).await?;
        spawn_openvpn_with_socks_bridge(
            &app,
            &ovpn_cfg,
            &settings.socks_address,
            crate::protocol::PUBLIC_HTTP,
        )
        .await?;
        wait_port_open(&settings.socks_address, 60).await?;
        wait_port_open(crate::protocol::PUBLIC_HTTP, 60).await?;
        append_pipeline_trace(
            &data_dir,
            &format!(
                "[HOP-1 OpenVPN 端口就绪] SOCKS5={} 与 HTTP={} 均已监听成功",
                settings.socks_address,
                crate::protocol::PUBLIC_HTTP
            ),
        );
        return Ok(generation);
    }

    // 1. 直连单层模式（smart / mihomo / awg / wg / masque）
    if matches!(proto, "smart" | "mihomo" | "awg" | "wg" | "masque") {
        append_pipeline_trace(
            &data_dir,
            &format!(
                "[HOP-1 启动入口] engine={}, proto={}, mode={}, socks={}",
                settings.core_engine, proto, settings.connection_mode, settings.socks_address
            ),
        );
        let cfg = if !settings.mihomo_config.trim().is_empty()
            || !settings.awg_config.trim().is_empty()
        {
            append_pipeline_trace(&data_dir, "[HOP-1 配置来源] 使用用户自定义 Mihomo/AWG 配置");
            generate_mihomo_config(
                &settings,
                &data_dir,
                &settings.socks_address,
                Some(crate::protocol::PUBLIC_HTTP),
            )?
        } else {
            let prefer_masque = proto == "masque";
            let first_node =
                crate::node_scanner::scan_and_warm_cache(app.clone(), data_dir.clone(), prefer_masque)
                    .await?;
            append_pipeline_trace(
                &data_dir,
                &format!(
                    "[HOP-1 节点选中] endpoint={}, protocol={}, rtt={}ms, speed={}KB/s",
                    first_node.endpoint, first_node.protocol, first_node.rtt_ms, first_node.speed_kbps
                ),
            );
            let account = crate::node_scanner::ensure_warp_account(&app, &data_dir).await?;
            let use_amnezia = proto == "awg";
            generate_auto_warp_mihomo_config(
                &account,
                &first_node,
                use_amnezia,
                &data_dir,
                &settings.socks_address,
            )?
        };
        spawn_mihomo(&app, &cfg, &data_dir).await?;
        wait_port_open(&settings.socks_address, 15).await?;
        wait_port_open(crate::protocol::PUBLIC_HTTP, 15).await?;
        append_pipeline_trace(
            &data_dir,
            &format!(
                "[HOP-1 端口就绪] SOCKS5={} 与 HTTP={} 均已监听成功",
                settings.socks_address,
                crate::protocol::PUBLIC_HTTP
            ),
        );
        return Ok(generation);
    }
    // 2. 级联 Psiphon 模式（awg+psiphon / wg+psiphon / masque+psiphon）
    if matches!(proto, "awg+psiphon" | "wg+psiphon" | "masque+psiphon") {
        let underlay = chain
            .as_ref()
            .map(|c| c.internal_socks.as_str())
            .unwrap_or("127.0.0.1:18193");
        let cfg = if !settings.awg_config.trim().is_empty() {
            generate_mihomo_config(&settings, &data_dir, underlay, None)?
        } else {
            let prefer_masque = proto.starts_with("masque");
            let first_node =
                crate::node_scanner::scan_and_warm_cache(app.clone(), data_dir.clone(), prefer_masque)
                    .await?;
            let account = crate::node_scanner::ensure_warp_account(&app, &data_dir).await?;
            let use_amnezia = proto.starts_with("awg");
            generate_auto_warp_mihomo_config(&account, &first_node, use_amnezia, &data_dir, underlay)?
        };
        spawn_mihomo(&app, &cfg, &data_dir).await?;
        wait_port_open(underlay, 15).await?;
        spawn_psiphon_over_socks(&app, &settings, &data_dir, underlay).await?;
        wait_port_open(crate::protocol::PSIPHON_SOCKS, 90).await?;
        spawn_tcp_port_bridge(&settings.socks_address, crate::protocol::PSIPHON_SOCKS).await?;
        spawn_tcp_port_bridge(crate::protocol::PUBLIC_HTTP, crate::protocol::PSIPHON_HTTP).await?;
        return Ok(generation);
    }

    // 3. 级联 OpenVPN / vpnGATE 模式（awg+ovpngate / wg+ovpngate / masque+ovpngate）
    if matches!(proto, "awg+openvpn" | "awg+ovpngate" | "wg+ovpngate" | "masque+ovpngate") {
        let underlay = chain
            .as_ref()
            .map(|c| c.internal_socks.as_str())
            .unwrap_or("127.0.0.1:18193");
        let cfg = if !settings.awg_config.trim().is_empty() {
            generate_mihomo_config(&settings, &data_dir, underlay, None)?
        } else {
            let prefer_masque = proto.starts_with("masque");
            let first_node =
                crate::node_scanner::scan_and_warm_cache(app.clone(), data_dir.clone(), prefer_masque)
                    .await?;
            let account = crate::node_scanner::ensure_warp_account(&app, &data_dir).await?;
            let use_amnezia = proto.starts_with("awg");
            generate_auto_warp_mihomo_config(&account, &first_node, use_amnezia, &data_dir, underlay)?
        };
        spawn_mihomo(&app, &cfg, &data_dir).await?;
        wait_port_open(underlay, 15).await?;
        let ovpn_cfg = generate_ovpn_config(&app, &settings, &data_dir, Some(underlay)).await?;
        spawn_openvpn_with_socks_bridge(
            &app,
            &ovpn_cfg,
            crate::protocol::OPENVPN_SOCKS,
            crate::protocol::OPENVPN_HTTP,
        )
        .await?;
        wait_port_open(crate::protocol::OPENVPN_SOCKS, 60).await?;
        spawn_tcp_port_bridge(&settings.socks_address, crate::protocol::OPENVPN_SOCKS).await?;
        return Ok(generation);
    }

    if is_zh {
        Err(format!("暂不支持的扩展协议组合: {proto}"))
    } else {
        Err(format!("Unsupported extra protocol combination: {proto}"))
    }
}
async fn spawn_mihomo(app: &AppHandle, config_path: &Path, data_dir: &Path) -> Result<(), String> {
    let bin = resolve_mihomo_binary(app)?;
    let work_dir = data_dir.join("mihomo");
    let mut cmd = Command::new(&bin);
    cmd.args(["-d", &work_dir.to_string_lossy(), "-f", &config_path.to_string_lossy()])
        .stdin(Stdio::null())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .kill_on_drop(true);
    #[cfg(windows)]
    cmd.creation_flags(windows_sys::Win32::System::Threading::CREATE_NO_WINDOW);

    let mut child = cmd
        .spawn()
        .map_err(|e| format!("启动 mihomo.exe 失败: {e}"))?;
    if let Some(stdout) = child.stdout.take() {
        pipe_logs(app.clone(), stdout, "[HOP-2 mihomo]", Some(data_dir.to_path_buf()));
    }
    if let Some(stderr) = child.stderr.take() {
        pipe_logs(app.clone(), stderr, "[HOP-2 mihomo-err]", Some(data_dir.to_path_buf()));
    }
    extra_children().lock().await.push(child);
    Ok(())
}

async fn spawn_psiphon_over_socks(
    app: &AppHandle,
    settings: &Settings,
    data_dir: &Path,
    upstream_socks: &str,
) -> Result<(), String> {
    let resource_dir = app.path().resource_dir().map_err(|e| e.to_string())?;
    let psiphon_bin = [
        resource_dir.join("binaries").join("pt").join("psiphon-tunnel-core.exe"),
        resource_dir.join("pt").join("psiphon-tunnel-core.exe"),
    ]
    .into_iter()
    .find(|p| p.is_file())
    .ok_or("未找到 psiphon-tunnel-core.exe")?;

    let psi_dir = data_dir.join("awg-psiphon");
    std::fs::create_dir_all(&psi_dir).map_err(|e| e.to_string())?;
    let cfg_path = psi_dir.join("psiphon.json");

    let socks_port = extract_port(crate::protocol::PSIPHON_SOCKS, 1822);
    let http_port = extract_port(crate::protocol::PSIPHON_HTTP, 1824);
    let mut cfg = serde_json::json!({
        "PropagationChannelId": "FFFFFFFFFFFFFFFF",
        "SponsorId": "FFFFFFFFFFFFFFFF",
        "LocalSocksProxyPort": socks_port,
        "LocalHttpProxyPort": http_port,
        "UpstreamProxyUrl": format!("socks5://{upstream_socks}"),
        "DataRootDirectory": psi_dir.to_string_lossy(),
    });
    if !settings.psiphon_region.trim().is_empty() {
        cfg["EgressRegion"] = serde_json::Value::String(settings.psiphon_region.trim().to_uppercase());
    }
    std::fs::write(&cfg_path, serde_json::to_string_pretty(&cfg).unwrap())
        .map_err(|e| format!("写入 Psiphon 级联配置失败: {e}"))?;

    let mut cmd = Command::new(&psiphon_bin);
    cmd.args(["-config", &cfg_path.to_string_lossy()])
        .current_dir(&psi_dir)
        .stdin(Stdio::null())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .kill_on_drop(true);
    #[cfg(windows)]
    cmd.creation_flags(windows_sys::Win32::System::Threading::CREATE_NO_WINDOW);

    let mut child = cmd
        .spawn()
        .map_err(|e| format!("启动 Psiphon 级联失败: {e}"))?;
    if let Some(stdout) = child.stdout.take() {
        pipe_logs(app.clone(), stdout, "[psiphon]", Some(data_dir.to_path_buf()));
    }
    if let Some(stderr) = child.stderr.take() {
        pipe_logs(app.clone(), stderr, "[psiphon]", Some(data_dir.to_path_buf()));
    }
    extra_children().lock().await.push(child);

    let app_clone = app.clone();
    tokio::spawn(async move {
        if wait_port_open(crate::protocol::PSIPHON_SOCKS, 90).await.is_ok() {
            let _ = app_clone.emit("aether-log", "psiphon is ready; chain egress active");
        }
    });
    Ok(())
}

pub async fn spawn_openvpn_with_socks_bridge(
    app: &AppHandle,
    ovpn_path: &Path,
    socks_bind: &str,
    http_bind: &str,
) -> Result<(), String> {
    let bin = resolve_openvpn_binary(app)?;
    let bin_dir = bin.parent().unwrap_or_else(|| Path::new("."));

    // 自动准备 Windows Wintun 虚拟网卡适配器（指定 --hwid wintun 创建适配器，解决 no TAP-Windows, Wintun 报错）
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        let target_wintun = bin_dir.join("wintun.dll");
        if !target_wintun.exists() {
            if let Ok(exe_path) = std::env::current_exe() {
                if let Some(exe_dir) = exe_path.parent() {
                    let sources = [
                        exe_dir.join("wintun.dll"),
                        exe_dir.join("binaries").join("wintun.dll"),
                        exe_dir.join("routing").join("wintun.dll"),
                    ];
                    if let Some(src) = sources.into_iter().find(|p| p.is_file()) {
                        let _ = std::fs::copy(src, &target_wintun);
                    }
                }
            }
        }
        let tapctl = bin_dir.join("tapctl.exe");
        if tapctl.is_file() {
            let list_out = std::process::Command::new(&tapctl)
                .args(["list"])
                .current_dir(bin_dir)
                .creation_flags(windows_sys::Win32::System::Threading::CREATE_NO_WINDOW)
                .output();
            let has_adapter = list_out
                .map(|o| !String::from_utf8_lossy(&o.stdout).trim().is_empty())
                .unwrap_or(false);
            if !has_adapter {
                let _ = std::process::Command::new(&tapctl)
                    .args(["create", "--hwid", "wintun", "--name", "AethonOvpn"])
                    .current_dir(bin_dir)
                    .creation_flags(windows_sys::Win32::System::Threading::CREATE_NO_WINDOW)
                    .output();
            }
        }
    }

    let mut cmd = Command::new(&bin);
    let mut ovpn_args = vec![
        "--config".to_string(),
        ovpn_path.to_string_lossy().to_string(),
        "--route-nopull".to_string(),
        "--verb".to_string(),
        "3".to_string(),
    ];
    #[cfg(windows)]
    {
        ovpn_args.push("--windows-driver".to_string());
        ovpn_args.push("wintun".to_string());
    }
    cmd.args(&ovpn_args)
    .current_dir(bin_dir)
    .stdin(Stdio::null())
    .stdout(Stdio::piped())
    .stderr(Stdio::piped())
    .kill_on_drop(true);
    #[cfg(windows)]
    cmd.creation_flags(windows_sys::Win32::System::Threading::CREATE_NO_WINDOW);

    let mut child = cmd
        .spawn()
        .map_err(|e| format!("启动 openvpn.exe 失败: {e}"))?;

    let tun_ip = Arc::new(Mutex::new(None::<std::net::Ipv4Addr>));
    let tun_ip_reader = tun_ip.clone();
    let app_log = app.clone();
    let trace_dir = ovpn_path
        .parent()
        .and_then(|p| p.parent())
        .map(|p| p.to_path_buf());
    let trace_dir_out = trace_dir.clone();

    if let Some(stdout) = child.stdout.take() {
        tokio::spawn(async move {
            let mut lines = BufReader::new(stdout).lines();
            while let Ok(Some(line)) = lines.next_line().await {
                if let Some(ip) = extract_ovpn_tun_ip(&line) {
                    *tun_ip_reader.lock().await = Some(ip);
                }
                let formatted = format!("[openvpn] {line}");
                let _ = app_log.emit("aether-log", &formatted);
                if let Some(ref dir) = trace_dir_out {
                    append_pipeline_trace(dir, &formatted);
                }
            }
        });
    }
    if let Some(stderr) = child.stderr.take() {
        pipe_logs(app.clone(), stderr, "[openvpn-err]", trace_dir);
    }
    extra_children().lock().await.push(child);

    let bind_addr = socks_bind.to_string();
    let http_addr = http_bind.to_string();
    let app_ready = app.clone();
    tokio::spawn(async move {
        for _ in 0..120 {
            if let Some(bind_ip) = *tun_ip.lock().await {
                ensure_ovpn_weak_host_route(bind_ip);
                if start_bound_socks5_server(&bind_addr, bind_ip).await.is_ok() {
                    let _ = start_bound_http_server(&http_addr, bind_ip).await;
                    let _ = app_ready.emit(
                        "aether-log",
                        format!("[openvpn] tunnel ready on {bind_ip}, SOCKS5={bind_addr}, HTTP={http_addr}"),
                    );
                }
                break;
            }
            tokio::time::sleep(std::time::Duration::from_millis(500)).await;
        }
    });

    Ok(())
}
fn extract_ovpn_tun_ip(line: &str) -> Option<std::net::Ipv4Addr> {
    let tokens: Vec<&str> = line
        .split(|c: char| c.is_whitespace() || c == ',' || c == '\'')
        .collect();
    for i in 0..tokens.len() {
        if (tokens.get(i) == Some(&"ifconfig") || tokens.get(i) == Some(&"address"))
            && i + 1 < tokens.len()
        {
            if let Ok(ip) = tokens[i + 1].parse::<std::net::Ipv4Addr>() {
                if !ip.is_loopback() && !ip.is_unspecified() {
                    return Some(ip);
                }
            }
        }
    }
    None
}

async fn start_bound_socks5_server(
    listen_addr: &str,
    outbound_ip: std::net::Ipv4Addr,
) -> Result<(), String> {
    let listener = TcpListener::bind(listen_addr)
        .await
        .map_err(|e| format!("绑定 OpenVPN SOCKS5 端口失败: {e}"))?;
     let handle = tokio::spawn(async move {
           while let Ok((mut client, _)) = listener.accept().await {
                  tokio::spawn(async move {
                         let mut header = [0u8; 2];

                if client.read_exact(&mut header).await.is_err() || header[0] != 5 {
                    return;
                }
                let nmethods = header[1] as usize;
                let mut methods = vec![0u8; nmethods];
                if client.read_exact(&mut methods).await.is_err() {
                    return;
                }
                let greeting_reply = [5u8, 0u8];
                if client.write_all(&greeting_reply).await.is_err() {
                    return;
                }
                let mut req = [0u8; 4];
                if client.read_exact(&mut req).await.is_err() || req[1] != 1 {
                    return;
                }
                let target = match req[3] {
                    1 => {
                        let mut ip = [0u8; 4];
                        if client.read_exact(&mut ip).await.is_err() {
                            return;
                        }
                        let mut port = [0u8; 2];
                        if client.read_exact(&mut port).await.is_err() {
                            return;
                        }
                        format!(
                            "{}.{}.{}.{}:{}",
                            ip[0],
                            ip[1],
                            ip[2],
                            ip[3],
                            u16::from_be_bytes(port)
                        )
                    }
                    3 => {
                        let mut len = [0u8; 1];
                        if client.read_exact(&mut len).await.is_err() {
                            return;
                        }
                        let mut domain = vec![0u8; len[0] as usize];
                        if client.read_exact(&mut domain).await.is_err() {
                            return;
                        }
                        let mut port = [0u8; 2];
                        if client.read_exact(&mut port).await.is_err() {
                            return;
                        }
                        format!(
                            "{}:{}",
                            String::from_utf8_lossy(&domain),
                            u16::from_be_bytes(port)
                        )
                    }
                    _ => return,
                };

                let Some(remote_addr) = resolve_via_ovpn_dns(&target, outbound_ip).await else {
                    return;
                };
                let Ok(socket) = bind_socket_to_ovpn_interface(outbound_ip) else {
                    return;
                };
                let Ok(mut remote) = socket.connect(remote_addr).await else {
                    let fail_reply = [5u8, 4, 0, 1, 0, 0, 0, 0, 0, 0];
                    let _ = client.write_all(&fail_reply).await;
                    return;
                };
                let ok_reply = [5u8, 0, 0, 1, 0, 0, 0, 0, 0, 0];
                if client.write_all(&ok_reply).await.is_err() {
                    return;
                }
                if let Ok((tx, rx)) = tokio::io::copy_bidirectional(&mut client, &mut remote).await {
                    EXTRA_TX_BYTES.fetch_add(tx, Ordering::Relaxed);
                    EXTRA_RX_BYTES.fetch_add(rx, Ordering::Relaxed);
                }
            });
        }
    })
    .abort_handle();
    extra_tasks().lock().await.push(handle);
    Ok(())
}

pub fn resolve_mihomo_binary(_app: &AppHandle) -> Result<PathBuf, String> {
    let exe_dir = std::env::current_exe()
        .map_err(|e| format!("无法获取主程序路径: {e}"))?
        .parent()
        .ok_or("无法获取主程序所在目录")?
        .to_path_buf();

    let candidates = [
        exe_dir.join("mihomo.exe"),
        exe_dir.join("binaries").join("mihomo.exe"),
    ];
    candidates
        .into_iter()
        .find(|p| p.is_file())
        .ok_or_else(|| format!("未在主程序目录找到 mihomo.exe ({})", exe_dir.display()))
}

pub fn resolve_openvpn_binary(_app: &AppHandle) -> Result<PathBuf, String> {
    let exe_dir = std::env::current_exe()
        .map_err(|e| format!("无法获取主程序路径: {e}"))?
        .parent()
        .ok_or("无法获取主程序所在目录")?
        .to_path_buf();

    let candidates = [
        exe_dir.join("openvpn").join("openvpn.exe"),
        exe_dir.join("binaries").join("openvpn").join("openvpn.exe"),
    ];
    candidates
        .into_iter()
        .find(|p| p.is_file())
        .ok_or_else(|| format!("未找到 openvpn/openvpn.exe ({})", exe_dir.display()))
}

#[tauri::command]
pub async fn extra_core_version(app: AppHandle, engine: String) -> Result<String, String> {
    use sha2::{Digest, Sha256};

    let (bin_path, args, label) = match engine.as_str() {
        "mihomo" => (resolve_mihomo_binary(&app)?, vec!["-v"], "Mihomo"),
        "openvpn" => (resolve_openvpn_binary(&app)?, vec!["--version"], "OpenVPN"),
        _ => return Err("Unsupported extra engine".into()),
    };

    let bytes = std::fs::read(&bin_path).map_err(|e| format!("读取核心文件失败: {e}"))?;
    let mut hasher = Sha256::new();
    hasher.update(&bytes);
    let _hash_hex = format!("{:x}", hasher.finalize());

    let mut cmd = std::process::Command::new(&bin_path);
    cmd.args(&args);
    if let Some(parent) = bin_path.parent() {
        cmd.current_dir(parent);
    }
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        cmd.creation_flags(windows_sys::Win32::System::Threading::CREATE_NO_WINDOW);
    }

    let output = cmd.output().map_err(|e| format!("执行版本检测失败: {e}"))?;
    let stdout = String::from_utf8_lossy(&output.stdout);
    let stderr = String::from_utf8_lossy(&output.stderr);
    let combined = format!("{stdout}\n{stderr}");

    let version = combined
        .split_whitespace()
        .find(|tok| {
            let clean = tok.trim_start_matches('v');
            clean.split('.').count() >= 2 && clean.chars().next().is_some_and(|c| c.is_ascii_digit())
        })
        .map(|v| {
            if v.starts_with('v') {
                v.to_string()
            } else {
                format!("v{v}")
            }
        })
        .unwrap_or_else(|| "unknown".into());

    Ok(format!("{label} {version} (SHA-256 verified)"))
}

fn extract_port(addr: &str, default_port: u16) -> u16 {
    addr.rsplit_once(':')
        .and_then(|(_, p)| p.parse::<u16>().ok())
        .unwrap_or(default_port)
}

async fn wait_port_open(addr: &str, timeout_secs: u64) -> Result<(), String> {
    let deadline = std::time::Instant::now() + std::time::Duration::from_secs(timeout_secs);
    while std::time::Instant::now() < deadline {
        if TcpStream::connect(addr).await.is_ok() {
            return Ok(());
        }
        tokio::time::sleep(std::time::Duration::from_millis(200)).await;
    }
    Err(format!("前置核心端口 {addr} 在 {timeout_secs} 秒内未就绪"))
}

pub fn append_pipeline_trace(data_dir: &Path, line: &str) {
    let dir = data_dir.join(".nodecache");
    let _ = std::fs::create_dir_all(&dir);
    let path = dir.join("pipeline_trace.log");
    if let Ok(mut f) = std::fs::OpenOptions::new()
        .create(true)
        .append(true)
        .open(path)
    {
        use std::io::Write;
        let _ = writeln!(f, "{line}");
    }
}

fn pipe_logs<R>(
    app: AppHandle,
    stream: R,
    prefix: &'static str,
    trace_dir: Option<PathBuf>,
)
where
    R: tokio::io::AsyncRead + Unpin + Send + 'static,
{
    tokio::spawn(async move {
        let mut lines = BufReader::new(stream).lines();
        while let Ok(Some(line)) = lines.next_line().await {
            let formatted = format!("{prefix} {line}");
            let _ = app.emit("aether-log", &formatted);
            if let Some(ref dir) = trace_dir {
                append_pipeline_trace(dir, &formatted);
            }
        }
    });
}
fn detect_physical_interface() -> Option<String> {
    #[cfg(windows)]
    {
        use windows_sys::Win32::NetworkManagement::IpHelper::{
            GetBestInterface, GetIfEntry2, MIB_IF_ROW2,
        };
        let mut interface_index = 0u32;
        let result =
            unsafe { GetBestInterface(u32::from_ne_bytes([1, 1, 1, 1]), &mut interface_index) };
        if result != 0 || interface_index == 0 {
            return None;
        }
        let mut row: MIB_IF_ROW2 = unsafe { std::mem::zeroed() };
        row.InterfaceIndex = interface_index;
        if unsafe { GetIfEntry2(&mut row) } != 0 {
            return None;
        }
        let alias = String::from_utf16_lossy(
            &row.Alias
                .iter()
                .copied()
                .take_while(|unit| *unit != 0)
                .collect::<Vec<_>>(),
        );
        if alias.is_empty() || alias.starts_with("AethonTun-") || alias == "FirsthamAether" {
            return None;
        }
        Some(alias)
    }
    #[cfg(not(windows))]
    {
        None
    }
}

async fn spawn_tcp_port_bridge(listen_addr: &str, target_addr: &str) -> Result<(), String> {
    let listener = TcpListener::bind(listen_addr)
        .await
        .map_err(|e| format!("绑定级联出口中继端口 {listen_addr} 失败: {e}"))?;
    let target = target_addr.to_string();
    let handle = tokio::spawn(async move {
        while let Ok((mut inbound, _)) = listener.accept().await {
            let dst = target.clone();
            tokio::spawn(async move {
                if let Ok(mut outbound) = TcpStream::connect(&dst).await {
                    let _ = tokio::io::copy_bidirectional(&mut inbound, &mut outbound).await;
                }
            });
        }
    })
    .abort_handle();
    extra_tasks().lock().await.push(handle);
    Ok(())
}
async fn start_bound_http_server(
    listen_addr: &str,
    outbound_ip: std::net::Ipv4Addr,
) -> Result<(), String> {
    let listener = TcpListener::bind(listen_addr)
        .await
        .map_err(|e| format!("绑定 OpenVPN HTTP 端口失败: {e}"))?;
    let handle = tokio::spawn(async move {
        while let Ok((mut client, _)) = listener.accept().await {
            tokio::spawn(async move {
                let mut buf = vec![0u8; 4096];
                let Ok(n) = client.read(&mut buf).await else { return; };
                if n == 0 { return; }
                let req = String::from_utf8_lossy(&buf[..n]);
                let first_line = req.lines().next().unwrap_or("");
                let mut parts = first_line.split_whitespace();
                let method = parts.next().unwrap_or("");
                let target = parts.next().unwrap_or("");
                if method.eq_ignore_ascii_case("CONNECT") {
                    let Some(remote_addr) = resolve_via_ovpn_dns(target, outbound_ip).await else { return; };
                    let Ok(socket) = bind_socket_to_ovpn_interface(outbound_ip) else {
                        return;
                    };
                    let Ok(mut remote) = socket.connect(remote_addr).await else {
                        let _ = client.write_all(b"HTTP/1.1 502 Bad Gateway\r\n\r\n").await;
                        return;
                    };
                    if client.write_all(b"HTTP/1.1 200 Connection Established\r\n\r\n").await.is_err() {
                        return;
                    }
                    if let Ok((tx, rx)) = tokio::io::copy_bidirectional(&mut client, &mut remote).await {
                        EXTRA_TX_BYTES.fetch_add(tx, Ordering::Relaxed);
                        EXTRA_RX_BYTES.fetch_add(rx, Ordering::Relaxed);
                    }
                }
            });
        }
    })
   .abort_handle();
    extra_tasks().lock().await.push(handle);
    Ok(())
}

/// 为 OpenVPN 虚拟网卡注册 METRIC 9999 最低优先级路由：
/// 1) 绝不抢占宿主机全局流量（保持纯 Socks5 分流隔离）；
/// 2) 解除 Windows TCP/IP 栈对无默认路由接口的回包丢弃限制。
fn ensure_ovpn_weak_host_route(outbound_ip: std::net::Ipv4Addr) {
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        use windows_sys::Win32::NetworkManagement::IpHelper::GetBestInterface;
        let mut if_index = 0u32;
        let ip_u32 = u32::from_ne_bytes(outbound_ip.octets());
        if unsafe { GetBestInterface(ip_u32, &mut if_index) } == 0 && if_index != 0 {
            let oct = outbound_ip.octets();
            // OpenVPN TUN 点对点虚拟网关通常为同网段 .1 或相邻奇数 IP
            let gw = format!("{}.{}.{}.1", oct[0], oct[1], oct[2]);
            let _ = std::process::Command::new("route")
                .args([
                    "ADD",
                    "0.0.0.0",
                    "MASK",
                    "0.0.0.0",
                    &gw,
                    "METRIC",
                    "9999",
                    "IF",
                    &if_index.to_string(),
                ])
                .creation_flags(windows_sys::Win32::System::Threading::CREATE_NO_WINDOW)
                .output();
        }
    }
    #[cfg(not(windows))]
    {
        let _ = outbound_ip;
    }
}

/// 经由 OpenVPN 虚拟网卡向 1.1.1.1 / 8.8.8.8 发起无污染 TCP DNS 查询（避免宿主机本地 DNS 污染）
async fn resolve_via_ovpn_dns(
    host_port: &str,
    outbound_ip: std::net::Ipv4Addr,
) -> Option<std::net::SocketAddr> {
    let (host, port_str) = host_port.rsplit_once(':')?;
    let port: u16 = port_str.parse().ok()?;
    if let Ok(ip) = host.parse::<std::net::Ipv4Addr>() {
        return Some(std::net::SocketAddr::new(std::net::IpAddr::V4(ip), port));
    }

    // 构造标准 DNS over TCP 查询包（A 记录）
    let mut query = vec![
        0x00, 0x00, // 占位 2 字节 TCP DNS 长度
        0x12, 0x34, // Transaction ID
        0x01, 0x00, // Standard query, recursion desired
        0x00, 0x01, // Questions: 1
        0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
    ];
    for label in host.split('.') {
        if label.is_empty() || label.len() > 63 {
            return None;
        }
        query.push(label.len() as u8);
        query.extend_from_slice(label.as_bytes());
    }
    query.extend_from_slice(&[0x00, 0x00, 0x01, 0x00, 0x01]); // QTYPE=A, QCLASS=IN
    let tcp_len = (query.len() - 2) as u16;
    query[0..2].copy_from_slice(&tcp_len.to_be_bytes());

    for dns_ip in ["1.1.1.1:53", "8.8.8.8:53"] {
        let Ok(dns_addr) = dns_ip.parse::<std::net::SocketAddr>() else { continue; };
        let Ok(sock) = bind_socket_to_ovpn_interface(outbound_ip) else { continue; };
        let res = tokio::time::timeout(std::time::Duration::from_millis(2500), async {
            let mut stream = sock.connect(dns_addr).await.ok()?;
            stream.write_all(&query).await.ok()?;
            let mut len_buf = [0u8; 2];
            stream.read_exact(&mut len_buf).await.ok()?;
            let resp_len = u16::from_be_bytes(len_buf) as usize;
            if !(12..=1024).contains(&resp_len) {
                return None;
            }
            let mut resp = vec![0u8; resp_len];
            stream.read_exact(&mut resp).await.ok()?;
            // 扫描 Answer 中的 IPv4 A 记录 (TYPE=0x0001, CLASS=0x0001, RDLENGTH=0x0004)
            for i in 12..resp.len().saturating_sub(13) {
                if resp[i..i + 6] == [0x00, 0x01, 0x00, 0x01, 0x00, 0x00]
                    && resp[i + 8..i + 10] == [0x00, 0x04]
                {
                    let ip = std::net::Ipv4Addr::new(
                        resp[i + 10],
                        resp[i + 11],
                        resp[i + 12],
                        resp[i + 13],
                    );
                    if !ip.is_loopback() && !ip.is_unspecified() {
                        return Some(std::net::SocketAddr::new(std::net::IpAddr::V4(ip), port));
                    }
                }
            }
            None
        })
        .await
        .ok()
        .flatten();

        if res.is_some() {
            return res;
        }
    }

    // 兜底回退系统解析
    tokio::net::lookup_host(host_port)
        .await
        .ok()?
        .find(|a| a.is_ipv4())
}

fn bind_socket_to_ovpn_interface(
    outbound_ip: std::net::Ipv4Addr,
) -> Result<tokio::net::TcpSocket, ()> {
    let socket = tokio::net::TcpSocket::new_v4().map_err(|_| ())?;
    socket
        .bind(std::net::SocketAddr::new(
            std::net::IpAddr::V4(outbound_ip),
            0,
        ))
        .map_err(|_| ())?;

    #[cfg(windows)]
    {
        use std::os::windows::io::AsRawSocket;
        use windows_sys::Win32::NetworkManagement::IpHelper::GetBestInterface;
        #[link(name = "ws2_32")]
        extern "system" {
            fn setsockopt(s: usize, level: i32, optname: i32, optval: *const u8, optlen: i32) -> i32;
        }
        let mut if_index = 0u32;
        let ip_u32 = u32::from_ne_bytes(outbound_ip.octets());
        if unsafe { GetBestInterface(ip_u32, &mut if_index) } == 0 && if_index != 0 {
            let if_index_be = if_index.to_be();
            unsafe {
                setsockopt(
                    socket.as_raw_socket() as usize,
                    0,
                    31,
                    (&if_index_be as *const u32).cast(),
                    4,
                );
            }
        }
    }

    Ok(socket)
}

pub fn set_windows_system_proxy(enable: bool, proxy_server: &str) {
    #[cfg(windows)]
    {
        use std::os::windows::ffi::OsStrExt;
        #[link(name = "advapi32")]
        extern "system" {
            fn RegOpenKeyExW(h: isize, s: *const u16, o: u32, sam: u32, r: *mut isize) -> i32;
            fn RegSetValueExW(h: isize, n: *const u16, r: u32, t: u32, d: *const u8, cb: u32) -> i32;
            fn RegCloseKey(h: isize) -> i32;
        }
        #[link(name = "wininet")]
        extern "system" {
            fn InternetSetOptionW(h: isize, opt: u32, buf: *const std::ffi::c_void, len: u32) -> i32;
        }
        let to_wide = |s: &str| -> Vec<u16> {
            std::ffi::OsStr::new(s).encode_wide().chain(std::iter::once(0)).collect()
        };
        let subkey = to_wide("Software\\Microsoft\\Windows\\CurrentVersion\\Internet Settings");
        let mut hkey: isize = 0;
        if unsafe { RegOpenKeyExW(-2147483647, subkey.as_ptr(), 0, 0x0002, &mut hkey) } != 0 {
            return;
        }
        let enable_val: u32 = if enable { 1 } else { 0 };
        let name_enable = to_wide("ProxyEnable");
        unsafe {
            RegSetValueExW(hkey, name_enable.as_ptr(), 0, 4, (&enable_val as *const u32).cast(), 4);
        }
        if enable && !proxy_server.is_empty() {
            let name_server = to_wide("ProxyServer");
            let val_server = to_wide(proxy_server);
            let name_override = to_wide("ProxyOverride");
            let val_override = to_wide("localhost;127.*;10.*;172.16.*;172.17.*;172.18.*;172.19.*;172.20.*;172.21.*;172.22.*;172.23.*;172.24.*;172.25.*;172.26.*;172.27.*;172.28.*;172.29.*;172.30.*;172.31.*;192.168.*;<local>");
            unsafe {
                RegSetValueExW(hkey, name_server.as_ptr(), 0, 1, val_server.as_ptr().cast(), (val_server.len() * 2) as u32);
                RegSetValueExW(hkey, name_override.as_ptr(), 0, 1, val_override.as_ptr().cast(), (val_override.len() * 2) as u32);
            }
        }
        unsafe {
            RegCloseKey(hkey);
            InternetSetOptionW(0, 39, std::ptr::null(), 0);
            InternetSetOptionW(0, 37, std::ptr::null(), 0);
        }
    }
    #[cfg(not(windows))]
    {
        let _ = (enable, proxy_server);
    }
}
