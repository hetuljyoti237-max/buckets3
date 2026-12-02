/* ==========================================================================
   NEXUS AI — Enterprise Cloud Intelligence Platform
   Vanilla JavaScript Controller (Static / AWS S3 Compatible)
   ========================================================================== */

(function () {
  "use strict";

  /* ------------------------------------------------------------------------
     1. Application State & Simulated Enterprise Datasets
     ------------------------------------------------------------------------ */
  const state = {
    theme: "dark",
    overviewTimeframe: "24h",
    analyticsRange: "7d",
    infraFilter: "all",
    infraQuery: "",
    activeStageIndex: 0,
    activityFilter: "all",
    inspectedResourceId: null,
    charts: {
      resource: null,
      volume: null,
      models: null,
    },
  };

  const kpiDatasets = {
    "24h": {
      storage: {
        value: "248.6 TB",
        delta: "+4.2%",
        context: "Across 14 S3 lakehouse buckets",
        series: [232, 235, 238, 240, 243, 246, 248.6],
      },
      processed: {
        value: "18.4 TB",
        delta: "+12.8%",
        context: "126 Glue ETL & streaming jobs",
        series: [12.1, 14.3, 13.8, 15.6, 16.9, 17.5, 18.4],
      },
      accuracy: {
        value: "98.7%",
        delta: "+0.4%",
        context: "Weighted across 3 active models",
        series: [97.9, 98.1, 98.2, 98.4, 98.5, 98.6, 98.7],
      },
      uptime: {
        value: "99.99%",
        delta: "0 incidents",
        context: "Multi-AZ failover verified",
        series: [99.98, 99.99, 99.99, 99.99, 99.99, 99.99, 99.99],
      },
    },
    "7d": {
      storage: {
        value: "248.6 TB",
        delta: "+8.9%",
        context: "+20.3 TB added over 7 days",
        series: [228, 231, 235, 239, 242, 245, 248.6],
      },
      processed: {
        value: "124.2 TB",
        delta: "+15.4%",
        context: "882 automated pipeline runs",
        series: [15.4, 16.8, 17.2, 18.1, 18.9, 19.4, 18.4],
      },
      accuracy: {
        value: "98.6%",
        delta: "+0.6%",
        context: "7-day rolling validation score",
        series: [97.8, 98.0, 98.2, 98.3, 98.5, 98.6, 98.7],
      },
      uptime: {
        value: "99.99%",
        delta: "100% SLA",
        context: "Zero unplanned node restarts",
        series: [99.99, 99.98, 99.99, 99.99, 99.99, 99.99, 99.99],
      },
    },
    "30d": {
      storage: {
        value: "248.6 TB",
        delta: "+19.4%",
        context: "Lifecycle tiering saved 31.2 TB",
        series: [208, 215, 222, 229, 236, 242, 248.6],
      },
      processed: {
        value: "518.9 TB",
        delta: "+22.1%",
        context: "3,740 scheduled & ad-hoc jobs",
        series: [14.2, 15.6, 16.5, 17.4, 17.9, 18.8, 18.4],
      },
      accuracy: {
        value: "98.5%",
        delta: "+1.1%",
        context: "Post-quantization drift < 0.08%",
        series: [97.4, 97.7, 98.0, 98.2, 98.4, 98.6, 98.7],
      },
      uptime: {
        value: "99.98%",
        delta: "1 maint window",
        context: "Scheduled Redshift patch (4m)",
        series: [99.97, 99.98, 99.99, 99.98, 99.99, 99.99, 99.99],
      },
    },
  };

  const infraServices = [
    {
      id: "s3",
      name: "Amazon S3 Storage",
      category: "storage",
      region: "us-east-1 · 14 Buckets",
      icon: "hard-drive",
      metric: "248.6 TB",
      subMetric: "68% allocated capacity",
      utilization: 68,
      status: "Healthy",
      footerLeft: "AES-256 KMS · Cross-Region Sync",
      specs: {
        "Allocated Capacity": "365.0 TB",
        "Active Objects": "142.8M",
        "Replication Lag": "1.2 sec",
        "Durability SLA": "99.999999999%",
      },
    },
    {
      id: "lambda",
      name: "AWS Lambda Executions",
      category: "compute",
      region: "Multi-Region · 142 Functions",
      icon: "zap",
      metric: "2.4 million",
      subMetric: "38 ms avg duration",
      utilization: 54,
      status: "Optimal",
      footerLeft: "0.02% error rate · Provisioned",
      specs: {
        "Invocations (24h)": "2,418,900",
        "P95 Duration": "64 ms",
        "Concurrent Peak": "1,180",
        "Cold Start Rate": "0.14%",
      },
    },
    {
      id: "ec2",
      name: "EC2 Compute Instances",
      category: "compute",
      region: "us-east-1 & eu-west-1",
      icon: "server",
      metric: "48 active",
      subMetric: "64% cluster CPU avg",
      utilization: 64,
      status: "Healthy",
      footerLeft: "c7g.8xlarge & p4d GPU nodes",
      specs: {
        "Running Instances": "48 / 64 max",
        "GPU Utilization": "71.4%",
        "Memory Pressure": "58.2%",
        "Auto-Scaling Policy": "Target 70% CPU",
      },
    },
    {
      id: "cloudfront",
      name: "CloudFront Requests",
      category: "compute",
      region: "Global Edge · 410+ PoPs",
      icon: "globe",
      metric: "18.2 million",
      subMetric: "99.4% cache hit ratio",
      utilization: 72,
      status: "Optimal",
      footerLeft: "19 ms median edge latency",
      specs: {
        "Requests (24h)": "18,240,510",
        "Cache Hit Ratio": "99.4%",
        "Origin Offload": "96.8%",
        "TLS Handshake": "TLS 1.3 Enforced",
      },
    },
    {
      id: "glue",
      name: "AWS Glue Jobs",
      category: "storage",
      region: "us-east-1 · Spark 3.5",
      icon: "workflow",
      metric: "126 completed",
      subMetric: "100% SLA compliance",
      utilization: 81,
      status: "Healthy",
      footerLeft: "4m 12s avg ETL runtime",
      specs: {
        "Completed (24h)": "126 jobs",
        "Allocated DPUs": "320 Workers",
        "Schema Drift Checks": "Passed",
        "Failed Jobs": "0",
      },
    },
    {
      id: "redshift",
      name: "Redshift Warehouse",
      category: "storage",
      region: "ra3.16xlarge · 12 Nodes",
      icon: "database",
      metric: "Healthy",
      subMetric: "4.8 TB/hr query scan",
      utilization: 59,
      status: "Healthy",
      footerLeft: "Concurrency scaling ready",
      specs: {
        "Cluster Status": "Available · Healthy",
        "Active Queries": "34 concurrent",
        "WLM Queue Wait": "12 ms",
        "Storage Used": "84.2 TB managed",
      },
    },
  ];

  const pipelineStages = [
    {
      id: "sources",
      step: "Stage 01",
      name: "Data Sources",
      layer: "Ingestion Layer",
      description:
        "Real-time telemetry streams from enterprise ERP connectors, Kafka event brokers, and application webhooks.",
      status: "Streaming Nominal",
      records: 42840120,
      completion: 98.4,
      throughput: "1.94 GB/s",
      sla: "99.97%",
    },
    {
      id: "s3",
      step: "Stage 02",
      name: "Amazon S3",
      layer: "Lakehouse Landing Zone",
      description:
        "Partitioned raw and bronze-tier Parquet objects written atomically with Iceberg table metadata.",
      status: "Ingesting Active",
      records: 42110500,
      completion: 96.8,
      throughput: "2.35 GB/s",
      sla: "99.99%",
    },
    {
      id: "glue",
      step: "Stage 03",
      name: "AWS Glue",
      layer: "Distributed Transformation",
      description:
        "Serverless Apache Spark jobs executing schema validation, PII tokenization, and columnar compaction.",
      status: "Transforming Batch",
      records: 39820400,
      completion: 93.2,
      throughput: "1.62 GB/s",
      sla: "99.95%",
    },
    {
      id: "redshift",
      step: "Stage 04",
      name: "Amazon Redshift",
      layer: "Analytical Warehouse",
      description:
        "Columnar OLAP tables refreshed via zero-ETL incremental merges and automated vacuum optimization.",
      status: "Indexed & Ready",
      records: 38910000,
      completion: 95.1,
      throughput: "4.80 TB/hr",
      sla: "99.99%",
    },
    {
      id: "quicksight",
      step: "Stage 05",
      name: "Amazon QuickSight",
      layer: "BI & Executive Reporting",
      description:
        "SPICE in-memory datasets synchronized for sub-second executive dashboards and anomaly alerts.",
      status: "Visualizing Live",
      records: 38910000,
      completion: 100.0,
      throughput: "14,200 queries/hr",
      sla: "99.99%",
    },
  ];

  const pipelineJobs = [
    {
      dataset: "clickstream_events_v4",
      stage: "AWS Glue",
      status: "Completed",
      records: "14,280,400",
      completion: "100.0%",
      duration: "3m 48s",
    },
    {
      dataset: "billing_ledger_parquet",
      stage: "Amazon Redshift",
      status: "Completed",
      records: "8,940,110",
      completion: "100.0%",
      duration: "2m 19s",
    },
    {
      dataset: "telemetry_iot_stream",
      stage: "Amazon S3",
      status: "Streaming",
      records: "12,410,980",
      completion: "94.6%",
      duration: "Live",
    },
    {
      dataset: "ml_feature_store_daily",
      stage: "Amazon QuickSight",
      status: "Completed",
      records: "7,208,630",
      completion: "100.0%",
      duration: "4m 05s",
    },
  ];

  const aiModels = [
    {
      id: "nexusgpt",
      name: "NexusGPT Enterprise",
      domain: "Enterprise Reasoning & Document Synthesis",
      status: "Production",
      accuracy: 98.9,
      inferences: "1.42M",
      inferencesRaw: 1420000,
      latencyMs: 42,
      throughputScore: 92,
      cluster: "p4d.24xlarge · 8x A100",
    },
    {
      id: "visioncore",
      name: "VisionCore V4",
      domain: "Multimodal Visual Inspection & OCR",
      status: "Production",
      accuracy: 98.4,
      inferences: "864K",
      inferencesRaw: 864000,
      latencyMs: 28,
      throughputScore: 95,
      cluster: "g5.12xlarge · TensorRT",
    },
    {
      id: "predictiq",
      name: "PredictIQ Analytics",
      domain: "Time-Series Forecasting & Anomaly Detection",
      status: "Active",
      accuracy: 98.7,
      inferences: "612K",
      inferencesRaw: 612000,
      latencyMs: 19,
      throughputScore: 98,
      cluster: "inf2.8xlarge · Inferentia2",
    },
  ];

  const analyticsSeries = {
    "7d": {
      labels: ["Nov 26", "Nov 27", "Nov 28", "Nov 29", "Nov 30", "Dec 01", "Dec 02"],
      computePct: [61, 64, 68, 66, 72, 74, 71],
      storageTb: [228, 232, 236, 239, 243, 246, 248.6],
      rawTb: [16.2, 17.4, 16.9, 18.1, 19.2, 18.8, 19.6],
      curatedTb: [14.1, 15.3, 14.9, 16.4, 17.5, 17.2, 18.4],
      resourceSummary: "Peak Compute 74.0% · 248.6 TB",
      volumeSummary: "18.4 TB avg / day",
    },
    "30d": {
      labels: ["W1", "W2", "W3", "W4"],
      computePct: [58, 63, 69, 72],
      storageTb: [212, 224, 237, 248.6],
      rawTb: [112, 121, 129, 136],
      curatedTb: [98, 108, 117, 124.2],
      resourceSummary: "Peak Compute 72.0% · +19.4% Storage",
      volumeSummary: "124.2 TB / week",
    },
    "90d": {
      labels: ["September", "October", "November", "December (MTD)"],
      computePct: [54, 61, 68, 71],
      storageTb: [176, 199, 229, 248.6],
      rawTb: [420, 468, 515, 542],
      curatedTb: [378, 426, 474, 518.9],
      resourceSummary: "90-Day Growth +41.2% · 248.6 TB",
      volumeSummary: "518.9 TB / month",
    },
  };

  const notifications = [
    {
      id: "n1",
      title: "Data pipeline completed successfully",
      body: "clickstream_events_v4 merged 14.28M records into Redshift.",
      time: "4m ago",
      icon: "check-circle-2",
      unread: true,
    },
    {
      id: "n2",
      title: "New AI model deployed",
      body: "NexusGPT Enterprise promoted to us-east-1 production endpoint.",
      time: "28m ago",
      icon: "brain-circuit",
      unread: true,
    },
    {
      id: "n3",
      title: "Cloud storage utilization updated",
      body: "Amazon S3 lakehouse reached 248.6 TB across 14 buckets.",
      time: "1h ago",
      icon: "hard-drive",
      unread: true,
    },
  ];

  const activityLog = [
    {
      id: "a1",
      category: "pipeline",
      title: "Data pipeline completed successfully",
      detail: "AWS Glue ETL job processed 14.28M clickstream records into Redshift.",
      status: "Completed",
      timestamp: "Today · 03:05:18",
      icon: "workflow",
      tone: "is-success",
    },
    {
      id: "a2",
      category: "ai",
      title: "New AI model deployed",
      detail: "NexusGPT Enterprise endpoint scaled to 8x A100 nodes (98.9% accuracy).",
      status: "Deployed",
      timestamp: "Today · 02:41:09",
      icon: "brain-circuit",
      tone: "is-cyan",
    },
    {
      id: "a3",
      category: "infra",
      title: "Cloud storage utilization updated",
      detail: "Amazon S3 Intelligent-Tiering compacted 4.1 TB into Glacier Instant Retrieval.",
      status: "Verified",
      timestamp: "Today · 01:52:44",
      icon: "hard-drive",
      tone: "is-success",
    },
    {
      id: "a4",
      category: "pipeline",
      title: "Redshift warehouse optimization completed",
      detail: "Automated sort-key re-indexing lowered P95 analytical query latency by 14%.",
      status: "Optimal",
      timestamp: "Today · 00:30:12",
      icon: "database",
      tone: "is-success",
    },
    {
      id: "a5",
      category: "infra",
      title: "Infrastructure health check passed",
      detail: "All 48 EC2 instances, 142 Lambda functions, and 410 edge PoPs verified.",
      status: "Healthy",
      timestamp: "Yesterday · 23:15:00",
      icon: "shield-check",
      tone: "is-success",
    },
  ];

  /* ------------------------------------------------------------------------
     2. DOM Helpers & Icon Refresh
     ------------------------------------------------------------------------ */
  function $(selector) {
    return document.querySelector(selector);
  }

  function $$(selector) {
    return Array.from(document.querySelectorAll(selector));
  }

  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      try {
        window.lucide.createIcons();
      } catch (_err) {
        // Ignore icon hydration errors if CDN fails
      }
    }
  }

  function showToast(message) {
    const region = $("#toast-region");
    if (!region) return;
    const item = document.createElement("div");
    item.className = "toast-item";
    item.textContent = message;
    region.appendChild(item);

    setTimeout(() => {
      item.style.opacity = "0";
      item.style.transform = "translateY(6px)";
      setTimeout(() => item.remove(), 180);
    }, 3200);
  }

  function formatCurrentTimestamp() {
    const now = new Date();
    const datePart = now.toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    });
    const timePart = now.toLocaleTimeString("en-US", {
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    return `${datePart} · ${timePart}`;
  }

  function addActivityEvent(category, title, detail, status, icon, tone) {
    const now = new Date();
    const timeStr = now.toLocaleTimeString("en-US", {
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    activityLog.unshift({
      id: `evt-${Date.now()}`,
      category,
      title,
      detail,
      status,
      timestamp: `Today · ${timeStr}`,
      icon: icon || "activity",
      tone: tone || "is-success",
    });
    if (activityLog.length > 14) {
      activityLog.pop();
    }
    renderActivityFeed();
  }

  /* ------------------------------------------------------------------------
     3. Theme Management (Dark / Light)
     ------------------------------------------------------------------------ */
  function initTheme() {
    let saved = "dark";
    try {
      const stored = localStorage.getItem("nexus-theme");
      if (stored === "light" || stored === "dark") {
        saved = stored;
      }
    } catch (_err) {
      // Storage unavailable
    }
    applyTheme(saved, false);

    const toggleBtn = $("#theme-toggle-btn");
    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        const next = state.theme === "dark" ? "light" : "dark";
        applyTheme(next, true);
      });
    }
  }

  function applyTheme(theme, persist) {
    state.theme = theme;
    document.documentElement.setAttribute("data-theme", theme);
    if (persist) {
      try {
        localStorage.setItem("nexus-theme", theme);
      } catch (_err) {
        // Ignore storage write error
      }
      showToast(`Switched to ${theme === "dark" ? "Dark" : "Light"} mode`);
    }
    renderCharts();
  }

  /* ------------------------------------------------------------------------
     4. Live Clock
     ------------------------------------------------------------------------ */
  function initClock() {
    const clockEl = $("#live-clock");
    if (!clockEl) return;
    const update = () => {
      clockEl.textContent = formatCurrentTimestamp();
    };
    update();
    setInterval(update, 1000);
  }

  /* ------------------------------------------------------------------------
     5. Navigation, Scroll-Spy & Dropdowns
     ------------------------------------------------------------------------ */
  function initNavigation() {
    const mobileBtn = $("#mobile-menu-btn");
    const mobileDrawer = $("#mobile-nav-drawer");

    if (mobileBtn && mobileDrawer) {
      mobileBtn.addEventListener("click", () => {
        const isHidden = mobileDrawer.hasAttribute("hidden");
        if (isHidden) {
          mobileDrawer.removeAttribute("hidden");
          mobileBtn.setAttribute("aria-expanded", "true");
        } else {
          mobileDrawer.setAttribute("hidden", "");
          mobileBtn.setAttribute("aria-expanded", "false");
        }
      });

      $$(".mobile-nav-link").forEach((link) => {
        link.addEventListener("click", () => {
          mobileDrawer.setAttribute("hidden", "");
          mobileBtn.setAttribute("aria-expanded", "false");
        });
      });
    }

    // Hero topology hotspots smooth scroll
    $$("[data-scroll-target]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetSelector = btn.getAttribute("data-scroll-target");
        const targetEl = targetSelector ? $(targetSelector) : null;
        if (targetEl) {
          targetEl.scrollIntoView({ behavior: "smooth" });
        }
      });
    });

    // Scroll-spy for top navigation links
    const navLinks = $$(".primary-nav .nav-link");
    const observedSections = navLinks
      .map((link) => {
        const id = link.getAttribute("data-section");
        return id ? document.getElementById(id) : null;
      })
      .filter(Boolean);

    if ("IntersectionObserver" in window && observedSections.length) {
      const spy = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const activeId = entry.target.id;
              navLinks.forEach((link) => {
                link.classList.toggle("active", link.getAttribute("data-section") === activeId);
              });
            }
          });
        },
        { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
      );
      observedSections.forEach((sec) => spy.observe(sec));
    }

    // Dropdown toggles (Notifications & Profile)
    const notifBtn = $("#notifications-btn");
    const notifPanel = $("#notifications-panel");
    const profileBtn = $("#profile-btn");
    const profilePanel = $("#profile-panel");

    function closeAllDropdowns() {
      if (notifPanel && notifBtn) {
        notifPanel.setAttribute("hidden", "");
        notifBtn.setAttribute("aria-expanded", "false");
      }
      if (profilePanel && profileBtn) {
        profilePanel.setAttribute("hidden", "");
        profileBtn.setAttribute("aria-expanded", "false");
      }
    }

    if (notifBtn && notifPanel) {
      notifBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const willOpen = notifPanel.hasAttribute("hidden");
        closeAllDropdowns();
        if (willOpen) {
          notifPanel.removeAttribute("hidden");
          notifBtn.setAttribute("aria-expanded", "true");
        }
      });
    }

    if (profileBtn && profilePanel) {
      profileBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const willOpen = profilePanel.hasAttribute("hidden");
        closeAllDropdowns();
        if (willOpen) {
          profilePanel.removeAttribute("hidden");
          profileBtn.setAttribute("aria-expanded", "true");
        }
      });
    }

    document.addEventListener("click", (e) => {
      if (!e.target.closest(".popover-anchor")) {
        closeAllDropdowns();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeAllDropdowns();
        closeAllModals();
      }
    });

    // Profile menu actions
    $$("#profile-panel [data-nav-target]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = $(btn.getAttribute("data-nav-target"));
        closeAllDropdowns();
        if (target) target.scrollIntoView({ behavior: "smooth" });
      });
    });

    const openDocsBtn = $("#open-docs-from-profile");
    if (openDocsBtn) {
      openDocsBtn.addEventListener("click", () => {
        closeAllDropdowns();
        openModal("docs-modal");
      });
    }

    const profileRefreshBtn = $("#profile-refresh-btn");
    if (profileRefreshBtn) {
      profileRefreshBtn.addEventListener("click", () => {
        closeAllDropdowns();
        refreshDashboardMetrics();
      });
    }
  }

  /* ------------------------------------------------------------------------
     6. Notifications Panel
     ------------------------------------------------------------------------ */
  function renderNotifications() {
    const listEl = $("#notification-list");
    const counterEl = $("#unread-counter");
    const summaryEl = $("#notifications-summary");
    if (!listEl) return;

    const unreadCount = notifications.filter((n) => n.unread).length;
    if (counterEl) {
      counterEl.textContent = String(unreadCount);
      if (unreadCount === 0) {
        counterEl.setAttribute("hidden", "");
      } else {
        counterEl.removeAttribute("hidden");
      }
    }
    if (summaryEl) {
      summaryEl.textContent =
        unreadCount === 0 ? "All notifications read" : `${unreadCount} unread alerts`;
    }

    listEl.innerHTML = "";
    notifications.forEach((item) => {
      const li = document.createElement("li");
      li.className = `notification-item${item.unread ? " unread" : ""}`;
      li.innerHTML = `
        <span class="notif-icon" aria-hidden="true">
          <i data-lucide="${item.icon}"></i>
        </span>
        <div>
          <p class="notif-title">${item.title}</p>
          <p class="notif-body">${item.body}</p>
          <span class="notif-time tabular-nums">${item.time}</span>
        </div>
      `;
      li.addEventListener("click", () => {
        item.unread = false;
        renderNotifications();
      });
      listEl.appendChild(li);
    });

    refreshIcons();
  }

  function initNotifications() {
    renderNotifications();
    const markAllBtn = $("#mark-all-read-btn");
    if (markAllBtn) {
      markAllBtn.addEventListener("click", () => {
        notifications.forEach((n) => {
          n.unread = false;
        });
        renderNotifications();
        showToast("All notifications marked as read");
      });
    }
  }

  /* ------------------------------------------------------------------------
     7. Overview KPI Dashboard & Sparklines
     ------------------------------------------------------------------------ */
  function drawSparkline(svgId, values, colorHex) {
    const svg = document.getElementById(svgId);
    if (!svg || !values.length) return;

    const width = 120;
    const height = 32;
    const pad = 3;
    const min = Math.min(...values);
    const max = Math.max(...values);
    const span = max - min || 1;

    const points = values.map((val, idx) => {
      const x = (idx / (values.length - 1)) * (width - pad * 2) + pad;
      const y = height - pad - ((val - min) / span) * (height - pad * 2);
      return [x, y];
    });

    const linePath = points
      .map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`)
      .join(" ");

    const areaPath = `${linePath} L${points[points.length - 1][0].toFixed(1)},${height} L${points[0][0].toFixed(1)},${height} Z`;
    const gradId = `grad-${svgId}`;

    svg.innerHTML = `
      <defs>
        <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${colorHex}" stop-opacity="0.32" />
          <stop offset="100%" stop-color="${colorHex}" stop-opacity="0.0" />
        </linearGradient>
      </defs>
      <path d="${areaPath}" fill="url(#${gradId})" />
      <path d="${linePath}" fill="none" stroke="${colorHex}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
    `;
  }

  function renderKPIs() {
    const data = kpiDatasets[state.overviewTimeframe];
    if (!data) return;

    $("#kpi-storage-val").textContent = data.storage.value;
    $("#kpi-storage-delta").textContent = data.storage.delta;
    $("#kpi-storage-context").textContent = data.storage.context;

    $("#kpi-processed-val").textContent = data.processed.value;
    $("#kpi-processed-delta").textContent = data.processed.delta;
    $("#kpi-processed-context").textContent = data.processed.context;

    $("#kpi-accuracy-val").textContent = data.accuracy.value;
    $("#kpi-accuracy-delta").textContent = data.accuracy.delta;
    $("#kpi-accuracy-context").textContent = data.accuracy.context;

    $("#kpi-uptime-val").textContent = data.uptime.value;
    $("#kpi-uptime-delta").textContent = data.uptime.delta;
    $("#kpi-uptime-context").textContent = data.uptime.context;

    drawSparkline("spark-storage", data.storage.series, "#8B5CF6");
    drawSparkline("spark-processed", data.processed.series, "#22D3EE");
    drawSparkline("spark-accuracy", data.accuracy.series, "#22C55E");
    drawSparkline("spark-uptime", data.uptime.series, "#22C55E");
  }

  function refreshDashboardMetrics() {
    const ds = kpiDatasets[state.overviewTimeframe];
    // Apply subtle realistic sample drift to simulated metrics
    const storageBump = +(248.2 + Math.random() * 1.4).toFixed(1);
    const processedBump = +(18.1 + Math.random() * 1.2).toFixed(1);
    const accuracyBump = +(98.6 + Math.random() * 0.3).toFixed(1);

    ds.storage.value = `${storageBump} TB`;
    ds.storage.series = [...ds.storage.series.slice(1), storageBump];

    if (state.overviewTimeframe === "24h") {
      ds.processed.value = `${processedBump} TB`;
      ds.processed.series = [...ds.processed.series.slice(1), processedBump];
    }

    ds.accuracy.value = `${accuracyBump}%`;
    ds.accuracy.series = [...ds.accuracy.series.slice(1), accuracyBump];

    // Slightly jitter Lambda & CloudFront cards
    const lambdaM = (2.38 + Math.random() * 0.08).toFixed(2);
    const cfM = (18.1 + Math.random() * 0.4).toFixed(1);
    const s3Service = infraServices.find((s) => s.id === "s3");
    const lambdaService = infraServices.find((s) => s.id === "lambda");
    const cfService = infraServices.find((s) => s.id === "cloudfront");
    if (s3Service) s3Service.metric = `${storageBump} TB`;
    if (lambdaService) lambdaService.metric = `${lambdaM} million`;
    if (cfService) cfService.metric = `${cfM} million`;

    renderKPIs();
    renderInfraGrid();
    renderCharts();

    addActivityEvent(
      "infra",
      "Dashboard telemetry snapshot refreshed",
      `Verified ${storageBump} TB lakehouse storage and ${accuracyBump}% fleet accuracy.`,
      "Synced",
      "refresh-cw",
      "is-cyan"
    );

    showToast("Telemetry metrics refreshed");
  }

  function initOverviewDashboard() {
    renderKPIs();

    $$("[data-timeframe]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.overviewTimeframe = btn.getAttribute("data-timeframe") || "24h";
        $$("[data-timeframe]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderKPIs();
      });
    });

    const refreshBtn = $("#refresh-dashboard-btn");
    if (refreshBtn) {
      refreshBtn.addEventListener("click", refreshDashboardMetrics);
    }
  }

  /* ------------------------------------------------------------------------
     8. Cloud Infrastructure Cards & Inspector Modal
     ------------------------------------------------------------------------ */
  function renderInfraGrid() {
    const grid = $("#infra-grid");
    const emptyEl = $("#infra-empty-state");
    if (!grid) return;

    const q = state.infraQuery.trim().toLowerCase();
    const filtered = infraServices.filter((svc) => {
      const catMatch = state.infraFilter === "all" || svc.category === state.infraFilter;
      const textMatch =
        !q ||
        svc.name.toLowerCase().includes(q) ||
        svc.region.toLowerCase().includes(q) ||
        svc.metric.toLowerCase().includes(q);
      return catMatch && textMatch;
    });

    grid.innerHTML = "";

    if (!filtered.length) {
      if (emptyEl) emptyEl.removeAttribute("hidden");
      return;
    }

    if (emptyEl) emptyEl.setAttribute("hidden", "");

    filtered.forEach((svc) => {
      const card = document.createElement("article");
      card.className = "infra-card";
      card.innerHTML = `
        <div class="infra-card-head">
          <div class="infra-service-id">
            <span class="infra-icon" aria-hidden="true">
              <i data-lucide="${svc.icon}"></i>
            </span>
            <div>
              <h3 class="infra-name">${svc.name}</h3>
              <p class="infra-region">${svc.region}</p>
            </div>
          </div>
          <span class="status-label">
            <i data-lucide="check-circle-2" aria-hidden="true"></i>
            <span>${svc.status}</span>
          </span>
        </div>

        <div class="infra-metric-row">
          <span class="infra-metric-val tabular-nums">${svc.metric}</span>
          <span class="infra-metric-sub tabular-nums">${svc.subMetric}</span>
        </div>

        <div class="progress-track" aria-label="Utilization ${svc.utilization}%">
          <div class="progress-fill" style="width: ${svc.utilization}%"></div>
        </div>

        <div class="infra-card-foot">
          <span>${svc.footerLeft}</span>
          <button type="button" class="inspect-btn" data-inspect-id="${svc.id}">
            Inspect
          </button>
        </div>
      `;
      grid.appendChild(card);
    });

    $$("[data-inspect-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        openResourceInspector(btn.getAttribute("data-inspect-id"));
      });
    });

    refreshIcons();
  }

  function openResourceInspector(serviceId) {
    const svc = infraServices.find((item) => item.id === serviceId);
    if (!svc) return;

    state.inspectedResourceId = svc.id;
    $("#resource-modal-kicker").textContent = `${svc.region} · ${svc.status}`;
    $("#resource-modal-title").textContent = svc.name;

    const specsHtml = Object.entries(svc.specs)
      .map(
        ([k, v]) => `
        <div class="modal-kv-item">
          <span>${k}</span>
          <strong class="tabular-nums">${v}</strong>
        </div>
      `
      )
      .join("");

    $("#resource-modal-body").innerHTML = `
      <div class="modal-kv-grid">${specsHtml}</div>
      <div class="stage-progress-block">
        <div class="stage-progress-labels">
          <span>Allocated Resource Load</span>
          <span class="tabular-nums">${svc.utilization}%</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width: ${svc.utilization}%"></div>
        </div>
      </div>
    `;

    openModal("resource-modal");
  }

  function initInfrastructure() {
    renderInfraGrid();

    $$("[data-infra-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.infraFilter = btn.getAttribute("data-infra-filter") || "all";
        $$("[data-infra-filter]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderInfraGrid();
      });
    });

    const searchInput = $("#infra-search-input");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        state.infraQuery = e.target.value;
        renderInfraGrid();
      });
    }

    const resetBtn = $("#reset-infra-filter-btn");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        state.infraFilter = "all";
        state.infraQuery = "";
        if (searchInput) searchInput.value = "";
        $$("[data-infra-filter]").forEach((b) => {
          b.classList.toggle("active", b.getAttribute("data-infra-filter") === "all");
        });
        renderInfraGrid();
      });
    }

    const healthCheckBtn = $("#modal-run-health-check");
    if (healthCheckBtn) {
      healthCheckBtn.addEventListener("click", () => {
        const svc = infraServices.find((s) => s.id === state.inspectedResourceId);
        if (!svc) return;
        addActivityEvent(
          "infra",
          `${svc.name} health check passed`,
          `Verified ${svc.metric} in ${svc.region} with zero latency anomalies.`,
          "Healthy",
          "shield-check",
          "is-success"
        );
        closeAllModals();
        showToast(`${svc.name} passed diagnostic check`);
      });
    }
  }

  /* ------------------------------------------------------------------------
     9. Data Intelligence Pipeline
     ------------------------------------------------------------------------ */
  function renderPipeline() {
    const track = $("#pipeline-track");
    if (!track) return;

    track.innerHTML = "";
    pipelineStages.forEach((stage, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `pipeline-stage-btn${idx === state.activeStageIndex ? " active" : ""}`;
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", idx === state.activeStageIndex ? "true" : "false");
      btn.innerHTML = `
        <div class="stage-step-row">
          <span class="tabular-nums">${stage.step}</span>
          <span class="tabular-nums">${stage.completion.toFixed(1)}%</span>
        </div>
        <span class="stage-name">${stage.name}</span>
        <span class="stage-mini-stat tabular-nums">${(stage.records / 1e6).toFixed(1)}M records</span>
      `;
      btn.addEventListener("click", () => {
        state.activeStageIndex = idx;
        renderPipeline();
      });
      track.appendChild(btn);
    });

    const active = pipelineStages[state.activeStageIndex];
    $("#stage-eyebrow").textContent = `Stage ${state.activeStageIndex + 1} of ${pipelineStages.length} · ${active.layer}`;
    $("#stage-title").textContent = active.name;
    $("#stage-desc").textContent = active.description;
    $("#stage-completion-pct").textContent = `${active.completion.toFixed(1)}%`;
    $("#stage-completion-bar").style.width = `${active.completion}%`;
    $("#stage-status").innerHTML = `
      <i data-lucide="check-circle-2" aria-hidden="true"></i>
      <span>${active.status}</span>
    `;
    $("#stage-records").textContent = active.records.toLocaleString("en-US");
    $("#stage-throughput").textContent = active.throughput;
    $("#stage-sla").textContent = active.sla;

    renderPipelineJobs();
    refreshIcons();
  }

  function renderPipelineJobs() {
    const tbody = $("#pipeline-jobs-tbody");
    if (!tbody) return;
    tbody.innerHTML = pipelineJobs
      .map(
        (job) => `
      <tr>
        <td class="table-dataset-name">${job.dataset}</td>
        <td>${job.stage}</td>
        <td><span class="status-text-ok">${job.status}</span></td>
        <td class="num-col tabular-nums">${job.records}</td>
        <td class="num-col tabular-nums">${job.completion}</td>
        <td class="num-col tabular-nums">${job.duration}</td>
      </tr>
    `
      )
      .join("");
  }

  function initPipeline() {
    renderPipeline();
    const runBtn = $("#run-pipeline-btn");
    if (!runBtn) return;

    runBtn.addEventListener("click", () => {
      runBtn.disabled = true;
      let step = 0;
      const timer = setInterval(() => {
        state.activeStageIndex = step;
        pipelineStages[step].records += Math.floor(12000 + Math.random() * 24000);
        pipelineStages[step].completion = Math.min(100, +(pipelineStages[step].completion + 0.3).toFixed(1));
        renderPipeline();
        step += 1;

        if (step >= pipelineStages.length) {
          clearInterval(timer);
          runBtn.disabled = false;
          $("#batch-summary-label").textContent = `4 active streams · Batch completed at ${formatCurrentTimestamp()}`;
          addActivityEvent(
            "pipeline",
            "Data pipeline completed successfully",
            "End-to-end S3 → Glue → Redshift → QuickSight batch synchronized.",
            "Completed",
            "workflow",
            "is-success"
          );
          showToast("Pipeline batch synchronized across all 5 stages");
        }
      }, 280);
    });
  }

  /* ------------------------------------------------------------------------
     10. AI Intelligence Models
     ------------------------------------------------------------------------ */
  function renderModels() {
    const grid = $("#models-grid");
    const compBars = $("#model-comparison-bars");
    if (!grid || !compBars) return;

    grid.innerHTML = "";
    aiModels.forEach((model) => {
      const card = document.createElement("article");
      card.className = "model-card";
      card.innerHTML = `
        <div class="model-card-head">
          <div>
            <h3 class="model-title">${model.name}</h3>
            <p class="model-domain">${model.domain}</p>
          </div>
          <span class="status-label">
            <i data-lucide="check-circle-2" aria-hidden="true"></i>
            <span>${model.status}</span>
          </span>
        </div>

        <div class="model-metrics-list">
          <div>
            <span class="model-stat-label">Accuracy</span>
            <span class="model-stat-value tabular-nums">${model.accuracy.toFixed(1)}%</span>
          </div>
          <div>
            <span class="model-stat-label">Inferences</span>
            <span class="model-stat-value tabular-nums">${model.inferences}</span>
          </div>
          <div>
            <span class="model-stat-label">Avg Latency</span>
            <span class="model-stat-value tabular-nums">${model.latencyMs} ms</span>
          </div>
        </div>

        <div class="model-card-foot">
          <span class="tabular-nums">${model.cluster}</span>
          <button type="button" class="inspect-btn" data-eval-model="${model.id}">
            Evaluate
          </button>
        </div>
      `;
      grid.appendChild(card);
    });

    compBars.innerHTML = aiModels
      .map((model) => {
        const latencyEfficiency = Math.max(40, Math.min(99, 100 - model.latencyMs * 0.7));
        return `
        <div class="comp-row">
          <span class="comp-model-name">${model.name}</span>
          <div class="comp-bars-stack">
            <div class="comp-bar-track" title="Accuracy ${model.accuracy.toFixed(1)}%">
              <div class="comp-bar-fill-violet" style="width: ${model.accuracy}%"></div>
            </div>
            <div class="comp-bar-track" title="Latency Efficiency ${latencyEfficiency.toFixed(0)}%">
              <div class="comp-bar-fill-cyan" style="width: ${latencyEfficiency}%"></div>
            </div>
          </div>
          <span class="comp-values tabular-nums">${model.accuracy.toFixed(1)}% · ${model.latencyMs} ms</span>
        </div>
      `;
      })
      .join("");

    $$("[data-eval-model]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const model = aiModels.find((m) => m.id === btn.getAttribute("data-eval-model"));
        if (!model) return;
        model.inferencesRaw += 18500;
        model.inferences =
          model.inferencesRaw >= 1e6
            ? `${(model.inferencesRaw / 1e6).toFixed(2)}M`
            : `${Math.round(model.inferencesRaw / 1e3)}K`;
        renderModels();
        renderCharts();
        addActivityEvent(
          "ai",
          `${model.name} validation benchmark completed`,
          `Confirmed ${model.accuracy.toFixed(1)}% accuracy at ${model.latencyMs} ms average latency.`,
          "Passed",
          "brain-circuit",
          "is-cyan"
        );
        showToast(`${model.name} evaluation passed (${model.accuracy.toFixed(1)}%)`);
      });
    });

    refreshIcons();
  }

  function initModels() {
    renderModels();
    const benchBtn = $("#benchmark-models-btn");
    if (benchBtn) {
      benchBtn.addEventListener("click", () => {
        aiModels.forEach((m) => {
          m.accuracy = Math.min(99.5, +(m.accuracy + (Math.random() * 0.2 - 0.05)).toFixed(1));
          m.latencyMs = Math.max(15, Math.round(m.latencyMs + (Math.random() * 4 - 2)));
        });
        renderModels();
        renderCharts();
        addActivityEvent(
          "ai",
          "AI model benchmark suite executed",
          "Updated validation accuracy and P50 latency metrics across all 3 production models.",
          "Completed",
          "gauge",
          "is-cyan"
        );
        showToast("Benchmark suite completed across 3 models");
      });
    }
  }

  /* ------------------------------------------------------------------------
     11. Operational Analytics (Chart.js + Graceful Fallback)
     ------------------------------------------------------------------------ */
  function getChartColors() {
    const isDark = state.theme === "dark";
    return {
      text: isDark ? "#94A3B8" : "#475569",
      grid: isDark ? "rgba(148, 163, 184, 0.1)" : "rgba(15, 23, 42, 0.08)",
      tooltipBg: isDark ? "#141C30" : "#0F172A",
      tooltipBorder: isDark ? "rgba(148, 163, 184, 0.24)" : "rgba(15, 23, 42, 0.2)",
      violet: isDark ? "#8B5CF6" : "#7C3AED",
      violetSoft: isDark ? "rgba(139, 92, 246, 0.18)" : "rgba(124, 58, 237, 0.14)",
      cyan: isDark ? "#22D3EE" : "#0891B2",
      cyanSoft: isDark ? "rgba(34, 211, 238, 0.16)" : "rgba(8, 145, 178, 0.14)",
      green: isDark ? "#22C55E" : "#16A34A",
    };
  }

  function destroyCharts() {
    Object.keys(state.charts).forEach((key) => {
      if (state.charts[key]) {
        state.charts[key].destroy();
        state.charts[key] = null;
      }
    });
  }

  function renderChartFallbacks(rangeData) {
    const resFb = $("#fallback-resource");
    const volFb = $("#fallback-volume");
    const modFb = $("#fallback-models");

    if (resFb) {
      resFb.removeAttribute("hidden");
      resFb.innerHTML = `
        <strong>Chart visualization fallback (offline mode)</strong>
        <span>Periods: ${rangeData.labels.join(" · ")}</span>
        <span>Compute Load (%): ${rangeData.computePct.join("%, ")}%</span>
        <span>S3 Storage (TB): ${rangeData.storageTb.join(" TB, ")} TB</span>
      `;
    }
    if (volFb) {
      volFb.removeAttribute("hidden");
      volFb.innerHTML = `
        <strong>Daily Data Volume Summary</strong>
        <span>Raw Ingested (TB): ${rangeData.rawTb.join(", ")}</span>
        <span>Curated Parquet (TB): ${rangeData.curatedTb.join(", ")}</span>
      `;
    }
    if (modFb) {
      modFb.removeAttribute("hidden");
      modFb.innerHTML = aiModels
        .map((m) => `<span>${m.name}: ${m.accuracy.toFixed(1)}% accuracy · ${m.latencyMs} ms</span>`)
        .join("");
    }
  }

  function renderCharts() {
    const rangeData = analyticsSeries[state.analyticsRange] || analyticsSeries["7d"];
    $("#chart-resource-summary").textContent = rangeData.resourceSummary;
    $("#chart-volume-summary").textContent = rangeData.volumeSummary;

    const avgFleetAcc = (
      aiModels.reduce((sum, m) => sum + m.accuracy, 0) / aiModels.length
    ).toFixed(1);
    $("#chart-models-summary").textContent = `${avgFleetAcc}% fleet accuracy`;

    if (typeof window.Chart !== "function") {
      renderChartFallbacks(rangeData);
      return;
    }

    // Hide fallbacks when Chart.js is active
    ["#fallback-resource", "#fallback-volume", "#fallback-models"].forEach((sel) => {
      const el = $(sel);
      if (el) el.setAttribute("hidden", "");
    });

    destroyCharts();

    const c = getChartColors();
    const commonTooltip = {
      backgroundColor: c.tooltipBg,
      titleColor: "#F8FAFC",
      bodyColor: "#E2E8F0",
      borderColor: c.tooltipBorder,
      borderWidth: 1,
      padding: 10,
      cornerRadius: 8,
    };

    // Chart 1: Cloud Resource Consumption Over Time
    const ctxResource = document.getElementById("chart-resource-consumption");
    if (ctxResource) {
      state.charts.resource = new window.Chart(ctxResource, {
        type: "line",
        data: {
          labels: rangeData.labels,
          datasets: [
            {
              label: "Compute Utilization (%)",
              data: rangeData.computePct,
              borderColor: c.violet,
              backgroundColor: c.violetSoft,
              fill: true,
              tension: 0.35,
              borderWidth: 2,
              pointRadius: 3,
              yAxisID: "y",
            },
            {
              label: "S3 Storage (TB)",
              data: rangeData.storageTb,
              borderColor: c.cyan,
              backgroundColor: c.cyanSoft,
              fill: true,
              tension: 0.35,
              borderWidth: 2,
              pointRadius: 3,
              yAxisID: "y1",
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: "index", intersect: false },
          plugins: {
            legend: { labels: { color: c.text, boxWidth: 12 } },
            tooltip: commonTooltip,
          },
          scales: {
            x: { grid: { color: c.grid }, ticks: { color: c.text } },
            y: {
              position: "left",
              min: 40,
              max: 100,
              grid: { color: c.grid },
              ticks: { color: c.text, callback: (v) => `${v}%` },
            },
            y1: {
              position: "right",
              grid: { drawOnChartArea: false },
              ticks: { color: c.text, callback: (v) => `${v} TB` },
            },
          },
        },
      });
    }

    // Chart 2: Daily Data Processing Volume
    const ctxVolume = document.getElementById("chart-data-volume");
    if (ctxVolume) {
      state.charts.volume = new window.Chart(ctxVolume, {
        type: "bar",
        data: {
          labels: rangeData.labels,
          datasets: [
            {
              label: "Raw Ingested (TB)",
              data: rangeData.rawTb,
              backgroundColor: c.violet,
              borderRadius: 6,
            },
            {
              label: "Curated Parquet (TB)",
              data: rangeData.curatedTb,
              backgroundColor: c.cyan,
              borderRadius: 6,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { labels: { color: c.text, boxWidth: 12 } },
            tooltip: commonTooltip,
          },
          scales: {
            x: { grid: { display: false }, ticks: { color: c.text } },
            y: {
              grid: { color: c.grid },
              ticks: { color: c.text, callback: (v) => `${v} TB` },
            },
          },
        },
      });
    }

    // Chart 3: AI Model Performance Comparison
    const ctxModels = document.getElementById("chart-model-performance");
    if (ctxModels) {
      state.charts.models = new window.Chart(ctxModels, {
        type: "bar",
        data: {
          labels: aiModels.map((m) => m.name),
          datasets: [
            {
              label: "Accuracy (%)",
              data: aiModels.map((m) => m.accuracy),
              backgroundColor: c.violet,
              borderRadius: 6,
            },
            {
              label: "Throughput Index",
              data: aiModels.map((m) => m.throughputScore),
              backgroundColor: c.green,
              borderRadius: 6,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { labels: { color: c.text, boxWidth: 12 } },
            tooltip: commonTooltip,
          },
          scales: {
            x: { grid: { display: false }, ticks: { color: c.text } },
            y: {
              min: 80,
              max: 100,
              grid: { color: c.grid },
              ticks: { color: c.text, callback: (v) => `${v}%` },
            },
          },
        },
      });
    }
  }

  function initAnalytics() {
    renderCharts();

    $$("[data-chart-range]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.analyticsRange = btn.getAttribute("data-chart-range") || "7d";
        $$("[data-chart-range]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderCharts();
      });
    });
  }

  /* ------------------------------------------------------------------------
     12. Recent Activity Feed & JSON Export
     ------------------------------------------------------------------------ */
  function renderActivityFeed() {
    const list = $("#activity-list");
    if (!list) return;

    const filtered = activityLog.filter(
      (item) => state.activityFilter === "all" || item.category === state.activityFilter
    );

    list.innerHTML = filtered
      .map(
        (item) => `
      <li class="activity-row">
        <span class="activity-icon ${item.tone}" aria-hidden="true">
          <i data-lucide="${item.icon}"></i>
        </span>
        <div>
          <p class="activity-title">${item.title}</p>
          <p class="activity-detail">${item.detail}</p>
        </div>
        <div class="activity-right">
          <span class="activity-status">${item.status}</span>
          <span class="activity-time tabular-nums">${item.timestamp}</span>
        </div>
      </li>
    `
      )
      .join("");

    refreshIcons();
  }

  function initActivity() {
    renderActivityFeed();

    $$("[data-activity-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activityFilter = btn.getAttribute("data-activity-filter") || "all";
        $$("[data-activity-filter]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderActivityFeed();
      });
    });

    const exportBtn = $("#export-log-btn");
    if (exportBtn) {
      exportBtn.addEventListener("click", () => {
        const blob = new Blob([JSON.stringify(activityLog, null, 2)], {
          type: "application/json",
        });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "nexus-ai-activity-log.json";
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
        showToast("Exported activity log JSON");
      });
    }
  }

  /* ------------------------------------------------------------------------
     13. Modals & Entrance Animations
     ------------------------------------------------------------------------ */
  function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.removeAttribute("hidden");
    const closeBtn = modal.querySelector("[data-modal-close]");
    if (closeBtn) closeBtn.focus();
  }

  function closeAllModals() {
    $$(".modal-backdrop").forEach((m) => m.setAttribute("hidden", ""));
  }

  function initModals() {
    $$("[data-modal-open]").forEach((trigger) => {
      trigger.addEventListener("click", () => {
        openModal(trigger.getAttribute("data-modal-open"));
      });
    });

    $$("[data-modal-close]").forEach((btn) => {
      btn.addEventListener("click", closeAllModals);
    });

    $$(".modal-backdrop").forEach((backdrop) => {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) closeAllModals();
      });
    });
  }

  function initEntranceAnimations() {
    const elements = $$("[data-animate]");
    if (!("IntersectionObserver" in window)) {
      elements.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );

    elements.forEach((el) => observer.observe(el));
  }

  /* ------------------------------------------------------------------------
     14. Bootstrap on DOM Ready
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initClock();
    initNavigation();
    initNotifications();
    initOverviewDashboard();
    initInfrastructure();
    initPipeline();
    initModels();
    initAnalytics();
    initActivity();
    initModals();
    initEntranceAnimations();
    refreshIcons();
  });
})();
