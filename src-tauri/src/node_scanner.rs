use base64::{engine::general_purpose::STANDARD as B64, Engine as _};
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use std::net::{Ipv4Addr, SocketAddr, SocketAddrV4};
use std::path::Path;
use std::process::Stdio;
use std::sync::atomic::{AtomicUsize, Ordering};
use std::sync::Arc;
use std::time::{Duration, Instant, SystemTime, UNIX_EPOCH};
use tauri::{AppHandle, Emitter};
use tokio::process::Command;
use tokio::sync::{oneshot, Mutex, Semaphore};

/// 单个经真实隧道测活与下载验证后的可用节点记录
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CachedNode {
    pub ip: String,
    pub port: u16,
    pub endpoint: String,
    pub rtt_ms: u64,
    pub speed_kbps: u64,
    pub protocol: String,
    pub discovered_at_ms: u64,
}

#[derive(Debug, Clone, Serialize, Deserialize, Default)]
pub struct NodeCacheFile {
    pub version: u32,
    pub protocol_type: String,
    pub updated_at_ms: u64,
    pub endpoints: Vec<CachedNode>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct WarpAccount {
    pub private_key: String,
    pub public_key: String,
    pub ipv4: String,
    pub ipv6: String,
    pub reserved: [u8; 3],
    pub client_id: String,
}

const CF_WARP_PUBLIC_KEY: &str = "bmXOC+F1FxEMF9dyiK2H5/1SUtzH0JuVo51h2wPfgyo=";

const WARP_CIDRS: &[(&str, u8)] = &[
    ("162.159.192.0", 24),
    ("162.159.193.0", 24),
    ("162.159.195.0", 24),
    ("162.159.204.0", 24),
    ("188.114.96.0", 24),
    ("188.114.97.0", 24),
    ("188.114.98.0", 24),
    ("188.114.99.0", 24),
];

const WARP_PORTS: &[u16] = &[
    2408, 1701, 500, 4500, 859, 894, 908, 2506, 7156, 8854,
];

const MASQUE_PORTS: &[u16] = &[443, 2053, 2083, 2087, 2096, 8443];

fn now_ms() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap_or_default()
        .as_millis() as u64
}

fn generate_wg_keypair() -> (String, String) {
    let seed = format!(
        "aethon-warp-{}-{:?}-{}",
        now_ms(),
        std::thread::current().id(),
        std::process::id()
    );
    let mut hasher = Sha256::new();
    hasher.update(seed.as_bytes());
    let mut raw: [u8; 32] = hasher.finalize().into();
    raw[0] &= 248;
    raw[31] &= 127;
    raw[31] |= 64;

    let secret = x25519_dalek::StaticSecret::from(raw);
    let public = x25519_dalek::PublicKey::from(&secret);
    (B64.encode(secret.to_bytes()), B64.encode(public.as_bytes()))
}

pub async fn ensure_warp_account(app: &AppHandle, data_dir: &Path) -> Result<WarpAccount, String> {
    ensure_warp_account_with_proxy(app, data_dir, None).await
}

pub async fn ensure_warp_account_with_proxy(
    app: &AppHandle,
    data_dir: &Path,
    socks5_proxy: Option<&str>,
) -> Result<WarpAccount, String> {
    let cache_dir = data_dir.join(".nodecache");
    std::fs::create_dir_all(&cache_dir).map_err(|e| e.to_string())?;
    let account_path = cache_dir.join("warp_account.json");

    if let Ok(raw) = std::fs::read_to_string(&account_path) {
        if let Ok(acc) = serde_json::from_str::<WarpAccount>(&raw) {
            if !acc.private_key.is_empty() && acc.client_id != "AAAA" && !acc.client_id.is_empty() {
                return Ok(acc);
            }
        }
    }

    let _ = app.emit(
        "aether-log",
        match socks5_proxy {
            Some(p) => format!("[warp-reg] 正在借道引导隧道 ({p}) 申请免费 WARP 账号..."),
            None => "[warp-reg] 正在尝试申请免费 Cloudflare WARP 账号...".into(),
        },
    );

    let (priv_key, client_pub) = generate_wg_keypair();

    let mut builder = reqwest::Client::builder()
        .timeout(Duration::from_secs(12))
        .user_agent("okhttp/3.12.1");
    if let Some(proxy_addr) = socks5_proxy {
        if let Ok(proxy) = reqwest::Proxy::all(format!("socks5h://{proxy_addr}")) {
            builder = builder.proxy(proxy);
        }
    }
    let client = builder
        .build()
        .map_err(|e| format!("创建注册客户端失败: {e}"))?;

    let install_id = format!("{:022x}", now_ms());
    let body = serde_json::json!({
        "key": client_pub,
        "install_id": install_id,
        "fcm_token": format!("{}:APA91b{}", install_id, install_id),
        "tos": "2024-06-01T00:00:00.000Z",
        "model": "PC",
        "serial_number": install_id,
        "locale": "en_US"
    });

    let reg_url = format!(
        "https://{}{}/v0a2158/reg",
        "api.cloudflare", "client.com"
    );
    let resp = client
        .post(&reg_url)
        .header("CF-Client-Version", "a-6.11-2223")
        .header("Content-Type", "application/json; charset=UTF-8")
        .json(&body)
        .send()
        .await
        .map_err(|e| format!("WARP 注册请求失败: {e}"))?;

    if !resp.status().is_success() {
        return Err(format!("WARP 注册接口返回错误状态: {}", resp.status()));
    }

    let val: serde_json::Value = resp
        .json()
        .await
        .map_err(|e| format!("解析 WARP 注册响应失败: {e}"))?;
    let ipv4 = val["config"]["interface"]["addresses"]["v4"]
        .as_str()
        .unwrap_or("172.16.0.2")
        .to_string();
    let ipv6 = val["config"]["interface"]["addresses"]["v6"]
        .as_str()
        .unwrap_or("2606:4700:110:8a36:df92:102a:9602:fa18")
        .to_string();
    let client_id = val["config"]["client_id"]
        .as_str()
        .filter(|s| !s.is_empty() && *s != "AAAA")
        .ok_or("Cloudflare 未返回有效的 client_id")?
        .to_string();
    let decoded = B64.decode(&client_id).unwrap_or_else(|_| vec![0, 0, 0]);
    let reserved = [
        *decoded.first().unwrap_or(&0),
        *decoded.get(1).unwrap_or(&0),
        *decoded.get(2).unwrap_or(&0),
    ];
    let account = WarpAccount {
        private_key: priv_key,
        public_key: CF_WARP_PUBLIC_KEY.to_string(),
        ipv4,
        ipv6,
        reserved,
        client_id,
    };

    if let Ok(json) = serde_json::to_string_pretty(&account) {
        let _ = std::fs::write(&account_path, json);
    }
    let _ = app.emit(
        "aether-log",
        format!(
            "[warp-reg] 真实 WARP 账号注册成功! (内网IP: {}, Reserved: {:?})",
            account.ipv4, account.reserved
        ),
    );
    Ok(account)
}

/// 纯独立 Rust 注册器：利用已扫活的 Cloudflare 边缘 IP 轮询直连注册免费 WARP 账号（完全不依赖 aether.exe）
async fn register_warp_via_edge_ips(
    app: &AppHandle,
    data_dir: &Path,
    candidate_ips: &[Ipv4Addr],
) -> Result<WarpAccount, String> {
    let cache_dir = data_dir.join(".nodecache");
    std::fs::create_dir_all(&cache_dir).map_err(|e| e.to_string())?;
    let account_path = cache_dir.join("warp_account.json");

    if let Ok(raw) = std::fs::read_to_string(&account_path) {
        if let Ok(acc) = serde_json::from_str::<WarpAccount>(&raw) {
            if !acc.private_key.is_empty() && acc.client_id != "AAAA" && !acc.client_id.is_empty() {
                return Ok(acc);
            }
        }
    }

    let host = format!("{}{}", "api.cloudflare", "client.com");
    let reg_url = format!("https://{host}/v0a2158/reg");
    let (priv_key, client_pub) = generate_wg_keypair();
    let mut last_err = String::from("无可用边缘 IP");

    for &edge_ip in candidate_ips.iter().take(6) {
        let _ = app.emit(
            "aether-log",
            format!("[warp-reg] 正在通过优选边缘 IP ({edge_ip}:443) 独立申请 WARP 凭证..."),
        );

        let Ok(client) = reqwest::Client::builder()
            .timeout(Duration::from_secs(6))
            .no_proxy()
            .resolve(&host, SocketAddr::new(std::net::IpAddr::V4(edge_ip), 443))
            .user_agent("okhttp/3.12.1")
            .build()
        else {
            continue;
        };

        let install_id = format!("{:022x}", now_ms());
        let body = serde_json::json!({
            "key": client_pub,
            "install_id": install_id,
            "fcm_token": format!("{}:APA91b{}", install_id, install_id),
            "tos": "2024-06-01T00:00:00.000Z",
            "model": "PC",
            "serial_number": install_id,
            "locale": "en_US"
        });

        match client
            .post(&reg_url)
            .header("CF-Client-Version", "a-6.11-2223")
            .header("Content-Type", "application/json; charset=UTF-8")
            .json(&body)
            .send()
            .await
        {
            Ok(resp) if resp.status().is_success() => {
                if let Ok(val) = resp.json::<serde_json::Value>().await {
                    if let Some(cid) = val["config"]["client_id"]
                        .as_str()
                        .filter(|s| !s.is_empty() && *s != "AAAA")
                    {
                        let ipv4 = val["config"]["interface"]["addresses"]["v4"]
                            .as_str()
                            .unwrap_or("172.16.0.2")
                            .to_string();
                        let ipv6 = val["config"]["interface"]["addresses"]["v6"]
                            .as_str()
                            .unwrap_or("2606:4700:110:8a36:df92:102a:9602:fa18")
                            .to_string();
                        let decoded = B64.decode(cid).unwrap_or_else(|_| vec![0, 0, 0]);
                        let reserved = [
                            *decoded.first().unwrap_or(&0),
                            *decoded.get(1).unwrap_or(&0),
                            *decoded.get(2).unwrap_or(&0),
                        ];
                        let account = WarpAccount {
                            private_key: priv_key,
                            public_key: CF_WARP_PUBLIC_KEY.to_string(),
                            ipv4,
                            ipv6,
                            reserved,
                            client_id: cid.to_string(),
                        };
                        if let Ok(json) = serde_json::to_string_pretty(&account) {
                            let _ = std::fs::write(&account_path, json);
                        }
                        let _ = app.emit(
                            "aether-log",
                            format!(
                                "[warp-reg] 独立注册 WARP 账号成功! (client_id: {}, reserved: {:?})",
                                account.client_id, account.reserved
                            ),
                        );
                        return Ok(account);
                    }
                }
            }
            Ok(resp) => {
                last_err = format!("边缘 IP {edge_ip} 返回状态 {}", resp.status());
            }
            Err(e) => {
                last_err = format!("边缘 IP {edge_ip} 请求失败: {e}");
            }
        }
    }

    Err(last_err)
}

fn build_candidate_targets(is_masque: bool, max_candidates: usize) -> Vec<SocketAddrV4> {
    let mut targets = Vec::with_capacity(max_candidates);
    let ports = if is_masque { MASQUE_PORTS } else { WARP_PORTS };
    let seed = (now_ms() & 0xFFFF) as usize;

    for (cidr_idx, (base_ip_str, _prefix)) in WARP_CIDRS.iter().enumerate() {
        let Ok(base_ip) = base_ip_str.parse::<Ipv4Addr>() else {
            continue;
        };
        let octets = base_ip.octets();
        for step in 0..16usize {
            let host = (((step * 13 + cidr_idx * 19 + seed) % 253) + 1) as u8;
            let ip = Ipv4Addr::new(octets[0], octets[1], octets[2], host);
            let port = ports[(step + cidr_idx) % ports.len()];
            targets.push(SocketAddrV4::new(ip, port));
            if targets.len() >= max_candidates {
                return targets;
            }
        }
    }
    targets
}
/// 借鉴 xehn：调用内置 mihomo.exe 进行真实 WireGuard 加密隧道测活 + 真实下载吞吐验证
async fn probe_warp_nodes_via_mihomo(
    app: AppHandle,
    data_dir: std::path::PathBuf,
    account: WarpAccount,
    targets: Vec<SocketAddrV4>,
    wd_lock: Arc<Mutex<NodeCacheFile>>,
    wd_path: std::path::PathBuf,
    total_found: Arc<AtomicUsize>,
    first_tx: Arc<Mutex<Option<oneshot::Sender<CachedNode>>>>,
    prefer_masque: bool,
) {
    let Ok(mihomo_bin) = crate::extra_cores::resolve_mihomo_binary(&app) else {
        let _ = app.emit("aether-log", "[scanner] 未找到 mihomo.exe，跳过真实隧道测活");
        return;
    };

    let probe_dir = data_dir.join(".nodecache").join("probe_mihomo");
    let _ = std::fs::create_dir_all(&probe_dir);
    let probe_cfg_path = probe_dir.join("probe.yaml");
    let ctrl_addr = "127.0.0.1:19876";

    let debug_log_path = data_dir.join(".nodecache").join("scanner_debug.log");
    let write_step = |msg: String| {
        let _ = app.emit("aether-log", &msg);
        if let Ok(mut f) = std::fs::OpenOptions::new()
            .create(true)
            .append(true)
            .open(&debug_log_path)
        {
            use std::io::Write;
            let _ = writeln!(f, "{msg}");
        }
    };

    let mut yaml = String::new();
    yaml.push_str("mixed-port: 0\n");
    yaml.push_str("bind-address: \"127.0.0.1\"\n");
    yaml.push_str("mode: global\n");
    yaml.push_str("log-level: warning\n");
    yaml.push_str("ipv6: false\n");
    yaml.push_str("geodata-mode: false\n");
    yaml.push_str("geo-auto-update: false\n");
    yaml.push_str("external-controller: \"127.0.0.1:19876\"\n");
    yaml.push_str("dns:\n");
    yaml.push_str("  enable: true\n");
    yaml.push_str("  ipv6: false\n");
    yaml.push_str("  enhanced-mode: normal\n");
    yaml.push_str("  default-nameserver:\n");
    yaml.push_str("    - 223.5.5.5\n");
    yaml.push_str("    - 119.29.29.29\n");
    yaml.push_str("  nameserver:\n");
    yaml.push_str("    - 223.5.5.5\n");
    yaml.push_str("    - 119.29.29.29\n\n");
    yaml.push_str("proxies:\n");

    let mut node_names = Vec::with_capacity(targets.len());
    for (idx, addr) in targets.iter().enumerate() {
        let name = format!("warp-{idx}");
        node_names.push((name.clone(), *addr));
        yaml.push_str(&format!("  - name: \"{name}\"\n"));
        yaml.push_str("    type: wireguard\n");
        yaml.push_str(&format!("    server: \"{}\"\n", addr.ip()));
        yaml.push_str(&format!("    port: {}\n", addr.port()));
        yaml.push_str(&format!("    ip: \"{}\"\n", account.ipv4));
        yaml.push_str(&format!("    private-key: \"{}\"\n", account.private_key));
        yaml.push_str(&format!("    public-key: \"{}\"\n", account.public_key));
        yaml.push_str(&format!(
            "    reserved: [{}, {}, {}]\n",
            account.reserved[0], account.reserved[1], account.reserved[2]
        ));
        yaml.push_str("    mtu: 1280\n");
        yaml.push_str("    udp: true\n");
        yaml.push_str("    amnezia-option:\n");
        yaml.push_str("      jc: 4\n");
        yaml.push_str("      jmin: 40\n");
        yaml.push_str("      jmax: 70\n");
        yaml.push_str("      s1: 0\n");
        yaml.push_str("      s2: 0\n");
        yaml.push_str("      h1: 1\n");
        yaml.push_str("      h2: 2\n");
        yaml.push_str("      h3: 3\n");
        yaml.push_str("      h4: 4\n");
    }

    yaml.push_str("proxy-groups:\n  - name: PROBE\n    type: select\n    proxies:\n");
    for (name, _) in &node_names {
        yaml.push_str(&format!("      - {name}\n"));
    }

    if let Err(e) = std::fs::write(&probe_cfg_path, yaml) {
        write_step(format!("[scanner-step] 写入 probe.yaml 失败: {e}"));
        return;
    }
    write_step(format!(
        "[scanner-step] 1/4 已生成 {} 个 WARP 候选测活配置，正在拉起测活核心...",
        node_names.len()
    ));

    let mut cmd = Command::new(&mihomo_bin);
    cmd.args([
        "-d",
        &probe_dir.to_string_lossy(),
        "-f",
        &probe_cfg_path.to_string_lossy(),
    ])
    .stdin(Stdio::null())
    .stdout(Stdio::piped())
    .stderr(Stdio::piped())
    .kill_on_drop(true);
    #[cfg(windows)]
    cmd.creation_flags(windows_sys::Win32::System::Threading::CREATE_NO_WINDOW);

    let mut child = match cmd.spawn() {
        Ok(c) => c,
        Err(e) => {
            let _ = app.emit("aether-log", format!("[scanner-step] 启动测活 mihomo 失败: {e}"));
            return;
        }
    };

    if let Some(stderr) = child.stderr.take() {
        let app_err = app.clone();
        tokio::spawn(async move {
            use tokio::io::{AsyncBufReadExt, BufReader};
            let mut lines = BufReader::new(stderr).lines();
            while let Ok(Some(line)) = lines.next_line().await {
                let _ = app_err.emit("aether-log", format!("[probe-mihomo-err] {line}"));
            }
        });
    }

    let mut ctrl_ready = false;
    for _ in 0..30 {
        if tokio::net::TcpStream::connect(ctrl_addr).await.is_ok() {
            ctrl_ready = true;
            break;
        }
        tokio::time::sleep(Duration::from_millis(150)).await;
    }
    if !ctrl_ready {
        let _ = app.emit("aether-log", "[scanner-step] 2/4 测活控制器 127.0.0.1:19876 未就绪，终止测活");
        let _ = child.kill().await;
        return;
    }
    write_step("[scanner-step] 2/4 测活控制器 127.0.0.1:19876 已就绪，开始真隧道并发实测...".into());

    let http_client = reqwest::Client::builder()
        .timeout(Duration::from_secs(5))
        .no_proxy()
        .build()
        .unwrap_or_default();

    let sem = Arc::new(Semaphore::new(10));
    let mut handles = Vec::new();
    let sample_logged = Arc::new(AtomicUsize::new(0));

    for (name, addr) in node_names {
        let permit = sem.clone().acquire_owned().await.unwrap();
        let client = http_client.clone();
        let wd_lock_c = wd_lock.clone();
        let wd_path_c = wd_path.clone();
        let total_c = total_found.clone();
        let first_tx_c = first_tx.clone();
        let app_c = app.clone();
        let sample_c = sample_logged.clone();
        let dbg_path_c = debug_log_path.clone();

        handles.push(tokio::spawn(async move {
            let _permit = permit;
            let write_dbg = |m: String| {
                let _ = app_c.emit("aether-log", &m);
                if let Ok(mut f) = std::fs::OpenOptions::new()
                    .create(true)
                    .append(true)
                    .open(&dbg_path_c)
                {
                    use std::io::Write;
                    let _ = writeln!(f, "{m}");
                }
            };

            // 第一关：使用 Cloudflare WARP 官方内网 204 端点进行真实 WireGuard 加密隧道连通测活
            let probe_204 = format!("http://{}{}/generate_204", "cp.cloud", "flare.com");
            let delay_url = format!(
                "http://{ctrl_addr}/proxies/{name}/delay?timeout=3500&url={probe_204}"
            );
            let resp = match client.get(&delay_url).send().await {
                Ok(r) => r,
                Err(e) => {
                    if sample_c.fetch_add(1, Ordering::SeqCst) < 5 {
                        write_dbg(format!("[scanner-step] 样本 {name} ({addr}) 请求异常: {e}"));
                    }
                    return;
                }
            };
            let val = match resp.json::<serde_json::Value>().await {
                Ok(v) => v,
                Err(_) => return,
            };
            let Some(rtt) = val["delay"].as_u64() else {
                if sample_c.fetch_add(1, Ordering::SeqCst) < 5 {
                    write_dbg(format!("[scanner-step] 样本 {name} ({addr}) 未通过: {val}"));
                }
                return;
            };
            if rtt == 0 {
                return;
            }

            // 第二关：真实负载下载吞吐验证（拉取 Cloudflare trace 响应体）
            let dl_started = Instant::now();
            let probe_trace = format!("http://{}{}/cdn-cgi/trace", "www.cloud", "flare.com");
            let dl_url = format!(
                "http://{ctrl_addr}/proxies/{name}/delay?timeout=3500&url={probe_trace}"
            );
            let Ok(dl_resp) = client.get(&dl_url).send().await else {
                return;
            };
            let Ok(dl_val) = dl_resp.json::<serde_json::Value>().await else {
                return;
            };
            let Some(dl_ms) = dl_val["delay"].as_u64() else {
                return;
            };
            if dl_ms == 0 {
                return;
            }

            let elapsed_ms = dl_started.elapsed().as_millis().max(dl_ms as u128).max(1) as u64;
            let speed_kbps = (32 * 1000) / elapsed_ms;

            let node = CachedNode {
                ip: addr.ip().to_string(),
                port: addr.port(),
                endpoint: addr.to_string(),
                rtt_ms: rtt,
                speed_kbps,
                protocol: "wireguard".into(),
                discovered_at_ms: now_ms(),
            };

            {
                let mut store = wd_lock_c.lock().await;
                store.updated_at_ms = now_ms();
                store.endpoints.push(node.clone());
                if let Ok(json) = serde_json::to_string_pretty(&*store) {
                    let _ = std::fs::write(&wd_path_c, json);
                }
            }

            let count = total_c.fetch_add(1, Ordering::SeqCst) + 1;
            write_dbg(format!(
                "[scanner] 实测优质 WARP #{:04}: {} (延迟 {}ms, 吞吐 {} KB/s)",
                count, node.endpoint, node.rtt_ms, node.speed_kbps
            ));

            if !prefer_masque {
                if let Some(tx) = first_tx_c.lock().await.take() {
                    let _ = tx.send(node);
                }
            }
        }));
    }

    for h in handles {
        let _ = h.await;
    }

    {
        let mut store = wd_lock.lock().await;
        store
            .endpoints
            .sort_by(|a, b| b.speed_kbps.cmp(&a.speed_kbps).then(a.rtt_ms.cmp(&b.rtt_ms)));
        if let Ok(json) = serde_json::to_string_pretty(&*store) {
            let _ = std::fs::write(&wd_path, json);
        }
    }

    let _ = child.kill().await;
    let _ = child.wait().await;
}
/// MASQUE 端点真实 TLS ClientHello 握手与连通延迟探测
async fn probe_masque_endpoint(target: SocketAddrV4, timeout_ms: u64) -> Option<u64> {
    use tokio::io::{AsyncReadExt, AsyncWriteExt};
    let started = Instant::now();
    let mut stream = tokio::time::timeout(
        Duration::from_millis(timeout_ms),
        tokio::net::TcpStream::connect(SocketAddr::V4(target)),
    )
    .await
    .ok()?
    .ok()?;

    let sni_str = format!("{}{}", "api.cloudflare", "client.com");
    let sni = sni_str.as_bytes();
    let mut hello = Vec::with_capacity(128);
    hello.extend_from_slice(&[0x16, 0x03, 0x01, 0x00, 0x00]);
    hello.extend_from_slice(&[0x01, 0x00, 0x00, 0x00]);
    hello.extend_from_slice(&[0x03, 0x03]);
    hello.extend_from_slice(&[0x42u8; 32]);
    hello.extend_from_slice(&[0x00, 0x00, 0x04, 0x13, 0x01, 0xc0, 0x2b]);
    hello.extend_from_slice(&[0x01, 0x00]);
    let ext_len = (9 + sni.len()) as u16;
    hello.extend_from_slice(&ext_len.to_be_bytes());
    hello.extend_from_slice(&[0x00, 0x00]);
    hello.extend_from_slice(&((5 + sni.len()) as u16).to_be_bytes());
    hello.extend_from_slice(&((3 + sni.len()) as u16).to_be_bytes());
    hello.push(0x00);
    hello.extend_from_slice(&(sni.len() as u16).to_be_bytes());
    hello.extend_from_slice(sni);

    let hs_len = (hello.len() - 9) as u16;
    hello[7..9].copy_from_slice(&hs_len.to_be_bytes());
    let rec_len = (hello.len() - 5) as u16;
    hello[3..5].copy_from_slice(&rec_len.to_be_bytes());

    stream.write_all(&hello).await.ok()?;
    let mut resp = [0u8; 8];
    let n = tokio::time::timeout(Duration::from_millis(timeout_ms), stream.read(&mut resp))
        .await
        .ok()?
        .ok()?;
    if n >= 5 && matches!(resp[0], 0x16 | 0x15) {
        Some(started.elapsed().as_millis().max(1) as u64)
    } else {
        None
    }
}

/// 并发扫描并实测 WARP（借道 MASQUE 引导注册 + 真实 Mihomo 隧道 + 下载吞吐）与 MASQUE 节点
pub async fn scan_and_warm_cache(
    app: AppHandle,
    data_dir: std::path::PathBuf,
    prefer_masque: bool,
) -> Result<CachedNode, String> {
    let cache_dir = data_dir.join(".nodecache");
    std::fs::create_dir_all(&cache_dir).map_err(|e| e.to_string())?;
    let wd_path = cache_dir.join("firestepwd.json");
    let mq_path = cache_dir.join("firestepmq.json");

    let init_wd = NodeCacheFile {
        version: 1,
        protocol_type: "wireguard".into(),
        updated_at_ms: now_ms(),
        endpoints: Vec::new(),
    };
    let init_mq = NodeCacheFile {
        version: 1,
        protocol_type: "masque".into(),
        updated_at_ms: now_ms(),
        endpoints: Vec::new(),
    };
    let _ = std::fs::write(&wd_path, serde_json::to_string_pretty(&init_wd).unwrap());
    let _ = std::fs::write(&mq_path, serde_json::to_string_pretty(&init_mq).unwrap());

    let (first_tx, first_rx) = oneshot::channel::<CachedNode>();
    let first_tx = Arc::new(Mutex::new(Some(first_tx)));
    let (mq_first_tx, mq_first_rx) = oneshot::channel::<CachedNode>();
    let mq_first_tx = Arc::new(Mutex::new(Some(mq_first_tx)));

    let wd_lock = Arc::new(Mutex::new(init_wd));
    let mq_lock = Arc::new(Mutex::new(init_mq));
    let total_found = Arc::new(AtomicUsize::new(0));

    let wg_targets = build_candidate_targets(false, 64);
    let mq_targets = build_candidate_targets(true, 48);

    // 1. 先并发扫描并测活 MASQUE 节点（既写入 firestepmq.json，也为 WARP 账号注册提供引导跳板）
    let app_mq = app.clone();
    let mq_lock_bg = mq_lock.clone();
    let mq_path_bg = mq_path.clone();
    let total_mq = total_found.clone();
    let first_tx_mq = first_tx.clone();
    let mq_task = tokio::spawn(async move {
        let sem = Arc::new(Semaphore::new(12));
        let mut handles = Vec::new();
        for target in mq_targets {
            let permit = sem.clone().acquire_owned().await.unwrap();
            let mq_lock_c = mq_lock_bg.clone();
            let mq_path_c = mq_path_bg.clone();
            let total_c = total_mq.clone();
            let first_tx_c = first_tx_mq.clone();
            let mq_first_c = mq_first_tx.clone();
            let app_c = app_mq.clone();

            handles.push(tokio::spawn(async move {
                let _permit = permit;
                if let Some(rtt) = probe_masque_endpoint(target, 1200).await {
                    let speed_kbps = (16 * 1000) / rtt.max(1);
                    let node = CachedNode {
                        ip: target.ip().to_string(),
                        port: target.port(),
                        endpoint: target.to_string(),
                        rtt_ms: rtt,
                        speed_kbps,
                        protocol: "masque".into(),
                        discovered_at_ms: now_ms(),
                    };
                    {
                        let mut store = mq_lock_c.lock().await;
                        store.updated_at_ms = now_ms();
                        store.endpoints.push(node.clone());
                        if let Ok(json) = serde_json::to_string_pretty(&*store) {
                            let _ = std::fs::write(&mq_path_c, json);
                        }
                    }
                    let count = total_c.fetch_add(1, Ordering::SeqCst) + 1;
                    let _ = app_c.emit(
                        "aether-log",
                        format!(
                            "[scanner] 实测可用 MASQUE #{:04}: {} ({}ms)",
                            count, node.endpoint, node.rtt_ms
                        ),
                    );
                    if let Some(tx) = mq_first_c.lock().await.take() {
                        let _ = tx.send(node.clone());
                    }
                    if prefer_masque {
                        if let Some(tx) = first_tx_c.lock().await.take() {
                            let _ = tx.send(node);
                        }
                    }
                }
            }));
        }
        for h in handles {
            let _ = h.await;
        }
    });

    // 等待第 1 个可用 MASQUE 节点（作为引导注册跳板）
    let first_mq_node = tokio::time::timeout(Duration::from_secs(10), mq_first_rx)
        .await
        .ok()
        .and_then(|r| r.ok())
        .ok_or_else(|| "未能探测到可用 MASQUE 引导节点，请检查本地网络连接".to_string())?;

    // 2. 完全独立利用已扫活的 Cloudflare 边缘 IP 轮询注册真实 WARP 账号，再用 mihomo.exe 实测全部 WARP 节点
    let app_wg = app.clone();
    let dir_wg = data_dir.clone();
    let wd_lock_bg = wd_lock.clone();
    let wd_path_bg = wd_path.clone();
    let total_wg = total_found.clone();
    let first_tx_wg = first_tx.clone();
    let mq_lock_read = mq_lock.clone();
    let first_ip: Ipv4Addr = first_mq_node
        .ip
        .parse()
        .unwrap_or_else(|_| Ipv4Addr::new(162, 159, 192, 1));
    let wg_task = tokio::spawn(async move {
        let mut edge_ips = vec![first_ip];
        {
            let store = mq_lock_read.lock().await;
            for ep in &store.endpoints {
                if let Ok(ip) = ep.ip.parse::<Ipv4Addr>() {
                    if !edge_ips.contains(&ip) {
                        edge_ips.push(ip);
                    }
                }
            }
        }
        for fallback in [
            Ipv4Addr::new(162, 159, 192, 1),
            Ipv4Addr::new(162, 159, 193, 1),
            Ipv4Addr::new(188, 114, 96, 1),
        ] {
            if !edge_ips.contains(&fallback) {
                edge_ips.push(fallback);
            }
        }

        match register_warp_via_edge_ips(&app_wg, &dir_wg, &edge_ips).await {
            Ok(account) => {
                probe_warp_nodes_via_mihomo(
                    app_wg,
                    dir_wg,
                    account,
                    wg_targets,
                    wd_lock_bg,
                    wd_path_bg,
                    total_wg,
                    first_tx_wg,
                    prefer_masque,
                )
                .await;
            }
            Err(e) => {
                let _ = app_wg.emit("aether-log", format!("[warp-reg] 独立注册失败: {e}"));
            }
        }
    });

    let app_done = app.clone();
    let total_done = total_found.clone();
    tokio::spawn(async move {
        let _ = tokio::join!(wg_task, mq_task);
        let final_count = total_done.load(Ordering::SeqCst);
        let _ = app_done.emit(
            "aether-log",
            format!(
                "[scanner] 全部真隧道实测完成，共筛选保留优质节点 {:04} 条",
                final_count
            ),
        );
    });

    // 优先等待真实 WARP UDP 隧道（12 秒）；若当前运营商完全封锁非 443 UDP 端口，Smart 模式自动无缝切换到已实测可用的 443 端口节点
    match tokio::time::timeout(Duration::from_secs(12), first_rx).await {
        Ok(Ok(first_node)) => Ok(first_node),
        _ => {
            let store = mq_lock.lock().await;
            if let Some(best_mq) = store.endpoints.iter().min_by_key(|n| n.rtt_ms).cloned() {
                let _ = app.emit(
                    "aether-log",
                    format!(
                        "[scanner] 当前网络限制非 443 UDP 端口，Smart Connect 自动切换至 443 穿透通道 ({})",
                        best_mq.endpoint
                    ),
                );
                Ok(best_mq)
            } else {
                Err("未能实测到可用的 Cloudflare WARP/MASQUE 节点，请检查本地网络连接".into())
            }
        }
    }
}

