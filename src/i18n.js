// i18n dictionary for the Aethon Windows UI (Android dev.020 information
// architecture: HOME / CONFIGURATIONS / MORE SETTINGS / SETTINGS / ABOUT + Help).
// English and Persian are both first-class: every visible string has both keys, no
// fallback English inside Persian (product/protocol names excepted), natural wording.

const en = {
  // Brand + navigation
  'brand.subtitle': 'Private network',
  'nav.home': 'Home', 'nav.configurations': 'Configurations', 'nav.more': 'More Settings',
  'nav.settings': 'Settings', 'nav.diagnostics': 'Diagnostics', 'nav.about': 'About',

  // Actions
  'actions.connect': 'CONNECT', 'actions.disconnect': 'DISCONNECT', 'actions.reset': 'Reset Defaults',
  'actions.apply': 'Apply', 'actions.selectAll': 'Select All', 'actions.clearAll': 'Clear All',
  'actions.cancel': 'Cancel', 'actions.confirmReset': 'Reset',

  // Connection states
  'status.disconnected': 'Aethon Ready', 'status.connected': 'Aethon Active',
  'status.connecting': 'Connecting…', 'status.disconnecting': 'Disconnecting…',
  'status.scanning': 'Scanning…', 'status.reconnecting': 'Reconnecting…',
  'status.error': 'Connection error',
  'connection.ready': '', 'connection.connected': '', 'connection.connecting': 'Preparing a secure route.',
  'connection.disconnecting': 'Restoring your network.', 'connection.reconnecting': 'Recovering the secure route.',
  'connection.error': 'Aethon needs attention.',

  // Home telemetry
  'traffic.upload': 'Upload', 'traffic.download': 'Download', 'traffic.ping': 'Ping',
  'traffic.time': 'TIME', 'traffic.location': 'Location',
  'traffic.locationUnavailable': 'Location unavailable', 'traffic.locationDetecting': 'Detecting…',

  // Home Psiphon country selector
  'location.auto': 'AUTO', 'location.autoFull': 'Automatic',
  'location.manual': 'Manual',

  // Configurations — common settings
  'config.mode': 'Connection Mode', 'config.vpn': 'Device VPN', 'config.proxy': 'SOCKS5 Proxy',
  'config.protocol': 'Protocol',
  'config.transport': 'MASQUE Connection Method', 'config.transportH3': 'HTTP/3 (QUIC)', 'config.transportH2': 'HTTP/2 (TCP)',
  'config.goolMode': 'gool Topology', 'config.goolModeMasque': 'MASQUE-carried', 'config.goolModeClassic': 'Classic (WARP-in-WARP)',
  'config.scan': 'Scan Mode',
  'config.psiphonTransport': 'Psiphon Transport', 'config.psiphonTransportAuto': 'Auto', 'config.psiphonTransportDirect': 'Direct',
  'config.psiphonLocation': 'Psiphon Location', 'config.psiphonAuto': 'Automatic',
  'config.endpoint': 'Custom Endpoint',
  'config.reconnect': 'Auto Reconnect', 'config.reconnectHelp': 'Recover after temporary failures',
  'config.lan': 'Connection from LAN', 'config.lanHelp': 'Allow trusted private-network devices to use Aethon',
  'config.dns': 'Private DNS Routing', 'config.dnsHelp': 'Route DNS through Aethon',
  'config.kill': 'Fail Closed', 'config.killHelp': 'Block traffic while recovering',
  'config.mtu': 'VPN MTU', 'config.mtuHelp': 'Packet size carried by the Aethon adapter (capped automatically per protocol)',
  'config.lanDisabled': 'LAN sharing disabled', 'config.lanUnavailable': 'LAN status unavailable',
  'config.coreEngineSelect': 'Core Engine Select',

  // Configurations — scan mode options
  'scan.turbo': 'Turbo', 'scan.balanced': 'Balanced', 'scan.thorough': 'Thorough',
  'scan.stealth': 'Verified', 'scan.ironclad': 'Ironclad',

  // More Settings — section headers (Android dev.020 seven-category structure)
  'more.performance': 'Performance', 'more.privacy': 'Privacy & Security', 'more.network': 'Network & Routing',
  'more.proxy': 'Proxy & Chaining', 'more.protocols': 'Advanced Protocols',
  'more.organization': 'Organization / Zero Trust', 'more.help': 'Help',

  // More Settings — Performance
  'config.ech': 'ECH (Encrypted Client Hello)', 'config.echOff': 'Off', 'config.echAuto': 'Auto', 'config.echCustom': 'Custom (Base64)', 'config.echCustomLabel': 'ECH Config (Base64)',
  'config.h2Fragment': 'TLS ClientHello Fragmentation (HTTP/2)', 'config.h2FragmentHelp': 'Split ClientHello to evade DPI on h2',
  'config.h2FragmentSize': 'Fragment Size (bytes)', 'config.h2FragmentDelay': 'Fragment Delay (ms)',
  'config.noDataCheck': 'Skip Data Validation', 'config.noDataCheckHelp': 'Disable end-to-end probe (faster, less reliable)',
  'config.validateSecs': 'Validation Timeout (seconds)', 'config.startupSecs': 'Startup Deadline (seconds)', 'config.reconnectSecs': 'Reconnect Delay (seconds)',

  // More Settings — Network & Routing
  'config.ipv6': 'IPv6 Behavior', 'config.ipv6Tunnel': 'Tunnel', 'config.ipv6Block': 'Block',
  'config.routeSniff': 'Route SNI/Host Sniffing', 'config.routeSniffHelp': 'Read server name from first bytes for routing rules',
  'config.routeSniffMs': 'Sniff Timeout (ms)',

  // More Settings — Proxy & Chaining
  'config.upstreamProxy': 'Upstream Proxy', 'config.upstreamProxyHelp': 'Chain Aether behind another proxy (not available with Psiphon or Tor protocols)',

  // More Settings — Advanced Protocols
  'config.wiwEndpoints': 'WARP-in-WARP Endpoints (classic gool)', 'config.wiwEndpointsHelp': 'Optional outer/inner hops; setting either selects the classic gool topology',
  'config.mimOuter': 'MIM Outer Endpoint', 'config.mimInner': 'MIM Inner Endpoint',
  'config.quicV2': 'QUIC v2 opener', 'config.quicV2Help': 'Allow the core to use its v2 negotiation opener for MASQUE',
  'config.wgNoProfileRetry': 'WireGuard: No Profile Retry', 'config.wgNoProfileRetryHelp': 'Don\'t retry other obfuscation profiles on scan failure',

  // More Settings — Organization / Zero Trust
  'config.zeroTrust': 'Zero Trust (Team)',
  'config.team': 'Team Name', 'config.accessEmail': 'Access Email', 'config.accessToken': 'Access Token',
  'config.gateway': 'Use Gateway Proxy', 'config.gatewayHelp': 'Route HTTP/HTTPS through organization gateway',

  // Help (complete consumer guide, Android dev.020 content parity)
  'help.mode': 'Connection Mode',
  'help.mode.body': 'Device VPN routes all of Windows through Aethon automatically — browsers, apps, and DNS. SOCKS5 Proxy instead exposes local proxy ports (HTTP 127.0.0.1:1818, SOCKS5 127.0.0.1:1819) that you point applications at yourself. Your protocol choice is kept when switching modes.',
  'help.protocol': 'Protocol',
  'help.protocol.body': 'Smart Connect picks the protocol that connects fastest. WireGuard, gool, and MASQUE are the base transports; MIM chains two MASQUE hops. gool has two topologies since Core v2.3.0 (see gool Topology). Entries ending in "+ Psiphon" or "+ Tor" carry your traffic through that privacy chain after the base tunnel — nothing else needs to be enabled for them. Default: WireGuard + Psiphon.',
  'help.psiphon': '+ Psiphon',
  'help.psiphon.body': 'Traffic leaves through the Psiphon network, so the site you visit sees a Psiphon exit instead of the tunnel underlay. Your Home location shows the real Psiphon exit. Works with WireGuard, gool, and MASQUE.',
  'help.tor': '+ Tor',
  'help.tor.body': 'Traffic leaves through the Tor network. Your location on Home shows the real Tor exit country (read-only). Works with WireGuard, gool, and MASQUE. First connections can take longer while Tor downloads its directory.',
  'help.masqueMethod': 'MASQUE Connection Method',
  'help.masqueMethod.body': 'Chooses how MASQUE connects: HTTP/3 (QUIC) or HTTP/2 (TCP). Default is HTTP/2; if the network blocks one, the other often still works. The setting applies to MASQUE and MIM and is remembered when you switch protocols.',
  'help.goolMode': 'gool Topology',
  'help.goolMode.body': 'Aether Core v2.3.0 builds gool two ways. MASQUE-carried (the Core default) carries a WireGuard tunnel inside a MASQUE tunnel, which changes the exit address; it needs the network to let a MASQUE gateway scan through. Classic (WARP-in-WARP) nests WireGuard inside WireGuard and keeps a plain WARP exit; it works on networks that block the MASQUE scan. If the MASQUE-carried gool cannot find a gateway, a single connect falls back to Classic once, and the topology actually running is stated in the connected message — never silently swapped. The choice you make here is what runs; the fallback only ever selects the other topology when yours cannot scan on this network, and it remembers the topology that worked. Setting a WARP-in-WARP endpoint always selects Classic.',
  'help.scan': 'Scan Mode',
  'help.scan.body': 'How thoroughly Aethon searches for a working endpoint. Turbo is fastest, Ironclad is the most persistent on heavily filtered networks, and Verified (previously Stealth) dials only edges measured to answer. Default: Balanced.',
  'help.psiphonTransport': 'Psiphon Transport',
  'help.psiphonTransport.body': 'How the Psiphon helper reaches its network inside the tunnel. Auto picks per conditions; Direct avoids web-fronted relays. Default: Auto.',
  'help.psiphonLocation': 'Psiphon Location',
  'help.psiphonLocation.body': 'Chooses the country your traffic leaves from when a + Psiphon protocol is selected. Automatic lets Psiphon decide. The Home selector and this setting are the same choice.',
  'help.split': 'Split Tunneling',
  'help.split.body': 'Include mode sends only the selected applications through Aethon; Exclude mode sends everything except them. System applications are hidden unless you enable Show system apps; their selections are kept when hidden again.',
  'help.mtu': 'VPN MTU',
  'help.mtu.body': 'The packet size of the Aethon adapter. Aethon caps it automatically to what the selected protocol can carry; change it only for specific network problems.',
  'help.ech': 'ECH (Encrypted Client Hello)',
  'help.ech.body': 'Encrypts the server name in the TLS handshake. Auto uses it where supported; Custom accepts a base64 configuration.',
  'help.ipv6': 'IPv6 Behavior',
  'help.ipv6.body': 'Tunnel routes IPv6 alongside IPv4 when the core supports it; Block keeps IPv6 off so it cannot leak around the tunnel.',
  'help.reset': 'Reset Defaults',
  'help.reset.body': 'Restores Aethon\'s configuration defaults (WireGuard + Psiphon, Auto, Automatic, HTTP/2). Your language, theme, and daily connected time are not configuration and are kept.',

  // Reset dialog
  'reset.title': 'Reset settings?', 'reset.body': 'This will restore Aethon\'s configuration defaults.',
  'reset.cancel': 'Cancel', 'reset.confirm': 'Reset',

  // Split tunneling
  'split.title': 'Split Tunneling', 'split.help': 'Choose which applications use Aethon',
  'split.include': 'Include Apps', 'split.exclude': 'Exclude Apps',
  'split.select': 'Select Applications', 'split.search': 'Search applications', 'split.add': 'Add Executable',
  'split.systemApps': 'Show system apps',
  'split.missing': 'Missing application',

  // Settings page
  'settings.appearance': 'Appearance', 'settings.system': 'System', 'settings.light': 'Light', 'settings.dark': 'Dark',
  'settings.language': 'Language',
  'settings.notifications': 'Notifications', 'settings.notificationsHelp': 'Manage VPN and update notifications',
  'settings.manageNotifications': 'Manage Notifications',
  'settings.support': 'Support', 'settings.supportHelp': 'Connection details and status for troubleshooting',
  'settings.openDiagnostics': 'Advanced Diagnostics',
  'settings.orbStyle': 'Orb Style', 'settings.orbClassic': 'Classic', 'settings.orbMercury': 'Living Mercury',
  'settings.backup': 'Backup & Restore', 'settings.backupHelp': 'Export or restore your Aethon configuration',
  'settings.export': 'Export Configuration', 'settings.import': 'Import Configuration',

  // Updates
  'updates.automatic': 'Automatic Updates', 'updates.automaticHelp': 'Check silently in the background',
  'updates.current': 'Current Version', 'updates.notChecked': 'Not checked', 'updates.check': 'Check for Updates',
  'updates.download': 'Download', 'updates.install': 'Install', 'updates.checking': 'Checking for updates',
  'updates.upToDate': 'Up to date', 'updates.available': 'Update available', 'updates.ready': 'Ready to install',
  'updates.failed': 'Update failed',

  // About
  'about.title': 'About', 'about.original': 'Original Project: Aether',
  'about.originalCredit': 'Based on the original Aether project by CluvexStudio.',
  'about.application': 'Application: Aethon VPN',
  'about.applicationCredit': 'Android/Windows application and interface developed for Aether.',
  'about.version': 'Version', 'about.coreVersion': 'Aether Core',
  'about.coreEngine': 'Core Engine',
  'about.openSourceNote': 'Sourced from the world\'s largest open-source community.',
  'about.desc.aether': 'Aether Core provides multi-protocol obfuscated tunneling including Smart Connect, MASQUE, WireGuard, gool, MIM, and built-in Psiphon/Tor privacy chains.',
  'about.desc.mihomo': 'Mihomo Core delivers rule-based traffic routing, automatic latency probing, and hybrid tunneling combining AWG, WireGuard, MASQUE with Psiphon or oVPN/vpnGate chains.',
  'about.desc.openvpn': 'oVPN Core provides standard TLS/UDP virtual private networking with one-click access to vpnGate public relays and Proton OpenVPN profiles.',
  'engine.scanRefresh': 'Scan & Refresh',
  'engine.scanSummary': '{nodes} nodes · {regions} regions available',
  'engine.cascadeHint': 'Prefix auto-locks lowest-latency node; suffix follows scan & endpoint selection',
  'engine.manualSelect': 'Manual Select',
  'engine.autoHint': 'Automatic: selects lowest-latency reachable node and fails over automatically on disconnect.',
  'engine.dblClickHint': 'Double-click to lock node/region (auto-failover disabled)',
  'engine.noEndpoints': 'Click Scan & Refresh to probe reachable nodes or regions',
  'engine.lockedToast': 'Locked endpoint',
  'engine.mihomoCfgLabel': 'Mihomo / Clash YAML or Subscription',
  'engine.awgCfgLabel': 'AmneziaWG (.conf) Config',
  'engine.ovpnCfgLabel': 'OpenVPN (.ovpn) Profile',


  // Picker / toasts
  'picker.empty': 'No applications found', 'picker.added': 'Executable added', 'picker.selected': 'selected',
  'toast.updated': 'Aethon is up to date',
  'toast.backupSaved': 'Configuration exported', 'toast.backupLoaded': 'Configuration imported', 'toast.backupInvalid': 'The backup file is not valid',

};

const fa = {
  // برند و ناوبری
  'brand.subtitle': 'شبکه خصوصی',
  'nav.home': 'خانه', 'nav.configurations': 'پیکربندی‌ها', 'nav.more': 'تنظیمات بیشتر',
  'nav.settings': 'تنظیمات', 'nav.diagnostics': 'عیب‌یابی', 'nav.about': 'درباره',

  // عملیات
  'actions.connect': 'اتصال', 'actions.disconnect': 'قطع اتصال', 'actions.reset': 'بازنشانی پیش‌فرض‌ها',
  'actions.apply': 'اعمال', 'actions.selectAll': 'انتخاب همه', 'actions.clearAll': 'پاک کردن همه',
  'actions.cancel': 'لغو', 'actions.confirmReset': 'بازنشانی',

  // وضعیت اتصال
  'status.disconnected': 'Aethon آماده است', 'status.connected': 'Aethon فعال است',
  'status.connecting': 'در حال اتصال…', 'status.disconnecting': 'در حال قطع اتصال…',
  'status.scanning': 'در حال اسکن…', 'status.reconnecting': 'در حال اتصال مجدد…',
  'status.error': 'خطای اتصال',
  'connection.ready': '', 'connection.connected': '', 'connection.connecting': 'در حال آماده‌سازی مسیر امن.',
  'connection.disconnecting': 'در حال بازیابی شبکه.', 'connection.reconnecting': 'در حال بازیابی مسیر امن.',
  'connection.error': 'Aethon نیاز به بررسی دارد.',

  // سنجش صفحه خانه
  'traffic.upload': 'ارسالی', 'traffic.download': 'دریافتی', 'traffic.ping': 'پینگ',
  'traffic.time': 'زمان', 'traffic.location': 'موقعیت',
  'traffic.locationUnavailable': 'موقعیت در دسترس نیست', 'traffic.locationDetecting': 'در حال تشخیص…',

  // انتخاب کشور سایفون در خانه
  'location.auto': 'خودکار', 'location.autoFull': 'خودکار',
  'location.manual': 'دستی',

  // پیکربندی‌ها — تنظیمات اصلی
  'config.mode': 'حالت اتصال', 'config.vpn': 'VPN دستگاه', 'config.proxy': 'پروکسی SOCKS5',
  'config.protocol': 'پروتکل',
  'config.transport': 'روش اتصال MASQUE', 'config.transportH3': 'HTTP/3 (QUIC)', 'config.transportH2': 'HTTP/2 (TCP)',
  'config.goolMode': 'توپولوژی gool', 'config.goolModeMasque': 'حمل‌شده با MASQUE', 'config.goolModeClassic': 'کلاسیک (WARP در WARP)',
  'config.scan': 'حالت اسکن',
  'config.psiphonTransport': 'انتقال سایفون', 'config.psiphonTransportAuto': 'خودکار', 'config.psiphonTransportDirect': 'مستقیم',
  'config.psiphonLocation': 'موقعیت سایفون', 'config.psiphonAuto': 'خودکار',
  'config.endpoint': 'نقطه پایانی سفارشی',
  'config.reconnect': 'اتصال مجدد خودکار', 'config.reconnectHelp': 'بازیابی پس از خطاهای موقت',
  'config.lan': 'اتصال از شبکه محلی', 'config.lanHelp': 'اجازه به دستگاه‌های شبکه خصوصی مورد اعتماد برای استفاده از Aethon',
  'config.dns': 'مسیریابی خصوصی DNS', 'config.dnsHelp': 'مسیریابی DNS از Aethon',
  'config.kill': 'مسدودسازی هنگام خطا', 'config.killHelp': 'مسدود کردن ترافیک هنگام بازیابی',
  'config.mtu': 'MTU شبکه', 'config.mtuHelp': 'اندازه بسته‌های آداپتور Aethon (به‌طور خودکار مطابق پروتکل محدود می‌شود)',
  'config.lanDisabled': 'اشتراک‌گذاری LAN غیرفعال است', 'config.lanUnavailable': 'وضعیت LAN در دسترس نیست',
  'config.coreEngineSelect': 'انتخاب موتور هسته',
  
  // گزینه‌های حالت اسکن
  'scan.turbo': 'توربو', 'scan.balanced': 'متعادل', 'scan.thorough': 'کامل',
  'scan.stealth': 'تأییدشده', 'scan.ironclad': 'آهنین',

  // تنظیمات بیشتر — عناوین بخش‌ها
  'more.performance': 'کارایی', 'more.privacy': 'حریم خصوصی و امنیت', 'more.network': 'شبکه و مسیریابی',
  'more.proxy': 'پروکسی و زنجیره', 'more.protocols': 'پروتکل‌های پیشرفته',
  'more.organization': 'سازمان / اعتماد صفر', 'more.help': 'راهنما',

  // کارایی
  'config.ech': 'ECH (رمزنگاری Client Hello)', 'config.echOff': 'خاموش', 'config.echAuto': 'خودکار', 'config.echCustom': 'سفارشی (Base64)', 'config.echCustomLabel': 'پیکربندی ECH (Base64)',
  'config.h2Fragment': 'قطعه‌سازی ClientHello (HTTP/2)', 'config.h2FragmentHelp': 'تقسیم ClientHello برای دور زدن DPI در h2',
  'config.h2FragmentSize': 'اندازه قطعه (بایت)', 'config.h2FragmentDelay': 'تأخیر قطعه (میلی‌ثانیه)',
  'config.noDataCheck': 'رد اعتبارسنجی داده', 'config.noDataCheckHelp': 'غیرفعال کردن بررسی پایان به پایان (سریع‌تر، کمتر قابل اعتماد)',
  'config.validateSecs': 'مهلت اعتبارسنجی (ثانیه)', 'config.startupSecs': 'مهلت راه‌اندازی (ثانیه)', 'config.reconnectSecs': 'تأخیر اتصال مجدد (ثانیه)',

  // شبکه و مسیریابی
  'config.ipv6': 'رفتار IPv6', 'config.ipv6Tunnel': 'تونل', 'config.ipv6Block': 'مسدود',
  'config.routeSniff': 'شناخت SNI/Host مسیریابی', 'config.routeSniffHelp': 'خواندن نام سرور از بایت‌های اول برای قوانین مسیریابی',
  'config.routeSniffMs': 'مهلت شناخت (میلی‌ثانیه)',

  // پروکسی و زنجیره
  'config.upstreamProxy': 'پروکسی بالادستی', 'config.upstreamProxyHelp': 'زنجیره کردن Aether پشت پروکسی دیگر (با پروتکل‌های + سایفون یا + تور در دسترس نیست)',

  // پروتکل‌های پیشرفته
  'config.wiwEndpoints': 'نقطه‌های پایانی WARP-in-WARP (gool کلاسیک)', 'config.wiwEndpointsHelp': 'هاپ‌های اختیاری بیرونی/درونی؛ تعیین هرکدام توپولوژی کلاسیک gool را انتخاب می‌کند',
  'config.mimOuter': 'نقطه پایانی بیرونی MIM', 'config.mimInner': 'نقطه پایانی درونی MIM',
  'config.quicV2': 'آغازگر QUIC v2', 'config.quicV2Help': 'اجازه استفاده هسته از آغازگر مذاکره v2 برای MASQUE',
  'config.wgNoProfileRetry': 'WireGuard: بدون تلاش مجدد پروفایل', 'config.wgNoProfileRetryHelp': 'در صورت شکست اسکن، پروفایل‌های دیگر امتحان نشوند',

  // سازمان
  'config.zeroTrust': 'اعتماد صفر (تیم)',
  'config.team': 'نام تیم', 'config.accessEmail': 'ایمیل دسترسی', 'config.accessToken': 'توکن دسترسی',
  'config.gateway': 'استفاده از پروکسی گیت‌وِی', 'config.gatewayHelp': 'مسیریابی HTTP/HTTPS از طریق گیت‌وِی سازمان',

  // راهنما (هم‌ارز محتوایی Android dev.020)
  'help.mode': 'حالت اتصال',
  'help.mode.body': 'VPN دستگاه تمام ویندوز را به‌طور خودکار از Aethon عبور می‌دهد — مرورگر، برنامه‌ها و DNS. حالت پروکسی SOCKS5 در عوض پورت‌های محلی (HTTP 127.0.0.1:1818 و SOCKS5 127.0.0.1:1819) را در اختیار می‌گذارد که خودتان برنامه‌ها را به آن‌ها معرفی می‌کنید. پروتکل انتخابی شما هنگام تغییر حالت حفظ می‌شود.',
  'help.protocol': 'پروتکل',
  'help.protocol.body': 'اتصال هوشمند سریع‌ترین پروتکل را انتخاب می‌کند. WireGuard و gool و MASQUE انتقال‌های پایه‌اند و MIM دو هاپ MASQUE را زنجیر می‌کند. gool از نسخهٔ v2.3.0 هسته دو توپولوژی دارد (به «توپولوژی gool» مراجعه کنید). مواردی که به «+ سایفون» یا «+ تور» ختم می‌شوند ترافیک شما را پس از تونل پایه از همان زنجیر حریم خصوصی عبور می‌دهند — نیازی به فعال‌سازی چیز دیگری نیست. پیش‌فرض: WireGuard + سایفون.',
  'help.psiphon': '+ سایفون',
  'help.psiphon.body': 'ترافیک از شبکه سایفون خارج می‌شود، پس سایت مقصد به‌جای تونل زیرین، خروجی سایفون را می‌بیند. موقعیت خانه، خروجی واقعی سایفون را نشان می‌دهد. با WireGuard و gool و MASQUE کار می‌کند.',
  'help.tor': '+ تور',
  'help.tor.body': 'ترافیک از شبکه تور خارج می‌شود. موقعیت خانه کشور خروجی واقعی تور را نشان می‌دهد (فقط خواندنی). با WireGuard و gool و MASQUE کار می‌کند. اتصال‌های اول ممکن است به‌دلیل دانلود فهرست تور طولانی‌تر باشند.',
  'help.masqueMethod': 'روش اتصال MASQUE',
  'help.masqueMethod.body': 'نحوه اتصال MASQUE را انتخاب می‌کند: HTTP/3 (QUIC) یا HTTP/2 (TCP). پیش‌فرض HTTP/2 است؛ اگر شبکه یکی را مسدود کند، دیگری معمولاً کار می‌کند. این تنظیم برای MASQUE و MIM اعمال می‌شود و با تغییر پروتکل به یاد سپرده می‌شود.',
  'help.goolMode': 'توپولوژی gool',
  'help.goolMode.body': 'هستهٔ Aether نسخهٔ v2.3.0 در gool را به دو صورت می‌سازد. «حمل‌شده با MASQUE» (پیش‌فرض هسته) تونل WireGuard را درون تونل MASQUE حمل می‌کند که نشانی خروج را تغییر می‌دهد؛ برای این حالت باید شبکه اسکن دروازهٔ MASQUE را عبور دهد. «کلاسیک (WARP در WARP)» WireGuard را درون WireGuard قرار می‌دهد و خروج سادهٔ WARP را نگه می‌دارد؛ روی شبکه‌هایی که اسکن MASQUE را می‌بندند کار می‌کند. اگر gool حمل‌شده با MASQUE دروازه‌ای پیدا نکند، یک اتصال یک‌بار به کلاسیک بازمی‌گردد و توپولوژی واقعاً در حال اجرا در پیام «متصل» اعلام می‌شود — هرگز بی‌صدا عوض نمی‌شود. انتخاب شما همین است که اجرا می‌شود؛ بازگشت فقط وقتی انتخاب شما نتواند روی این شبکه اسکن کند توپولوژی دیگر را برمی‌گزیند و توپولوژی موفق را به یاد می‌سپارد. تعیین نقطهٔ پایانی WARP-in-WARP همیشه کلاسیک را انتخاب می‌کند.',
  'help.scan': 'حالت اسکن',
  'help.scan.body': 'میزان جست‌وجوی Aethon برای یافتن نقطه پایانی سالم. توربو سریع‌ترین و آهنین پایدارترین است روی شبکه‌های به‌شدت فیلترشده و «تأییدشده» (پیش‌تر پنهان) فقط لبه‌هایی را می‌شمارد که پاسخ‌دهی‌شان اندازه‌گیری شده است. پیش‌فرض: متعادل.',
  'help.psiphonTransport': 'انتقال سایفون',
  'help.psiphonTransport.body': 'راه رسیدن کمک‌گزار سایفون به شبکه‌اش درون تونل. خودکار بر اساس شرایط انتخاب می‌کند؛ مستقیم از رله‌های وب اجتناب می‌کند. پیش‌فرض: خودکار.',
  'help.psiphonLocation': 'موقعیت سایفون',
  'help.psiphonLocation.body': 'کشور خروج ترافیک شما را وقتی پروتکل + سایفون انتخاب شده تعیین می‌کند. خودکار به سایفون واگذار می‌شود. انتخابگر خانه و این تنظیم یکی هستند.',
  'help.split': 'تونل تفکیکی',
  'help.split.body': 'حالت «شامل» فقط برنامه‌های انتخاب‌شده را از Aethon عبور می‌دهد؛ حالت «مستثنا» همه به‌جز آن‌ها را. برنامه‌های سیستمی تا زمانی که «نمایش برنامه‌های سیستمی» را روشن نکنید پنهان‌اند؛ انتخاب‌هایشان با پنهان شدن مجدد حفظ می‌شود.',
  'help.mtu': 'MTU شبکه',
  'help.mtu.body': 'اندازه بسته آداپتور Aethon. خود Aethon آن را مطابق توان پروتکل انتخابی محدود می‌کند؛ فقط برای مشکل خاص شبکه تغییرش دهید.',
  'help.ech': 'ECH (رمزنگاری Client Hello)',
  'help.ech.body': 'نام سرور را در دست‌دادن TLS رمزنگاری می‌کند. خودکار در صورت پشتیبانی استفاده می‌کند؛ سفارشی یک پیکربندی Base64 می‌پذیرد.',
  'help.ipv6': 'رفتار IPv6',
  'help.ipv6.body': 'تونل، IPv6 را در کنار IPv4 عبور می‌دهد وقتی هسته پشتیبانی کند؛ مسدود، IPv6 را خاموش نگه می‌دارد تا دور تونل نشت نکند.',
  'help.reset': 'بازنشانی پیش‌فرض‌ها',
  'help.reset.body': 'پیش‌فرض‌های پیکربندی Aethon را بازمی‌گرداند (WireGuard + سایفون، خودکار، خودکار، HTTP/2). زبان، پوسته و زمان اتصال روزانه شما پیکربندی نیستند و حفظ می‌شوند.',

  // گفت‌وگوی بازنشانی
  'reset.title': 'بازنشانی تنظیمات؟', 'reset.body': 'پیش‌فرض‌های پیکربندی Aethon بازگردانده می‌شود.',
  'reset.cancel': 'لغو', 'reset.confirm': 'بازنشانی',

  // تونل تفکیکی
  'split.title': 'تونل تفکیکی', 'split.help': 'انتخاب کنید کدام برنامه‌ها از Aethon استفاده کنند',
  'split.include': 'شامل برنامه‌ها', 'split.exclude': 'مستثنا کردن برنامه‌ها',
  'split.select': 'انتخاب برنامه‌ها', 'split.search': 'جست‌وجوی برنامه‌ها', 'split.add': 'افزودن فایل اجرایی',
  'split.systemApps': 'نمایش برنامه‌های سیستمی',
  'split.missing': 'برنامه حذف‌شده',

  // تنظیمات
  'settings.appearance': 'ظاهر', 'settings.system': 'سیستم', 'settings.light': 'روشن', 'settings.dark': 'تیره',
  'settings.language': 'زبان',
  'settings.notifications': 'اعلان‌ها', 'settings.notificationsHelp': 'مدیریت اعلان‌های VPN و به‌روزرسانی',
  'settings.manageNotifications': 'مدیریت اعلان‌ها',
  'settings.support': 'پشتیبانی', 'settings.supportHelp': 'جزئیات اتصال و وضعیت برای عیب‌یابی',
  'settings.openDiagnostics': 'عیب‌یابی پیشرفته',
  'settings.orbStyle': 'سبک گوی', 'settings.orbClassic': 'کلاسیک', 'settings.orbMercury': 'جیوه زنده',
  'settings.backup': 'پشتیبان‌گیری و بازیابی', 'settings.backupHelp': 'برون‌بری یا بازگردانی پیکربندی Aethon',
  'settings.export': 'برون‌بری پیکربندی', 'settings.import': 'بازگردانی پیکربندی',

  // به‌روزرسانی
  'updates.automatic': 'به‌روزرسانی خودکار', 'updates.automaticHelp': 'بررسی بی‌صدا در پس‌زمینه',
  'updates.current': 'نسخه فعلی', 'updates.notChecked': 'بررسی نشده', 'updates.check': 'بررسی به‌روزرسانی',
  'updates.download': 'دریافت', 'updates.install': 'نصب', 'updates.checking': 'در حال بررسی به‌روزرسانی',
  'updates.upToDate': 'به‌روز است', 'updates.available': 'به‌روزرسانی موجود است', 'updates.ready': 'آماده نصب',
  'updates.failed': 'به‌روزرسانی ناموفق بود',

  // درباره
  'about.title': 'درباره', 'about.original': 'پروژه اصلی: Aether',
  'about.originalCredit': 'بر پایه پروژه اصلی Aether از CluvexStudio.',
  'about.application': 'برنامه: Aethon VPN',
  'about.applicationCredit': 'برنامه و رابط Android/Windows توسعه‌یافته برای Aether.',
  'about.version': 'نسخه', 'about.coreVersion': 'هسته Aether',
  'about.coreEngine': 'موتور هسته',
  'about.openSourceNote': 'برگرفته از بزرگ‌ترین جامعه متن‌باز جهان.',
  'about.desc.aether': 'هسته Aether تونل‌سازی چندپروتکلی مبهم‌سازی‌شده شامل اتصال هوشمند، MASQUE، WireGuard، gool، MIM و زنجیره‌های حریم خصوصی Psiphon/Tor را ارائه می‌دهد.',
  'about.desc.mihomo': 'هسته Mihomo مسیریابی مبتنی بر قوانین، سنجش خودکار تأخیر و تونل‌های ترکیبی AWG، WireGuard و MASQUE را با زنجیره Psiphon یا oVPN/vpnGate فراهم می‌کند.',
  'about.desc.openvpn': 'هسته oVPN شبکه خصوصی مجازی استاندارد OpenVPN را با دسترسی سریع به رله‌های عمومی vpnGate و پروفایل‌های Proton ارائه می‌دهد.',
  'engine.scanRefresh': 'اسکن و به‌روزرسانی',
  'engine.scanSummary': 'در دسترس: {nodes} گره · {regions} منطقه',
  'engine.cascadeHint': 'پیشوند به‌طور خودکار کم‌تأخیرترین گره را قفل می‌کند؛ پسوند از اسکن و انتخاب زیر پیروی می‌کند',
  'engine.manualSelect': 'انتخاب دستی',
  'engine.autoHint': 'خودکار: کم‌تأخیرترین گره در دسترس را انتخاب کرده و هنگام قطعی به‌طور خودکار تغییر می‌دهد.',
  'engine.dblClickHint': 'برای قفل کردن گره/منطقه دوبار کلیک کنید (تغییر خودکار غیرفعال است)',
  'engine.noEndpoints': 'برای یافتن گره‌ها یا مناطق در دسترس روی «اسکن و به‌روزرسانی» کلیک کنید',
  'engine.lockedToast': 'نقطه پایانی قفل شد',
  'engine.mihomoCfgLabel': 'پیکربندی YAML یا اشتراک Mihomo / Clash',
  'engine.awgCfgLabel': 'پیکربندی AmneziaWG (.conf)',
  'engine.ovpnCfgLabel': 'پروفایل OpenVPN (.ovpn)',

  

  // انتخاب‌گر و پیام‌ها
  'picker.empty': 'برنامه‌ای پیدا نشد', 'picker.added': 'فایل اجرایی افزوده شد', 'picker.selected': 'انتخاب‌شده',
  'toast.updated': 'Aethon به‌روز است',
  'toast.backupSaved': 'پیکربندی برون‌بری شد', 'toast.backupLoaded': 'پیکربندی بازیابی شد', 'toast.backupInvalid': 'فایل پشتیبان معتبر نیست',
};

const zhCN = {
  'brand.subtitle': '私人网络',
  'nav.home': '主页', 'nav.configurations': '配置', 'nav.more': '更多设置',
  'nav.settings': '设置', 'nav.diagnostics': '诊断', 'nav.about': '关于',

  'actions.connect': '连接', 'actions.disconnect': '断开连接', 'actions.reset': '恢复默认设置',
  'actions.apply': '应用', 'actions.selectAll': '全选', 'actions.clearAll': '清空',
  'actions.cancel': '取消', 'actions.confirmReset': '重置',

  'status.disconnected': 'Aethon 已就绪', 'status.connected': 'Aethon 已连接',
  'status.connecting': '正在连接…', 'status.disconnecting': '正在断开…',
  'status.scanning': '正在扫描…', 'status.reconnecting': '正在重连…',
  'status.error': '连接错误',
  'connection.ready': '', 'connection.connected': '', 'connection.connecting': '正在准备安全路由。',
  'connection.disconnecting': '正在恢复网络。', 'connection.reconnecting': '正在恢复安全路由。',
  'connection.error': 'Aethon 需要您的关注。',

  'traffic.upload': '上传', 'traffic.download': '下载', 'traffic.ping': '延迟',
  'traffic.time': '时长', 'traffic.location': '位置',
  'traffic.locationUnavailable': '位置不可用', 'traffic.locationDetecting': '正在检测…',

  'location.auto': '自动', 'location.autoFull': '自动选择',
  'location.manual': '手动',

  'config.mode': '连接模式', 'config.vpn': '设备 VPN', 'config.proxy': 'SOCKS5 代理',
  'config.protocol': '协议',
  'config.transport': 'MASQUE 连接方式', 'config.transportH3': 'HTTP/3 (QUIC)', 'config.transportH2': 'HTTP/2 (TCP)',
  'config.goolMode': 'gool 拓扑结构', 'config.goolModeMasque': 'MASQUE 承载', 'config.goolModeClassic': '经典模式 (WARP-in-WARP)',
  'config.scan': '扫描模式',
  'config.psiphonTransport': 'Psiphon 传输方式', 'config.psiphonTransportAuto': '自动', 'config.psiphonTransportDirect': '直连',
  'config.psiphonLocation': 'Psiphon 地区', 'config.psiphonAuto': '自动选择',
  'config.endpoint': '自定义端点',
  'config.reconnect': '自动重连', 'config.reconnectHelp': '临时故障后自动恢复连接',
  'config.lan': '允许局域网连接', 'config.lanHelp': '允许受信任的局域网设备使用 Aethon',
  'config.dns': '私有 DNS 路由', 'config.dnsHelp': '通过 Aethon 路由 DNS 请求',
  'config.kill': '故障阻断 (Kill Switch)', 'config.killHelp': '连接恢复期间阻断网络流量',
  'config.mtu': 'VPN MTU', 'config.mtuHelp': 'Aethon 虚拟网卡传输的数据包大小（根据所选协议自动限制上限）',
  'config.lanDisabled': '局域网共享已禁用', 'config.lanUnavailable': '局域网状态不可用',
  'config.coreEngineSelect': '核心引擎选择',

  'scan.turbo': '极速', 'scan.balanced': '均衡', 'scan.thorough': '深度',
  'scan.stealth': '已验证', 'scan.ironclad': '强力穿透',

  'more.performance': '性能', 'more.privacy': '隐私与安全', 'more.network': '网络与路由',
  'more.proxy': '代理与链式转发', 'more.protocols': '高级协议',
  'more.organization': '组织 / 零信任 (Zero Trust)', 'more.help': '帮助',

  'config.ech': 'ECH (加密客户端问候)', 'config.echOff': '关闭', 'config.echAuto': '自动', 'config.echCustom': '自定义 (Base64)', 'config.echCustomLabel': 'ECH 配置 (Base64)',
  'config.h2Fragment': 'TLS ClientHello 分片 (HTTP/2)', 'config.h2FragmentHelp': '拆分 ClientHello 以绕过 h2 协议的 DPI 检测',
  'config.h2FragmentSize': '分片大小 (字节)', 'config.h2FragmentDelay': '分片延迟 (毫秒)',
  'config.noDataCheck': '跳过数据验证', 'config.noDataCheckHelp': '禁用端到端连通性探测（速度更快，但可靠性降低）',
  'config.validateSecs': '验证超时时间 (秒)', 'config.startupSecs': '启动超时期限 (秒)', 'config.reconnectSecs': '重连延迟 (秒)',

  'config.ipv6': 'IPv6 行为', 'config.ipv6Tunnel': '走隧道', 'config.ipv6Block': '阻断',
  'config.routeSniff': '路由 SNI/Host 嗅探', 'config.routeSniffHelp': '从首包读取服务器名称以匹配路由规则',
  'config.routeSniffMs': '嗅探超时时间 (毫秒)',

  'config.upstreamProxy': '前置代理', 'config.upstreamProxyHelp': '将 Aether 串联在其他代理之后（不支持 Psiphon 或 Tor 协议）',

  'config.wiwEndpoints': 'WARP-in-WARP 端点 (经典 gool)', 'config.wiwEndpointsHelp': '可选的外层/内层跳点；设置任意一项将自动选用经典 gool 拓扑',
  'config.mimOuter': 'MIM 外层端点', 'config.mimInner': 'MIM 内层端点',
  'config.quicV2': 'QUIC v2 协商器', 'config.quicV2Help': '允许核心在 MASQUE 中使用 v2 版本协商发起连接',
  'config.wgNoProfileRetry': 'WireGuard：禁用配置重试', 'config.wgNoProfileRetryHelp': '扫描失败时不尝试其他混淆配置文件',

  'config.zeroTrust': 'Zero Trust (团队)',
  'config.team': '团队名称', 'config.accessEmail': '访问邮箱', 'config.accessToken': '访问令牌 (JWT)',
  'config.gateway': '使用网关代理', 'config.gatewayHelp': '通过组织网关路由 HTTP/HTTPS 流量',

  'help.mode': '连接模式',
  'help.mode.body': '「设备 VPN」会自动将整个 Windows 系统的流量（浏览器、应用和 DNS）路由至 Aethon。「SOCKS5 代理」则会在本地开放代理端口（HTTP 127.0.0.1:1818，SOCKS5 127.0.0.1:1819），供您手动为特定应用配置。切换模式时，您所选的协议保持不变。',
  'help.protocol': '协议',
  'help.protocol.body': '「智能连接」会自动选择连接速度最快的协议。WireGuard、gool 和 MASQUE 为基础传输协议；MIM 则串联两个 MASQUE 跳点。自 Core v2.3.0 起，gool 拥有两种拓扑结构（详见「gool 拓扑结构」）。以「+ Psiphon」或「+ Tor」结尾的选项会在基础隧道之上通过对应的隐私网络转发流量，无需额外开启其他开关。默认：WireGuard + Psiphon。',
  'help.psiphon': '+ Psiphon',
  'help.psiphon.body': '流量经由 Psiphon 网络出口访问目标网站，对方站点看到的是 Psiphon 出口 IP 而非底层隧道 IP。主页位置将显示真实的 Psiphon 出口地区。支持与 WireGuard、gool 和 MASQUE 组合使用。',
  'help.tor': '+ Tor',
  'help.tor.body': '流量经由 Tor 网络出口转发。主页位置将显示真实的 Tor 出口国家/地区（只读）。支持与 WireGuard、gool 和 MASQUE 组合使用。首次连接时因 Tor 需要下载节点目录，耗时可能会稍长。',
  'help.masqueMethod': 'MASQUE 连接方式',
  'help.masqueMethod.body': '选择 MASQUE 的连接方式：HTTP/3 (QUIC) 或 HTTP/2 (TCP)。默认为 HTTP/2；如果当前网络封锁了其中一种，另一种通常仍可正常使用。此设置适用于 MASQUE 和 MIM，切换协议时会自动记住。',
  'help.goolMode': 'gool 拓扑结构',
  'help.goolMode.body': 'Aether Core v2.3.0 提供两种 gool 构建方式。「MASQUE 承载」（核心默认）在 MASQUE 隧道内部承载 WireGuard 隧道，从而改变出口地址，需要网络允许扫描 MASQUE 网关。「经典模式 (WARP-in-WARP)」在 WireGuard 内部嵌套另一层 WireGuard 并保持普通 WARP 出口，适用于封锁 MASQUE 扫描的网络。若 MASQUE 承载模式找不到可用网关，单次连接会自动回退至经典模式一次，并在已连接提示中明确显示实际运行的拓扑（绝不会静默替换）。系统优先执行您在此处选择的模式，仅当无法扫描时才回退并记住有效模式。设置 WARP-in-WARP 端点的将始终选用经典模式。',
  'help.scan': '扫描模式',
  'help.scan.body': '控制 Aethon 搜索可用端点的深度。「极速」耗时最短；「强力穿透」在重度过滤网络下最为持久；「已验证」（原「隐蔽」模式）仅拨号测试过有响应的边缘节点。默认：均衡。',
  'help.psiphonTransport': 'Psiphon 传输方式',
  'help.psiphonTransport.body': '控制 Psiphon 组件在隧道内部连接其网络的方式。「自动」根据网络状况智能选择；「直连」避开域前置中继。默认：自动。',
  'help.psiphonLocation': 'Psiphon 地区',
  'help.psiphonLocation.body': '选择使用 + Psiphon 协议时流量的出口国家/地区。「自动选择」交由 Psiphon 自行决定。主页的地区选择器与此设置完全同步。',
  'help.split': '分应用代理',
  'help.split.body': '「包含应用」模式仅让选中的应用通过 Aethon 联网；「排除应用」模式则让除所选应用外的所有程序走 Aethon。默认隐藏系统应用，开启「显示系统应用」后可选中，再次隐藏时已选项仍会保留。',
  'help.mtu': 'VPN MTU',
  'help.mtu.body': 'Aethon 虚拟网卡的数据包大小。程序会根据所选协议的承载能力自动限制上限；仅在遇到特定网络兼容性问题时才需手动修改。',
  'help.ech': 'ECH (加密客户端问候)',
  'help.ech.body': '在 TLS 握手阶段加密服务器名称（SNI）。「自动」在支持时启用；「自定义」可填入 Base64 格式的 ECH 配置。',
  'help.ipv6': 'IPv6 行为',
  'help.ipv6.body': '「走隧道」在核心支持时随 IPv4 一同路由 IPv6 流量；「阻断」则禁用 IPv6 以防止流量绕过隧道发生泄漏。',
  'help.reset': '恢复默认设置',
  'help.reset.body': '将 Aethon 的连接配置恢复为出厂默认值（WireGuard + Psiphon、自动、自动选择、HTTP/2）。您的语言、外观主题和每日累计连接时长不属于配置项，将会保留。',

  'reset.title': '重置设置？', 'reset.body': '这将把 Aethon 的连接配置恢复为默认值。',
  'reset.cancel': '取消', 'reset.confirm': '重置',

  'split.title': '分应用代理', 'split.help': '选择哪些应用程序使用 Aethon',
  'split.include': '包含应用', 'split.exclude': '排除应用',
  'split.select': '选择应用程序', 'split.search': '搜索应用程序', 'split.add': '添加可执行文件',
  'split.systemApps': '显示系统应用',
  'split.missing': '应用程序已缺失',

  'settings.appearance': '外观', 'settings.system': '跟随系统', 'settings.light': '浅色', 'settings.dark': '深色',
  'settings.language': '语言',
  'settings.notifications': '通知', 'settings.notificationsHelp': '管理 VPN 与软件更新通知',
  'settings.manageNotifications': '管理通知',
  'settings.support': '支持', 'settings.supportHelp': '用于故障排查的连接详情与运行状态',
  'settings.openDiagnostics': '高级诊断',
  'settings.orbStyle': '球体样式', 'settings.orbClassic': '经典', 'settings.orbMercury': '灵动水银',
  'settings.backup': '备份与恢复', 'settings.backupHelp': '导出或恢复您的 Aethon 配置',
  'settings.export': '导出配置', 'settings.import': '导入配置',

  'updates.automatic': '自动更新', 'updates.automaticHelp': '在后台静默检查更新',
  'updates.current': '当前版本', 'updates.notChecked': '尚未检查', 'updates.check': '检查更新',
  'updates.download': '下载', 'updates.install': '安装', 'updates.checking': '正在检查更新',
  'updates.upToDate': '已是最新版本', 'updates.available': '发现新版本', 'updates.ready': '准备就绪，可安装',
  'updates.failed': '检查更新失败',

  'about.title': '关于', 'about.original': '原始项目：Aether',
  'about.originalCredit': '基于 CluvexStudio 开发的原始 Aether 项目。',
  'about.application': '应用程序：Aethon VPN',
  'about.applicationCredit': '专为 Aether 开发的 Android/Windows 客户端与界面。',
  'about.version': '版本', 'about.coreVersion': 'Aether 核心',
  'about.coreEngine': '核心引擎',
  'about.openSourceNote': '核心组件源自全球最大的开源社区。',
  'about.desc.aether': 'Aether Core 提供多协议混淆隧道能力，完整支持智能连接、MASQUE、WireGuard、gool、MIM 以及内置 Psiphon/Tor 隐私链组合。',
  'about.desc.mihomo': 'Mihomo Core 提供智能规则分流、自动延迟测速，以及 AWG、WireGuard、MASQUE 与 Psiphon 或 oVPN/vpnGate 级联的混合隧道能力。',
  'about.desc.openvpn': 'oVPN Core 提供标准 OpenVPN 虚拟专网能力，支持一键接入 vpnGate 公共中继节点与 Proton 配置文件。',
  'engine.scanRefresh': '刷新探测',
  'engine.scanSummary': '当前网络可用：{nodes} 个节点 · {regions} 个地区',
  'engine.cascadeHint': '组合协议前缀自动锁定最低延时节点；后缀节点/地区受扫描与下方选择控制',
  'engine.manualSelect': '手动选择',
  'engine.autoHint': '自动模式：优选最低延时可通达节点，断流时自动切换节点或地区。',
  'engine.dblClickHint': '双击列表项锁定节点/地区（手动模式下不自动断流切换）',
  'engine.noEndpoints': '请点击上方“刷新探测”获取当前网络可用节点或地区',
  'engine.lockedToast': '已锁定节点',
  'engine.mihomoCfgLabel': 'Mihomo / Clash YAML 或订阅配置',
  'engine.awgCfgLabel': 'AmneziaWG (.conf) 配置',
  'engine.ovpnCfgLabel': 'OpenVPN (.ovpn) 配置文件',

  

  'picker.empty': '未找到应用程序', 'picker.added': '已添加可执行文件', 'picker.selected': '项已选',
  'toast.updated': 'Aethon 已是最新版本',
  'toast.backupSaved': '配置已导出', 'toast.backupLoaded': '配置已导入', 'toast.backupInvalid': '备份文件无效',
};

const zhTW = {
  'brand.subtitle': '私人網路',
  'nav.home': '首頁', 'nav.configurations': '組態設定', 'nav.more': '更多設定',
  'nav.settings': '設定', 'nav.diagnostics': '診斷', 'nav.about': '關於',

  'actions.connect': '連線', 'actions.disconnect': '中斷連線', 'actions.reset': '重設為預設值',
  'actions.apply': '套用', 'actions.selectAll': '全選', 'actions.clearAll': '全部清除',
  'actions.cancel': '取消', 'actions.confirmReset': '重設',

  'status.disconnected': 'Aethon 已就緒', 'status.connected': 'Aethon 已連線',
  'status.connecting': '正在連線…', 'status.disconnecting': '正在中斷連線…',
  'status.scanning': '正在掃描…', 'status.reconnecting': '正在重新連線…',
  'status.error': '連線錯誤',
  'connection.ready': '', 'connection.connected': '', 'connection.connecting': '正在準備安全路由。',
  'connection.disconnecting': '正在恢復網路。', 'connection.reconnecting': '正在恢復安全路由。',
  'connection.error': 'Aethon 需要您的注意。',

  'traffic.upload': '上傳', 'traffic.download': '下載', 'traffic.ping': '延遲',
  'traffic.time': '時間', 'traffic.location': '位置',
  'traffic.locationUnavailable': '位置無法使用', 'traffic.locationDetecting': '正在偵測…',

  'location.auto': '自動', 'location.autoFull': '自動選擇',
  'location.manual': '手動',

  'config.mode': '連線模式', 'config.vpn': '裝置 VPN', 'config.proxy': 'SOCKS5 代理',
  'config.protocol': '通訊協定',
  'config.transport': 'MASQUE 連線方式', 'config.transportH3': 'HTTP/3 (QUIC)', 'config.transportH2': 'HTTP/2 (TCP)',
  'config.goolMode': 'gool 拓撲結構', 'config.goolModeMasque': 'MASQUE 承載', 'config.goolModeClassic': '經典模式 (WARP-in-WARP)',
  'config.scan': '掃描模式',
  'config.psiphonTransport': 'Psiphon 傳輸方式', 'config.psiphonTransportAuto': '自動', 'config.psiphonTransportDirect': '直連',
  'config.psiphonLocation': 'Psiphon 地區', 'config.psiphonAuto': '自動選擇',
  'config.endpoint': '自訂端點',
  'config.reconnect': '自動重新連線', 'config.reconnectHelp': '暫時性故障後自動恢復連線',
  'config.lan': '允許區域網路連線', 'config.lanHelp': '允許受信任的區域網路裝置使用 Aethon',
  'config.dns': '私人 DNS 路由', 'config.dnsHelp': '透過 Aethon 路由 DNS 查詢',
  'config.kill': '故障阻斷 (Kill Switch)', 'config.killHelp': '恢復連線期間阻斷網路流量',
  'config.mtu': 'VPN MTU', 'config.mtuHelp': 'Aethon 虛擬網路卡傳輸的封包大小（依所選協定自動限制上限）',
  'config.lanDisabled': '區域網路共用已停用', 'config.lanUnavailable': '區域網路狀態無法使用',
  'config.coreEngineSelect': '核心引擎選擇',

  'scan.turbo': '極速', 'scan.balanced': '平衡', 'scan.thorough': '完整',
  'scan.stealth': '已驗證', 'scan.ironclad': '強力穿透',

  'more.performance': '效能', 'more.privacy': '隱私與安全性', 'more.network': '網路與路由',
  'more.proxy': '代理與鏈結轉發', 'more.protocols': '進階通訊協定',
  'more.organization': '組織 / 零信任 (Zero Trust)', 'more.help': '說明',

  'config.ech': 'ECH (加密用戶端問候)', 'config.echOff': '關閉', 'config.echAuto': '自動', 'config.echCustom': '自訂 (Base64)', 'config.echCustomLabel': 'ECH 組態 (Base64)',
  'config.h2Fragment': 'TLS ClientHello 分片 (HTTP/2)', 'config.h2FragmentHelp': '拆分 ClientHello 以繞過 h2 協定的 DPI 檢測',
  'config.h2FragmentSize': '分片大小 (位元組)', 'config.h2FragmentDelay': '分片延遲 (毫秒)',
  'config.noDataCheck': '略過資料驗證', 'config.noDataCheckHelp': '停用端對端連通性探測（速度較快，但可靠性較低）',
  'config.validateSecs': '驗證逾時時間 (秒)', 'config.startupSecs': '啟動逾時期限 (秒)', 'config.reconnectSecs': '重新連線延遲 (秒)',

  'config.ipv6': 'IPv6 行為', 'config.ipv6Tunnel': '走通道', 'config.ipv6Block': '阻斷',
  'config.routeSniff': '路由 SNI/Host 嗅探', 'config.routeSniffHelp': '從首個封包讀取伺服器名稱以符合路由規則',
  'config.routeSniffMs': '嗅探逾時時間 (毫秒)',

  'config.upstreamProxy': '上游代理', 'config.upstreamProxyHelp': '將 Aether 串接在其他代理之後（不支援 Psiphon 或 Tor 協定）',

  'config.wiwEndpoints': 'WARP-in-WARP 端點 (經典 gool)', 'config.wiwEndpointsHelp': '選用的外層/內層跳點；設定任一項將自動選用經典 gool 拓撲',
  'config.mimOuter': 'MIM 外層端點', 'config.mimInner': 'MIM 內層端點',
  'config.quicV2': 'QUIC v2 協商器', 'config.quicV2Help': '允許核心在 MASQUE 中使用 v2 版本協商發起連線',
  'config.wgNoProfileRetry': 'WireGuard：停用設定檔重試', 'config.wgNoProfileRetryHelp': '掃描失敗時不嘗試其他混淆設定檔',

  'config.zeroTrust': 'Zero Trust (團隊)',
  'config.team': '團隊名稱', 'config.accessEmail': '存取電子郵件', 'config.accessToken': '存取權杖 (JWT)',
  'config.gateway': '使用閘道代理', 'config.gatewayHelp': '透過組織閘道路由 HTTP/HTTPS 流量',

  'help.mode': '連線模式',
  'help.mode.body': '「裝置 VPN」會自動將整個 Windows 系統的流量（瀏覽器、應用程式與 DNS）路由至 Aethon。「SOCKS5 代理」則會在本機開放代理連接埠（HTTP 127.0.0.1:1818，SOCKS5 127.0.0.1:1819），供您手動為特定應用程式設定。切換模式時，您所選的通訊協定會保持不變。',
  'help.protocol': '通訊協定',
  'help.protocol.body': '「智慧連線」會自動選擇連線速度最快的協定。WireGuard、gool 與 MASQUE 為基礎傳輸協定；MIM 則串接兩個 MASQUE 跳點。自 Core v2.3.0 起，gool 擁有兩種拓撲結構（詳見「gool 拓撲結構」）。以「+ Psiphon」或「+ Tor」結尾的選項會在基礎通道之上透過對應的隱私網路轉發流量，無需額外開啟其他開關。預設值：WireGuard + Psiphon。',
  'help.psiphon': '+ Psiphon',
  'help.psiphon.body': '流量經由 Psiphon 網路出口存取目標網站，對方網站看到的是 Psiphon 出口 IP 而非底層通道 IP。首頁位置將顯示真實的 Psiphon 出口地區。支援與 WireGuard、gool 及 MASQUE 搭配使用。',
  'help.tor': '+ Tor',
  'help.tor.body': '流量經由 Tor 網路出口轉發。首頁位置將顯示真實的 Tor 出口國家/地區（唯讀）。支援與 WireGuard、gool 及 MASQUE 搭配使用。首次連線時因 Tor 需要下載節點目錄，耗時可能會稍長。',
  'help.masqueMethod': 'MASQUE 連線方式',
  'help.masqueMethod.body': '選擇 MASQUE 的連線方式：HTTP/3 (QUIC) 或 HTTP/2 (TCP)。預設為 HTTP/2；若目前網路封鎖其中一種，另一種通常仍可正常運作。此設定適用於 MASQUE 與 MIM，切換協定時會自動記住。',
  'help.goolMode': 'gool 拓撲結構',
  'help.goolMode.body': 'Aether Core v2.3.0 提供兩種 gool 建構方式。「MASQUE 承載」（核心預設）在 MASQUE 通道內部承載 WireGuard 通道，進而變更出口位址，需要網路允許掃描 MASQUE 閘道。「經典模式 (WARP-in-WARP)」在 WireGuard 內部巢狀嵌入另一層 WireGuard 並維持一般 WARP 出口，適用於封鎖 MASQUE 掃描的網路。若 MASQUE 承載模式找不到可用閘道，單次連線會自動退回經典模式一次，並在已連線訊息中明確顯示實際執行的拓撲（絕不會靜默替換）。系統優先執行您在此處選擇的模式，僅當無法掃描時才退回並記住有效模式。設定 WARP-in-WARP 端點的將一律選用經典模式。',
  'help.scan': '掃描模式',
  'help.scan.body': '控制 Aethon 搜尋可用端點的深度。「極速」耗時最短；「強力穿透」在重度過濾網路下最為持久；「已驗證」（原「隱蔽」模式）僅撥號測試過有回應的邊緣節點。預設值：平衡。',
  'help.psiphonTransport': 'Psiphon 傳輸方式',
  'help.psiphonTransport.body': '控制 Psiphon 元件在通道內部連線其網路的方式。「自動」依網路狀況智慧選擇；「直連」避開網域前置中繼。預設值：自動。',
  'help.psiphonLocation': 'Psiphon 地區',
  'help.psiphonLocation.body': '選擇使用 + Psiphon 協定時流量的出口國家/地區。「自動選擇」交由 Psiphon 自行決定。首頁的地區選擇器與此設定完全同步。',
  'help.split': '分割通道',
  'help.split.body': '「包含應用程式」模式僅讓選取的應用程式透過 Aethon 連線；「排除應用程式」模式則讓除所選程式外的所有程式走 Aethon。預設隱藏系統應用程式，開啟「顯示系統應用程式」後可選取，再次隱藏時已選項仍會保留。',
  'help.mtu': 'VPN MTU',
  'help.mtu.body': 'Aethon 虛擬網路卡的封包大小。程式會依所選協定的承載能力自動限制上限；僅在遇到特定網路相容性問題時才需手動修改。',
  'help.ech': 'ECH (加密用戶端問候)',
  'help.ech.body': '在 TLS 交握階段加密伺服器名稱（SNI）。「自動」在支援時啟用；「自訂」可填入 Base64 格式的 ECH 組態。',
  'help.ipv6': 'IPv6 行為',
  'help.ipv6.body': '「走通道」在核心支援時隨 IPv4 一同路由 IPv6 流量；「阻斷」則停用 IPv6 以防止流量繞過通道發生外洩。',
  'help.reset': '重設為預設值',
  'help.reset.body': '將 Aethon 的連線組態恢復為出廠預設值（WireGuard + Psiphon、自動、自動選擇、HTTP/2）。您的語言、外觀主題與每日累計連線時間不屬於組態項目，將會保留。',

  'reset.title': '重設設定？', 'reset.body': '這將會把 Aethon 的連線組態恢復為預設值。',
  'reset.cancel': '取消', 'reset.confirm': '重設',

  'split.title': '分割通道', 'split.help': '選擇哪些應用程式使用 Aethon',
  'split.include': '包含應用程式', 'split.exclude': '排除應用程式',
  'split.select': '選擇應用程式', 'split.search': '搜尋應用程式', 'split.add': '新增執行檔',
  'split.systemApps': '顯示系統應用程式',
  'split.missing': '應用程式已遺失',

  'settings.appearance': '外觀', 'settings.system': '跟隨系統', 'settings.light': '淺色', 'settings.dark': '深色',
  'settings.language': '語言',
  'settings.notifications': '通知', 'settings.notificationsHelp': '管理 VPN 與軟體更新通知',
  'settings.manageNotifications': '管理通知',
  'settings.support': '支援', 'settings.supportHelp': '用於疑難排解的連線詳細資訊與狀態',
  'settings.openDiagnostics': '進階診斷',
  'settings.orbStyle': '球體樣式', 'settings.orbClassic': '經典', 'settings.orbMercury': '靈動水銀',
  'settings.backup': '備份與還原', 'settings.backupHelp': '匯出或還原您的 Aethon 組態',
  'settings.export': '匯出組態', 'settings.import': '匯入組態',

  'updates.automatic': '自動更新', 'updates.automaticHelp': '在背景靜默檢查更新',
  'updates.current': '目前版本', 'updates.notChecked': '尚未檢查', 'updates.check': '檢查更新',
  'updates.download': '下載', 'updates.install': '安裝', 'updates.checking': '正在檢查更新',
  'updates.upToDate': '已是最新版本', 'updates.available': '有可用的更新', 'updates.ready': '準備就緒，可安裝',
  'updates.failed': '檢查更新失敗',

  'about.title': '關於', 'about.original': '原始專案：Aether',
  'about.originalCredit': '基於 CluvexStudio 開發的原始 Aether 專案。',
  'about.application': '應用程式：Aethon VPN',
  'about.applicationCredit': '專為 Aether 開發的 Android/Windows 用戶端與介面。',
  'about.version': '版本', 'about.coreVersion': 'Aether 核心',
  'about.coreEngine': '核心引擎',
  'about.openSourceNote': '核心元件源自全球最大的開源社群。',
  'about.desc.aether': 'Aether Core 提供多協定混淆通道能力，完整支援智慧連線、MASQUE、WireGuard、gool、MIM 以及內建 Psiphon/Tor 隱私鏈組合。',
  'about.desc.mihomo': 'Mihomo Core 提供智慧規則分流、自動延遲測速，以及 AWG、WireGuard、MASQUE 與 Psiphon 或 oVPN/vpnGate 級聯的混合通道能力。',
  'about.desc.openvpn': 'oVPN Core 提供標準 OpenVPN 虛擬私人網路能力，支援一鍵接入 vpnGate 公共中繼節點與 Proton 設定檔。',
  'engine.scanRefresh': '重新整理探測',
  'engine.scanSummary': '目前網路可用：{nodes} 個節點 · {regions} 個地區',
  'engine.cascadeHint': '組合協定前綴自動鎖定最低延遲節點；後綴節點/地區受掃描與下方選擇控制',
  'engine.manualSelect': '手動選擇',
  'engine.autoHint': '自動模式：優選最低延遲可通達節點，斷線時自動切換節點或地區。',
  'engine.dblClickHint': '雙擊清單項目鎖定節點/地區（手動模式下不自動斷線切換）',
  'engine.noEndpoints': '請點擊上方「重新整理探測」取得目前網路可用節點或地區',
  'engine.lockedToast': '已鎖定節點',
  'engine.mihomoCfgLabel': 'Mihomo / Clash YAML 或訂閱設定',
  'engine.awgCfgLabel': 'AmneziaWG (.conf) 設定',
  'engine.ovpnCfgLabel': 'OpenVPN (.ovpn) 設定檔',

  

  'picker.empty': '找不到應用程式', 'picker.added': '已新增執行檔', 'picker.selected': '項已選',
  'toast.updated': 'Aethon 已是最新版本',
  'toast.backupSaved': '組態已匯出', 'toast.backupLoaded': '組態已匯入', 'toast.backupInvalid': '備份檔案無效',
};

const ru = {
  'brand.subtitle': 'Частная сеть',
  'nav.home': 'Главная', 'nav.configurations': 'Конфигурации', 'nav.more': 'Дополнительные настройки',
  'nav.settings': 'Настройки', 'nav.diagnostics': 'Диагностика', 'nav.about': 'О программе',

  'actions.connect': 'ПОДКЛЮЧИТЬ', 'actions.disconnect': 'ОТКЛЮЧИТЬ', 'actions.reset': 'Сбросить настройки',
  'actions.apply': 'Применить', 'actions.selectAll': 'Выбрать все', 'actions.clearAll': 'Очистить все',
  'actions.cancel': 'Отмена', 'actions.confirmReset': 'Сбросить',

  'status.disconnected': 'Aethon готов', 'status.connected': 'Aethon активен',
  'status.connecting': 'Подключение…', 'status.disconnecting': 'Отключение…',
  'status.scanning': 'Сканирование…', 'status.reconnecting': 'Переподключение…',
  'status.error': 'Ошибка подключения',
  'connection.ready': '', 'connection.connected': '', 'connection.connecting': 'Подготовка защищённого маршрута.',
  'connection.disconnecting': 'Восстановление сети.', 'connection.reconnecting': 'Восстановление защищённого маршрута.',
  'connection.error': 'Aethon требует внимания.',

  'traffic.upload': 'Отправка', 'traffic.download': 'Загрузка', 'traffic.ping': 'Пинг',
  'traffic.time': 'ВРЕМЯ', 'traffic.location': 'Локация',
  'traffic.locationUnavailable': 'Локация недоступна', 'traffic.locationDetecting': 'Определение…',

  'location.auto': 'АВТО', 'location.autoFull': 'Автоматически',
  'location.manual': 'Вручную',

  'config.mode': 'Режим подключения', 'config.vpn': 'VPN устройства', 'config.proxy': 'SOCKS5-прокси',
  'config.protocol': 'Протокол',
  'config.transport': 'Метод подключения MASQUE', 'config.transportH3': 'HTTP/3 (QUIC)', 'config.transportH2': 'HTTP/2 (TCP)',
  'config.goolMode': 'Топология gool', 'config.goolModeMasque': 'Поверх MASQUE', 'config.goolModeClassic': 'Классическая (WARP-in-WARP)',
  'config.scan': 'Режим сканирования',
  'config.psiphonTransport': 'Транспорт Psiphon', 'config.psiphonTransportAuto': 'Авто', 'config.psiphonTransportDirect': 'Прямой',
  'config.psiphonLocation': 'Локация Psiphon', 'config.psiphonAuto': 'Автоматически',
  'config.endpoint': 'Пользовательская конечная точка',
  'config.reconnect': 'Автопереподключение', 'config.reconnectHelp': 'Восстановление после временных сбоев',
  'config.lan': 'Подключение из локальной сети', 'config.lanHelp': 'Разрешить доверенным устройствам в частной сети использовать Aethon',
  'config.dns': 'Частная маршрутизация DNS', 'config.dnsHelp': 'Маршрутизировать DNS через Aethon',
  'config.kill': 'Блокировка при сбое', 'config.killHelp': 'Блокировать трафик во время восстановления',
  'config.mtu': 'VPN MTU', 'config.mtuHelp': 'Размер пакета адаптера Aethon (автоматически ограничивается по протоколу)',
  'config.lanDisabled': 'Общий доступ по LAN отключён', 'config.lanUnavailable': 'Статус LAN недоступен',
  'config.coreEngineSelect': 'Выбор ядра',

  'scan.turbo': 'Турбо', 'scan.balanced': 'Сбалансированный', 'scan.thorough': 'Тщательный',
  'scan.stealth': 'Проверенный', 'scan.ironclad': 'Бронебойный',

  'more.performance': 'Производительность', 'more.privacy': 'Конфиденциальность и безопасность', 'more.network': 'Сеть и маршрутизация',
  'more.proxy': 'Прокси и цепочки', 'more.protocols': 'Расширенные протоколы',
  'more.organization': 'Организация / Zero Trust', 'more.help': 'Справка',

  'config.ech': 'ECH (Encrypted Client Hello)', 'config.echOff': 'Выкл.', 'config.echAuto': 'Авто', 'config.echCustom': 'Свой (Base64)', 'config.echCustomLabel': 'Конфигурация ECH (Base64)',
  'config.h2Fragment': 'Фрагментация TLS ClientHello (HTTP/2)', 'config.h2FragmentHelp': 'Разделять ClientHello для обхода DPI в h2',
  'config.h2FragmentSize': 'Размер фрагмента (байт)', 'config.h2FragmentDelay': 'Задержка фрагмента (мс)',
  'config.noDataCheck': 'Пропускать проверку данных', 'config.noDataCheckHelp': 'Отключить сквозную проверку (быстрее, но менее надёжно)',
  'config.validateSecs': 'Тайм-аут проверки (сек.)', 'config.startupSecs': 'Лимит времени запуска (сек.)', 'config.reconnectSecs': 'Задержка переподключения (сек.)',

  'config.ipv6': 'Поведение IPv6', 'config.ipv6Tunnel': 'Туннелировать', 'config.ipv6Block': 'Блокировать',
  'config.routeSniff': 'Определение SNI/Host для маршрутизации', 'config.routeSniffHelp': 'Считывать имя сервера из первых байтов для правил маршрутизации',
  'config.routeSniffMs': 'Тайм-аут анализа (мс)',

  'config.upstreamProxy': 'Вышестоящий прокси', 'config.upstreamProxyHelp': 'Пустить Aether через другой прокси (недоступно с протоколами Psiphon или Tor)',

  'config.wiwEndpoints': 'Конечные точки WARP-in-WARP (классический gool)', 'config.wiwEndpointsHelp': 'Необязательные внешний/внутренний узлы; указание любого выбирает классическую топологию gool',
  'config.mimOuter': 'Внешняя конечная точка MIM', 'config.mimInner': 'Внутренняя конечная точка MIM',
  'config.quicV2': 'Инициатор QUIC v2', 'config.quicV2Help': 'Разрешить ядру использовать согласование v2 для MASQUE',
  'config.wgNoProfileRetry': 'WireGuard: без повтора профилей', 'config.wgNoProfileRetryHelp': 'Не перебирать другие профили обфускации при неудачном сканировании',

  'config.zeroTrust': 'Zero Trust (Команда)',
  'config.team': 'Название команды', 'config.accessEmail': 'Email доступа', 'config.accessToken': 'Токен доступа',
  'config.gateway': 'Использовать прокси-шлюз', 'config.gatewayHelp': 'Маршрутизировать HTTP/HTTPS через шлюз организации',
  'help.mode': 'Режим подключения',
  'help.mode.body': '«VPN устройства» автоматически направляет весь трафик Windows через Aethon — браузеры, приложения и DNS. «SOCKS5-прокси» открывает локальные порты (HTTP 127.0.0.1:1818, SOCKS5 127.0.0.1:1819), которые вы вручную указываете в приложениях. Выбранный протокол сохраняется при смене режима.',
  'help.protocol': 'Протокол',
  'help.protocol.body': '«Умное подключение» выбирает протокол, который соединяется быстрее всего. WireGuard, gool и MASQUE — базовые транспорты; MIM объединяет два узла MASQUE. Начиная с Core v2.3.0, gool имеет две топологии (см. «Топология gool»). Варианты с «+ Psiphon» или «+ Tor» направляют трафик через соответствующую цепочку приватности поверх базового туннеля — включать что-то дополнительно не требуется. По умолчанию: WireGuard + Psiphon.',
  'help.psiphon': '+ Psiphon',
  'help.psiphon.body': 'Трафик выходит через сеть Psiphon, поэтому посещаемый сайт видит выходной узел Psiphon вместо базового туннеля. На главном экране отображается реальная локация выхода Psiphon. Работает с WireGuard, gool и MASQUE.',
  'help.tor': '+ Tor',
  'help.tor.body': 'Трафик выходит через сеть Tor. На главном экране отображается реальная страна выхода Tor (только для чтения). Работает с WireGuard, gool и MASQUE. Первые подключения могут занимать больше времени, пока Tor загружает каталог узлов.',
  'help.masqueMethod': 'Метод подключения MASQUE',
  'help.masqueMethod.body': 'Выбирает способ подключения MASQUE: HTTP/3 (QUIC) или HTTP/2 (TCP). По умолчанию используется HTTP/2; если сеть блокирует один вариант, другой часто продолжает работать. Настройка применяется к MASQUE и MIM и запоминается при смене протокола.',
  'help.goolMode': 'Топология gool',
  'help.goolMode.body': 'Aether Core v2.3.0 реализует gool двумя способами. «Поверх MASQUE» (по умолчанию в ядре) передаёт туннель WireGuard внутри туннеля MASQUE, меняя выходной адрес; для этого сеть должна пропускать сканирование шлюза MASQUE. «Классическая (WARP-in-WARP)» вкладывает WireGuard внутрь WireGuard и сохраняет обычный выход WARP; работает в сетях, блокирующих сканирование MASQUE. Если gool поверх MASQUE не находит шлюз, подключение один раз переключается на классический режим, о чём явно сообщается при подключении — тихой подмены никогда не происходит. Запускается выбранный здесь вариант; откат срабатывает только если выбранная топология не может просканировать эту сеть, и успешный вариант запоминается. Указание конечной точки WARP-in-WARP всегда выбирает классический режим.',
  'help.scan': 'Режим сканирования',
  'help.scan.body': 'Насколько тщательно Aethon ищет рабочую конечную точку. «Турбо» — самый быстрый, «Бронебойный» — самый настойчивый в сетях с жёсткой фильтрацией, а «Проверенный» (ранее «Скрытный») обращается только к узлам с подтверждённым откликом. По умолчанию: Сбалансированный.',
  'help.psiphonTransport': 'Транспорт Psiphon',
  'help.psiphonTransport.body': 'Способ подключения модуля Psiphon к своей сети внутри туннеля. «Авто» выбирает по условиям сети; «Прямой» избегает ретрансляторов с веб-маскировкой. По умолчанию: Авто.',
  'help.psiphonLocation': 'Локация Psiphon',
  'help.psiphonLocation.body': 'Выбирает страну выхода трафика при использовании протокола + Psiphon. «Автоматически» доверяет выбор Psiphon. Переключатель на главном экране и эта настройка синхронизированы.',
  'help.split': 'Раздельное туннелирование',
  'help.split.body': 'Режим «Включить приложения» пускает через Aethon только выбранные программы; «Исключить приложения» — все, кроме выбранных. Системные приложения скрыты, пока не включена опция «Показывать системные приложения»; их выбор сохраняется при повторном скрытии.',
  'help.mtu': 'VPN MTU',
  'help.mtu.body': 'Размер пакета адаптера Aethon. Программа автоматически ограничивает его значением, поддерживаемым выбранным протоколом; изменяйте только при специфических проблемах с сетью.',
  'help.ech': 'ECH (Encrypted Client Hello)',
  'help.ech.body': 'Шифрует имя сервера во время рукопожатия TLS. «Авто» использует функцию при наличии поддержки; «Свой» принимает конфигурацию в формате Base64.',
  'help.ipv6': 'Поведение IPv6',
  'help.ipv6.body': '«Туннелировать» маршрутизирует IPv6 вместе с IPv4, если ядро это поддерживает; «Блокировать» отключает IPv6, исключая утечки трафика мимо туннеля.',
  'help.reset': 'Сбросить настройки',
  'help.reset.body': 'Возвращает настройки конфигурации Aethon к значениям по умолчанию (WireGuard + Psiphon, Авто, Автоматически, HTTP/2). Язык, тема оформления и дневное время подключения не относятся к конфигурации и сохраняются.',

  'reset.title': 'Сбросить настройки?', 'reset.body': 'Будут восстановлены стандартные параметры конфигурации Aethon.',
  'reset.cancel': 'Отмена', 'reset.confirm': 'Сбросить',

  'split.title': 'Раздельное туннелирование', 'split.help': 'Выберите, какие приложения используют Aethon',
  'split.include': 'Включить приложения', 'split.exclude': 'Исключить приложения',
  'split.select': 'Выбрать приложения', 'split.search': 'Поиск приложений', 'split.add': 'Добавить исполняемый файл',
  'split.systemApps': 'Показывать системные приложения',
  'split.missing': 'Приложение отсутствует',

  'settings.appearance': 'Оформление', 'settings.system': 'Системное', 'settings.light': 'Светлое', 'settings.dark': 'Тёмное',
  'settings.language': 'Язык',
  'settings.notifications': 'Уведомления', 'settings.notificationsHelp': 'Управление уведомлениями VPN и обновлений',
  'settings.manageNotifications': 'Настроить уведомления',
  'settings.support': 'Поддержка', 'settings.supportHelp': 'Сведения о подключении и состоянии для диагностики',
  'settings.openDiagnostics': 'Расширенная диагностика',
  'settings.orbStyle': 'Стиль сферы', 'settings.orbClassic': 'Классический', 'settings.orbMercury': 'Живая ртуть',
  'settings.backup': 'Резервное копирование и восстановление', 'settings.backupHelp': 'Экспорт или восстановление конфигурации Aethon',
  'settings.export': 'Экспортировать конфигурацию', 'settings.import': 'Импортировать конфигурацию',

  'updates.automatic': 'Автоматические обновления', 'updates.automaticHelp': 'Проверять в фоновом режиме',
  'updates.current': 'Текущая версия', 'updates.notChecked': 'Не проверялось', 'updates.check': 'Проверить обновления',
  'updates.download': 'Скачать', 'updates.install': 'Установить', 'updates.checking': 'Проверка обновлений',
  'updates.upToDate': 'Установлена актуальная версия', 'updates.available': 'Доступно обновление', 'updates.ready': 'Готово к установке',
  'updates.failed': 'Ошибка обновления',

  'about.title': 'О программе', 'about.original': 'Оригинальный проект: Aether',
  'about.originalCredit': 'Основано на оригинальном проекте Aether от CluvexStudio.',
  'about.application': 'Приложение: Aethon VPN',
  'about.applicationCredit': 'Приложение и интерфейс Android/Windows, разработанные для Aether.',
  'about.version': 'Версия', 'about.coreVersion': 'Ядро Aether',
  'about.coreEngine': 'Основное ядро',
  'about.openSourceNote': 'Компоненты получены из крупнейшего в мире сообщества с открытым исходным кодом.',
  'about.desc.aether': 'Aether Core обеспечивает многопротокольное обфусцированное туннелирование, включая Smart Connect, MASQUE, WireGuard, gool, MIM и цепочки Psiphon/Tor.',
  'about.desc.mihomo': 'Mihomo Core обеспечивает маршрутизацию по правилам, автоопределение задержки и гибридные туннели AWG, WireGuard, MASQUE с Psiphon или oVPN/vpnGate.',
  'about.desc.openvpn': 'oVPN Core предоставляет стандартный OpenVPN-туннель с быстрым доступом к публичным узлам vpnGate и профилям Proton.',
  'engine.scanRefresh': 'Обновить узлы',
  'engine.scanSummary': 'Доступно в сети: {nodes} узлов · {regions} регионов',
  'engine.cascadeHint': 'Префикс автоматически выбирает узел с наименьшей задержкой; суффикс зависит от сканирования и выбора ниже',
  'engine.manualSelect': 'Ручной выбор',
  'engine.autoHint': 'Авто: выбор доступного узла с наименьшей задержкой и автопереключение при обрыве.',
  'engine.dblClickHint': 'Дважды щёлкните узел/регион для фиксации (автопереключение отключено)',
  'engine.noEndpoints': 'Нажмите «Обновить узлы» для поиска доступных серверов или регионов',
  'engine.lockedToast': 'Узел зафиксирован',
  'engine.mihomoCfgLabel': 'Конфигурация Mihomo / Clash YAML или подписка',
  'engine.awgCfgLabel': 'Конфигурация AmneziaWG (.conf)',
  'engine.ovpnCfgLabel': 'Профиль OpenVPN (.ovpn)',

  

  'picker.empty': 'Приложения не найдены', 'picker.added': 'Исполняемый файл добавлен', 'picker.selected': 'выбрано',
  'toast.updated': 'Установлена последняя версия Aethon',
  'toast.backupSaved': 'Конфигурация экспортирована', 'toast.backupLoaded': 'Конфигурация импортирована', 'toast.backupInvalid': 'Недопустимый файл резервной копии',
};

const es = {
  'brand.subtitle': 'Red privada',
  'nav.home': 'Inicio', 'nav.configurations': 'Configuraciones', 'nav.more': 'Más ajustes',
  'nav.settings': 'Ajustes', 'nav.diagnostics': 'Diagnóstico', 'nav.about': 'Acerca de',

  'actions.connect': 'CONECTAR', 'actions.disconnect': 'DESCONECTAR', 'actions.reset': 'Restablecer valores',
  'actions.apply': 'Aplicar', 'actions.selectAll': 'Seleccionar todo', 'actions.clearAll': 'Borrar todo',
  'actions.cancel': 'Cancelar', 'actions.confirmReset': 'Restablecer',

  'status.disconnected': 'Aethon listo', 'status.connected': 'Aethon activo',
  'status.connecting': 'Conectando…', 'status.disconnecting': 'Desconectando…',
  'status.scanning': 'Escaneando…', 'status.reconnecting': 'Reconectando…',
  'status.error': 'Error de conexión',
  'connection.ready': '', 'connection.connected': '', 'connection.connecting': 'Preparando una ruta segura.',
  'connection.disconnecting': 'Restaurando tu red.', 'connection.reconnecting': 'Recuperando la ruta segura.',
  'connection.error': 'Aethon requiere atención.',

  'traffic.upload': 'Subida', 'traffic.download': 'Descarga', 'traffic.ping': 'Ping',
  'traffic.time': 'TIEMPO', 'traffic.location': 'Ubicación',
  'traffic.locationUnavailable': 'Ubicación no disponible', 'traffic.locationDetecting': 'Detectando…',

  'location.auto': 'AUTO', 'location.autoFull': 'Automático',
  'location.manual': 'Manual',

  'config.mode': 'Modo de conexión', 'config.vpn': 'VPN del dispositivo', 'config.proxy': 'Proxy SOCKS5',
  'config.protocol': 'Protocolo',
  'config.transport': 'Método de conexión MASQUE', 'config.transportH3': 'HTTP/3 (QUIC)', 'config.transportH2': 'HTTP/2 (TCP)',
  'config.goolMode': 'Topología gool', 'config.goolModeMasque': 'Transportado por MASQUE', 'config.goolModeClassic': 'Clásico (WARP-in-WARP)',
  'config.scan': 'Modo de escaneo',
  'config.psiphonTransport': 'Transporte Psiphon', 'config.psiphonTransportAuto': 'Automático', 'config.psiphonTransportDirect': 'Directo',
  'config.psiphonLocation': 'Ubicación de Psiphon', 'config.psiphonAuto': 'Automático',
  'config.endpoint': 'Punto final personalizado',
  'config.reconnect': 'Reconexión automática', 'config.reconnectHelp': 'Recuperar tras fallos temporales',
  'config.lan': 'Conexión desde LAN', 'config.lanHelp': 'Permitir que dispositivos de confianza en la red privada usen Aethon',
  'config.dns': 'Enrutamiento DNS privado', 'config.dnsHelp': 'Enrutar DNS a través de Aethon',
  'config.kill': 'Bloqueo ante fallos', 'config.killHelp': 'Bloquear el tráfico durante la recuperación',
  'config.mtu': 'MTU de VPN', 'config.mtuHelp': 'Tamaño de paquete del adaptador Aethon (limitado automáticamente según el protocolo)',
  'config.lanDisabled': 'Uso compartido en LAN desactivado', 'config.lanUnavailable': 'Estado de LAN no disponible',
  'config.coreEngineSelect': 'Selección de motor',

  'scan.turbo': 'Turbo', 'scan.balanced': 'Equilibrado', 'scan.thorough': 'Exhaustivo',
  'scan.stealth': 'Verificado', 'scan.ironclad': 'Blindado',

  'more.performance': 'Rendimiento', 'more.privacy': 'Privacidad y seguridad', 'more.network': 'Red y enrutamiento',
  'more.proxy': 'Proxy y encadenamiento', 'more.protocols': 'Protocolos avanzados',
  'more.organization': 'Organización / Zero Trust', 'more.help': 'Ayuda',

  'config.ech': 'ECH (Encrypted Client Hello)', 'config.echOff': 'Desactivado', 'config.echAuto': 'Automático', 'config.echCustom': 'Personalizado (Base64)', 'config.echCustomLabel': 'Configuración ECH (Base64)',
  'config.h2Fragment': 'Fragmentación TLS ClientHello (HTTP/2)', 'config.h2FragmentHelp': 'Dividir ClientHello para evadir DPI en h2',
  'config.h2FragmentSize': 'Tamaño de fragmento (bytes)', 'config.h2FragmentDelay': 'Retraso de fragmento (ms)',
  'config.noDataCheck': 'Omitir validación de datos', 'config.noDataCheckHelp': 'Desactivar sonda de extremo a extremo (más rápido, menos fiable)',
  'config.validateSecs': 'Tiempo de espera de validación (segundos)', 'config.startupSecs': 'Plazo de inicio (segundos)', 'config.reconnectSecs': 'Retraso de reconexión (segundos)',

  'config.ipv6': 'Comportamiento de IPv6', 'config.ipv6Tunnel': 'Túnel', 'config.ipv6Block': 'Bloquear',
  'config.routeSniff': 'Inspección SNI/Host de ruta', 'config.routeSniffHelp': 'Leer el nombre del servidor desde los primeros bytes para reglas de enrutamiento',
  'config.routeSniffMs': 'Tiempo de espera de inspección (ms)',

  'config.upstreamProxy': 'Proxy ascendente', 'config.upstreamProxyHelp': 'Encadenar Aether detrás de otro proxy (no disponible con protocolos Psiphon o Tor)',

  'config.wiwEndpoints': 'Puntos finales WARP-in-WARP (gool clásico)', 'config.wiwEndpointsHelp': 'Saltos externos/internos opcionales; establecer cualquiera selecciona la topología gool clásica',
  'config.mimOuter': 'Punto final externo MIM', 'config.mimInner': 'Punto final interno MIM',
  'config.quicV2': 'Iniciador QUIC v2', 'config.quicV2Help': 'Permitir que el núcleo use su iniciador de negociación v2 para MASQUE',
  'config.wgNoProfileRetry': 'WireGuard: Sin reintento de perfil', 'config.wgNoProfileRetryHelp': 'No reintentar otros perfiles de ofuscación si falla el escaneo',

  'config.zeroTrust': 'Zero Trust (Equipo)',
  'config.team': 'Nombre del equipo', 'config.accessEmail': 'Correo de acceso', 'config.accessToken': 'Token de acceso',
  'config.gateway': 'Usar proxy de puerta de enlace', 'config.gatewayHelp': 'Enrutar HTTP/HTTPS a través de la puerta de enlace de la organización',
  'help.mode': 'Modo de conexión',
  'help.mode.body': 'VPN del dispositivo enruta todo Windows a través de Aethon automáticamente: navegadores, aplicaciones y DNS. En su lugar, Proxy SOCKS5 expone puertos proxy locales (HTTP 127.0.0.1:1818, SOCKS5 127.0.0.1:1819) a los que puedes dirigir tus aplicaciones manualmente. Tu protocolo se conserva al cambiar de modo.',
  'help.protocol': 'Protocolo',
  'help.protocol.body': 'Conexión inteligente elige el protocolo que conecta más rápido. WireGuard, gool y MASQUE son los transportes base; MIM encadena dos saltos MASQUE. gool tiene dos topologías desde Core v2.3.0 (consulta Topología gool). Las opciones que terminan en "+ Psiphon" o "+ Tor" llevan tu tráfico a través de esa cadena de privacidad tras el túnel base sin necesidad de activar nada más. Predeterminado: WireGuard + Psiphon.',
  'help.psiphon': '+ Psiphon',
  'help.psiphon.body': 'El tráfico sale a través de la red Psiphon, por lo que el sitio que visitas ve una salida de Psiphon en lugar del túnel subyacente. Tu ubicación en Inicio muestra la salida real de Psiphon. Funciona con WireGuard, gool y MASQUE.',
  'help.tor': '+ Tor',
  'help.tor.body': 'El tráfico sale a través de la red Tor. Tu ubicación en Inicio muestra el país de salida real de Tor (solo lectura). Funciona con WireGuard, gool y MASQUE. Las primeras conexiones pueden tardar más mientras Tor descarga su directorio.',
  'help.masqueMethod': 'Método de conexión MASQUE',
  'help.masqueMethod.body': 'Elige cómo conecta MASQUE: HTTP/3 (QUIC) o HTTP/2 (TCP). El predeterminado es HTTP/2; si la red bloquea one, el otro suele funcionar. Este ajuste se aplica a MASQUE y MIM y se recuerda al cambiar de protocolo.',
  'help.goolMode': 'Topología gool',
  'help.goolMode.body': 'Aether Core v2.3.0 construye gool de dos formas. Transportado por MASQUE (predeterminado del núcleo) lleva un túnel WireGuard dentro de un túnel MASQUE, lo que cambia la dirección de salida; requiere que la red permita escanear una puerta de enlace MASQUE. Clásico (WARP-in-WARP) anida WireGuard dentro de WireGuard y mantiene una salida WARP simple; funciona en redes que bloquean el escaneo MASQUE. Si gool transportado por MASQUE no encuentra una puerta de enlace, la conexión recurre a Clásico una vez y la topología en ejecución se indica en el mensaje de conexión, nunca se cambia en silencio. Se ejecuta la opción que elijas aquí; la alternativa solo se selecciona cuando la tuya no puede escanear en esta red, y recuerda la que funcionó. Establecer un punto final WARP-in-WARP siempre selecciona Clásico.',
  'help.scan': 'Modo de escaneo',
  'help.scan.body': 'Indica con qué profundidad busca Aethon un punto final funcional. Turbo es el más rápido, Blindado es el más persistente en redes muy filtradas y Verificado (antes Sigilo) solo marca nodos que han demostrado responder. Predeterminado: Equilibrado.',
  'help.psiphonTransport': 'Transporte Psiphon',
  'help.psiphonTransport.body': 'Cómo alcanza su red el asistente de Psiphon dentro del túnel. Automático elige según las condiciones; Directo avoids repetidores con fachada web. Predeterminado: Automático.',
  'help.psiphonLocation': 'Ubicación de Psiphon',
  'help.psiphonLocation.body': 'Elige el país desde el que sale tu tráfico cuando se selecciona un protocolo + Psiphon. Automático deja que Psiphon decida. El selector de Inicio y este ajuste son la misma opción.',
  'help.split': 'Tunelización dividida',
  'help.split.body': 'El modo Incluir sends solo las aplicaciones seleccionadas a través de Aethon; el modo Excluir envía todo excepto ellas. Las aplicaciones del sistema están ocultas a menos que actives Mostrar aplicaciones del sistema; sus selecciones se conservan al volver a ocultarlas.',
  'help.mtu': 'MTU de VPN',
  'help.mtu.body': 'El tamaño de paquete del adaptador Aethon. Aethon lo limita automáticamente a lo que el protocolo seleccionado puede transportar; cámbialo solo ante problemas de red específicos.',
  'help.ech': 'ECH (Encrypted Client Hello)',
  'help.ech.body': 'Cifra el nombre del servidor en el saludo TLS. Automático lo usa donde sea compatible; Personalizado acepta una configuración en Base64.',
  'help.ipv6': 'Comportamiento de IPv6',
  'help.ipv6.body': 'Túnel enruta IPv6 junto con IPv4 cuando el núcleo lo admite; Bloquear mantiene IPv6 desactivado para evitar fugas fuera del túnel.',
  'help.reset': 'Restablecer valores',
  'help.reset.body': 'Restaura los valores predeterminados de configuración de Aethon (WireGuard + Psiphon, Automático, Automático, HTTP/2). Tu idioma, tema y tiempo diario conectado no forman parte de la configuración y se conservan.',

  'reset.title': '¿Restablecer ajustes?', 'reset.body': 'Esto restaurará los valores predeterminados de configuración de Aethon.',
  'reset.cancel': 'Cancelar', 'reset.confirm': 'Restablecer',

  'split.title': 'Tunelización dividida', 'split.help': 'Elige qué aplicaciones usan Aethon',
  'split.include': 'Incluir aplicaciones', 'split.exclude': 'Excluir aplicaciones',
  'split.select': 'Seleccionar aplicaciones', 'split.search': 'Buscar aplicaciones', 'split.add': 'Añadir ejecutable',
  'split.systemApps': 'Mostrar aplicaciones del sistema',
  'split.missing': 'Aplicación no encontrada',

  'settings.appearance': 'Apariencia', 'settings.system': 'Sistema', 'settings.light': 'Claro', 'settings.dark': 'Oscuro',
  'settings.language': 'Idioma',
  'settings.notifications': 'Notificaciones', 'settings.notificationsHelp': 'Administrar notificaciones de VPN y actualizaciones',
  'settings.manageNotifications': 'Administrar notificaciones',
  'settings.support': 'Soporte', 'settings.supportHelp': 'Detalles de conexión y estado para solución de problemas',
  'settings.openDiagnostics': 'Diagnóstico avanzado',
  'settings.orbStyle': 'Estilo del orbe', 'settings.orbClassic': 'Clásico', 'settings.orbMercury': 'Mercurio vivo',
  'settings.backup': 'Copia de seguridad y restauración', 'settings.backupHelp': 'Exportar o restaurar tu configuración de Aethon',
  'settings.export': 'Exportar configuración', 'settings.import': 'Importar configuración',

  'updates.automatic': 'Actualizaciones automáticas', 'updates.automaticHelp': 'Comprobar silenciosamente en segundo plano',
  'updates.current': 'Versión actual', 'updates.notChecked': 'No comprobado', 'updates.check': 'Buscar actualizaciones',
  'updates.download': 'Descargar', 'updates.install': 'Instalar', 'updates.checking': 'Buscando actualizaciones',
  'updates.upToDate': 'Actualizado', 'updates.available': 'Actualización disponible', 'updates.ready': 'Listo para instalar',
  'updates.failed': 'Error al actualizar',

  'about.title': 'Acerca de', 'about.original': 'Proyecto original: Aether',
  'about.originalCredit': 'Basado en el proyecto original Aether de CluvexStudio.',
  'about.application': 'Aplicación: Aethon VPN',
  'about.applicationCredit': 'Aplicación e interfaz Android/Windows desarrollada para Aether.',
  'about.version': 'Versión', 'about.coreVersion': 'Núcleo Aether',
  'about.coreEngine': 'Motor principal',
  'about.openSourceNote': 'Obtenido de la comunidad de código abierto más grande del mundo.',
  'about.desc.aether': 'Aether Core ofrece túneles ofuscados multiprotocolo con Smart Connect, MASQUE, WireGuard, gool, MIM y cadenas de privacidad Psiphon/Tor.',
  'about.desc.mihomo': 'Mihomo Core ofrece enrutamiento por reglas, medición automática de latencia y túneles híbridos de AWG, WireGuard y MASQUE con Psiphon u oVPN/vpnGate.',
  'about.desc.openvpn': 'oVPN Core ofrece redes privadas virtuales OpenVPN estándar con acceso rápido a nodos públicos vpnGate y perfiles Proton.',
  'engine.scanRefresh': 'Escanear y actualizar',
  'engine.scanSummary': '{nodes} nodos · {regions} regiones disponibles',
  'engine.cascadeHint': 'El prefijo fija automáticamente el nodo de menor latencia; el sufijo sigue el escaneo y la selección inferior',
  'engine.manualSelect': 'Selección manual',
  'engine.autoHint': 'Automático: elige el nodo accesible con menor latencia y cambia automáticamente si se desconecta.',
  'engine.dblClickHint': 'Doble clic para fijar nodo/región (sin cambio automático por caída)',
  'engine.noEndpoints': 'Pulsa Escanear y actualizar para detectar nodos o regiones disponibles',
  'engine.lockedToast': 'Punto final fijado',
  'engine.mihomoCfgLabel': 'Configuración YAML o suscripción Mihomo / Clash',
  'engine.awgCfgLabel': 'Configuración AmneziaWG (.conf)',
  'engine.ovpnCfgLabel': 'Perfil OpenVPN (.ovpn)',




  'picker.empty': 'No se encontraron aplicaciones', 'picker.added': 'Ejecutable añadido', 'picker.selected': 'seleccionadas',
  'toast.updated': 'Aethon está actualizado',
  'toast.backupSaved': 'Configuración exportada', 'toast.backupLoaded': 'Configuración importada', 'toast.backupInvalid': 'El archivo de copia de seguridad no es válido',
};

export const translations = { en, es, fa, ru, 'zh-CN': zhCN, 'zh-TW': zhTW };
let language = 'en';
export function t(key) {
  const selected = translations[language];
  if (selected && Object.hasOwn(selected, key)) return selected[key];
  if (Object.hasOwn(translations.en, key)) return translations.en[key];
  return key;
}

export function setLanguage(next) {
  language = Object.hasOwn(translations, next) ? next : 'en';
  document.documentElement.lang = language;
  document.documentElement.dir = language === 'fa' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-i18n]').forEach(node => node.textContent = t(node.dataset.i18n));
  document.querySelectorAll('[data-i18n-placeholder]').forEach(node => node.placeholder = t(node.dataset.i18nPlaceholder));
}
export function applyTranslations() { setLanguage(language); }
export function currentLanguage() { return language; }


