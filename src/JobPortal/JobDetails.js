'use client';
import React, { useState, useEffect } from "react";
import { useParams } from "@/routing-shim";
import { motion } from "framer-motion";
import { getImageUrl } from "../utils/getImageUrl";
import {
  Row,
  Col,
  Collapse,
  Input,
  Drawer,
  message,
  Tooltip,
  Button
} from "antd";
import {
  FaMapMarkerAlt,
  FaHeart,
  FaCheckCircle,
  FaRegHeart
} from "react-icons/fa";
import {
  MinusCircleFilled,
  PlusCircleFilled,
} from "@ant-design/icons";
import { IoIosShareAlt } from "react-icons/io";
import { MdOutlineWorkOutline } from "react-icons/md";
import { CommonToaster } from "../Common/CommonToaster";
import {
  applyForJob,
  checkIsJobApplied,
  checkIsJobSaved,
  getJobPosts,
  saveJobPost,
  getSavedJobs,
  removeSavedJobs,
} from "../ApiService/action";
import Header from "../Header/Header";
import SEO from "../Components/SEO/SEO";
import "../css/JobFilter.css";
import "../css/ProfileDetailsPage.css";
import "../css/naukri-job-details.css";
import logo from "../images/careerfastlogofinal.png";

const generateSlug = (text = "") =>
  String(text).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

const getCurrencySymbol = (currencyCode) => {
  const currencyMap = {
    'INR': '₹',
    'USD': '$',
    'EUR': '€',
    'GBP': '£',
    'JPY': '¥',
    'AUD': 'A$',
    'CAD': 'C$',
  };
  return currencyMap[currencyCode] || currencyCode;
};

// Helper function to clean and process job description HTML
const processDescription = (html) => {
  if (!html) return "";
  return html
    .replace(/\u00AD/g, '')
    .replace(/\u200B/g, '')
    .replace(/&nbsp;/g, ' ')
    .trim();
};

const transformJob = (job) => {
  if (!job) return null;
  const postedDate = new Date(job.created_at);
  const today = new Date();
  const timeDiff = today - postedDate;
  const daysPassed = Math.floor(timeDiff / (1000 * 60 * 60 * 24));

  const totalActiveDays = 355;
  const daysLeft = totalActiveDays - daysPassed;

  return {
    id: job.id,
    title: job.job_title,
    company: job.company_name,
    logo: job.company_logo,
    created_date: job.created_at,
    job_description: processDescription(job.job_description),
    seo_description: job.seo_description,
    benefits: job.benefits,
    openings: job.openings,
    applicantsCount: job.applicants_count || 0,
    job_category: job.job_category,
    postedDate,
    working_days: job.working_days,
    daysLeft: daysLeft >= 0 ? `${daysLeft} days left` : "Expired",
    level: job.experience_type,
    salary:
      job.salary_type === "Fixed"
        ? `${getCurrencySymbol(job.currency)}${job.min_salary || "N/A"} ${job.salary_duration?.toLowerCase() === "monthly" ? "Per Month" : "LPA"}`
        : job.salary_type === "Range"
          ? `${getCurrencySymbol(job.currency)}${job.min_salary || "N/A"} - ${job.max_salary || "N/A"} ${job.salary_duration?.toLowerCase() === "monthly" ? "Per Month" : "LPA"}`
          : "Negotiable",
    location: (() => {
      try {
        const parsed = JSON.parse(job.work_location);
        const locations = Array.isArray(parsed) ? parsed.join(", ") : job.work_location;
        return `${job.workplace_type}${locations ? ` • ${locations}` : ""}`;
      } catch {
        return `${job.workplace_type}${job.work_location ? ` • ${job.work_location}` : ""}`;
      }
    })(),
    diversity_hiring: job.diversity_hiring,
    type: job.job_nature,
    premium: true,
    urgent: false,
    skills: job.skills,
    eligibility: Array.isArray(job.experience_required) ? job.experience_required.join(", ") : (job.experience_required || ""),
    status: daysLeft >= 0 ? "Live" : "Expired",
    raw_location: job.work_location,
    raw_workplace_type: job.workplace_type,
    raw_experience_required: job.experience_required,
    questions: job.questions?.map((q) => q.question) || [],
    questions_with_ids:
      job.questions?.map((q) => ({
        id: q.id,
        question: q.question,
        isrequired: q.isrequired,
      })) || [],
  };
};

export default function JobDetails({ initialData, serverSlug }) {
  const [postDetails, setPostDetails] = useState(initialData ? [transformJob(initialData)] : []);
  const [backendJobs, setBackendJobs] = useState(initialData ? [initialData] : []);
  const [appliedDates, setAppliedDates] = useState({});
  const [openApplyNow, setOpenApplyNow] = useState(false);
  const [answers, setAnswers] = useState("");
  const [loginUserId, setLoginUserId] = useState(null);
  const [isApplied, setIsApplied] = useState({});
  const [isSaved, setIsSaved] = useState({});
  const [wishlistedJobs, setWishlistedJobs] = useState({});
  const [savedJobMap, setSavedJobMap] = useState({});
  const [loading, setLoading] = useState(true);

  const { slug: clientSlug } = useParams();
  const slug = serverSlug || clientSlug;
  const jobId = slug?.split("-").pop();

  useEffect(() => {
    if (initialData) {
      const transformed = transformJob(initialData);
      setPostDetails([transformed]);
      setBackendJobs([initialData]);
      // Artificial delay to ensure the premium loader is seen and transition is smooth
      const timer = setTimeout(() => {
        setLoading(false);
      }, 800);
      return () => clearTimeout(timer);
    } else if (jobId) {
      fetchJobs(jobId);
    }
  }, [jobId, initialData]);

  // Separate effect to handle application status once user ID is loaded
  useEffect(() => {
    if (jobId && loginUserId) {
      checkIsJobAppliedData(jobId);
    }
  }, [jobId, loginUserId]);

  useEffect(() => {
    try {
      const storedAppliedDates = localStorage.getItem("appliedDates");
      if (storedAppliedDates) {
        setAppliedDates(JSON.parse(storedAppliedDates));
      }
    } catch (error) {
      console.error("Error loading applied dates from localStorage", error);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("appliedDates", JSON.stringify(appliedDates));
  }, [appliedDates]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("loginDetails");
      const token = localStorage.getItem("AccessToken");
      if (stored && token) {
        const loginDetails = JSON.parse(stored);
        setLoginUserId(loginDetails.id);
      } else {
        setLoginUserId(null);
      }
    } catch (error) {
      console.error("Invalid JSON in localStorage", error);
    }
  }, []);

  const fetchJobs = async (postId) => {
    setLoading(true);
    setPostDetails([]);
    const payload = postId ? { id: postId } : {};

    try {
      const response = await getJobPosts(payload);
      const jobs = response?.data?.data?.data;

      if (Array.isArray(jobs)) {
        setBackendJobs(jobs);
        if (postId) {
          const selectedJob = jobs.find(job => job.id.toString() === postId);
          if (selectedJob) {
            try {
              const transformed = transformJob(selectedJob);
              setPostDetails([transformed]);
            } catch (err) {
              console.error("Error transforming job details:", err);
              message.error("Failed to process job details");
            }
          }
        }
      }
    } catch (error) {
      console.error("getJobPosts error:", error);
      message.error("Failed to fetch job details");
    } finally {
      setTimeout(() => {
        setLoading(false);
      }, 300);
    }
  };

  const checkIsJobAppliedData = async (postId) => {
    if (!loginUserId || !postId) return;
    const payload = { user_id: loginUserId, job_post_id: postId };
    try {
      const response = await checkIsJobApplied(payload);
      setIsApplied((prev) => ({ ...prev, [postId]: response?.data?.data || false }));
    } catch (error) {
      setIsApplied((prev) => ({ ...prev, [postId]: false }));
    }
  };

  const applyForJobData = async () => {
    const token = localStorage.getItem("AccessToken");
    if (!token) {
      CommonToaster("Please login before applying.", "error");
      return;
    }
    const jobId = postDetails[0]?.id;
    const questionsWithIds = postDetails[0]?.questions_with_ids || [];
    const missingRequired = questionsWithIds.some((q, index) => q.isrequired && !answers[index]?.trim());
    if (missingRequired) {
      CommonToaster("Please answer all required questions before applying.", "warning");
      return;
    }
    const structuredAnswers = questionsWithIds.map((q, index) => ({ questionId: q.id, answer: answers[index] || "" }));
    const payload = { postId: jobId, userId: loginUserId, answers: structuredAnswers };
    try {
      const response = await applyForJob(payload, token);
      CommonToaster("Application submitted successfully! 🚀", "success");
      setIsApplied((prev) => ({ ...prev, [jobId]: true }));
      const appliedDate = response.data.appliedJob.created_at;
      setAppliedDates((prev) => ({ ...prev, [jobId]: appliedDate }));
      setOpenApplyNow(false);
    } catch (error) {
      CommonToaster("Error while applying. Please try again.", "error");
    }
  };

  const showDrawer = () => {
    if (postDetails[0]?.questions?.length > 0) {
      setOpenApplyNow(true);
      CommonToaster("Please complete the screening questions", "info");
    } else {
      applyForJobData();
    }
  };

  const onClose = () => {
    setOpenApplyNow(false);
    setAnswers("");
  };

  const checkIsJobSavedData = async (postId) => {
    if (!loginUserId || !postId) return;
    const payload = { user_id: loginUserId, job_post_id: postId };
    try {
      const response = await checkIsJobSaved(payload);
      setIsSaved((prev) => ({ ...prev, [postId]: response?.data?.data || false }));
    } catch (error) {
      setIsSaved((prev) => ({ ...prev, [postId]: false }));
    }
  };

  useEffect(() => {
    if (postDetails.length > 0) {
      const jobId = postDetails[0]?.id;
      if (jobId) checkIsJobSavedData(jobId);
    }
  }, [postDetails]);

  const handleWishlistToggle = async (jobId) => {
    if (!loginUserId) {
      CommonToaster("Please login to add wishlist", "error");
      return;
    }
    try {
      const isWishlisted = !wishlistedJobs[jobId];
      setWishlistedJobs((prev) => {
        const updated = { ...prev, [jobId]: isWishlisted };
        localStorage.setItem("wishlist", JSON.stringify(updated));
        return updated;
      });
      if (isWishlisted) {
        await saveJobPostData(jobId);
        CommonToaster("Added to wishlist ❤️", "success");
      } else {
        await removeSavedJobsData(jobId);
        CommonToaster("Removed from wishlist 💔", "error");
      }
      setIsSaved((prev) => ({ ...prev, [jobId]: !prev[jobId] }));
      await getSavedJobsData();
    } catch (error) {
      setWishlistedJobs((prev) => {
        const updated = { ...prev, [jobId]: !prev[jobId] };
        localStorage.setItem("wishlist", JSON.stringify(updated));
        return updated;
      });
      const errorMsg = error?.response?.status === 401 ? "Please login to add wishlist" : "Failed to update wishlist";
      CommonToaster(errorMsg, "error");
    }
  };

  const saveJobPostData = async (jobId) => {
    if (!loginUserId || !jobId) return;
    const payload = { user_id: loginUserId, job_post_id: jobId };
    try {
      return await saveJobPost(payload);
    } catch (error) {
      throw error;
    }
  };

  const getSavedJobsData = async () => {
    try {
      const response = await getSavedJobs({ user_id: loginUserId });
      const savedJobs = response?.data?.data || [];
      const jobMap = {};
      savedJobs.forEach((job) => { jobMap[job.job_post_id] = job.id; });
      setSavedJobMap(jobMap);
    } catch (error) {
      console.log("Get saved job error", error);
    }
  };

  const removeSavedJobsData = async (jobId) => {
    try {
      const savedJobId = savedJobMap[jobId];
      if (!savedJobId) throw new Error("Saved job ID not found");
      return await removeSavedJobs({ id: savedJobId });
    } catch (error) {
      throw error;
    }
  };

  const handleShare = (job) => {
    const safeSlug = (val) => {
      if (!val) return "";
      if (Array.isArray(val)) return generateSlug(val.join(" "));
      try {
        const parsed = JSON.parse(val);
        if (Array.isArray(parsed)) return generateSlug(parsed.join(" "));
        return generateSlug(parsed);
      } catch { return generateSlug(val); }
    };
    const jobNature = generateSlug(job.type || "");
    const jobTitle = generateSlug(job.title || "");
    const companyName = generateSlug(job.company || "");
    const locationSlug = safeSlug(job.raw_location);
    const workplaceType = generateSlug(job.raw_workplace_type || "");
    const experienceType = generateSlug(job.level || "");
    const experienceRequired = safeSlug(job.raw_experience_required);
    let basePath = "/job-details";
    if (job.type === "Internship") basePath = "/internship-details";
    if (job.type === "Scholarship") basePath = "/scholarship-details";
    const jobLink = `${window.location.origin}${basePath}/${jobNature}-${jobTitle}-${companyName}-${locationSlug}-${workplaceType}-${experienceType}-${experienceRequired}-${job.id}`;
    if (navigator.share) {
      navigator.share({ title: job.title, text: `Check out this job at ${job.company}!`, url: jobLink }).catch((err) => console.error("Share failed:", err));
    } else {
      navigator.clipboard.writeText(jobLink).then(() => { alert("Job link copied to clipboard!"); });
    }
  };

  const items = [
    { key: "1", label: "How do I apply for this job?", children: (<p>To apply, click on the <b>Apply Now</b> button on this page. If the employer has added screening questions, you will be asked to answer them before submitting your application. Once submitted, your profile will be shared directly with the recruiter.</p>) },
    { key: "2", label: "Do I need to be logged in to apply?", children: (<p>Yes. You must be logged in to apply for any job. Logging in allows recruiters to view your profile, track your application status, and contact you if you are shortlisted.</p>) },
    { key: "3", label: "Can I apply for the same job more than once?", children: (<p>No. Each candidate can apply only once for a job. If you have already applied, the <b>Apply Now</b> button will be disabled and marked as <b>Applied</b>.</p>) },
    { key: "4", label: "How can I check if my application was submitted successfully?", children: (<p>Once your application is submitted, you will see an <b>Applied</b> badge on the job page. You can also track all your applications from the <b> My Applications</b> section in your dashboard.</p>) },
    { key: "5", label: "What does ‘Saved Job’ or ‘Wishlist’ mean?", children: (<p>Saving a job allows you to bookmark it for later review. Saved jobs can be accessed anytime from your <b>Saved Jobs</b> section without having to search again.</p>) },
    { key: "6", label: "Who can see my application details?", children: (<p>Only the employer who posted the job can view your application details, including your profile information and answers to screening questions. Your data is kept secure and confidential.</p>) },
    { key: "7", label: "What happens after I apply?", children: (<p>After applying, your profile is reviewed by the recruiter. If shortlisted, they may contact you via email or phone for further steps such as interviews or assessments.</p>) },
    { key: "8", label: "Can I edit my answers after applying?", children: (<p>No. Once an application is submitted, answers cannot be edited. Please review all your responses carefully before submitting.</p>) },
    { key: "9", label: "What does ‘Expired’ job status mean?", children: (<p>An <b>Expired</b> status means the application deadline has passed and the job is no longer accepting applications. You can still view the job details but cannot apply.</p>) },
    { key: "10", label: "Is applying for jobs on CareerFast free?", children: (<p>Yes. Applying for jobs on CareerFast is completely free for candidates. There are no hidden charges for job applications.</p>) },
  ];

  if (loading) {
    return (
      <div className="hp-loader-container">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="hp-loader-content"
        >
          <img src={getImageUrl(logo)} alt="CareerFast Logo" className="hp-loader-logo" />

          <div className="hp-loader-dots">
            <motion.div
              className="hp-loader-dot"
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 0.6, repeat: Infinity, delay: 0 }}
            />
            <motion.div
              className="hp-loader-dot"
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }}
            />
            <motion.div
              className="hp-loader-dot"
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }}
            />
          </div>
        </motion.div>
      </div>
    );
  }


  const job = postDetails[0];

  return (
    <>
      {!initialData && job && (
        <SEO
          title={`${job.title} - ${job.location} - ${job.company} - ${job.eligibility}`}
          description={`${job.seo_description || (job.job_description ? job.job_description.replace(/<[^>]*>?/gm, ' ').substring(0, 160).trim() : `Job opportunities for ${job.title} at ${job.company}`)} - ${job.location} - ${job.eligibility}`}
          ogType="article"
          ogImage={job.logo}
          breadcrumbSchema={[
            { name: "Home", item: "/" },
            { name: job.type === "Internship" ? "Internships" : "Jobs", item: job.type === "Internship" ? "/internship-filter" : "/jobs" },
            { name: job.title, item: typeof window !== 'undefined' ? window.location.pathname : "" }
          ]}
          structuredData={[
            {
              "@context": "https://schema.org/",
              "@type": "JobPosting",
              "title": job.title,
              "description": job.job_description,
              "identifier": { "@type": "PropertyValue", "name": job.company, "value": job.id },
              "datePosted": job.created_date,
              "validThrough": new Date(new Date(job.created_date).getTime() + 30 * 24 * 60 * 60 * 1000).toISOString(),
              "employmentType": job.type === "Full Time" ? "FULL_TIME" : "PART_TIME",
              "hiringOrganization": { "@type": "Organization", "name": job.company, "sameAs": "https://careerfast.in", "logo": job.logo },
              "jobLocation": { "@type": "Place", "address": { "@type": "PostalAddress", "addressLocality": job.location, "addressCountry": "IN" } },
              "baseSalary": { "@type": "MonetaryAmount", "currency": "INR", "value": { "@type": "QuantitativeValue", "value": job.salary, "unitText": job.salary_duration?.toLowerCase() === "monthly" ? "MONTH" : "YEAR" } }
            }
          ]}
        />
      )}

      <Header />

      <main className="njd-page-wrapper">
        <div className="njd-container">
          <Row gutter={24}>
            {/* Left Column */}
            <Col lg={17} md={24}>
              {job && (
                <>
                  <div className="njd-header-card">
                    <h1 className="njd-job-title">{job.title}</h1>
                    <a href="#" className="njd-company-link">{job.company}</a>

                    <div className="njd-header-stats">
                      <div className="njd-stat-item">
                        <MdOutlineWorkOutline className="njd-stat-icon" />
                        <span>{job.eligibility || "0-2 years"}</span>
                      </div>
                      <div className="njd-stat-sep"></div>
                      <div className="njd-stat-item">
                        <span>{job.salary || "Not Disclosed"}</span>
                      </div>
                      <div className="njd-stat-sep"></div>
                      <div className="njd-stat-item">
                        <FaMapMarkerAlt className="njd-stat-icon" />
                        <span>{job.location}</span>
                      </div>
                    </div>

                    <div className="njd-header-footer">
                      <div className="njd-post-details">
                        <span>Posted: <strong>{job.daysLeft === "Expired" ? "Expired" : "Few days ago"}</strong></span>
                        <span>Openings: <strong>{job.openings || 1}</strong></span>
                        <span>Applicants: <strong>{job.applicantsCount}</strong></span>
                      </div>
                      <div className="njd-action-btns">
                        <Tooltip title={isApplied[job.id] ? `Applied on ${new Date(appliedDates[job.id]).toLocaleDateString("en-GB")}` : "Apply for this job"}>
                          <button className="njd-apply-btn" onClick={showDrawer} disabled={isApplied[job.id]}>
                            {isApplied[job.id] ? (
                              <span>Applied</span>
                            ) : "Apply"}
                          </button>
                        </Tooltip>
                        <Tooltip title={isSaved[job.id] ? "Unsave this job" : "Save this job"}>
                          <button className="njd-save-btn" onClick={() => handleWishlistToggle(job.id)}>
                            {isSaved[job.id] ? <FaHeart style={{ color: '#ff4d4f' }} /> : <FaRegHeart />}
                            {isSaved[job.id] ? "Saved" : "Save"}
                          </button>
                        </Tooltip>
                        <Tooltip title="Share this job">
                          <button className="njd-save-btn" onClick={() => handleShare(job)}>
                            <IoIosShareAlt />
                          </button>
                        </Tooltip>
                      </div>
                    </div>
                  </div>

                  <div className="njd-main-card">
                    <h2 className="njd-section-title">Job description</h2>
                    <div className="njd-jd-text" dangerouslySetInnerHTML={{ __html: job.job_description }} />
                    <div className="njd-role-details">
                      <div className="njd-role-item"><span className="njd-role-label">Role:</span><span className="njd-role-value">{job.title}</span></div>
                      <div className="njd-role-item"><span className="njd-role-label">Industry Type:</span><span className="njd-role-value">Other</span></div>
                      <div className="njd-role-item"><span className="njd-role-label">Department:</span><span className="njd-role-value">Other</span></div>
                      <div className="njd-role-item"><span className="njd-role-label">Employment Type:</span><span className="njd-role-value">{job.type}, Permanent</span></div>
                      <div className="njd-role-item"><span className="njd-role-label">Role Category:</span><span className="njd-role-value">{Array.isArray(job.job_category) ? job.job_category.join(", ") : (job.job_category || "Other")}</span></div>
                    </div>
                    <div className="njd-education">
                      <h3 className="njd-section-title">Education</h3>
                      <div className="njd-role-item"><span className="njd-role-label">UG:</span><span className="njd-role-value">Any Graduate</span></div>
                    </div>
                    <div className="njd-key-skills" style={{ marginTop: '30px' }}>
                      <h3 className="njd-section-title">Key Skills</h3>
                      <div className="njd-skills-container">
                        {job.skills && (Array.isArray(job.skills) ? job.skills : job.skills.split(',')).map((skill, index) => (
                          <span key={index} className="njd-skill-tag">{String(skill).trim()}</span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="njd-main-card">
                    <h2 className="njd-section-title">FAQs & Discussions</h2>
                    <Collapse items={items} expandIconPosition="end" bordered={false} style={{ background: "transparent" }}
                      expandIcon={({ isActive }) => isActive ? (<MinusCircleFilled style={{ color: "#5f2eea", fontSize: "18px" }} />) : (<PlusCircleFilled style={{ color: "#5f2eea", fontSize: "18px" }} />)}
                    />
                  </div>
                </>
              )}
            </Col>

            {/* Right Column */}
            <Col lg={7} md={24}>
              <div className="njd-sidebar-sticky">
                <div className="njd-sidebar-card">
                  <h3 className="njd-sidebar-title">About Company</h3>
                  {job?.logo && <img src={job.logo} alt={job.company} className="njd-sidebar-logo" />}
                  <div className="njd-company-name">{job?.company}</div>
                  <div className="njd-company-desc">{job?.company} is a global leader in digital transformation, providing a range of services from consulting to technology solutions.</div>
                  <a href="#" style={{ color: '#5f2eea', fontWeight: '600', fontSize: '13px' }}>Company Info</a>
                </div>
                <div className="njd-sidebar-card" style={{ background: '#fdfaff' }}>
                  <h3 className="njd-sidebar-title">Job Benefits</h3>
                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    <div className="njd-stat-item" style={{ fontSize: '14px' }}><FaCheckCircle style={{ color: '#52c41a' }} /> Insurance</div>
                    <div className="njd-stat-item" style={{ fontSize: '14px' }}><FaCheckCircle style={{ color: '#52c41a' }} /> Work From Home</div>
                    <div className="njd-stat-item" style={{ fontSize: '14px' }}><FaCheckCircle style={{ color: '#52c41a' }} /> Transport</div>
                  </div>
                </div>
                <div className="njd-sidebar-card">
                  <h3 className="njd-sidebar-title">Beware of Impostors!</h3>
                  <div className="njd-company-desc">Careerfast does not charge any money for job applications. If someone asks for money, it is likely a scam.</div>
                </div>
              </div>
            </Col>
          </Row>
        </div>
      </main>

      <Drawer title="Apply for Job" placement="right" onClose={onClose} open={openApplyNow} width={400}>
        {job?.questions_with_ids?.map((q, index) => (
          <div key={q.id} style={{ marginBottom: 20 }}>
            <p style={{ fontWeight: 600 }}>{q.question} {q.isrequired && <span style={{ color: "red" }}>*</span>}</p>
            <Input.TextArea rows={4} value={answers[index]} onChange={(e) => { const newAnswers = { ...answers }; newAnswers[index] = e.target.value; setAnswers(newAnswers); }} placeholder="Your answer..." />
          </div>
        ))}
        <Button type="primary" block size="large" onClick={applyForJobData} style={{ marginTop: 20, background: '#5f2eea' }}>Submit Application</Button>
      </Drawer>
    </>
  );
}
