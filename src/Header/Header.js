'use client';
import React, { useEffect, useState } from "react";
import Button from "react-bootstrap/Button";
import Container from "react-bootstrap/Container";
import Nav from "react-bootstrap/Nav";
import Navbar from "react-bootstrap/Navbar";
import Offcanvas from "react-bootstrap/Offcanvas";
import logo from "../images/careerfastlogofinal.png";
import { useNavigate } from "@/routing-shim";
// Header.css already in layout.jsx
import { useDispatch, useSelector } from "react-redux";
import { storeLoginStatus } from "../Redux/Slice";
import {
  Input,
  Avatar,
  Dropdown,
  Drawer,
  Space,
  List,
  Typography,
  Progress,
  Tooltip,
  Popover,
  message,
  Button as AntButton,
} from "antd";
import { AutoComplete } from "antd";
import { usePathname } from "@/routing-shim";

import {
  UserOutlined,
  PlusOutlined,
  SearchOutlined,
  BookOutlined,
  SettingOutlined,
  AppstoreOutlined,
  UserAddOutlined,
  CloseOutlined,
  ArrowRightOutlined,
  LogoutOutlined,
  RightOutlined,
  HeartOutlined,
  TrophyOutlined,
  ShoppingOutlined,
  ProfileOutlined,
  LockOutlined,
  ReadOutlined,
  CodeOutlined,
} from "@ant-design/icons";

import { Tag } from "antd";
import { getImageUrl } from "../utils/getImageUrl";
import {
  CrownFilled,
  StarFilled,
  EnvironmentOutlined,
} from "@ant-design/icons";
import { getUserProfile, searchByKeyword } from "../ApiService/action";
import { IoChevronDownOutline } from "react-icons/io5";
import { FcApproval } from "react-icons/fc";
import { GrWorkshop } from "react-icons/gr";
import { FaBookOpen, FaCalendarAlt, FaChalkboardTeacher, FaGraduationCap } from "react-icons/fa";
import { Blocks, Book, BookAlert } from "lucide-react";

const { Title, Text } = Typography;

export default function Header() {
  const [open, setOpen] = useState(false);
  const dispatch = useDispatch();
  const isLoggedIn = useSelector((state) => state.loginstatus);
  const showDrawer = () => setOpen(true);
  const onClose = () => setOpen(false);
  const [loginUserId, setLoginUserId] = useState(null);
  const [roleId, setRoleId] = useState(null);
  const [profileImage, setProfileImage] = useState(null);
  const [fname, setFname] = useState("");
  const [lname, setLname] = useState("");
  const [email, setEmail] = useState("");
  const [searchText, setSearchText] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [headerProgress, setHeaderProgress] = useState(0);
  const [megaTab, setMegaTab] = useState("locations");

  useEffect(() => {
    const saved = localStorage.getItem("profileProgress");
    if (saved) {
      setHeaderProgress(parseInt(saved));
    }
  }, []);

  const generateSlug = (text) => {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  };


  useEffect(() => {
    const stored = localStorage.getItem("loginDetails");
    const token = localStorage.getItem("AccessToken");
    if (stored && token) {
      try {
        const loginDetails = JSON.parse(stored);
        setLoginUserId(loginDetails.id);
        setRoleId(loginDetails.role_id);
      } catch (err) {
        console.error("Invalid loginDetails", err);
      }
    } else {
      setLoginUserId(null);
      setRoleId(null);
    }
  }, []);

  const handleLogOut = () => {
    localStorage.removeItem("loginDetails");
    dispatch(storeLoginStatus(false));
    setRoleId(null);
    navigate("/login");
    message.error("Your'e logged out");
  };

  useEffect(() => {
    console.log("loginUserId updated", loginUserId);
    if (loginUserId) {
      getUserProfileData();
    }
  }, [loginUserId]);

  const getUserProfileData = async () => {
    const payload = {
      user_id: loginUserId,
    };

    try {
      const response = await getUserProfile(payload);
      console.log("getUserProfile", response);
      const image = response?.data?.data?.profile_image;
      const profile = response?.data?.data;
      setProfileImage(image);
      setFname(response?.data?.data?.first_name || "");
      setLname(response?.data?.data?.last_name || "");
      setEmail(response?.data?.data?.email || "");
      calculateCompletion(profile);
    } catch (error) {
      console.log("getuserprofile errorddd", error);
    }
  };

  const handleSearch = async (value) => {
    setSearchText(value);
    if (!value) {
      setSuggestions([]);
      return;
    }

    try {
      setLoading(true);
      const payload = { searchTerm: value };
      const response = await searchByKeyword(payload);
      const data = response?.data?.data || [];

      const formattedSuggestions = data.map((item) => ({
        value: item.id,
        jobData: item,
        label: (
          <div className={`elite-suggestion-item ${item.isPremium ? "elite-premium" : ""}`}>
            <div className="elite-content-wrapper">
              <div className="elite-logo-container">
                <div className="elite-logo-frame">
                  <img
                    src={getImageUrl(item.company_logo)}
                    alt={item.company_name}
                    className="elite-company-logo"
                    onError={(e) => {
                      e.target.src = "https://via.placeholder.com/48";
                    }}
                  />
                </div>
                {item.isPremium && (
                  <div className="elite-premium-badge">
                    <CrownFilled className="elite-premium-icon" />
                    <span>Elite</span>
                  </div>
                )}
              </div>
              <div className="elite-suggestion-content">
                <div className="elite-job-title-header">
                  {item.job_title}
                  {item.isFeatured && <StarFilled className="elite-featured-icon" />}
                </div>
                <div className="elite-company-name-header">{item.company_name}</div>
                <div className="elite-job-meta-header">
                  <Tag
                    icon={<EnvironmentOutlined />}
                    className="elite-location-tag"
                  >
                    {item.work_location}
                  </Tag>
                  <Tag
                    className={`elite-workplace-tag ${item.workplace_type === "Remote" ? "elite-remote" : "elite-onsite"}`}
                  >
                    {item.workplace_type}
                  </Tag>
                </div>
              </div>
            </div>
            <div className="elite-view-btn">
              <RightOutlined />
            </div>
          </div>
        ),
      }));

      setSuggestions(formattedSuggestions);
    } catch (error) {
      console.error("Search failed", error);
    } finally {
      setLoading(false);
    }
  };

  const calculateCompletion = (profile) => {
    let score = 0;
    let total = 8;

    if (profile.about) score++;
    if (profile.skills?.length > 0) score++;
    if (profile.education?.length > 0) score++;
    if (profile.projects?.length > 0) score++;
    if (profile.experience?.length > 0) score++;
    if (profile.social_links) score++;
    if (profile.resume) score++;
    if (profile.profile_image) score++;

    const percentage = Math.round((score / total) * 100);

    localStorage.setItem("profileProgress", percentage);
    setHeaderProgress(percentage);
  };

  const handleSelect = (value, option) => {
    const job = option.jobData; // full job object

    const safeSlug = (val) => {
      if (!val) return "";
      if (Array.isArray(val)) return generateSlug(val.join(" "));
      try {
        const parsed = JSON.parse(val);
        if (Array.isArray(parsed)) return generateSlug(parsed.join(" "));
        return generateSlug(parsed);
      } catch {
        return generateSlug(val);
      }
    };

    const jobNature = generateSlug(job.job_nature || "");
    const jobTitle = generateSlug(job.job_title || "");
    const companyName = generateSlug(job.company_name || "");
    const locationSlug = safeSlug(job.work_location);
    const workplaceType = generateSlug(job.workplace_type || "");
    const experienceType = generateSlug(job.experience_type || "");
    const experienceRequired = safeSlug(job.experience_required);

    let basePath = "/job-details";
    if (job.job_nature === "Internship") basePath = "/internship-details";
    if (job.job_nature === "Scholarship") basePath = "/scholarship-details";

    const finalUrl = `${basePath}/${jobNature}-${jobTitle}-${companyName}-${locationSlug}-${workplaceType}-${experienceType}-${experienceRequired}-${job.id}`;

    navigate(finalUrl);
  };

  const jobsMenuContent = (
    <div className="jobs-mega-menu">
      <div className="mega-sidebar">
        <div
          className={`sidebar-item ${megaTab === "locations" ? "active" : ""}`}
          onMouseEnter={() => setMegaTab("locations")}
        >
          Top Locations
        </div>
        <div
          className={`sidebar-item ${megaTab === "categories" ? "active" : ""}`}
          onMouseEnter={() => setMegaTab("categories")}
        >
          Top Categories
        </div>
        <div
          className={`sidebar-item ${megaTab === "fresher" ? "active" : ""}`}
          onMouseEnter={() => setMegaTab("fresher")}
        >
          Fresher Jobs
        </div>
      </div>
      <div className="mega-content">
        {megaTab === "locations" && (
          <ul className="mega-list">
            <li onClick={() => { navigate("/jobs/work-from-home"); setOpen(false); }}>Work from home</li>
            <li onClick={() => { navigate("/jobs/bangalore"); setOpen(false); }}>Jobs in Bangalore</li>
            <li onClick={() => { navigate("/jobs/delhi"); setOpen(false); }}>Jobs in Delhi</li>
            <li onClick={() => { navigate("/jobs/hyderabad"); setOpen(false); }}>Jobs in Hyderabad</li>
            <li onClick={() => { navigate("/jobs/gurgaon"); setOpen(false); }}>Jobs in Gurgaon</li>
            <li onClick={() => { navigate("/jobs/kolkata"); setOpen(false); }}>Jobs in Kolkata</li>
            <li onClick={() => { navigate("/jobs/mumbai"); setOpen(false); }}>Jobs in Mumbai</li>
            <li onClick={() => { navigate("/jobs/pune"); setOpen(false); }}>Jobs in Pune</li>
            <li onClick={() => { navigate("/jobs/noida"); setOpen(false); }}>Jobs in Noida</li>
            <li onClick={() => { navigate("/jobs/jaipur"); setOpen(false); }}>Jobs in Jaipur</li>
            <li onClick={() => { navigate("/jobs/coimbatore"); setOpen(false); }}>Jobs in Coimbatore</li>
            <li onClick={() => { navigate("/jobs/lucknow"); setOpen(false); }}>Jobs in Lucknow</li>
            <li onClick={() => { navigate("/jobs/chennai"); setOpen(false); }}>Jobs in Chennai</li>
          </ul>
        )}
        {megaTab === "categories" && (
          <ul className="mega-list">
            <li onClick={() => { navigate("/jobs/full-stack-development-jobs"); setOpen(false); }}>Full Stack Development</li>
            <li onClick={() => { navigate("/jobs/devops-cloud-computing-jobs"); setOpen(false); }}>DevOps & Cloud Computing</li>
            <li onClick={() => { navigate("/jobs/data-science-analytics-jobs"); setOpen(false); }}>Data Science & Analytics</li>
            <li onClick={() => { navigate("/jobs/frontend-development-jobs"); setOpen(false); }}>Frontend Development</li>
            <li onClick={() => { navigate("/jobs/hr-analytics-jobs"); setOpen(false); }}>HR Analytics</li>
            <li onClick={() => { navigate("/jobs/software-development-jobs"); setOpen(false); }}>Software Development</li>
            <li onClick={() => { navigate("/jobs/ui-ux-design-jobs"); setOpen(false); }}>UI/UX Design</li>
          </ul>
        )}
        {megaTab === "fresher" && (
          <ul className="mega-list">
            <li onClick={() => { navigate("/jobs/fresher-work-from-home-jobs"); setOpen(false); }}>Work from home</li>
            <li onClick={() => { navigate("/jobs/fresher-jobs-in-chennai"); setOpen(false); }}>Freshers job in Chennai</li>
            <li onClick={() => { navigate("/jobs/fresher-jobs-in-bangalore"); setOpen(false); }}>Freshers job in Bangalore</li>
          </ul>
        )}
      </div>
    </div>
  );

  const internshipsMenuContent = (
    <div className="jobs-mega-menu">
      <div className="mega-sidebar">
        <div
          className={`sidebar-item ${megaTab === "locations" ? "active" : ""}`}
          onMouseEnter={() => setMegaTab("locations")}
        >
          Top Locations
        </div>
        <div
          className={`sidebar-item ${megaTab === "categories" ? "active" : ""}`}
          onMouseEnter={() => setMegaTab("categories")}
        >
          Top Categories
        </div>
        <div
          className={`sidebar-item ${megaTab === "fresher" ? "active" : ""}`}
          onMouseEnter={() => setMegaTab("fresher")}
        >
          Fresher Internships
        </div>
      </div>
      <div className="mega-content">
        {megaTab === "locations" && (
          <ul className="mega-list">
            <li onClick={() => { navigate("/internship/work-from-home"); setOpen(false); }}>Work from home</li>
            <li onClick={() => { navigate("/internship/bangalore"); setOpen(false); }}>Internships in Bangalore</li>
            <li onClick={() => { navigate("/internship/delhi"); setOpen(false); }}>Internships in Delhi</li>
            <li onClick={() => { navigate("/internship/hyderabad"); setOpen(false); }}>Internships in Hyderabad</li>
            <li onClick={() => { navigate("/internship/gurgaon"); setOpen(false); }}>Internships in Gurgaon</li>
            <li onClick={() => { navigate("/internship/kolkata"); setOpen(false); }}>Internships in Kolkata</li>
            <li onClick={() => { navigate("/internship/mumbai"); setOpen(false); }}>Internships in Mumbai</li>
            <li onClick={() => { navigate("/internship/pune"); setOpen(false); }}>Internships in Pune</li>
            <li onClick={() => { navigate("/internship/noida"); setOpen(false); }}>Internships in Noida</li>
            <li onClick={() => { navigate("/internship/jaipur"); setOpen(false); }}>Internships in Jaipur</li>
            <li onClick={() => { navigate("/internship/coimbatore"); setOpen(false); }}>Internships in Coimbatore</li>
            <li onClick={() => { navigate("/internship/lucknow"); setOpen(false); }}>Internships in Lucknow</li>
            <li onClick={() => { navigate("/internship/chennai"); setOpen(false); }}>Internships in Chennai</li>
          </ul>
        )}
        {megaTab === "categories" && (
          <ul className="mega-list">
            <li onClick={() => { navigate("/internship/full-stack-development-jobs"); setOpen(false); }}>Full Stack Development</li>
            <li onClick={() => { navigate("/internship/devops-cloud-computing-jobs"); setOpen(false); }}>DevOps & Cloud Computing</li>
            <li onClick={() => { navigate("/internship/data-science-analytics-jobs"); setOpen(false); }}>Data Science & Analytics</li>
            <li onClick={() => { navigate("/internship/frontend-development-jobs"); setOpen(false); }}>Frontend Development</li>
            <li onClick={() => { navigate("/internship/hr-analytics-jobs"); setOpen(false); }}>HR Analytics</li>
            <li onClick={() => { navigate("/internship/software-development-jobs"); setOpen(false); }}>Software Development</li>
            <li onClick={() => { navigate("/internship/ui-ux-design-jobs"); setOpen(false); }}>UI/UX Design</li>
          </ul>
        )}
        {megaTab === "fresher" && (
          <ul className="mega-list">
            <li onClick={() => { navigate("/internship/fresher-work-from-home-jobs"); setOpen(false); }}>Work from home</li>
            <li onClick={() => { navigate("/internship/fresher-jobs-in-chennai"); setOpen(false); }}>Freshers internship in Chennai</li>
            <li onClick={() => { navigate("/internship/fresher-jobs-in-bangalore"); setOpen(false); }}>Freshers internship in Bangalore</li>
          </ul>
        )}
      </div>
    </div>
  );

  const menuItems = [
    { key: "jobs", label: "Jobs", icon: <UserOutlined />, path: "/job-filter?job_nature=Job", isDropdown: true },
    {
      key: "internships",
      label: "Internships",
      icon: <BookOutlined />,
      path: "/job-filter?job_nature=Internship",
      isDropdown: true
    },
    { key: "mentorships", label: "Mentorships", icon: <CodeOutlined />, path: "/mentors" },
    { key: "competitions", label: "Competitions", icon: <TrophyOutlined />, path: "/competitions" },
  ];

  const moreMenuItems = [
    {
      key: "scholarships",
      path: "/scholarship",
      label: (
        <div className="menu-item">
          <FaGraduationCap className="menu-icon" />
          <span>Scholarships</span>
        </div>
      ),
      onClick: () => navigate("/scholarship"),
    },
    {
      key: "events",
      path: "/event-filter",
      label: (
        <div className="menu-item">
          <FaCalendarAlt className="menu-icon" />
          <span>Events</span>
        </div>
      ),
      onClick: () => navigate("/event-filter"),
    },
    {
      key: "workshop",
      path: "/workshop-filter",
      label: (
        <div className="menu-item">
          <FaChalkboardTeacher className="menu-icon" />
          <span>Workshop</span>
        </div>
      ),
      onClick: () => navigate("/workshop-filter"),
    },
    {
      key: "courses",
      path: "/course",
      label: (
        <div className="menu-item">
          <FaBookOpen className="menu-icon" />
          <span>Courses</span>
        </div>
      ),
      onClick: () => navigate("/course"),
    },
    {
      key: "Blogs",
      path: "/blogs",
      label: (
        <div className="menu-item">
          <Blocks size={18} className="menu-icon" />
          <span>Blogs</span>
        </div>
      ),
      onClick: () => navigate("/blogs"),
    },
  ];

  const moreMenuContent = (
    <div className="more-dropdown-menu">
      {moreMenuItems.map((item) => (
        <div
          key={item.key}
          className="more-menu-item"
          onClick={() => {
            item.onClick();
            onClose();
          }}
        >
          {item.label}
        </div>
      ))}
    </div>
  );

  const currentPath = usePathname();

  return (
    <>
      <Navbar
        sticky="top"
        key="md"
        expand="md"
        className="bg-white shadow-sm py-3 elite-header"
      >
        <Container style={{ paddingLeft: 35, paddingRight: 35 }} fluid>
          <div className="d-flex gap-1 global_search">
            <Navbar.Brand>
              <img
                onClick={() => navigate("/")}
                src={getImageUrl(logo)}
                style={{ cursor: "pointer" }}
                alt="CareerFast Logo"
                className="main-logo"
              />
            </Navbar.Brand>
            <AutoComplete
              options={suggestions}
              popupMatchSelectWidth={520}
              onSearch={handleSearch}
              onSelect={(value, option) => handleSelect(value, option)}
              style={{ width: "100%" }}
              classNames={{ popup: { root: "elite-search-dropdown" } }}
              notFoundContent={
                loading ? (
                  <div className="elite-loading-container">
                    <div className="elite-loading-animation">
                      <div className="elite-loading-dot"></div>
                      <div className="elite-loading-dot"></div>
                      <div className="elite-loading-dot"></div>
                    </div>
                    <div className="elite-loading-text">Finding the best opportunities for you</div>
                  </div>
                ) : (
                  <div className="elite-no-results-container">
                    <div className="elite-no-results-icon">
                      <SearchOutlined />
                    </div>
                    <div className="elite-no-results-title">No matching opportunities found</div>
                    <div className="elite-no-results-subtitle">
                      Try different keywords or explore our curated collections
                    </div>
                    <Button onClick={() => {
                      navigate("/job-filter")
                    }} type="primary" className="elite-explore-btn">
                      Explore Featured Jobs
                    </Button>
                  </div>
                )
              }
            >
              <Input
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Search opportunities, companies, or skills"
                prefix={<SearchOutlined className="elite-search-icon" />}
                allowClear
                className="elite-search-input"
                size="large"
              />
            </AutoComplete>
          </div>

          <Navbar.Toggle aria-controls="offcanvasNavbar-expand-md" />
          <Navbar.Offcanvas
            id="offcanvasNavbar-expand-md"
            aria-labelledby="offcanvasNavbarLabel-expand-md"
            placement="end"
          >
            <Offcanvas.Header closeButton>
              <Offcanvas.Title id="offcanvasNavbarLabel-expand-md">
                Menu
              </Offcanvas.Title>
            </Offcanvas.Header>
            <Offcanvas.Body>
              {/* Center: Navigation */}
              <Nav className="justify-content-center flex-grow-1 align-items-start gap-1">
                {menuItems.map((item) => (
                  item.isDropdown ? (
                    <Dropdown
                      key={item.key}
                      popupRender={() => item.key === "jobs" ? jobsMenuContent : internshipsMenuContent}
                      trigger={["hover"]}
                      placement="bottomLeft"
                    >
                      <Nav.Link
                        className={`nav-item ${currentPath === item.path ? "active" : ""}`}
                        onClick={() => navigate(item.path)}
                      >
                        {item.label} <IoChevronDownOutline style={{ fontSize: "12px", marginLeft: "4px" }} />
                      </Nav.Link>
                    </Dropdown>
                  ) : (
                    <Nav.Link
                      className={`nav-item ${currentPath === item.path ? "active" : ""}`}
                      disabled={item.key === "practice" ? true : false}
                      key={item.key}
                      onClick={() => {
                        onClose();
                        navigate(item.path);
                      }}
                      to={item.path}
                      active={currentPath === item.path}
                    >
                      {item.label}
                    </Nav.Link>
                  )
                ))}
                <Dropdown
                  popupRender={() => moreMenuContent}
                  trigger={["hover"]}
                  placement="bottomLeft"
                >
                  <Nav.Link
                    className={`nav-item ${moreMenuItems.some((menu) => currentPath === menu.path)
                      ? "active"
                      : ""
                      }`}
                  >
                    More <IoChevronDownOutline style={{ fontSize: "12px", marginLeft: "4px" }} />
                  </Nav.Link>
                </Dropdown>

              </Nav>

              {/* Right: User Actions */}
              <div className="align-items-center gap-3 mt-3 mt-md-0 mobile_sidebar">
                {/* {isLoggedIn === true ? (
                  <Badge count={3}>
                    <Button className="icon-button" variant="light">
                      <BellOutlined />
                    </Button>
                  </Badge>
                ) : (
                  ""
                )} */}

                {isLoggedIn === true ? (
                  <div
                    className="d-flex align-items-center gap-1 user-dropdown"
                    style={{ cursor: "pointer" }}
                  >
                    <Avatar
                      onClick={showDrawer}
                      style={{ objectFit: "contain" }}
                      size="large"
                      src={getImageUrl(profileImage)}
                    />
                  </div>
                ) : (
                  ""
                )}

                {!currentPath.includes("/admin-profile") && (
                  <>
                    {roleId === 2 ? (
                      <>
                        <Tooltip title="You don't have permission to post jobs">
                          <span>
                            <Button className="host-button">
                              <PlusOutlined /> Host
                            </Button>
                          </span>
                        </Tooltip>
                        {isLoggedIn === false ? (
                          <Button
                            onClick={() => navigate("/login")}
                            className="host-button"
                          >
                            Login
                          </Button>
                        ) : (
                          ""
                        )}
                      </>
                    ) : (
                      <>
                        {isLoggedIn ? (
                          <Popover
                            placement="bottomRight"
                            trigger="click"
                            content={
                              <div style={{ width: 260 }}>
                                <div
                                  onClick={() => navigate("/post-jobs")}
                                  className="host-popup-item"
                                >
                                  <ShoppingOutlined style={{ color: "#ef4444", fontSize: 18, marginTop: 2 }} />
                                  <div className="host-popup-text">
                                    <div className="host-popup-title">Jobs, Internships</div>
                                    <div className="host-popup-sub">Hire the Right Talent</div>
                                  </div>
                                </div>

                                <div
                                  onClick={() => navigate("/post-events")}
                                  className="host-popup-item"
                                >
                                  <TrophyOutlined style={{ color: "#f59e0b", fontSize: 18, marginTop: 2 }} />
                                  <div className="host-popup-text">
                                    <div className="host-popup-title">Cultural Events</div>
                                    <div className="host-popup-sub">Engage your target audience</div>
                                  </div>
                                </div>
                                <div
                                  onClick={() => navigate("/post-course")}
                                  className="host-popup-item"
                                >
                                  <ReadOutlined style={{ color: "#c60bf5ff", fontSize: 18, marginTop: 2 }} />
                                  <div className="host-popup-text">
                                    <div className="host-popup-title">Post a New Course</div>
                                    <div className="host-popup-sub">
                                      Share your knowledge and attract eager learners
                                    </div>
                                  </div>
                                </div>
                                <div
                                  onClick={() => navigate("/post-workshop")}
                                  className="host-popup-item"
                                >
                                  <GrWorkshop style={{ color: "#0b0ff5ff", fontSize: 18, marginTop: 2 }} />
                                  <div className="host-popup-text">
                                    <div className="host-popup-title">Host a Workshop</div>
                                    <div className="host-popup-sub">
                                      Share your expertise and connect with participants through hands-on learning sessions.
                                    </div>
                                  </div>
                                </div>
                                <div
                                  onClick={() => navigate("/add-blog")}
                                  className="host-popup-item"
                                >
                                  <BookAlert size={20} style={{ color: "#005603", marginTop: 2 }} />
                                  <div className="host-popup-text">
                                    <div className="host-popup-title">Post a Blog</div>
                                    <div className="host-popup-sub">
                                      Share insights, stories, and updates to engage your audience and grow your community.
                                    </div>
                                  </div>
                                </div>
                                <div className="host-popup-item" style={{ opacity: 0.6 }}>
                                  <ProfileOutlined style={{ color: "#6366f1", fontSize: 18, marginTop: 2 }} />
                                  <div className="host-popup-text">
                                    <div className="host-popup-title">Assessments</div>
                                    <div className="host-popup-sub">Evaluate candidates</div>
                                  </div>
                                  <div className="host-popup-upgrade">
                                    <LockOutlined /> Upgrade
                                  </div>
                                </div>
                              </div>
                            }
                          >
                            <Button className="host-button">
                              <PlusOutlined /> Host
                            </Button>
                          </Popover>
                        ) : (
                          <Button
                            style={{ opacity: 0.6 }}
                            onClick={() => message.error("Please Login")}
                            className="host-button"
                          >
                            <PlusOutlined /> Host
                          </Button>
                        )}

                        {isLoggedIn === false ? (
                          <Button
                            onClick={() => navigate("/login")}
                            className="host-button"
                          >
                            Login
                          </Button>
                        ) : (
                          ""
                        )}{" "}
                      </>
                    )}

                    {roleId === 3 ? (
                      <Button
                        onClick={() => navigate("/all-candidates")}
                        className="host-button find-candidates-btn"
                      >
                        <SearchOutlined /> Find Candidates
                      </Button>
                    ) : null}
                  </>
                )}
              </div>
            </Offcanvas.Body>
          </Navbar.Offcanvas>
        </Container>
      </Navbar>

      <Drawer
        className="header-drawer"
        title={null}
        placement="right"
        width={380}
        onClose={onClose}
        open={open}
        closable={false}
        style={{ padding: 0, zIndex: 1022 }}
      >
        {/* Premium Header */}
        <div
          className="premium-profile-header"
          style={{
            background: "linear-gradient(135deg, #4f46e5 0%, #8b5cf6 100%)",
            padding: "24px 24px 32px",
            color: "white",
            position: "relative",
          }}
        >
          <button
            onClick={onClose}
            style={{
              position: "absolute",
              top: 16,
              right: 16,
              background: "rgba(255,255,255,0.2)",
              border: "none",
              width: 32,
              height: 32,
              borderRadius: "50%",
              color: "white",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <CloseOutlined />
          </button>

          <Space align="start" size={16} style={{ width: "100%" }}>
            <div style={{ position: "relative" }}>
              <Avatar
                size={72}
                src={getImageUrl(profileImage)}
                style={{ border: "3px solid white" }}
              />
              <Progress
                type="circle"
                percent={headerProgress}
                size={84}
                strokeColor="#0cd10c"
                trailColor="#fff"
                strokeWidth={8}
                format={() => (
                  <span style={{ color: "white", fontSize: 12, fontWeight: 600 }}>
                    {headerProgress}%
                  </span>
                )}
                style={{
                  position: "absolute",
                  top: -6,
                  left: -6,
                  zIndex: 1,
                  background: "rgba(37, 148, 4, 0.1)",
                  borderRadius: "50%",
                }}
              />

            </div>

            <div>
              <Title level={4} style={{ color: "white", margin: "4px 0" }}>
                {fname} {""}
                {lname}
              </Title>
              <Text style={{ color: "rgba(255,255,255,0.8)", fontSize: 13 }}>
                {email}
              </Text>
              <div style={{ marginTop: 12 }}>
                <Button
                  onClick={() => {
                    navigate("/admin-profile/mainprofile");
                  }}
                  type="text"
                  style={{
                    color: "#8d3ffb",
                    padding: 6,
                    height: "auto",
                    fontWeight: 500,
                    background: "#fff",
                    border: "none",
                  }}
                  icon={<ArrowRightOutlined style={{ fontSize: 12 }} />}
                >
                  View Profile
                </Button>
              </div>
            </div>
          </Space>
        </div>

        {/* Premium Content */}
        <div style={{ padding: "24px" }}>
          {/* Menu Sections */}
          <div className="premium-menu-section">
            <Text
              type="secondary"
              style={{
                fontSize: 11,
                textTransform: "uppercase",
                letterSpacing: 1,
                marginBottom: 12,
                display: "block",
              }}
            >
              {roleId === 2 ? " For Users" : "For Organizers"}
            </Text>

            <List
              size="large"
              itemLayout="horizontal"
              dataSource={[
                ...(roleId !== 2
                  ? [
                    {
                      title: (
                        <span
                          style={{ cursor: "pointer", color: "#4f46e5" }}
                          onClick={() => {
                            localStorage.setItem("listingOrder", "topBottom");
                            navigate("/admin-profile/listing");
                          }}
                        >
                          Manage Listings
                        </span>
                      ),
                      icon: <AppstoreOutlined style={{ color: "#4f46e5" }} />,
                    },
                  ]
                  : []),
                {
                  title: (
                    <span
                      style={{ cursor: "pointer", color: "#4f46e5" }}
                      onClick={() => {
                        navigate("/admin-profile/wishlist");
                      }}
                    >
                      Wishlist
                    </span>
                  ),
                  icon: <HeartOutlined style={{ color: "#4f46e5" }} />,
                },
                {
                  title: (
                    <span
                      style={{ cursor: "pointer", color: "#4f46e5" }}
                      onClick={() => {
                        navigate("/admin-profile/accountsettings");
                      }}
                    >
                      Account Settings
                    </span>
                  ),
                  icon: <SettingOutlined style={{ color: "#4f46e5" }} />,
                },
                {
                  title: (
                    <span
                      style={{ cursor: "pointer", color: "#4f46e5" }}
                      onClick={() => {
                        navigate("/admin-profile/prosubscription");
                      }}
                    >
                      Pro Subscription
                    </span>
                  ),
                  icon: <FcApproval style={{ color: "#4f46e5" }} />,
                },
              ]}
              renderItem={(item) => (
                <List.Item
                  className="premium-menu-item"
                  style={{
                    padding: "12px 0",
                    borderBottom: "1px solid #f0f0f0",
                    cursor: "pointer",
                    transition: "all 0.2s",
                  }}
                >
                  <List.Item.Meta
                    avatar={
                      <div
                        style={{
                          width: 36,
                          height: 36,
                          background: "rgba(79, 70, 229, 0.1)",
                          borderRadius: 8,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        {item.icon}
                      </div>
                    }
                    title={
                      <Text style={{ fontWeight: 500 }}>{item.title}</Text>
                    }
                    style={{ alignItems: "center" }}
                  />
                </List.Item>
              )}
            />
          </div>

          <div className="premium-menu-section" style={{ marginTop: 0 }}>
            <List
              size="large"
              itemLayout="horizontal"
              dataSource={[
                {
                  title: (
                    <span
                      style={{ cursor: "pointer", color: "#4f46e5" }}
                      onClick={() => {
                        navigate("/admin-profile/applied");
                      }}
                    >
                      Applied Jobs
                    </span>
                  ),
                  icon: <UserAddOutlined style={{ color: "#4f46e5" }} />,
                },
              ]}
              renderItem={(item) => (
                <List.Item
                  className="premium-menu-item"
                  style={{
                    padding: "12px 0",
                    borderBottom: "1px solid #f0f0f0",
                    cursor: "pointer",
                    transition: "all 0.2s",
                  }}
                >
                  <List.Item.Meta
                    avatar={
                      <div
                        style={{
                          width: 36,
                          height: 36,
                          background: "rgba(79, 70, 229, 0.1)",
                          borderRadius: 8,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        {item.icon}
                      </div>
                    }
                    title={
                      <Text style={{ fontWeight: 500 }}>{item.title}</Text>
                    }
                    style={{ alignItems: "center" }}
                  />
                  <RightOutlined style={{ color: "#d9d9d9" }} />
                </List.Item>
              )}
            />
          </div>
        </div>

        {/* Premium Footer */}
        <div
          style={{
            padding: "16px 24px",
            borderTop: "1px solid #f0f0f0",
            background: "#fafafa",
          }}
        >
          <AntButton
            type="text"
            onClick={handleLogOut}
            danger
            icon={<LogoutOutlined />}
            style={{
              fontWeight: 500,
              background:
                "linear-gradient(180deg, #fa1414e8 0%, #ff1c1cb0 100%)",
              border: "none",
              padding: "10px 20px",
              height: "auto",
              color: "white"
            }}
          >
            Log Out
          </AntButton>
        </div>
      </Drawer>

      {/* Add CSS for elite search dropdown */}
      <style>
        {`
          /* Elite Search Dropdown Styles */
          .elite-search-dropdown {
            border-radius: 16px;
            box-shadow: 0 15px 50px rgba(0, 0, 0, 0.15);
            border: 1px solid rgba(255, 255, 255, 0.2);
            padding: 16px;
            margin-top: 10px;
            max-height: 600px;
            overflow-y: auto;
            scroll-behavior: smooth;
            background: linear-gradient(135deg, #ffffff 0%, #f8f9ff 100%);
            backdrop-filter: blur(20px);
          }
          
          .elite-search-dropdown .ant-select-item {
            padding: 0;
            border-radius: 12px;
            margin-bottom: 8px;
            transition: all 0.3s ease;
            background: transparent;
          }
            
          .rc-virtual-list-holder{
          max-height: 340px !important;
          }
          
          .elite-search-dropdown .ant-select-item-option-active {
            background-color: rgba(79, 70, 229, 0.05);
          }
          
          .elite-search-dropdown .ant-select-item-option-selected {
            background: linear-gradient(90deg, rgba(79, 70, 229, 0.1) 0%, rgba(79, 70, 229, 0.05) 100%);
          }
          
          .elite-suggestion-item {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 16px;
            border-radius: 12px;
            transition: all 0.3s ease;
            border: 1px solid rgba(79, 70, 229, 0.1);
            background: white;
            position: relative;
            overflow: hidden;
          }
          
          .elite-suggestion-item::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            width: 4px;
            height: 0;
            background: linear-gradient(180deg, #8b5cf6 0%, #4f46e5 100%);
            transition: height 0.3s ease;
          }
          
          .elite-suggestion-item:hover::before {
            height: 100%;
          }
          
          .elite-suggestion-item:hover {
            background-color: #fafbff;
            border-color: rgba(79, 70, 229, 0.3);
            transform: translateY(-2px);
            box-shadow: 0 8px 25px rgba(79, 70, 229, 0.15);
          }
          
          .elite-content-wrapper {
            display: flex;
            align-items: flex-start;
            flex: 1;
          }
          
          .elite-logo-container {
            position: relative;
            margin-right: 16px;
          }
          
          .elite-logo-frame {
            width: 56px;
            height: 56px;
            border-radius: 12px;
            padding: 3px;
            display: flex;
            align-items: center;
            justify-content: center;
            border: 1px solid #e3e3e3;
          }
          
          .elite-company-logo {
            width: 100%;
            height: 100%;
            border-radius: 10px;
            object-fit: contain;
            background: white;
            padding: 5px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
          }
          
          .elite-premium-badge {
            position: absolute;
            top: -6px;
            right: -6px;
            background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%);
            color: #7c5a1a;
            font-size: 10px;
            font-weight: 700;
            padding: 3px 8px;
            border-radius: 12px;
            display: flex;
            align-items: center;
            box-shadow: 0 3px 8px rgba(0, 0, 0, 0.15);
            z-index: 2;
          }
          
          .elite-premium-icon {
            font-size: 10px;
            margin-right: 3px;
          }
          
          .elite-suggestion-content {
            flex: 1;
            position: relative;
          }
          
          .elite-suggestion-item .elite-job-title-header {
            font-weight: 700;
            font-size: 16px;
            color: #1a1a1a !important;
            margin-bottom: 0px;
            display: flex;
            align-items: center;
          }
          
          .elite-featured-icon {
            color: #ffc53d;
            margin-left: 8px;
            font-size: 14px;
          }
          
          .elite-company-name-header {
            font-size: 13px;
            color: #595959;
            margin-bottom: 10px;
            font-weight: 600;
          }
          
          .elite-job-meta-header {
            display: flex;
            gap: 8px;
            flex-wrap: wrap;
            margin-bottom: 10px;
          }
          
          .elite-location-tag, .elite-workplace-tag {
            font-size: 11px;
            padding: 4px 10px;
            border-radius: 6px;
            margin: 0;
            border: none;
          }
          
          .elite-location-tag {
            background: rgba(59, 130, 246, 0.1);
            color: #3b82f6;
          }
          
          .elite-remote {
            background: rgba(16, 185, 129, 0.1);
            color: #10b981;
          }
          
          .elite-onsite {
            background: rgba(139, 92, 246, 0.1);
            color: #8b5cf6;
          }
          
          .elite-salary-badge {
            display: inline-block;
            background: linear-gradient(135deg, #10b981 0%, #059669 100%);
            color: white;
            font-size: 11px;
            font-weight: 700;
            padding: 3px 8px;
            border-radius: 6px;
          }
          
          .elite-view-btn {
            width: 32px;
            height: 32px;
            border-radius: 8px;
            background: rgba(79, 70, 229, 0.1);
            color: #4f46e5;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 12px;
            transition: all 0.3s ease;
          }
          
          .elite-suggestion-item:hover .elite-view-btn {
            background: #4f46e5;
            color: white;
            transform: translateX(3px);
          }
          
          .elite-no-results-container {
            text-align: center;
            padding: 10px 20px;
          }
          
          .elite-no-results-icon {
            font-size: 38px;
            color: #d9d9d9;
            margin-bottom: 16px;
          }
          
          .elite-no-results-title {
            font-weight: 700;
            color: #595959;
            margin-bottom: 8px;
            font-size: 16px;
          }
          
          .elite-no-results-subtitle {
            font-size: 14px;
            color: #8c8c8c;
            margin-bottom: 20px;
          }
          
          .elite-explore-btn {
            background: linear-gradient(135deg, #4f46e5 0%, #8b5cf6 100%);
            border: none;
            border-radius: 8px;
            padding: 8px 20px;
            height: auto;
            font-weight: 600;
          }
          
          .elite-loading-container {
            text-align: center;
            padding: 30px 20px;
          }
          
          .elite-loading-animation {
            display: flex;
            justify-content: center;
            margin-bottom: 16px;
          }
          
          .elite-loading-dot {
            width: 10px;
            height: 10px;
            border-radius: 50%;
            background: linear-gradient(135deg, #4f46e5 0%, #8b5cf6 100%);
            margin: 0 4px;
            animation: elite-loading 1.4s infinite ease-in-out both;
          }
          
          .elite-loading-dot:nth-child(1) {
            animation-delay: -0.32s;
          }
          
          .elite-loading-dot:nth-child(2) {
            animation-delay: -0.16s;
          }
          
          @keyframes elite-loading {
            0%, 80%, 100% { 
              transform: scale(0.8);
              opacity: 0.5;
            }
            40% { 
              transform: scale(1);
              opacity: 1;
            }
          }
          
          .elite-loading-text {
            font-size: 14px;
            color: #8c8c8c;
            font-weight: 500;
          }
          
          /* Elite search input */
          .elite-search-input {
            border-radius: 12px;
            width: 230px !important;
            border: 1px solid #b6b1ff;
            padding: 12px 18px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
            transition: all 0.3s ease;
            background: white;
          }
          
          /* Elite search input on admin-profile pages */
          .profile-layout .elite-search-input {
            width: 150px !important;
          }
          
          .elite-search-input:hover, .elite-search-input:focus {
            border-color: #8b5cf6;
            box-shadow: 0 6px 20px rgba(79, 70, 229, 0.2);
          }
          
          .elite-search-icon {
            color: #8b5cf6;
          }
          
            .elite-header {
            border-bottom: 1px solid rgba(79, 70, 229, 0.1);
          }

          /* --- Mobile Responsive Header Styles --- */
          @media (max-width: 991px) {
            .elite-search-input {
              width: 180px !important;
            }
          }

          @media (max-width: 768px) {
            .elite-header .container-fluid {
              display: flex !important;
              flex-wrap: wrap !important;
              align-items: center !important;
              justify-content: space-between !important;
              padding-left: 15px !important;
              padding-right: 15px !important;
            }

            .global_search {
              display: contents !important;
            }

            .navbar-brand {
              order: 1 !important;
              margin: 0 !important;
              padding: 0 !important;
            }

            .navbar-toggler {
              order: 2 !important;
              margin-left: auto !important;
              padding: 4px 8px !important;
              font-size: 1.1rem !important;
            }

            /* Targeting the AutoComplete wrapper */
            .elite-header .ant-select { 
              order: 3 !important;
              width: 100% !important;
              margin-top: 15px !important;
              margin-bottom: 5px !important;
            }

            .elite-search-input {
              width: 100% !important;
              height: 42px !important;
              padding: 10px 15px !important;
              font-size: 14px !important;
            }

            .main-logo {
              height: 30px !important;
              width: auto;
            }

            .elite-search-dropdown {
              width: calc(100vw - 30px) !important;
              left: 15px !important;
              max-width: none !important;
            }

            .mobile_sidebar {
              width: 100%;
              display: flex !important;
              flex-direction: column;
              align-items: stretch !important;
              gap: 15px !important;
              margin-top: 20px !important;
            }

            .host-button {
              width: 100%;
              justify-content: center;
              height: 45px !important;
            }
          }

          @media (max-width: 480px) {
            .elite-search-input {
              min-width: 100px;
            }
            
            .main-logo {
              height: 28px !important;
            }
            
            .elite-search-input::placeholder {
              font-size: 11px;
            }
          }

          /* Jobs Mega Menu Styles */
          .jobs-mega-menu {
            display: flex;
            background: white;
            border-radius: 12px;
            box-shadow: 0 15px 45px rgba(0, 0, 0, 0.12);
            overflow: hidden;
            width: 480px;
            border: 1px solid rgba(0, 0, 0, 0.05);
            animation: megaMenuFade 0.3s ease-out;
            z-index: 1050;
          }

          @keyframes megaMenuFade {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
          }

          .mega-sidebar {
            width: 190px;
            background: rgba(141, 63, 251, 0.05);
            border-right: 1px solid rgba(0, 0, 0, 0.05);
            padding: 12px 0;
          }

          .sidebar-item {
            padding: 14px 20px;
            cursor: pointer;
            font-size: 14px;
            color: #555;
            transition: all 0.25s ease;
            position: relative;
            font-weight: 500;
            font-family: "Outfit", sans-serif !important;
          }

          .sidebar-item.active {
            background: rgba(141, 63, 251, 0.05);
            color: #8d3ffb;
            font-weight: 600;
          }

          .sidebar-item.active::after {
            content: '';
            position: absolute;
            right: 0;
            top: 50%;
            transform: translateY(-50%);
            width: 3px;
            height: 100%;
            background: #8d3ffb;
          }

          .mega-content {
            flex: 1;
            padding: 15px 0px 0px 25px;
            background: white;
            min-height: 300px;
          }

          .mega-list {
            list-style: none;
            padding: 0;
            margin: 0;
            max-height: 300px;
            overflow-y: auto;
            padding-right: 5px;
          }

          .mega-list::-webkit-scrollbar {
            width: 4px;
          }

          .mega-list::-webkit-scrollbar-thumb {
            background: rgba(141, 63, 251, 0.2);
            border-radius: 10px;
          }

          .mega-list li {
            padding: 10px 0;
            cursor: pointer;
            font-size: 14px;
            color: #666;
            transition: all 0.2s ease;
            display: flex;
            align-items: center;
            font-family: "Outfit", sans-serif !important;
          }

          .mega-list li:hover {
            color: #8d3ffb;
            padding-left: 5px;
          }

          .mega-list li::before {
            content: '';
            width: 0;
            height: 1px;
            background: #8d3ffb;
            margin-right: 0;
            transition: all 0.2s ease;
          }

          .mega-list li:hover::before {
            width: 10px;
            margin-right: 8px;
          }

          .mega-new-badge {
            background: #ff6f00;
            color: white;
            border-radius: 4px;
            padding: 1px 5px;
            font-size: 9px;
            margin-left: 5px;
            font-weight: 700;
            display: inline-block;
            vertical-align: middle;
            line-height: normal;
          }

          /* More Dropdown Styles */
          .more-dropdown-menu {
            background: white;
            border-radius: 12px;
            box-shadow: 0 15px 45px rgba(0, 0, 0, 0.12);
            overflow: hidden;
            width: 220px;
            border: 1px solid rgba(0, 0, 0, 0.05);
            padding: 8px 0;
            animation: megaMenuFade 0.3s ease-out;
            z-index: 1050;
          }

          .more-menu-item {
            padding: 12px 20px;
            cursor: pointer;
            transition: all 0.25s ease;
            display: flex;
            align-items: center;
          }

          .more-menu-item:hover {
            background: rgba(141, 63, 251, 0.05);
          }

          .more-menu-item .menu-item {
            display: flex;
            align-items: center;
            gap: 12px;
            width: 100%;
          }

          .more-menu-item .menu-icon {
            font-size: 18px;
            color: #475569;
            transition: all 0.25s ease;
            display: flex;
            align-items: center;
            justify-content: center;
          }

          .more-menu-item span {
            font-size: 14px;
            color: #475569;
            font-weight: 500;
            font-family: "Outfit", sans-serif !important;
            transition: all 0.25s ease;
          }

          .more-menu-item:hover span {
            color: #8d3ffb;
            transform: translateX(4px);
          }

          .more-menu-item:hover .menu-icon {
            color: #8d3ffb;
            transform: scale(1.1);
          }

          .nav-item.active {
             background: rgba(99, 102, 241, 0.1) !important;
             border-radius: 8px;
             color: #6366f1 !important;
          }
          
          .nav-item:hover {
             background: rgba(99, 102, 241, 0.05);
             border-radius: 8px;
             color: #6366f1 !important;
          }

          .nav-item {
            transition: all 0.3s ease;
            padding: 8px 12px !important;
          }
        `}
      </style>
    </>
  );
}
