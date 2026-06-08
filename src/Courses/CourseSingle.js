'use client';
import React, { useState } from "react";
import Header from "../Header/Header";
import Footer from "../Footer/Footer";
import "../css/CourseSingle.css";
import { getImageUrl } from "../utils/getImageUrl";
import Link from "next/link";
import { getAllCourses } from "../ApiService/action";
import {
    FaCheckCircle,
    FaRocket,
    FaLaptopCode,
    FaLightbulb,
    FaUsers,
    FaUserTie,
    FaFileAlt,
    FaWhatsapp,
    FaBriefcase,
    FaChartLine,
    FaShieldAlt,
    FaUndo,
    FaLock,
    FaStar,
    FaChevronDown,
    FaChevronLeft,
    FaChevronRight,
    FaAward,
    FaGraduationCap,
    FaRegUser,
    FaHistory,
    FaRegCalendarAlt
} from "react-icons/fa";
import { useParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import SEO from "../Components/SEO/SEO";
import logo from "../images/careerfastlogofinal.png";

export default function CourseSingle() {
    const params = useParams();
    const { slug } = params;
    const [activeModule, setActiveModule] = useState(0);
    const [activeDesignation, setActiveDesignation] = useState(0);
    const [activeReviewTab, setActiveReviewTab] = useState('Video Reviews');
    const [openFaqIndex, setOpenFaqIndex] = useState(null);
    const [openCertFaqIndex, setOpenCertFaqIndex] = useState(null);
    const [activeCertIndex, setActiveCertIndex] = useState(0);

    const certifications = [
        {
            title: "Placement Complete Certification",
            subtitle: "Industry recognized certificate",
            image: "https://www.learnovita.com/wp-content/uploads/2026/05/careerfast-certificate-new.jpeg"
        },
        {
            title: "Course Completion Certificate",
            subtitle: "Validates your skill acquisition",
            image: "https://www.learnovita.com/wp-content/uploads/2026/05/qubinex-certificate-new.jpeg"
        },
        {
            title: "Project Excellence Award",
            subtitle: "For outstanding capstone project",
            image: "https://www.learnovita.com/wp-content/uploads/2020/09/gb_certificate.jpg"
        }
    ];

    const nextCert = () => {
        setActiveCertIndex((prev) => (prev + 1) % certifications.length);
    };

    const prevCert = () => {
        setActiveCertIndex((prev) => (prev - 1 + certifications.length) % certifications.length);
    };
    const [courseData, setCourseData] = useState(null);
    const [relatedCourses, setRelatedCourses] = useState([]);
    const [loading, setLoading] = useState(true);


    React.useEffect(() => {
        const fetchCourse = async () => {
            try {
                const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/courses/${slug}`);
                if (response.ok) {
                    const data = await response.json();
                    setCourseData(data);

                    try {
                        const allCourses = await getAllCourses();
                        if (allCourses && allCourses.length > 0) {
                            // Find courses in same category or just first 3 excluding current
                            const filtered = allCourses.filter(c => c.slug !== slug).slice(0, 3);
                            setRelatedCourses(filtered);
                        }
                    } catch (e) {
                        console.error("Error fetching related courses", e);
                    }
                } else {
                    console.error("Failed to fetch course");
                }
            } catch (err) {
                console.error("Error fetching course:", err);
            } finally {
                // Artificial delay for smooth transition
                setTimeout(() => {
                    setLoading(false);
                }, 800);
            }
        };

        if (slug) fetchCourse();
    }, [slug]);

    if (loading) {
        return null;
    }

    if (!courseData) {
        return <div className="not-found" style={{ padding: '100px', textAlign: 'center' }}>Course not found.</div>;
    }

    const defaultCareerRoles = [
        {
            id: 'architect',
            title: 'Cloud Computing Architect',
            minSalary: '8L',
            avgSalary: '12L',
            maxSalary: '22L',
            companies: [
                { name: 'Accenture', logo: 'https://upload.wikimedia.org/wikipedia/commons/c/cd/Accenture.svg' },
                { name: 'IBM', logo: 'https://upload.wikimedia.org/wikipedia/commons/5/51/IBM_logo.svg' },
                { name: 'Amazon', logo: 'https://upload.wikimedia.org/wikipedia/commons/a/a9/Amazon_logo.svg' },
                { name: 'American Express', logo: 'https://upload.wikimedia.org/wikipedia/commons/f/fa/American_Express_logo_%282018%29.svg' }
            ]
        },
        {
            id: 'security',
            title: 'Cloud Security Engineer',
            minSalary: '7L',
            avgSalary: '10L',
            maxSalary: '18L',
            companies: [
                { name: 'Microsoft', logo: 'https://upload.wikimedia.org/wikipedia/commons/4/44/Microsoft_logo.svg' },
                { name: 'Google', logo: 'https://upload.wikimedia.org/wikipedia/commons/2/2f/Google_2015_logo.svg' },
                { name: 'Adobe', logo: 'https://upload.wikimedia.org/wikipedia/commons/7/7b/Adobe_Systems_logo_and_wordmark.svg' },
                { name: 'Salesforce', logo: 'https://upload.wikimedia.org/wikipedia/commons/f/f9/Salesforce.com_logo.svg' }
            ]
        },
        {
            id: 'software',
            title: 'Cloud Software Engineer',
            minSalary: '6L',
            avgSalary: '9L',
            maxSalary: '16L',
            companies: [
                { name: 'TCS', logo: 'https://cdn.worldvectorlogo.com/logos/tata-consultancy-services.svg' },
                { name: 'Infosys', logo: 'https://upload.wikimedia.org/wikipedia/commons/9/95/Infosys_logo.svg' },
                { name: 'Wipro', logo: 'https://upload.wikimedia.org/wikipedia/commons/a/a0/Wipro_Primary_Logo_Color_RGB.svg' },
                { name: 'Oracle', logo: 'https://upload.wikimedia.org/wikipedia/commons/5/50/Oracle_logo.svg' }
            ]
        },
        {
            id: 'network',
            title: 'Cloud Network Engineer',
            minSalary: '5L',
            avgSalary: '8L',
            maxSalary: '14L',
            companies: [
                { name: 'Dell', logo: 'https://upload.wikimedia.org/wikipedia/commons/1/18/Dell_logo_2016.svg' },
                { name: 'HP', logo: 'https://upload.wikimedia.org/wikipedia/commons/a/ad/HP_logo_2012.svg' },
                { name: 'IBM', logo: 'https://upload.wikimedia.org/wikipedia/commons/5/51/IBM_logo.svg' },
                { name: 'Microsoft', logo: 'https://upload.wikimedia.org/wikipedia/commons/4/44/Microsoft_logo.svg' }
            ]
        }
    ];

    const content = courseData.content || {};
    const careerBenefitsData = content.careerSection?.roles && content.careerSection.roles.length > 0 ? content.careerSection.roles : defaultCareerRoles;

    const hero = content.hero || {};
    const highlights = hero.highlights || [];
    const prices = hero.prices || { original: courseData.originalPrice, discounted: courseData.discountedPrice, expiry: courseData.offerExpiry };


    return (
        <>
            <SEO
                title={`${courseData.title} - CareerFast Courses`}
                description={courseData.description}
            />
            <Header />

            <div className="course-single-page">
                {/* Hero Section */}
                <div className="course-hero">
                    <div className="hero-background-overlay"></div>
                    <div className="hero-content-flex">
                        <div className="hero-left">
                            <div className="hero-badges">
                                <span className="badge-govt">Govt-certified</span>
                                <span className="badge-rating"><span className="star-icon">★</span> 4.5 <span className="badge-sep">|</span> {courseData.enrollmentCount || '128,343'} Enrolled</span>
                            </div>

                            <motion.h1
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5 }}
                            >
                                {courseData.title || "Full Stack Web Development with AI"}
                            </motion.h1>

                            <div className="hero-highlights-list">
                                {highlights.length > 0 ? (
                                    highlights.map((h, i) => (
                                        <div key={i} className="highlight-row">
                                            <FaCheckCircle className="highlight-icon" />
                                            <span>{h.text} {h.subtext}</span>
                                        </div>
                                    ))
                                ) : (
                                    <>
                                        <div className="highlight-row">
                                            <FaCheckCircle className="highlight-icon" />
                                            <span>Build modern websites from scratch using the latest AI tools like Copilot, ChatGPT, and Cursor AI</span>
                                        </div>
                                        <div className="highlight-row">
                                            <FaCheckCircle className="highlight-icon" />
                                            <span>Includes placement assistance</span>
                                        </div>
                                    </>
                                )}
                            </div>

                            <div className="hero-info-cards">
                                <div className="course-info-group">
                                    <div className="course-meta-banner">
                                        {content.duration || "8 weeks online course, 1 hour/day"}
                                    </div>
                                    <div className="info-card cert-lang-card">
                                        <div className="cert-section">
                                            <span className="info-label">Certifications from</span>
                                            <div className="cert-logos">
                                                <img src={getImageUrl(logo)} alt="Careerfast" className="cert-logos-img" /> <span style={{ color: '#ddd' }}>|</span> <img src="https://www.acte.in/wp-content/uploads/2020/02/acte-logo.png" className="cert-logos-img1" alt="ACTE" />
                                                <span style={{ color: '#ddd' }}>|</span> <img src="https://qubinex.com/wp-content/uploads/2025/01/q-logo.png" className="cert-logos-img" alt="QUBINEX" />
                                            </div>
                                        </div>
                                        <div className="divider-vertical"></div>
                                        <div className="lang-section">
                                            <span className="info-label">Course Languages</span>
                                            <div className="lang-text">English, हिन्दी</div>
                                        </div>
                                    </div>
                                </div>
                                <div className="info-card offer-card">
                                    <div className="offer-icon-wrapper">
                                        <span className="offer-icon">1+1</span>
                                    </div>
                                    <div className="offer-text">
                                        <strong>1+1 Offer:</strong> Get an Internship & Job Preparation Training FREE on this purchase!
                                    </div>
                                </div>

                                {/* Trustable Addon Strip */}
                                <div className="hero-trust-strip">
                                    <span className="trust-strip-text">Trusted by learners from</span>
                                    <div className="trust-strip-logos">
                                        <img src="https://upload.wikimedia.org/wikipedia/commons/2/2f/Google_2015_logo.svg" alt="Google" />
                                        <img src="https://upload.wikimedia.org/wikipedia/commons/4/44/Microsoft_logo.svg" alt="Microsoft" />
                                        <img src="https://upload.wikimedia.org/wikipedia/commons/a/a9/Amazon_logo.svg" alt="Amazon" style={{ filter: 'brightness(0) invert(1)' }} />
                                        <img src="https://cdn.brandfetch.io/idssig0_jY/theme/dark/logo.svg?c=1bxid64Mup7aczewSAYMX&t=1687855848599" alt="Zoho" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="hero-right">
                            <div className="enroll-form-card">
                                <div className="form-trust-header">
                                    <div className="f-stars">
                                        <FaStar /><FaStar /><FaStar /><FaStar /><FaStar />
                                    </div>
                                    <span><strong>4.8/5</strong> based on 10,000+ alumni reviews</span>
                                </div>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label>First Name</label>
                                        <input type="text" placeholder="John" />
                                    </div>
                                    <div className="form-group">
                                        <label>Last Name(Optional)</label>
                                        <input type="text" placeholder="Doe" />
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label>Mobile Number</label>
                                    <div className="phone-input">
                                        <span className="country-code">+91</span>
                                        <input type="text" placeholder="8586080747" />
                                    </div>
                                </div>

                                <div className="form-row">
                                    <div className="form-group coupon-group">
                                        <label>Coupon code</label>
                                        <input type="text" defaultValue="DEGREE10" />
                                        <span className="coupon-saved">You saved an additional ₹111/-</span>
                                    </div>
                                    <div className="form-group">
                                        <label>Choose batch</label>
                                        <select>
                                            <option>21st May, 2026</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="form-pricing">
                                    <span className="f-current">₹ {prices.discounted || 999}</span>
                                    <span className="f-original">₹ {prices.original || 2999}</span>
                                    <span className="f-valid">Valid till {prices.expiry || '21st May'}</span>
                                </div>

                                <button className="form-enroll-btn">
                                    <FaLock style={{ marginRight: '8px', fontSize: '14px', position: 'relative', top: '-1px' }} />
                                    Enroll Securely Now
                                </button>

                                <div className="trust-badges-form">
                                    <div className="t-badge">
                                        <FaShieldAlt className="t-icon" />
                                        <span>100% Secure Payment</span>
                                    </div>
                                    <div className="t-badge">
                                        <FaUndo className="t-icon" />
                                        <span>7-Day Refund Policy</span>
                                    </div>
                                </div>

                                <p className="form-terms">By enrolling, you agree to our <a href="#">Terms and Conditions</a>.</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Curriculum & Projects Redesign - Tabbed Interface */}
                <section className="curriculum-section-tabs" id="curriculum">
                    <div className="curriculum-tabs-header">
                        <h2>Curriculum & <span className="highlight-gradient1">Projects</span></h2>
                        <p>Comprehensive syllabus designed by industry experts to make you job-ready.</p>
                    </div>

                    <div className="curriculum-tabs-layout">
                        <div className="curriculum-tabs-sidebar">
                            <h3 className="sidebar-title">Program Modules</h3>
                            <div className="module-tabs-list">
                                {(content.curriculum || [
                                    { title: "Introduction to Cloud Computing", content: "Basics of cloud architecture..." },
                                    { title: "Amazon EC2 and Amazon EBS", content: "Compute scaling and storage..." },
                                    { title: "Amazon Storage Services S3", content: "Simple Storage Service details..." },
                                    { title: "Cloud Watch & SNS", content: "Monitoring and notifications..." },
                                    { title: "Scaling and Load Distribution", content: "Auto-scaling groups and ELB..." }
                                ]).map((module, index) => (
                                    <button
                                        key={index}
                                        className={`module-tab-btn ${activeModule === index ? 'active' : ''}`}
                                        onClick={() => setActiveModule(index)}
                                    >
                                        <div className="module-tab-left">
                                            <span className="module-tab-number">{(index + 1).toString().padStart(2, '0')}</span>
                                            <span className="module-tab-title">{module.title}</span>
                                        </div>
                                        <FaCheckCircle className="module-tab-icon" />
                                    </button>
                                ))}
                            </div>
                            <button className="download-curriculum-btn-tabbed">
                                <FaFileAlt style={{ marginRight: '8px' }} /> Download Full Syllabus
                            </button>
                        </div>

                        <div className="curriculum-tabs-content">
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={activeModule}
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    transition={{ duration: 0.3 }}
                                    className="module-content-card"
                                >
                                    <div className="module-content-header">
                                        <div className="module-badge">Module {(activeModule || 0) + 1}</div>
                                        <h3>{(content.curriculum || [{ title: "Introduction to Cloud Computing" }])[activeModule || 0]?.title}</h3>
                                    </div>

                                    <div className="module-content-body">
                                        <h4>What you will learn:</h4>
                                        <div className="module-description">
                                            {(content.curriculum || [{ content: "Basics of cloud architecture..." }])[activeModule || 0]?.content}
                                        </div>

                                        <div className="module-projects-section">
                                            <h4>Hands-on Practice:</h4>
                                            <ul>
                                                <li><FaLaptopCode className="list-icon" /> Practical assignments and quizzes</li>
                                                <li><FaLightbulb className="list-icon" /> Real-world case studies</li>
                                            </ul>
                                        </div>
                                    </div>
                                </motion.div>
                            </AnimatePresence>

                            <div className="course-provider-card-horizontal">
                                <div className="provider-block-horizontal">
                                    <span className="provider-label">Course Design By</span>
                                    <div className="provider-info">
                                        <div className="provider-logos-stack">
                                            <div className="p-logo circle nasscom">A</div>
                                            <div className="p-logo circle wipro">L</div>
                                        </div>
                                        <span className="provider-name">ACTE & LEARNOVITA</span>
                                    </div>
                                </div>
                                <div className="provider-divider-vertical"></div>
                                <div className="provider-block-horizontal">
                                    <span className="provider-label">Course Offered By</span>
                                    <div className="provider-info">
                                        <div className="p-logo circle croma">C</div>
                                        <span className="provider-name">CareerFast Campus</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Course Benefits UI Redesign */}
                <section className="course-benefits-pro-v2" id="learn">
                    <div className="benefits-v2-container">
                        <div className="benefits-v2-header">
                            <h2>Career <span className="highlight-gradient">Opportunities</span> & Salary</h2>
                            <p className="benefits-v2-desc">
                                The {courseData.title || "Certification"} Course Program covers industry-standard tools and technologies with hands-on training. Gain real-world experience through industry projects and a {courseData.title || "Certification"} Internship, enhancing your practical skills. With 100% {courseData.title || "Certification"} Placement support and flexible course fees, explore top career opportunities in leading IT firms.
                            </p>
                        </div>

                        <div className="benefits-v2-layout">
                            <div className="benefits-v2-sidebar">
                                {careerBenefitsData.map((item, index) => (
                                    <div
                                        key={item.id}
                                        className={`benefit-tab ${activeDesignation === index ? 'active' : ''}`}
                                        onClick={() => setActiveDesignation(index)}
                                    >
                                        <span className="benefit-tab-icon"><FaUserTie /></span>
                                        <span className="benefit-tab-title">{item.title}</span>
                                    </div>
                                ))}
                            </div>

                            <div className="benefits-v2-content">
                                <AnimatePresence mode="wait">
                                    <motion.div
                                        key={activeDesignation}
                                        initial={{ opacity: 0, x: 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: -20 }}
                                        transition={{ duration: 0.3 }}
                                        className="benefits-v2-content-inner"
                                    >
                                        <div className="salary-card-modern">
                                            <h3 className="content-section-title"><FaChartLine className="title-icon" /> Salary Expectations</h3>
                                            <div className="modern-chart-container">
                                                <div className="modern-bar-group">
                                                    <div className="modern-bar-label">Min</div>
                                                    <div className="modern-bar-wrapper">
                                                        <motion.div initial={{ height: 0 }} animate={{ height: '40%' }} className="modern-bar min-bg"></motion.div>
                                                    </div>
                                                    <div className="modern-bar-value">{careerBenefitsData[activeDesignation].minSalary}</div>
                                                </div>
                                                <div className="modern-bar-group">
                                                    <div className="modern-bar-label">Average</div>
                                                    <div className="modern-bar-wrapper">
                                                        <motion.div initial={{ height: 0 }} animate={{ height: '80%' }} className="modern-bar avg-bg"></motion.div>
                                                    </div>
                                                    <div className="modern-bar-value highlight">{careerBenefitsData[activeDesignation].avgSalary}</div>
                                                </div>
                                                <div className="modern-bar-group">
                                                    <div className="modern-bar-label">Max</div>
                                                    <div className="modern-bar-wrapper">
                                                        <motion.div initial={{ height: 0 }} animate={{ height: '100%' }} className="modern-bar max-bg"></motion.div>
                                                    </div>
                                                    <div className="modern-bar-value">{careerBenefitsData[activeDesignation].maxSalary}</div>
                                                </div>
                                                <div className="chart-grid-lines">
                                                    <div className="grid-line"></div>
                                                    <div className="grid-line"></div>
                                                    <div className="grid-line"></div>
                                                    <div className="grid-line"></div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="companies-card-modern">
                                            <h3 className="content-section-title"><FaBriefcase className="title-icon" /> Top Recruiting Companies</h3>
                                            <div className="modern-company-grid">
                                                {careerBenefitsData[activeDesignation].companies.map((company, i) => (
                                                    <div key={i} className="modern-company-logo">
                                                        <img src={company.logo} alt={company.name} />
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </motion.div>
                                </AnimatePresence>
                            </div>
                        </div>
                    </div>
                </section>


                {/* Skills and Tools UI Redesign V2 */}
                <section className="skills-tools-pro-v2" id="skills">
                    <div className="skills-v2-container">
                        <div className="skills-v2-grid-layout">
                            <div className="skills-v2-left">
                                <div className="section-title-wrapper">
                                    <h2 className="v2-section-title">Top Skills You Will <span className="highlight-gradient">Master</span></h2>
                                    <p className="v2-section-subtitle">Acquire highly sought-after industry skills and become a proficient {courseData.title || "Certification"} professional.</p>
                                </div>
                                <div className="premium-skills-grid">
                                    {(content.skills && content.skills.length > 0 ? content.skills : [
                                        "xxxx", "xxxx", "xxxx", "xxxx",
                                        "xxxx", "xxxx"
                                    ]).map((skill, index) => (
                                        <motion.div
                                            key={index}
                                            className="premium-skill-card"
                                            initial={{ opacity: 0, y: 10 }}
                                            whileInView={{ opacity: 1, y: 0 }}
                                            viewport={{ once: true }}
                                            transition={{ delay: index * 0.05 }}
                                        >
                                            <div className="skill-icon-wrapper">
                                                <svg viewBox="0 0 24 24" className="skill-icon-gradient"><path fill="currentColor" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" /></svg>
                                            </div>
                                            <span className="premium-skill-text">{skill}</span>
                                        </motion.div>
                                    ))}
                                </div>
                            </div>
                            <div className="tools-v2-right">
                                <motion.div
                                    className="tools-glass-panel"
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    whileInView={{ opacity: 1, scale: 1 }}
                                    viewport={{ once: true }}
                                >
                                    <h3 className="tools-panel-title">{(content.tools || []).length > 0 ? content.tools.length : "12"}+ Tools Covered</h3>
                                    <div className="premium-tools-flex">
                                        {(content.tools && content.tools.length > 0 ? content.tools : [
                                            "xxxx", "xxxx", "xxxx", "xxxx", "xxxx", "xxxx",
                                            "xxxx", "xxxx", "xxxx", "xxxx", "xxxx", "xxxx"
                                        ]).map((tool, index) => (
                                            <div key={index} className="premium-tool-badge">
                                                <div className="tool-dot"></div>
                                                {tool}
                                            </div>
                                        ))}
                                    </div>
                                </motion.div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Hiring Partners Redesign V2 */}
                <section className="partners-pro-v2" id="partners">
                    <div className="partners-v2-container">
                        <div className="partners-v2-header">
                            <h2 className="partners-v2-title">Our Hiring <span className="highlight-gradient1">Partners</span></h2>
                            <p className="partners-v2-subtitle">Join the ranks of our alumni working at top global technology companies.</p>
                        </div>

                        <div className="partners-v2-marquee-wrapper">
                            <div className="partners-v2-marquee">
                                <div className="partners-v2-marquee-content">
                                    <img src="https://upload.wikimedia.org/wikipedia/commons/4/44/Microsoft_logo.svg" alt="Microsoft" />
                                    <img src="https://upload.wikimedia.org/wikipedia/commons/5/51/IBM_logo.svg" alt="IBM" />
                                    <img src="https://upload.wikimedia.org/wikipedia/commons/a/a9/Amazon_logo.svg" alt="Amazon" />
                                    <img src="https://upload.wikimedia.org/wikipedia/commons/2/2f/Google_2015_logo.svg" alt="Google" />
                                    <img src="https://cdn.brandfetch.io/idssig0_jY/theme/dark/logo.svg?c=1bxid64Mup7aczewSAYMX&t=1687855848599" alt="Zoho" />
                                    <img src="https://cdn.worldvectorlogo.com/logos/tata-consultancy-services.svg" alt="TCS" />
                                    <img src="https://upload.wikimedia.org/wikipedia/commons/1/18/Dell_logo_2016.svg" alt="Dell" />
                                    <img src="https://upload.wikimedia.org/wikipedia/commons/a/ad/HP_logo_2012.svg" alt="HP" />
                                </div>
                                <div className="partners-v2-marquee-content">
                                    <img src="https://upload.wikimedia.org/wikipedia/commons/4/44/Microsoft_logo.svg" alt="Microsoft" />
                                    <img src="https://upload.wikimedia.org/wikipedia/commons/5/51/IBM_logo.svg" alt="IBM" />
                                    <img src="https://upload.wikimedia.org/wikipedia/commons/a/a9/Amazon_logo.svg" alt="Amazon" />
                                    <img src="https://upload.wikimedia.org/wikipedia/commons/2/2f/Google_2015_logo.svg" alt="Google" />
                                    <img src="https://cdn.brandfetch.io/idssig0_jY/theme/dark/logo.svg?c=1bxid64Mup7aczewSAYMX&t=1687855848599" alt="Zoho" />
                                    <img src="https://cdn.worldvectorlogo.com/logos/tata-consultancy-services.svg" alt="TCS" />
                                    <img src="https://upload.wikimedia.org/wikipedia/commons/1/18/Dell_logo_2016.svg" alt="Dell" />
                                    <img src="https://upload.wikimedia.org/wikipedia/commons/a/ad/HP_logo_2012.svg" alt="HP" />
                                </div>
                            </div>

                            <div className="partners-v2-marquee reverse">
                                <div className="partners-v2-marquee-content">
                                    <img src="https://upload.wikimedia.org/wikipedia/commons/5/50/Oracle_logo.svg" alt="Oracle" />
                                    <img src="https://upload.wikimedia.org/wikipedia/commons/9/9d/Capgemini_201x_logo.svg" alt="Capgemini" />
                                    <img src="https://upload.wikimedia.org/wikipedia/commons/c/c9/Intel-logo.svg" alt="Intel" />
                                    <img src="https://upload.wikimedia.org/wikipedia/commons/3/36/Tech_Mahindra_New_Logo.svg" alt="Tech Mahindra" />
                                    <img src="https://upload.wikimedia.org/wikipedia/commons/a/a0/Wipro_Primary_Logo_Color_RGB.svg" alt="Wipro" />
                                    <img src="https://upload.wikimedia.org/wikipedia/commons/7/7b/Adobe_Systems_logo_and_wordmark.svg" alt="Adobe" />
                                    <img src="https://upload.wikimedia.org/wikipedia/commons/9/95/Infosys_logo.svg" alt="Infosys" />
                                    <img src="https://upload.wikimedia.org/wikipedia/commons/c/cd/Accenture.svg" alt="Accenture" />
                                </div>
                                <div className="partners-v2-marquee-content">
                                    <img src="https://upload.wikimedia.org/wikipedia/commons/5/50/Oracle_logo.svg" alt="Oracle" />
                                    <img src="https://upload.wikimedia.org/wikipedia/commons/9/9d/Capgemini_201x_logo.svg" alt="Capgemini" />
                                    <img src="https://upload.wikimedia.org/wikipedia/commons/c/c9/Intel-logo.svg" alt="Intel" />
                                    <img src="https://upload.wikimedia.org/wikipedia/commons/3/36/Tech_Mahindra_New_Logo.svg" alt="Tech Mahindra" />
                                    <img src="https://upload.wikimedia.org/wikipedia/commons/a/a0/Wipro_Primary_Logo_Color_RGB.svg" alt="Wipro" />
                                    <img src="https://upload.wikimedia.org/wikipedia/commons/7/7b/Adobe_Systems_logo_and_wordmark.svg" alt="Adobe" />
                                    <img src="https://upload.wikimedia.org/wikipedia/commons/9/95/Infosys_logo.svg" alt="Infosys" />
                                    <img src="https://upload.wikimedia.org/wikipedia/commons/c/cd/Accenture.svg" alt="Accenture" />
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Not Just Studying Section - Simple & Neat */}
                <section className="njs-section-neat" id="more">
                    <div className="njs-container-neat">
                        <div className="njs-content-left-neat">
                            <h2 className="njs-heading-neat">
                                Not Just Studying,<br />
                                <span>We're Doing Much More!</span>
                            </h2>
                            <p className="njs-description-neat">
                                Empowering your learning journey through real-world experiences, dedicated placement support, and continuous innovation.
                            </p>

                            <div className="njs-features-grid-neat">
                                {[
                                    { icon: <FaRocket />, title: "Career Transition", desc: "Seamlessly switch to high-growth tech roles." },
                                    { icon: <FaChartLine />, title: "Career Gap", desc: "Bridge gaps with proven industry expertise." },
                                    { icon: <FaBriefcase />, title: "Placement Activities", desc: "Mock interviews, resume building & more." },
                                    { icon: <FaUsers />, title: "Placement Drives", desc: "Exclusive access to partner hiring drives." },
                                    { icon: <FaLaptopCode />, title: "Latest Hiring", desc: "Real-time updates on top job openings." },
                                    { icon: <FaWhatsapp />, title: "WhatsApp Reviews", desc: "Direct feedback from our successful alumni." }
                                ].map((feature, idx) => (
                                    <div key={idx} className="njs-feature-card-neat">
                                        <div className="njs-feature-icon-neat">
                                            {feature.icon}
                                        </div>
                                        <div className="njs-feature-text-neat">
                                            <h3>{feature.title}</h3>
                                            <p>{feature.desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="njs-content-right-neat">
                            <div className="njs-marquee-wrapper-neat">
                                <div className="njs-marquee-track-neat">
                                    {[1, 2].map((trackIdx) => (
                                        <div key={trackIdx} className="njs-marquee-slide-neat">
                                            <div className="njs-slide-poster">
                                                <img src="https://www.learnovita.com/wp-content/uploads/2026/01/Trilochana.jpg" alt="Trilochana Review Poster" />
                                            </div>
                                            <div className="njs-slide-poster">
                                                <img src="https://www.learnovita.com/wp-content/uploads/2026/01/Tharun-kumar-.jpg" alt="Tharun Kumar Review Poster" />
                                            </div>
                                            <div className="njs-slide-poster">
                                                <img src="https://www.learnovita.com/wp-content/uploads/2026/01/Shanmathi-.jpg" alt="Thon Review Poster" />
                                            </div>
                                            <div className="njs-slide-poster">
                                                <img src="https://www.learnovita.com/wp-content/uploads/2026/01/Kundala-Venkat.jpg" alt="Lavanya Review Poster" />
                                            </div>
                                            <div className="njs-slide-poster">
                                                <img src="https://www.learnovita.com/wp-content/uploads/2026/01/krithika.jpg" alt="Pooja Review Poster" />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <div className="njs-marquee-track-neat reverse">
                                    {[1, 2].map((trackIdx) => (
                                        <div key={trackIdx} className="njs-marquee-slide-neat">
                                            <div className="njs-slide-poster">
                                                <img src="https://www.learnovita.com/wp-content/uploads/2026/01/Rajkumar.jpg" alt="Pooja Review Poster" />
                                            </div>
                                            <div className="njs-slide-poster">
                                                <img src="https://www.learnovita.com/wp-content/uploads/2026/01/Thon.jpg" alt="Lavanya Review Poster" />
                                            </div>
                                            <div className="njs-slide-poster">
                                                <img src="https://www.learnovita.com/wp-content/uploads/2026/01/Lavanya.jpg" alt="Thon Review Poster" />
                                            </div>
                                            <div className="njs-slide-poster">
                                                <img src="https://www.learnovita.com/wp-content/uploads/2026/01/Sowmiya.jpg" alt="Tharun Kumar Review Poster" />
                                            </div>
                                            <div className="njs-slide-poster">
                                                <img src="https://www.learnovita.com/wp-content/uploads/2026/01/Trilochana.jpg" alt="Trilochana Review Poster" />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </section>


                {/* Exam & Certification Pro Section */}
                <section className="pro-cert-section" id="certification">
                    <div className="pro-cert-container">
                        <div className="pro-cert-left">
                            <div className="pro-cert-header">
                                <h2 className="pro-cert-title">Exam & <span className="highlight-gradient">{courseData.title || "Java"}</span> Certification</h2>
                                <p className="pro-cert-subtitle">Validate your skills and accelerate your career with our industry-recognized certification.</p>
                            </div>

                            <div className="pro-cert-faq-list">
                                {(content.certificationQs && content.certificationQs.length > 0 ? content.certificationQs : [
                                    { q: "Question 1", a: "Lorem ipsum dolor sit amet consectetur adipisicing elit. Quisquam, quod." },
                                    { q: "Question 2", a: "Lorem ipsum dolor sit amet consectetur adipisicing elit. Quisquam, quod." },
                                    { q: "Question 3", a: "Lorem ipsum dolor sit amet consectetur adipisicing elit. Quisquam, quod." },
                                    { q: "Question 4", a: "Lorem ipsum dolor sit amet consectetur adipisicing elit. Quisquam, quod." },
                                    { q: "Question 5", a: "Lorem ipsum dolor sit amet consectetur adipisicing elit. Quisquam, quod." }
                                ]).map((item, i) => (
                                    <div key={i} className={`pro-cert-faq-item ${openCertFaqIndex === i ? 'open' : ''}`}>
                                        <div
                                            className="pro-cert-faq-question"
                                            onClick={() => setOpenCertFaqIndex(openCertFaqIndex === i ? null : i)}
                                        >
                                            <div className="pro-cert-q-flex">
                                                <div className="pro-cert-q-icon">
                                                    <FaCheckCircle className={openCertFaqIndex === i ? "active-icon" : "inactive-icon"} />
                                                </div>
                                                <span className="pro-cert-q-text">{item.q}</span>
                                            </div>
                                            <div className="pro-cert-faq-chevron">
                                                <FaChevronDown className={openCertFaqIndex === i ? "rotated" : ""} />
                                            </div>
                                        </div>
                                        <AnimatePresence>
                                            {openCertFaqIndex === i && (
                                                <motion.div
                                                    initial={{ height: 0, opacity: 0 }}
                                                    animate={{ height: "auto", opacity: 1 }}
                                                    exit={{ height: 0, opacity: 0 }}
                                                    transition={{ duration: 0.3, ease: "easeInOut" }}
                                                    className="pro-cert-faq-answer"
                                                >
                                                    <div className="pro-cert-faq-answer-inner">
                                                        <p>{item.a}</p>
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                ))}
                            </div>

                            <div className="pro-cert-action-btns">
                                <button className="btn-pro-primary">
                                    <FaAward className="btn-icon" /> GET CERTIFICATION
                                </button>
                                <button className="btn-pro-secondary">
                                    <FaGraduationCap className="btn-icon" /> START LEARNING
                                </button>
                            </div>
                        </div>

                        <div className="pro-cert-right">
                            <motion.div
                                className="pro-cert-image-wrapper"
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5 }}
                            >
                                <div className="pro-cert-badge-floating">
                                    <img src="https://cdn-icons-png.flaticon.com/512/5968/5968282.png" alt="Java" className="tech-badge" />
                                    <span>Official Certification</span>
                                </div>
                                <AnimatePresence mode="wait">
                                    <motion.img
                                        key={activeCertIndex}
                                        src={certifications[activeCertIndex].image}
                                        alt={certifications[activeCertIndex].title}
                                        className="pro-cert-img"
                                        initial={{ opacity: 0, x: 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: -20 }}
                                        transition={{ duration: 0.3 }}
                                    />
                                </AnimatePresence>
                            </motion.div>

                            <div className="pro-cert-slider-wrapper">
                                <div className="pro-cert-slider-controls">
                                    <button className="pro-cert-slider-btn prev" onClick={prevCert}>
                                        <FaChevronLeft />
                                    </button>
                                    <div className="pro-cert-slider-text">
                                        <AnimatePresence mode="wait">
                                            <motion.div
                                                key={activeCertIndex}
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: -10 }}
                                                transition={{ duration: 0.3 }}
                                            >
                                                <h4>{certifications[activeCertIndex].title}</h4>
                                                <span>{certifications[activeCertIndex].subtitle}</span>
                                            </motion.div>
                                        </AnimatePresence>
                                    </div>
                                    <button className="pro-cert-slider-btn next" onClick={nextCert}>
                                        <FaChevronRight />
                                    </button>
                                </div>
                                <div className="pro-cert-slider-dots">
                                    {certifications.map((_, idx) => (
                                        <span
                                            key={idx}
                                            className={`dot ${activeCertIndex === idx ? 'active' : ''}`}
                                            onClick={() => setActiveCertIndex(idx)}
                                            style={{ cursor: 'pointer' }}
                                        ></span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Comparison Section */}
                <section className="comparison-pro-section-v2" id="comparison">
                    <div className="comparison-pro-container-v2">
                        <div className="comparison-header-v2">
                            <h2 className="comparison-title-v2">Why learn with <span className="highlight-gradient">CareerFast?</span></h2>
                            <p className="comparison-subtitle-v2">Compare our features against standard learning platforms and see why we are the preferred choice for career transformation.</p>
                        </div>
                        
                        <div className="comparison-table-wrapper-v2">
                            <div className="comparison-table-v2">
                                <div className="c-row-v2 c-header-row-v2">
                                    <div className="c-col-v2 c-benefits-v2">Benefits</div>
                                    <div className="c-col-v2 c-highlight-v2">
                                        <div className="c-highlight-header-v2">
                                            <span className="c-logo-text-v2">CareerFast</span>
                                            <div className="c-badge-v2">Recommended</div>
                                        </div>
                                    </div>
                                    <div className="c-col-v2 c-other-v2">Other Platforms</div>
                                    <div className="c-col-v2 c-other-v2">YouTube</div>
                                </div>
                                {[
                                    { name: "Government certified by NSDC", yt: false },
                                    { name: "Free placement assistance", yt: false },
                                    { name: "3x visibility in recruiter searches", yt: false },
                                    { name: "Direct interview invites", yt: false },
                                    { name: "Industry-ready curriculum & projects", yt: false },
                                    { name: "Real time doubt resolution", yt: false },
                                    { name: "Multi language support", yt: false },
                                    { name: "Trusted by 4 Million+ learners", other: "-", yt: "-" }
                                ].map((item, index) => (
                                    <div key={index} className="c-row-v2">
                                        <div className="c-col-v2 c-benefits-v2">{item.name}</div>
                                        <div className="c-col-v2 c-highlight-v2">
                                            <div className="c-icon-check-v2">
                                                <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" /></svg>
                                            </div>
                                        </div>
                                        <div className="c-col-v2 c-other-v2">
                                            {item.other === "-" ? <span className="c-dash-v2">-</span> : <div className="c-icon-cross-v2"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="9" /><path d="M15 9l-6 6M9 9l6 6" /></svg></div>}
                                        </div>
                                        <div className="c-col-v2 c-other-v2">
                                            {item.yt === "-" ? <span className="c-dash-v2">-</span> : <div className="c-icon-cross-v2"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="9" /><path d="M15 9l-6 6M9 9l6 6" /></svg></div>}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                {/* Real Stories Slider */}
                <section className="reviews-pro-section" id="reviews">
                    <div className="reviews-pro-container">
                        <div className="reviews-pro-heading-wrapper">
                            <h2 className="reviews-pro-title">What Our <span className="highlight-gradient1">Learners</span> Say</h2>
                            <p className="reviews-pro-subtitle">Hear from our alumni who have successfully transformed their careers through our comprehensive training programs.</p>
                        </div>

                        <div className="reviews-tabs-header-wrapper">
                            <div className="reviews-tabs-header">
                                {['Video Reviews', 'Placements', 'Voice Reviews'].map(tab => (
                                    <button
                                        key={tab}
                                        className={`review-tab-btn ${activeReviewTab === tab ? 'active' : ''}`}
                                        onClick={() => setActiveReviewTab(tab)}
                                    >
                                        {tab}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {activeReviewTab === 'Video Reviews' && (
                            <div className="video-reviews-wrapper">
                                <div className="video-reviews-grid">
                                    {[
                                        { name: "ALI SALIH MOHAMMEDNAJEED SALIH", course: "Python Django", img: "https://www.learnovita.com/wp-content/uploads/2026/06/DHINAKARAN.png", review: "Happy Learner", location: "SUDAN" },
                                        { name: "ISHA KUMARI", course: "SP3D", img: "https://www.learnovita.com/wp-content/uploads/2026/06/DEVIPRIYA.png", review: "\"The trainer taught very well, and we regularly receive updates about all the latest job opportunities.\"", location: "" },
                                        { name: "VISHAL KUMAR", course: "Digital Marketing", img: "https://www.learnovita.com/wp-content/uploads/2026/06/DIWAKAR.png", review: "Happy Learner", location: "" },
                                        { name: "OMER MAHIR ELHAJ ABDALLA", course: "Python Django", img: "https://www.learnovita.com/wp-content/uploads/2026/06/ADHAVAN.png", review: "Happy Learner", location: "SUDAN" },
                                        { name: "NASR AMEIR ELSHIEKH HASSAN", course: "Python Django", img: "https://www.learnovita.com/wp-content/uploads/2026/06/GANESH-RAJ.png", review: "Happy Learner", location: "SUDAN" },
                                        { name: "SATYAM", course: "Data Analytics", img: "https://www.learnovita.com/wp-content/uploads/2026/06/NIRMAL.png", review: "\"I have learned so much at Croma Campus and will always proudly recommend it to everyone.\"", location: "" }
                                    ].map((story, i) => (
                                        <div key={i} className="video-review-card-pro">
                                            <div className="video-thumbnail-pro">
                                                <img src={story.img} alt={story.name} />
                                                <div className="play-button-overlay-pro">
                                                    <div className="play-button-circle-pro">
                                                        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="video-review-content-pro">
                                                <div className="review-company-tag-pro">
                                                    <span className="careerfast-badge">Careerfast</span> <span className="tag-text">#1 Asia's Leading Edtech</span>
                                                </div>
                                                <div className="review-text-pro">
                                                    {story.review !== "Happy Learner" ? `"${story.review.replace(/^"|"$/g, '')}"` : `"I had a great learning experience. Highly recommended!"`}
                                                </div>
                                                <div className="reviewer-profile-pro">
                                                    <div className="reviewer-info-pro">
                                                        <div className="reviewer-name-pro">{story.name}</div>
                                                        <div className="reviewer-course-pro">{story.course} {story.location && <span className="location-dot">• {story.location}</span>}</div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <button className="slider-nav-btn-pro next-btn">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" /></svg>
                                </button>
                            </div>
                        )}
                        {activeReviewTab === 'Placements' && (
                            <div className="video-reviews-wrapper">
                                <div className="placeholder-tab-content-pro">
                                    Placements content coming soon.
                                </div>
                            </div>
                        )}
                        {activeReviewTab === 'Voice Reviews' && (
                            <div className="video-reviews-wrapper">
                                <div className="placeholder-tab-content-pro">
                                    Voice Reviews content coming soon.
                                </div>
                            </div>
                        )}
                    </div>
                </section>

                <div className="contact-support-banner">
                    <div className="cs-container">
                        <div className="cs-left">
                            <div className="cs-subheading">FOR QUERIES, FEEDBACK OR ASSISTANCE</div>
                            <div className="cs-heading">Contact <span className="highlight-gradient1">Careerfast</span> Learner Support</div>
                            <div className="cs-text">Best of support with us</div>
                        </div>
                        <div className="cs-right">
                            <div className="cs-btn-group">
                                <div className="cs-btn-label">FOR VOICE SUPPORT</div>
                                <a href="tel:+919711526942" className="cs-btn">
                                    <span className="cs-icon red"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M6.62 10.79c1.44 2.83 3.76 5.15 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" /></svg></span>
                                    +91-971 152 6942
                                </a>
                            </div>
                            <div className="cs-btn-group">
                                <div className="cs-btn-label">FOR WHATSAPP SUPPORT</div>
                                <a href="https://wa.me/919711526942" className="cs-btn">
                                    <span className="cs-icon green"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.76.46 3.45 1.34 4.96L2 22l5.35-1.4c1.46.82 3.1 1.25 4.79 1.25 5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2zM17.15 14.65c-.27.76-1.57 1.45-2.2 1.54-.61.08-1.4.15-2.29-.14-1.07-.35-2.58-1.21-3.69-2.31-1.11-1.1-1.96-2.61-2.31-3.69-.29-.89-.22-1.68-.14-2.29.09-.63.78-1.93 1.54-2.2.35-.12.74-.15 1.1-.03.36.12.59.39.81.93.36.88.62 1.63.71 1.81.09.18.14.39.03.66-.11.27-.18.42-.36.63-.18.21-.36.39-.5.53-.14.15-.29.3-.12.6.17.3.73 1.58 2.01 1.09 1.01 2.01 1.33 2.31 1.5.3.17.48.14.66-.06.18-.21.75-.86.96-1.16.21-.3.42-.25.69-.15.27.1 1.73.81 2.02.96.3.15.5.22.56.36.06.14.06.81-.21 1.57z" /></svg></span>
                                    +91-971 152 6942
                                </a>
                            </div>
                        </div>
                    </div>
                </div>

                {/* FAQ Section */}
                <section className="section-card custom-faq-section" id="faq">
                    <h2 className="custom-faq-title"> {courseData.title || "Certification"} <span className="highlight-gradient1">FAQs</span></h2>

                    <div className="custom-faq-list">
                        {[
                            { q: "What is Web Development?", a: "Web development is the work involved in developing a website for the Internet or an intranet. It can range from developing a simple single static page to complex web applications." },
                            { q: "What are the 3 types of Web Development?", a: "The three main types are Front-end (client-side), Back-end (server-side), and Full-stack (both client and server) development." },
                            { q: "What are the 3 programming languages on which web development is dependent?", a: "The core technologies of the web are HTML (structure), CSS (styling), and JavaScript (interactivity and logic)." },
                            { q: "What is the difference between a front end, back end, and full stack web developer?", a: "Front-end developers build what users see, back-end developers build the infrastructure that powers it, and full-stack developers do both." },
                            { q: "What are the jobs you can opt for after learning web development?", a: "You can work as a Front-end Developer, Back-end Developer, Full-stack Developer, UI/UX Developer, or Web Designer." },
                            { q: "Is 3 months enough to learn web development?", a: "Yes, 3 months is enough to learn the basics of HTML, CSS, and JavaScript to start building simple projects, though mastering it takes more time." }
                        ].map((item, i) => (
                            <div key={i} className={`custom-faq-item ${openFaqIndex === i ? 'open' : ''}`}>
                                <div
                                    className="custom-faq-question"
                                    onClick={() => setOpenFaqIndex(openFaqIndex === i ? null : i)}
                                >
                                    <div className="custom-faq-q-content">
                                        <span className="q-icon">Q.</span>
                                        <span className="q-text">{item.q}</span>
                                    </div>
                                    <div className="custom-faq-chevron">
                                        <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                                            <polyline points="6 9 12 15 18 9"></polyline>
                                        </svg>
                                    </div>
                                </div>
                                <div className="custom-faq-answer">
                                    <div className="custom-faq-answer-inner">
                                        <span className="a-icon">A.</span>
                                        <span className="a-text">{item.a}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Related Courses Section */}
                {relatedCourses.length > 0 && (
                    <section className="related-courses-section">
                        <div className="rc-container">
                            <div className="rc-v2-header">
                                <span className="rc-v2-subtitle"><span className="rc-v2-line"></span> BROWSE RELATED COURSES <span className="rc-v2-line"></span></span>
                                <h2 className="rc-v2-title">Most Popular Courses</h2>
                            </div>

                            <div className="rc-v2-grid">
                                {relatedCourses.map((course, index) => {
                                    const courseContent = typeof course.content === 'string' ? JSON.parse(course.content) : (course.content || {});
                                    const price = courseContent?.hero?.prices?.discounted || 999;
                                    const students = course.enrollmentCount || "3.5k";
                                    const duration = courseContent?.duration || "78h 15m";
                                    const date = "10 May, 2024";
                                    const instructorName = "Rose Marry";
                                    const instructorImg = "https://i.pravatar.cc/150?u=" + index;

                                    return (
                                        <Link href={`/courses/${course.slug}`} key={course.id || index} className="rc-v2-card">
                                            <div className="rc-v2-card-img-wrapper">
                                                <img src={course.image || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3'} alt={course.title} className="rc-v2-card-img" />
                                                <div className="rc-v2-price-badge">₹{price}</div>
                                            </div>
                                            <div className="rc-v2-card-body">
                                                <h3 className="rc-v2-card-title">{course.title}</h3>
                                                <div className="rc-v2-meta-row">
                                                    <div className="rc-v2-meta-item">
                                                        <FaRegUser className="rc-v2-meta-icon" /> {students} Students
                                                    </div>
                                                    <div className="rc-v2-meta-item">
                                                        <FaHistory className="rc-v2-meta-icon" /> {duration}
                                                    </div>
                                                    <div className="rc-v2-meta-item">
                                                        <FaRegCalendarAlt className="rc-v2-meta-icon" /> {date}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="rc-v2-card-footer">
                                                <div className="rc-v2-instructor">
                                                    <img src={instructorImg} alt={instructorName} className="rc-v2-instructor-img" />
                                                    <span className="rc-v2-instructor-name">{instructorName}</span>
                                                </div>
                                                <div className="rc-v2-rating">
                                                    <FaStar /><FaStar /><FaStar /><FaStar /><FaStar />
                                                </div>
                                            </div>
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>
                    </section>
                )}

            </div>
            <Footer />

            {/* Inline styles for quick fixes/specific tweaks not in CSS file */}
            <style jsx>{`
        .hero-subtitle {
          font-size: 18px;
          color: #555;
          max-width: 800px;
          margin-bottom: 30px;
        }
        .download-syllabus-btn {
          background: #fff;
          border: 1.5px solid var(--internshala-blue);
          color: var(--internshala-blue);
          padding: 12px 24px;
          border-radius: 6px;
          font-weight: 600;
          display: flex;
          align-items: center;
          gap: 10px;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .download-syllabus-btn:hover {
          background-color: #ff7300;
          color: white;
          border-color: #ff7300;
        }
      `}</style>
        </>
    );
}
