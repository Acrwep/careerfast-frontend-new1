'use client';
import React, { useState, useEffect } from "react";
import {
  Users,
  Briefcase,
  FileText,
  Building,
  TrendingUp,
  BarChart3,
  PieChart as PieIcon,
  Search,
  Download,
  RefreshCw,
  UserCheck,
  MapPin,
  Activity,
  CheckCircle2,
  XCircle,
  Clock,
  Send
} from "lucide-react";
import {
  Layout,
  Card,
  Table,
  Tabs,
  Button,
  Input,
  Space,
  Tag,
  Typography,
  Avatar,
  Tooltip,
  Select,
  Row,
  Col,
  message
} from "antd";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as ChartTooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";
import { getSuperAdminDashboardStats } from "../ApiService/action";
import "../css/Dashboard.css";
import Loader from "../Components/Loader";

const { Text } = Typography;
const { Option } = Select;

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState("candidates");

  // Search and Filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [workplaceFilter, setWorkplaceFilter] = useState("all");

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async (isSilent = false) => {
    if (isSilent) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const response = await getSuperAdminDashboardStats();
      if (response?.data?.data) {
        setData(response.data.data);
      } else {
        message.error("Failed to load dashboard statistics");
      }
    } catch (error) {
      console.error("Dashboard fetch error:", error);
      message.error("An error occurred while fetching dashboard statistics");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Helper: Format Date
  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  // Helper: CSV Download
  const downloadCSV = (list, filename, headers, columnKeys) => {
    if (!list || list.length === 0) {
      message.warning("No data available to export");
      return;
    }

    const csvRows = [];
    csvRows.push(headers.join(','));

    list.forEach(item => {
      const values = columnKeys.map(key => {
        let val = item[key];
        if (key === "created_date" || key === "created_at") {
          val = formatDate(val);
        } else if (key === "name" && !val) {
          val = `${item.first_name || ""} ${item.last_name || ""}`.trim();
        }
        const escaped = ('' + (val ?? '')).replace(/"/g, '\\"');
        return `"${escaped}"`;
      });
      csvRows.push(values.join(','));
    });

    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('href', url);
    a.setAttribute('download', filename);
    a.click();
    window.URL.revokeObjectURL(url);
    message.success(`Successfully exported ${filename}`);
  };

  // Parse growth trends for AreaChart
  const getGrowthData = () => {
    if (!data?.monthlyData) return [];

    const monthlyData = data.monthlyData;
    const allMonths = new Set([
      ...monthlyData.candidates.map(d => d.month),
      ...monthlyData.recruiters.map(d => d.month),
      ...monthlyData.jobs.map(d => d.month),
      ...monthlyData.applications.map(d => d.month),
    ]);

    const sortedMonths = Array.from(allMonths).sort();
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

    return sortedMonths.map(month => {
      const candidates = monthlyData.candidates.find(d => d.month === month)?.count || 0;
      const recruiters = monthlyData.recruiters.find(d => d.month === month)?.count || 0;
      const jobs = monthlyData.jobs.find(d => d.month === month)?.count || 0;
      const applications = monthlyData.applications.find(d => d.month === month)?.count || 0;

      const parts = month.split('-');
      const year = parts[0];
      const monthIdx = parseInt(parts[1]) - 1;
      const formattedMonth = `${monthNames[monthIdx]} ${year}`;

      return {
        month: formattedMonth,
        Candidates: candidates,
        Recruiters: recruiters,
        Jobs: jobs,
        Applications: applications,
      };
    });
  };

  // Parse Categories for BarChart
  const getCategoryData = () => {
    if (!data?.distributions?.categories) return [];

    const categoriesData = data.distributions.categories;
    const counts = {};

    categoriesData.forEach(item => {
      try {
        const cats = typeof item.job_category === 'string' ? JSON.parse(item.job_category) : item.job_category;
        if (Array.isArray(cats)) {
          cats.forEach(cat => {
            if (cat) counts[cat] = (counts[cat] || 0) + 1;
          });
        }
      } catch (e) {
        if (item.job_category) counts[item.job_category] = (counts[item.job_category] || 0) + 1;
      }
    });

    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 7); // top 7
  };

  // Parse Workplace stats for Donut Chart
  const getWorkplaceData = () => {
    if (!data?.distributions?.workplace) return [];

    const workplace = data.distributions.workplace;
    const colors = ["#6366f1", "#06b6d4", "#f59e0b", "#10b981", "#ef4444"];

    return workplace.map((item, idx) => ({
      name: item.workplace_type || "Unknown",
      value: item.count,
      color: colors[idx % colors.length]
    }));
  };

  // Parse Status distribution for Status Donut Chart
  const getStatusDistribution = () => {
    if (!data?.distributions?.status) return [];
    const status = data.distributions.status;
    const colors = {
      Shortlisted: "#10b981", // success green
      Rejected: "#ef4444", // danger red
      "Mail Sent": "#06b6d4", // secondary cyan
      Pending: "#f59e0b", // warning amber
    };

    return status.map(item => ({
      name: item.status || "Pending",
      value: item.count,
      color: colors[item.status] || "#6366f1"
    }));
  };

  // Colors for Charts
  const chartColors = {
    Candidates: "#6366f1",
    Recruiters: "#06b6d4",
    Jobs: "#f59e0b",
    Applications: "#10b981",
  };

  if (loading) {
    return <Loader />;
  }

  // Filter lists based on Search & Select filters
  const filteredCandidates = (data?.lists?.candidates || []).filter(c => {
    const fullName = `${c.first_name || ""} ${c.last_name || ""}`.toLowerCase();
    const email = (c.email || "").toLowerCase();
    const phone = (c.phone || "").toLowerCase();
    const search = searchTerm.toLowerCase();
    return fullName.includes(search) || email.includes(search) || phone.includes(search);
  });

  const filteredRecruiters = (data?.lists?.recruiters || []).filter(r => {
    const fullName = `${r.first_name || ""} ${r.last_name || ""}`.toLowerCase();
    const email = (r.email || "").toLowerCase();
    const org = (r.organization || "").toLowerCase();
    const search = searchTerm.toLowerCase();
    return fullName.includes(search) || email.includes(search) || org.includes(search);
  });

  const filteredJobs = (data?.lists?.jobs || []).filter(j => {
    const title = (j.job_title || "").toLowerCase();
    const company = (j.company_name || "").toLowerCase();
    const nature = (j.job_nature || "").toLowerCase();
    const workplace = j.workplace_type || "";

    const searchMatches = title.includes(searchTerm.toLowerCase()) || company.includes(searchTerm.toLowerCase());
    const workplaceMatches = workplaceFilter === "all" || workplace.toLowerCase() === workplaceFilter.toLowerCase();

    return searchMatches && workplaceMatches;
  });

  const filteredApplications = (data?.lists?.applications || []).filter(a => {
    const name = `${a.first_name || ""} ${a.last_name || ""}`.toLowerCase();
    const email = (a.email || "").toLowerCase();
    const jobTitle = (a.job_title || "").toLowerCase();
    const company = (a.company_name || "").toLowerCase();
    const status = a.status || "Pending";

    const searchMatches = name.includes(searchTerm.toLowerCase()) || email.includes(searchTerm.toLowerCase()) || jobTitle.includes(searchTerm.toLowerCase()) || company.includes(searchTerm.toLowerCase());
    const statusMatches = statusFilter === "all" || status.toLowerCase() === statusFilter.toLowerCase();

    return searchMatches && statusMatches;
  });

  // Table Columns Setup
  const candidateColumns = [
    {
      title: "Candidate Info",
      key: "info",
      render: (_, record) => (
        <div className="user-cell">
          <Avatar style={{ backgroundColor: "#6366f1" }}>
            {record.first_name ? record.first_name[0].toUpperCase() : "C"}
          </Avatar>
          <div className="user-cell-info">
            <span className="user-cell-name">{record.first_name} {record.last_name}</span>
            <span className="user-cell-sub">{record.email}</span>
          </div>
        </div>
      ),
    },
    {
      title: "Phone Number",
      dataIndex: "phone",
      key: "phone",
      render: (phone) => phone || "N/A",
    },
    {
      title: "Location",
      dataIndex: "location",
      key: "location",
      render: (loc) => loc ? (
        <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
          <MapPin size={14} color="#64748b" /> {loc}
        </span>
      ) : "N/A",
    },
    {
      title: "Registration Date",
      dataIndex: "created_date",
      key: "created_date",
      render: (date) => formatDate(date),
    },
    {
      title: "Status",
      dataIndex: "is_active",
      key: "status",
      render: (isActive) => {
        const active = isActive === 1 || (isActive && (isActive.data ? isActive.data[0] === 1 : true));
        return (
          <span className={`badge-status ${active ? "active" : "inactive"}`}>
            <Activity size={12} /> {active ? "Active" : "Inactive"}
          </span>
        );
      },
    },
  ];

  const recruiterColumns = [
    {
      title: "Recruiter Info",
      key: "info",
      render: (_, record) => (
        <div className="user-cell">
          <Avatar style={{ backgroundColor: "#06b6d4" }}>
            {record.first_name ? record.first_name[0].toUpperCase() : "R"}
          </Avatar>
          <div className="user-cell-info">
            <span className="user-cell-name">{record.first_name} {record.last_name}</span>
            <span className="user-cell-sub">{record.email}</span>
          </div>
        </div>
      ),
    },
    {
      title: "Organization",
      dataIndex: "organization",
      key: "organization",
      render: (org) => org ? (
        <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
          <Building size={14} color="#64748b" /> <strong>{org}</strong>
        </span>
      ) : "N/A",
    },
    {
      title: "Phone Number",
      dataIndex: "phone",
      key: "phone",
      render: (phone) => phone || "N/A",
    },
    {
      title: "Jobs Posted",
      dataIndex: "jobs_count",
      key: "jobs_count",
      render: (count) => (
        <Tag color="cyan" style={{ fontSize: "12px", padding: "4px 8px", borderRadius: "6px", fontWeight: 700 }}>
          {count || 0} {count === 1 ? "Job" : "Jobs"}
        </Tag>
      ),
    },
    {
      title: "Join Date",
      dataIndex: "created_date",
      key: "created_date",
      render: (date) => formatDate(date),
    },
    {
      title: "Status",
      dataIndex: "is_active",
      key: "status",
      render: (isActive) => {
        const active = isActive === 1 || (isActive && (isActive.data ? isActive.data[0] === 1 : true));
        return (
          <span className={`badge-status ${active ? "active" : "inactive"}`}>
            <Activity size={12} /> {active ? "Active" : "Inactive"}
          </span>
        );
      },
    },
  ];

  const jobColumns = [
    {
      title: "Job Title",
      key: "title",
      render: (_, record) => (
        <div>
          <div style={{ fontWeight: 700, color: "#0f172a" }}>{record.job_title}</div>
          <div style={{ fontSize: "12px", color: "#64748b", marginTop: "2px" }}>{record.company_name}</div>
        </div>
      ),
    },
    {
      title: "Recruiter",
      key: "recruiter",
      render: (_, record) => record.recruiter_name ? (
        <div className="user-cell" style={{ gap: "6px" }}>
          <Avatar size="small" style={{ backgroundColor: "#10b981", fontSize: "10px" }}>
            {record.recruiter_name[0].toUpperCase()}
          </Avatar>
          <div className="user-cell-info">
            <span className="user-cell-name" style={{ fontSize: "12px", fontWeight: 600 }}>{record.recruiter_name}</span>
            <span className="user-cell-sub" style={{ fontSize: "11px" }}>{record.recruiter_email}</span>
          </div>
        </div>
      ) : (
        <span style={{ color: "#64748b", fontSize: "12px" }}>Unknown Recruiter</span>
      ),
    },
    {
      title: "Job Type",
      dataIndex: "job_nature",
      key: "job_nature",
      render: (nature) => (
        <Tag color={nature?.toLowerCase() === 'internship' ? 'cyan' : 'blue'}>
          {nature || "Full-time"}
        </Tag>
      ),
    },
    {
      title: "Workplace Model",
      dataIndex: "workplace_type",
      key: "workplace",
      render: (wp) => (
        <Tag color={wp?.toLowerCase() === 'remote' ? 'green' : wp?.toLowerCase() === 'hybrid' ? 'purple' : 'orange'}>
          {wp || "On-site"}
        </Tag>
      ),
    },
    {
      title: "Openings",
      dataIndex: "openings",
      key: "openings",
      render: (op) => <strong>{op || 1}</strong>,
    },
    {
      title: "Posted On",
      dataIndex: "created_at",
      key: "created_at",
      render: (date) => formatDate(date),
    },
  ];

  const applicationColumns = [
    {
      title: "Applicant Info",
      key: "applicant",
      render: (_, record) => (
        <div>
          <div style={{ fontWeight: 700, color: "#0f172a" }}>{record.first_name} {record.last_name}</div>
          <div style={{ fontSize: "12px", color: "#64748b", marginTop: "2px" }}>{record.email}</div>
        </div>
      ),
    },
    {
      title: "Target Position",
      key: "position",
      render: (_, record) => (
        <div>
          <div style={{ fontWeight: 600, color: "#334155" }}>{record.job_title}</div>
          <div style={{ fontSize: "12px", color: "#64748b" }}>{record.company_name}</div>
        </div>
      ),
    },
    {
      title: "Applied Date",
      dataIndex: "created_at",
      key: "created_at",
      render: (date) => formatDate(date),
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status) => {
        const isShort = status === "Shortlisted";
        const isRej = status === "Rejected";
        const isMail = status === "Mail Sent";

        return (
          <Tag
            icon={isShort ? <CheckCircle2 size={12} style={{ marginRight: 4 }} /> : isRej ? <XCircle size={12} style={{ marginRight: 4 }} /> : isMail ? <Send size={12} style={{ marginRight: 4 }} /> : <Clock size={12} style={{ marginRight: 4 }} />}
            color={isShort ? "success" : isRej ? "error" : isMail ? "processing" : "warning"}
            style={{ padding: "4px 8px", borderRadius: "6px", fontWeight: 600 }}
          >
            {status || "Pending"}
          </Tag>
        );
      },
    },
  ];

  return (
    <div className="dashboard-container">
      {/* 🚀 Header */}
      <div className="dashboard-header">
        <div className="dashboard-title-area">
          <h2>Superadmin Analytics</h2>
          <p>Real-time statistics, registered users, recruiters, jobs and applications tracking</p>
        </div>
        <div className="dashboard-actions-area">
          <Button
            className="btn-refresh"
            icon={<RefreshCw size={16} className={refreshing ? "spin-animation" : ""} />}
            onClick={() => fetchDashboardData(true)}
            loading={refreshing}
          >
            Refresh Data
          </Button>
        </div>
      </div>

      {/* 📊 Metrics Grid */}
      <div className="metrics-grid">
        {/* Candidates Card */}
        <div className="metric-card candidates">
          <div className="metric-card-content">
            <div className="metric-info">
              <span className="metric-label">Candidates</span>
              <span className="metric-value">{data?.counts?.candidates || 0}</span>
              <span className="metric-trend">
                <TrendingUp size={12} /> Live registered users
              </span>
            </div>
            <div className="metric-icon-box">
              <Users size={24} />
            </div>
          </div>
        </div>

        {/* Recruiters Card */}
        <div className="metric-card recruiters">
          <div className="metric-card-content">
            <div className="metric-info">
              <span className="metric-label">Recruiters</span>
              <span className="metric-value">{data?.counts?.recruiters || 0}</span>
              <span className="metric-trend">
                <TrendingUp size={12} /> Company partners
              </span>
            </div>
            <div className="metric-icon-box">
              <Building size={24} />
            </div>
          </div>
        </div>

        {/* Jobs Card */}
        <div className="metric-card jobs">
          <div className="metric-card-content">
            <div className="metric-info">
              <span className="metric-label">Jobs Posted</span>
              <span className="metric-value">{data?.counts?.jobs || 0}</span>
              <span className="metric-trend">
                <TrendingUp size={12} /> Active openings
              </span>
            </div>
            <div className="metric-icon-box">
              <Briefcase size={24} />
            </div>
          </div>
        </div>

        {/* Applications Card */}
        <div className="metric-card applications">
          <div className="metric-card-content">
            <div className="metric-info">
              <span className="metric-label">Applications</span>
              <span className="metric-value">{data?.counts?.applications || 0}</span>
              <span className="metric-trend">
                <TrendingUp size={12} /> Submitted profiles
              </span>
            </div>
            <div className="metric-icon-box">
              <FileText size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* 📈 Charts Section */}
      <div className="charts-grid">
        {/* Area Chart - Growth Timeline */}
        <div className="chart-card">
          <div className="chart-header">
            <span className="chart-title">
              <TrendingUp size={18} color="#6366f1" /> Growth Trends (Monthly)
            </span>
            <Text type="secondary" style={{ fontSize: "12px" }}>Past months registration & post trends</Text>
          </div>
          <div className="chart-body">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={getGrowthData()} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorCand" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={chartColors.Candidates} stopOpacity={0.2} />
                    <stop offset="95%" stopColor={chartColors.Candidates} stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorJobs" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={chartColors.Jobs} stopOpacity={0.2} />
                    <stop offset="95%" stopColor={chartColors.Jobs} stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorApps" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={chartColors.Applications} stopOpacity={0.2} />
                    <stop offset="95%" stopColor={chartColors.Applications} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="month" tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} />
                <ChartTooltip />
                <Legend iconType="circle" wrapperStyle={{ paddingTop: 10 }} />
                <Area type="monotone" dataKey="Candidates" stroke={chartColors.Candidates} fillOpacity={1} fill="url(#colorCand)" strokeWidth={2} />
                <Area type="monotone" dataKey="Jobs" stroke={chartColors.Jobs} fillOpacity={1} fill="url(#colorJobs)" strokeWidth={2} />
                <Area type="monotone" dataKey="Applications" stroke={chartColors.Applications} fillOpacity={1} fill="url(#colorApps)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Donut Chart - Application Statuses */}
        <div className="chart-card">
          <div className="chart-header">
            <span className="chart-title">
              <PieIcon size={18} color="#10b981" /> Application Statuses
            </span>
          </div>
          <div className="chart-body" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", position: "relative" }}>
            {getStatusDistribution().length > 0 ? (
              <ResponsiveContainer width="100%" height="80%">
                <PieChart>
                  <Pie
                    data={getStatusDistribution()}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {getStatusDistribution().map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <ChartTooltip
                    formatter={(value) => [`${value} applications`]}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ textAlign: "center", color: "#64748b" }}>No application statuses available</div>
            )}

            {/* Status Custom Legend */}
            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", justifyContent: "center", marginTop: "10px" }}>
              {getStatusDistribution().map((item, idx) => (
                <div key={idx} style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "11px", fontWeight: 600 }}>
                  <span style={{ width: "8px", height: "8px", borderRadius: "50%", backgroundColor: item.color, display: "inline-block" }}></span>
                  <span style={{ color: "#475569" }}>{item.name} ({item.value})</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="charts-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
        {/* Bar Chart - Job categories distribution */}
        <div className="chart-card">
          <div className="chart-header">
            <span className="chart-title">
              <BarChart3 size={18} color="#f59e0b" /> Top Job Categories
            </span>
          </div>
          <div className="chart-body">
            {getCategoryData().length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={getCategoryData()} layout="vertical" margin={{ left: 15, right: 10, top: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                  <XAxis type="number" tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} />
                  <YAxis dataKey="name" type="category" width={110} tickLine={false} tick={{ fill: '#475569', fontSize: 11 }} />
                  <ChartTooltip formatter={(value) => [`${value} jobs`]} />
                  <Bar dataKey="count" fill="#f59e0b" radius={[0, 8, 8, 0]} barSize={16} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ textAlign: "center", color: "#64748b", padding: "100px 0" }}>No category metrics available</div>
            )}
          </div>
        </div>

        {/* Donut Chart - Workplace stats */}
        <div className="chart-card">
          <div className="chart-header">
            <span className="chart-title">
              <PieIcon size={18} color="#06b6d4" /> Workplace Distribution
            </span>
          </div>
          <div className="chart-body" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
            {getWorkplaceData().length > 0 ? (
              <ResponsiveContainer width="100%" height="80%">
                <PieChart>
                  <Pie
                    data={getWorkplaceData()}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {getWorkplaceData().map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <ChartTooltip
                    formatter={(value) => [`${value} jobs`]}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ textAlign: "center", color: "#64748b" }}>No workplace statistics available</div>
            )}

            {/* Workplace Legend */}
            <div style={{ display: "flex", gap: "12px", justifyContent: "center", marginTop: "10px" }}>
              {getWorkplaceData().map((item, idx) => (
                <div key={idx} style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", fontWeight: 600 }}>
                  <span style={{ width: "10px", height: "10px", borderRadius: "50%", backgroundColor: item.color, display: "inline-block" }}></span>
                  <span style={{ color: "#475569" }}>{item.name} ({item.value})</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 📁 Database Tables / Lists Tab Container */}
      <div className="data-card">
        <Tabs
          className="dashboard-tabs"
          activeKey={activeTab}
          onChange={(key) => {
            setActiveTab(key);
            setSearchTerm(""); // Reset search on tab change
          }}
          items={[
            {
              key: "candidates",
              label: (
                <span style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
                  <Users size={16} /> Candidates ({filteredCandidates.length})
                </span>
              ),
              children: (
                <>
                  <div className="table-toolbar">
                    <Input
                      placeholder="Search candidates by name, email or phone..."
                      prefix={<Search size={16} color="#94a3b8" />}
                      className="table-search-input"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <Button
                      type="primary"
                      style={{ borderRadius: "12px", height: "42px", display: "inline-flex", alignItems: "center", gap: "8px", backgroundColor: "#6366f1", borderColor: "#6366f1" }}
                      icon={<Download size={16} />}
                      onClick={() => downloadCSV(
                        data?.lists?.candidates,
                        "registered_candidates.csv",
                        ["ID", "First Name", "Last Name", "Email", "Phone", "Location", "Registration Date"],
                        ["id", "first_name", "last_name", "email", "phone", "location", "created_date"]
                      )}
                    >
                      Export CSV
                    </Button>
                  </div>

                  <Table
                    className="premium-table"
                    columns={candidateColumns}
                    dataSource={filteredCandidates}
                    rowKey="id"
                    pagination={{ pageSize: 8, showSizeChanger: false }}
                    locale={{ emptyText: <Text type="secondary">No registered candidates found</Text> }}
                  />
                </>
              ),
            },
            {
              key: "recruiters",
              label: (
                <span style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
                  <Building size={16} /> Recruiters ({filteredRecruiters.length})
                </span>
              ),
              children: (
                <>
                  <div className="table-toolbar">
                    <Input
                      placeholder="Search recruiters by name, email or organization..."
                      prefix={<Search size={16} color="#94a3b8" />}
                      className="table-search-input"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <Button
                      type="primary"
                      style={{ borderRadius: "12px", height: "42px", display: "inline-flex", alignItems: "center", gap: "8px", backgroundColor: "#6366f1", borderColor: "#6366f1" }}
                      icon={<Download size={16} />}
                      onClick={() => downloadCSV(
                        data?.lists?.recruiters,
                        "registered_recruiters.csv",
                        ["ID", "First Name", "Last Name", "Email", "Phone", "Organization", "Location", "Jobs Posted", "Join Date"],
                        ["id", "first_name", "last_name", "email", "phone", "organization", "location", "jobs_count", "created_date"]
                      )}
                    >
                      Export CSV
                    </Button>
                  </div>

                  <Table
                    className="premium-table"
                    columns={recruiterColumns}
                    dataSource={filteredRecruiters}
                    rowKey="id"
                    pagination={{ pageSize: 8, showSizeChanger: false }}
                    locale={{ emptyText: <Text type="secondary">No registered recruiters found</Text> }}
                    expandable={{
                      expandedRowRender: (record) => {
                        const recruiterJobs = (data?.lists?.jobs || []).filter(
                          (job) => job.user_id === record.id
                        );
                        return (
                          <div style={{ margin: "0 0 16px 20px", background: "#f8fafc", padding: "16px", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
                            <h4 style={{ margin: "0 0 12px 0", color: "#1e293b", fontWeight: 600, display: "flex", alignItems: "center", gap: "8px" }}>
                              <Briefcase size={16} color="#6366f1" />
                              Jobs Posted by {record.first_name} {record.last_name} ({recruiterJobs.length})
                            </h4>
                            {recruiterJobs.length > 0 ? (
                              <Table
                                size="small"
                                pagination={{ pageSize: 5, showSizeChanger: false }}
                                columns={[
                                  {
                                    title: "Job Title",
                                    dataIndex: "job_title",
                                    key: "job_title",
                                    render: (text) => <strong style={{ color: "#0f172a" }}>{text}</strong>,
                                  },
                                  {
                                    title: "Job Type",
                                    dataIndex: "job_nature",
                                    key: "job_nature",
                                    render: (nature) => (
                                      <Tag color={nature?.toLowerCase() === 'internship' ? 'cyan' : 'blue'}>
                                        {nature || "Full-time"}
                                      </Tag>
                                    ),
                                  },
                                  {
                                    title: "Workplace Model",
                                    dataIndex: "workplace_type",
                                    key: "workplace_type",
                                    render: (wp) => (
                                      <Tag color={wp?.toLowerCase() === 'remote' ? 'green' : wp?.toLowerCase() === 'hybrid' ? 'purple' : 'orange'}>
                                        {wp || "On-site"}
                                      </Tag>
                                    ),
                                  },
                                  {
                                    title: "Openings",
                                    dataIndex: "openings",
                                    key: "openings",
                                    render: (op) => <strong>{op || 1}</strong>,
                                  },
                                  {
                                    title: "Posted On",
                                    dataIndex: "created_at",
                                    key: "created_at",
                                    render: (date) => formatDate(date),
                                  },
                                ]}
                                dataSource={recruiterJobs}
                                rowKey="id"
                              />
                            ) : (
                              <span style={{ color: "#64748b", fontSize: "13px" }}>No jobs posted by this recruiter yet.</span>
                            )}
                          </div>
                        );
                      },
                      rowExpandable: (record) => true,
                    }}
                  />
                </>
              ),
            },
            {
              key: "jobs",
              label: (
                <span style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
                  <Briefcase size={16} /> Posted Jobs ({filteredJobs.length})
                </span>
              ),
              children: (
                <>
                  <div className="table-toolbar">
                    <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
                      <Input
                        placeholder="Search jobs by title or company..."
                        prefix={<Search size={16} color="#94a3b8" />}
                        className="table-search-input"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                      />
                      <Select
                        defaultValue="all"
                        className="filter-select"
                        onChange={(val) => setWorkplaceFilter(val)}
                        suffixIcon={<UserCheck size={14} />}
                      >
                        <Option value="all">All Workplace</Option>
                        <Option value="remote">Remote</Option>
                        <Option value="hybrid">Hybrid</Option>
                        <Option value="on-site">On-site</Option>
                      </Select>
                    </div>
                    <Button
                      type="primary"
                      style={{ borderRadius: "12px", height: "42px", display: "inline-flex", alignItems: "center", gap: "8px", backgroundColor: "#6366f1", borderColor: "#6366f1" }}
                      icon={<Download size={16} />}
                      onClick={() => downloadCSV(
                        data?.lists?.jobs,
                        "posted_jobs.csv",
                        ["ID", "Job Title", "Company Name", "Job Nature", "Workplace Type", "Openings", "Recruiter Name", "Recruiter Email", "Posted Date"],
                        ["id", "job_title", "company_name", "job_nature", "workplace_type", "openings", "recruiter_name", "recruiter_email", "created_at"]
                      )}
                    >
                      Export CSV
                    </Button>
                  </div>

                  <Table
                    className="premium-table"
                    columns={jobColumns}
                    dataSource={filteredJobs}
                    rowKey="id"
                    pagination={{ pageSize: 8, showSizeChanger: false }}
                    locale={{ emptyText: <Text type="secondary">No job postings found</Text> }}
                  />
                </>
              ),
            },
            {
              key: "applications",
              label: (
                <span style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
                  <FileText size={16} /> Applications ({filteredApplications.length})
                </span>
              ),
              children: (
                <>
                  <div className="table-toolbar">
                    <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
                      <Input
                        placeholder="Search applications by candidate, email, company or title..."
                        prefix={<Search size={16} color="#94a3b8" />}
                        className="table-search-input"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{ width: "360px" }}
                      />
                      <Select
                        defaultValue="all"
                        className="filter-select"
                        onChange={(val) => setStatusFilter(val)}
                      >
                        <Option value="all">All Statuses</Option>
                        <Option value="pending">Pending</Option>
                        <Option value="shortlisted">Shortlisted</Option>
                        <Option value="rejected">Rejected</Option>
                        <Option value="mail sent">Mail Sent</Option>
                      </Select>
                    </div>
                    <Button
                      type="primary"
                      style={{ borderRadius: "12px", height: "42px", display: "inline-flex", alignItems: "center", gap: "8px", backgroundColor: "#6366f1", borderColor: "#6366f1" }}
                      icon={<Download size={16} />}
                      onClick={() => downloadCSV(
                        data?.lists?.applications,
                        "candidate_applications.csv",
                        ["Application ID", "Applicant Name", "Applicant Email", "Job Position", "Company Name", "Status", "Applied On"],
                        ["applied_jobs_id", "name", "email", "job_title", "company_name", "status", "created_at"]
                      )}
                    >
                      Export CSV
                    </Button>
                  </div>

                  <Table
                    className="premium-table"
                    columns={applicationColumns}
                    dataSource={filteredApplications}
                    rowKey="applied_jobs_id"
                    pagination={{ pageSize: 8, showSizeChanger: false }}
                    locale={{ emptyText: <Text type="secondary">No applications found</Text> }}
                  />
                </>
              ),
            }
          ]}
        />
      </div>
    </div>
  );
}
