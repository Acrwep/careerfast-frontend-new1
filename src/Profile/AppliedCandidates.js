'use client';
import React, { useEffect, useState } from "react";
import {
    Layout,
    Button,
    Table,
    Tag,
    Avatar,
    Input,
    Space,
    Typography,
    Card,
    Select,
    Skeleton,
    Tooltip,
    Drawer,
    message,
} from "antd";
import {
    EnvironmentOutlined,
    LinkedinOutlined,
    PhoneOutlined,
    UserOutlined,
    CalendarOutlined,
    MailOutlined,
    SearchOutlined,
    CheckOutlined,
    StopOutlined,
    FileTextOutlined,
    DownloadOutlined,
} from "@ant-design/icons";
import { FaInstagram, FaTwitter, FaFacebook, FaBehance, FaDribbble } from "react-icons/fa6";
import { EyeOutlined } from "@ant-design/icons";
import {
    getAllAppliedCandidates,
    getUserJobPostStatus,
    getUserProfile,
    updateUserAppliedJobStatus,
    getAllCandidateByRecruiter,
} from "../ApiService/action";
import Header from "../Header/Header";
import { getImageUrl } from "../utils/getImageUrl";
import "../css/AllRegisteredCandidates.css";

const { Content } = Layout;
const { Text } = Typography;
const { Option } = Select;

export default function AppliedCandidates({ onStatusChange, loginUserId, roleId }) {
    const [open, setOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [appliedUsers, setAppliedUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [viewProfileLoading, setViewProfileLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [loadingAction, setLoadingAction] = useState({ id: null, action: null });
    const [currentPage, setCurrentPage] = useState(1);
    const [totalCandidates, setTotalCandidates] = useState(0);
    const [drawerActiveTab, setDrawerActiveTab] = useState("overview");

    const statusColors = {
        Shortlisted: {
            background: "#f6ffed",
            borderColor: "#b7eb8f",
            color: "#52c41a",
        },
        Rejected: {
            background: "#fff1f0",
            borderColor: "#ffa39e",
            color: "#f5222d",
        },
        "Mail Sent": {
            background: "#e6f4ff",
            borderColor: "#91caff",
            color: "#0958d9",
        },
        Pending: {
            background: "#fffbe6",
            borderColor: "#ffe58f",
            color: "#faad14",
        },
    };

    useEffect(() => {
        if (loginUserId && roleId) {
            fetchCandidates();
        }
    }, [loginUserId, roleId, currentPage]);

    const fetchCandidates = async () => {
        if (!loginUserId || !roleId) return;
        setLoading(true);
        try {
            let response;
            const params = {
                limit: 10,
                page: currentPage
            };
            if (roleId === 1) {
                response = await getAllAppliedCandidates(params);
            } else {
                response = await getAllCandidateByRecruiter({ ...params, user_id: loginUserId });
            }
            const users = response?.data?.data || [];
            const total = response?.data?.total || users.length;
            setTotalCandidates(total);
            console.log(users);

            const formattedUsers = await Promise.all(
                users.map(async (user, index) => {
                    let latestStatus = "Pending";
                    let latestUpdatedAt = null;

                    try {
                        // using applied_jobs_id from backend response
                        if (user.applied_jobs_id) {
                            const statusRes = await getUserJobPostStatus({
                                applied_job_id: user.applied_jobs_id,
                            });

                            const statusList = statusRes?.data?.data;
                            if (Array.isArray(statusList) && statusList.length > 0) {
                                statusList.sort(
                                    (a, b) => new Date(b.changed_at) - new Date(a.changed_at)
                                );
                                latestStatus = statusList[0]?.status || "Pending";
                                latestUpdatedAt = statusList[0]?.changed_at || null;
                            }
                        }
                    } catch (err) {
                        console.error(`Status fetch failed for user ${user.user_id}`, err);
                    }

                    return {
                        ...user,
                        key: user.applied_jobs_id || index,
                        name: `${user.first_name} ${user.last_name}`,
                        status: latestStatus,
                        status_updated_at: latestUpdatedAt,
                        score: user.score || 0,
                    };
                })
            );

            setAppliedUsers(formattedUsers);
        } catch (error) {
            console.error("Error fetching candidates:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleGetUserProfile = async (userId) => {
        try {
            setViewProfileLoading(true);
            const response = await getUserProfile({ user_id: userId });
            setSelectedUser(response?.data?.data || null);
            setOpen(true);
        } catch (error) {
            console.log("User Profile data error", error);
        } finally {
            setViewProfileLoading(false);
        }
    };

    const handleJobStatus = async (status, record) => {
        const backendStatusMap = {
            Shortlist: "Shortlisted",
            Rejected: "Rejected",
            "Sent Mail": "Mail Sent",
        };

        const finalStatus = backendStatusMap[status] || status;

        const payload = {
            post_id: record.job_post_id, // Use job_post_id from record
            user_id: record.user_id,
            status: finalStatus,
        };

        setLoadingAction({ id: record.applied_jobs_id, action: finalStatus });

        try {
            await updateUserAppliedJobStatus(payload);

            if (onStatusChange) {
                onStatusChange();
            }

            const lower = finalStatus.toLowerCase();
            if (lower === "shortlisted") message.success("Candidate Shortlisted Successfully");
            if (lower === "rejected") message.error("Candidate Rejected Successfully");
            if (lower === "mail sent") message.info("Mail Sent Successfully");

            setAppliedUsers((prev) =>
                prev.map((user) =>
                    user.user_id === record.user_id && user.applied_jobs_id === record.applied_jobs_id
                        ? {
                            ...user,
                            status: finalStatus,
                            status_updated_at: new Date().toISOString(),
                        }
                        : user
                )
            );
        } catch (error) {
            console.error("Status update error", error);
            message.error("Failed to update status");
        } finally {
            setLoadingAction({ id: null, action: null });
        }
    };

    const filteredUsers = appliedUsers.filter((user) => {
        const matchesSearch =
            user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.job_title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.company_name.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesStatus =
            statusFilter === "all" ||
            user.status.toLowerCase() === statusFilter.toLowerCase();

        return matchesSearch && matchesStatus;
    });

    const columns = [
        {
            title: <Text type="secondary">#</Text>,
            key: "index",
            width: 50,
            render: (text, record, index) => <Text>{(currentPage - 1) * 10 + index + 1}</Text>,
        },
        {
            title: <Text type="secondary">CANDIDATE</Text>,
            dataIndex: "name",
            render: (_, record) => (
                <Space>
                    <Avatar
                        size={40}
                        src={record.profile_image}
                        icon={!record.profile_image && <UserOutlined />}
                    />
                    <div>
                        <div style={{ fontWeight: 600 }}>{record.name}</div>
                        <Text type="secondary" style={{ fontSize: 12 }}>{record.email}</Text>
                    </div>
                </Space>
            ),
        },
        {
            title: <Text type="secondary">APPLIED JOB</Text>,
            key: "job",
            render: (_, record) => (
                <div>
                    <div style={{ fontWeight: 600 }}>{record.job_title}</div>
                    <Text type="secondary" style={{ fontSize: 12 }}>{record.company_name}</Text>
                    <div style={{ fontSize: 11, color: '#999' }}>
                        Applied: {new Date(record.created_at).toLocaleDateString()}
                    </div>
                </div>
            ),
        },
        {
            title: <Text type="secondary">STATUS</Text>,
            dataIndex: "status",
            render: (status, record) => {
                const currentStatus = status || "Pending";
                const colors = statusColors[currentStatus] || statusColors["Pending"];
                return (
                    <Tag
                        style={{
                            fontWeight: 500,
                            borderRadius: 6,
                            background: colors.background,
                            borderColor: colors.borderColor,
                            color: colors.color,
                        }}
                    >
                        {currentStatus}
                    </Tag>
                );
            },
        },
        {
            title: <Text type="secondary">ACTION</Text>,
            key: "action",
            render: (text, record) => {
                const lowerStatus = record.status?.toLowerCase();

                return (
                    <Space>
                        <Tooltip title="Shortlist">
                            <Button
                                onClick={() => handleJobStatus("Shortlisted", record)}
                                shape="circle"
                                icon={<CheckOutlined />}
                                loading={loadingAction.id === record.applied_jobs_id && loadingAction.action === "Shortlisted"}
                                disabled={lowerStatus === "rejected" || lowerStatus === "mail sent"}
                                style={{
                                    border: "none",
                                    background: record.status === "Shortlisted" ? statusColors["Shortlisted"].color : "#f0f0f0",
                                    color: record.status === "Shortlisted" ? "#fff" : statusColors["Shortlisted"].color,
                                }}
                            />
                        </Tooltip>
                        <Tooltip title="Reject">
                            <Button
                                onClick={() => handleJobStatus("Rejected", record)}
                                shape="circle"
                                icon={<StopOutlined />}
                                loading={loadingAction.id === record.applied_jobs_id && loadingAction.action === "Rejected"}
                                disabled={lowerStatus === "shortlisted" || lowerStatus === "mail sent"}
                                style={{
                                    border: "none",
                                    background: record.status === "Rejected" ? statusColors["Rejected"].color : "#f0f0f0",
                                    color: record.status === "Rejected" ? "#fff" : statusColors["Rejected"].color,
                                }}
                            />
                        </Tooltip>
                        <Tooltip title="Send Email">
                            <Button
                                onClick={() => handleJobStatus("Mail Sent", record)}
                                shape="circle"
                                icon={<MailOutlined />}
                                loading={loadingAction.id === record.applied_jobs_id && loadingAction.action === "Mail Sent"}
                                disabled={lowerStatus === "rejected" || lowerStatus === "shortlisted"}
                                style={{
                                    border: "none",
                                    background: record.status === "Mail Sent" ? statusColors["Mail Sent"].color : "#f0f0f0",
                                    color: record.status === "Mail Sent" ? "#fff" : statusColors["Mail Sent"].color,
                                }}
                            />
                        </Tooltip>
                        <Tooltip title="View Profile">
                            <Button shape="circle" icon={<EyeOutlined />} onClick={() => handleGetUserProfile(record.user_id)} />
                        </Tooltip>
                    </Space>
                );
            },
        },
    ];

    const styles = {
        searchInput: {
            color: '#0f172a',
            backgroundColor: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: 12,
            width: '25%',
            padding: '10px 15px 10px 13px',
            fontSize: '.95rem',
            transition: 'all .2s',
        }
    }

    return (
        <>
            <Header />
            <div style={{ padding: 20 }}>
                <h2 style={{ fontSize: 26, fontWeight: 600 }}>All Applied Candidates</h2>
                <Card style={{ marginTop: 20, borderRadius: 8 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20 }}>
                        <Input
                            placeholder="Search candidates, job, company..."
                            prefix={<SearchOutlined />}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            style={styles.searchInput}
                        />
                        <Select
                            placeholder="Filter Status"
                            style={{ width: 160 }}
                            value={statusFilter}
                            onChange={(value) => setStatusFilter(value)}
                        >
                            <Option value="all">All Status</Option>
                            <Option value="pending">Pending</Option>
                            <Option value="shortlisted">Shortlisted</Option>
                            <Option value="rejected">Rejected</Option>
                            <Option value="mail sent">Sent Mail</Option>
                        </Select>
                    </div>

                    {loading ? (
                        <Skeleton active />
                    ) : (
                        <Table
                            columns={columns}
                            dataSource={filteredUsers}
                            pagination={{
                                current: currentPage,
                                pageSize: 10,
                                total: totalCandidates,
                                onChange: (page) => setCurrentPage(page),
                                showSizeChanger: false
                            }}
                            rowKey={(record) => record.applied_jobs_id || record.key}
                        />
                    )}
                </Card>

                <Drawer
                    className="userDetails_drawer"
                    closable
                    width={window.innerWidth < 992 ? "100%" : 850}
                    zIndex={99999}
                    title={
                        <Space size={12}>
                            <Avatar
                                size={36}
                                src={getImageUrl(selectedUser?.profile_image)}
                                style={{
                                    marginLeft: "20px",
                                    border: "2px solid #6366f1",
                                    background: selectedUser?.role_name === "RECRUITER" ? "#10b981" : "#6366f1"
                                }}
                            />
                            <span style={{ fontWeight: 600, color: "#0f172a", fontSize: 16 }}>
                                {selectedUser?.role_name === "RECRUITER" ? "Employer Profile" : "Candidate Profile"}
                            </span>
                        </Space>
                    }
                    placement="right"
                    open={open}
                    loading={viewProfileLoading}
                    onClose={() => setOpen(false)}
                >
                    {selectedUser && (
                        <div style={{ position: "relative" }}>
                            {/* Banner Area */}
                            <div className="drawer-banner-container" />

                            {/* Avatar & Summary section */}
                            <div className="drawer-profile-summary">
                                <Avatar
                                    size={110}
                                    src={getImageUrl(selectedUser.profile_image)}
                                    className="drawer-avatar-glow"
                                    icon={<UserOutlined />}
                                />
                                <div className="drawer-full-name">
                                    {selectedUser.first_name} {selectedUser.last_name}
                                </div>
                                <div className="drawer-user-role">
                                    {selectedUser.role_name === "RECRUITER"
                                        ? `Recruiter at ${selectedUser.organization || "Independent"}`
                                        : (selectedUser.user_type || "Candidate")}
                                </div>
                                <div className="drawer-location-badge">
                                    <EnvironmentOutlined style={{ color: "#ef4444" }} />
                                    <span>{selectedUser.location || "Location not provided"}</span>
                                </div>

                                {/* Social Connect Link icons */}
                                {selectedUser.social_links && (
                                    <div className="social-glow-icons">
                                        {[
                                            { key: "linkedin", icon: <LinkedinOutlined /> },
                                            { key: "facebook", icon: <FaFacebook /> },
                                            { key: "instagram", icon: <FaInstagram /> },
                                            { key: "behance", icon: <FaBehance /> },
                                            { key: "twitter", icon: <FaTwitter /> },
                                            { key: "dribble", icon: <FaDribbble /> },
                                        ].map(({ key, icon }) => {
                                            const value = selectedUser.social_links[key];
                                            return (
                                                <a
                                                    key={key}
                                                    href={value || "#"}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className={`social-glow-btn ${key}`}
                                                    style={{
                                                        opacity: value ? 1 : 0.25,
                                                        pointerEvents: value ? "auto" : "none",
                                                    }}
                                                >
                                                    {icon}
                                                </a>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>

                            {/* Drawer Tabs navigation (Internal tabs) */}
                            {selectedUser.role_name !== "RECRUITER" && (
                                <div className="drawer-tabs-track">
                                    {[
                                        { key: "overview", label: "Overview" },
                                        { key: "edu_exp", label: "Experience & Education" },
                                        { key: "projects", label: "Projects & Resume" }
                                    ].map(t => (
                                        <button
                                            key={t.key}
                                            className={`drawer-tab-btn ${drawerActiveTab === t.key ? 'active' : ''}`}
                                            onClick={() => setDrawerActiveTab(t.key)}
                                        >
                                            {t.label}
                                        </button>
                                    ))}
                                </div>
                            )}

                            {/* Drawer Main Content Cards */}
                            <div className="drawer-content-sections">
                                {/* CANDIDATE SHOWCASE VIEW */}
                                {selectedUser.role_name !== "RECRUITER" ? (
                                    <>
                                        {drawerActiveTab === "overview" && (
                                            <>
                                                <Card className="profile-card-premium" title="Basic Contact Information">
                                                    <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "16px 24px" }}>
                                                        <div className="info-item-box">
                                                            <div className="info-item-icon-wrapper"><MailOutlined /></div>
                                                            <div>
                                                                <div className="info-item-label">Email</div>
                                                                <div className="info-item-value">{selectedUser.email}</div>
                                                            </div>
                                                        </div>
                                                        <div className="info-item-box">
                                                            <div className="info-item-icon-wrapper"><PhoneOutlined /></div>
                                                            <div>
                                                                <div className="info-item-label">Phone</div>
                                                                <div className="info-item-value">{selectedUser.phone_code ? `${selectedUser.phone_code} ` : ""}{selectedUser.phone || "N/A"}</div>
                                                            </div>
                                                        </div>
                                                        <div className="info-item-box">
                                                            <div className="info-item-icon-wrapper"><UserOutlined /></div>
                                                            <div>
                                                                <div className="info-item-label">Gender</div>
                                                                <div className="info-item-value">{selectedUser.gender || "N/A"}</div>
                                                            </div>
                                                        </div>
                                                        <div className="info-item-box">
                                                            <div className="info-item-icon-wrapper"><CalendarOutlined /></div>
                                                            <div>
                                                                <div className="info-item-label">Joined On</div>
                                                                <div className="info-item-value">{new Date(selectedUser.created_date).toLocaleDateString()}</div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </Card>

                                                {selectedUser.about && (
                                                    <Card className="profile-card-premium" title="About Candidate">
                                                        <p style={{ color: "#475569", fontSize: 14, lineHeight: "1.6", margin: 0 }}>
                                                            {selectedUser.about}
                                                        </p>
                                                    </Card>
                                                )}

                                                {selectedUser.skills?.length > 0 && (
                                                    <Card className="profile-card-premium" title="Key Professional Skills">
                                                        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                                                            {selectedUser.skills.map((skill, idx) => (
                                                                <Tag key={idx} style={{
                                                                    background: "#f6efffff",
                                                                    color: "#6025ebff",
                                                                    border: "1px solid #e0bffeff",
                                                                    borderRadius: 50,
                                                                    padding: "4px 14px",
                                                                    fontSize: 13,
                                                                    fontWeight: 600,
                                                                    margin: 0
                                                                }}>{skill}</Tag>
                                                            ))}
                                                        </div>
                                                    </Card>
                                                )}
                                            </>
                                        )}

                                        {drawerActiveTab === "edu_exp" && (
                                            <>
                                                <Card className="profile-card-premium" title="Professional Experience">
                                                    {selectedUser.professional && selectedUser.professional.length > 0 ? (
                                                        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                                                            {selectedUser.professional.map((exp, idx) => (
                                                                <div key={idx} className="timeline-card-node">
                                                                    <div className="timeline-bullet-active" />
                                                                    <div className="timeline-card-time">
                                                                        {exp.start_date} – {exp.currently_working ? "Present" : exp.end_date}
                                                                    </div>
                                                                    <div className="timeline-card-title">{exp.designation || exp.job_title}</div>
                                                                    <div className="timeline-card-subtitle">{exp.company_name}</div>
                                                                    {exp.skills && exp.skills.length > 0 && (
                                                                        <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginTop: 8 }}>
                                                                            {exp.skills.map((s, i) => (
                                                                                <Tag key={i} size="small" style={{ borderRadius: 6, fontSize: 11, background: "#f1f5f9", border: "none" }}>{s}</Tag>
                                                                            ))}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            ))}
                                                        </div>
                                                    ) : (
                                                        <span style={{ color: "#64748b", fontStyle: "italic" }}>No professional experience registered.</span>
                                                    )}
                                                </Card>

                                                <Card className="profile-card-premium" title="Education Details">
                                                    {selectedUser.education && selectedUser.education.length > 0 ? (
                                                        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                                                            {selectedUser.education.map((edu, idx) => (
                                                                <div key={idx} className="timeline-card-node">
                                                                    <div className="timeline-bullet-active" style={{ background: "#10b981", boxShadow: "0 0 0 3px rgba(16, 185, 129, 0.2)" }} />
                                                                    <div className="timeline-card-time" style={{ color: "#10b981" }}>
                                                                        {edu.start_date} – {edu.end_date}
                                                                    </div>
                                                                    <div className="timeline-card-title">{edu.course}</div>
                                                                    <div className="timeline-card-subtitle">{edu.college}</div>
                                                                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8 }}>
                                                                        {edu.qualification && <span className="timeline-card-score" style={{ background: "#f5f3ff", color: "#6d28d9" }}>{edu.qualification}</span>}
                                                                        {edu.specialization && <span className="timeline-card-score" style={{ background: "#eff6ff", color: "#1d4ed8" }}>{edu.specialization}</span>}
                                                                        {edu.cgpa && <span className="timeline-card-score">CGPA: {edu.cgpa}</span>}
                                                                        {edu.percentage && <span className="timeline-card-score">Percentage: {edu.percentage}%</span>}
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    ) : (
                                                        <span style={{ color: "#64748b", fontStyle: "italic" }}>No education credentials provided.</span>
                                                    )}
                                                </Card>
                                            </>
                                        )}

                                        {drawerActiveTab === "projects" && (
                                            <>
                                                <Card className="profile-card-premium" title="Academic & Personal Projects">
                                                    {selectedUser.projects && selectedUser.projects.length > 0 ? (
                                                        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                                                            {selectedUser.projects.map((proj, idx) => (
                                                                <div key={idx} style={{ paddingBottom: 16, borderBottom: idx !== selectedUser.projects.length - 1 ? "1px solid #f1f5f9" : "none" }}>
                                                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap" }}>
                                                                        <span style={{ fontWeight: 700, fontSize: 16, color: "#1e293b" }}>{proj.project_title}</span>
                                                                        <span style={{ fontSize: 12, color: "#64748b", fontWeight: 600 }}>{proj.start_date} – {proj.end_date}</span>
                                                                    </div>
                                                                    <div style={{ fontSize: 13, color: "#4f46e5", fontWeight: 600, marginTop: 2 }}>{proj.project_type || "Personal"}</div>
                                                                    <p style={{ fontSize: 13, color: "#475569", lineHeight: "1.6", marginTop: 8, marginBottom: 0 }}>{proj.description}</p>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    ) : (
                                                        <span style={{ color: "#64748b", fontStyle: "italic" }}>No projects listed.</span>
                                                    )}
                                                </Card>

                                                <Card className="profile-card-premium" title="Resume Document">
                                                    {selectedUser.resume ? (
                                                        <div>
                                                            <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 12 }}>
                                                                <Button
                                                                    type="primary"
                                                                    icon={<DownloadOutlined />}
                                                                    onClick={() => window.open(getImageUrl(selectedUser.resume))}
                                                                    style={{ borderRadius: 10, fontWeight: 700 }}
                                                                >
                                                                    Download Resume
                                                                </Button>
                                                            </div>
                                                            <iframe
                                                                src={getImageUrl(selectedUser.resume)}
                                                                title="Candidate Resume"
                                                                width="100%"
                                                                height="550px"
                                                                style={{
                                                                    border: "1px solid #cbd5e1",
                                                                    borderRadius: "16px",
                                                                    boxShadow: "0 4px 12px rgba(0,0,0,0.03)",
                                                                }}
                                                            />
                                                        </div>
                                                    ) : (
                                                        <div style={{ textAlign: "center", padding: "40px 0" }}>
                                                            <FileTextOutlined style={{ fontSize: 40, color: "#94a3b8" }} />
                                                            <div style={{ color: "#64748b", marginTop: 12, fontSize: 14 }}>No resume uploaded.</div>
                                                        </div>
                                                    )}
                                                </Card>
                                            </>
                                        )}
                                    </>
                                ) : (
                                    /* RECRUITER SHOWCASE VIEW */
                                    <>
                                        <Card className="profile-card-premium" title="Recruiter Basic Profile">
                                            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "16px 24px" }}>
                                                <div className="info-item-box">
                                                    <div className="info-item-icon-wrapper" style={{ background: "rgba(16, 185, 129, 0.08)", color: "#10b981" }}><MailOutlined /></div>
                                                    <div>
                                                        <div className="info-item-label">Corporate Email</div>
                                                        <div className="info-item-value">{selectedUser.email}</div>
                                                    </div>
                                                </div>
                                                <div className="info-item-box">
                                                    <div className="info-item-icon-wrapper" style={{ background: "rgba(16, 185, 129, 0.08)", color: "#10b981" }}><PhoneOutlined /></div>
                                                    <div>
                                                        <div className="info-item-label">Contact Phone</div>
                                                        <div className="info-item-value">{selectedUser.phone || "N/A"}</div>
                                                    </div>
                                                </div>
                                            </div>
                                        </Card>
                                    </>
                                )}
                            </div>
                        </div>
                    )}
                </Drawer>
            </div>
        </>

    );
}

