'use client';
import React, { useState } from "react";
import Header from "../Header/Header";
import Footer from "../Footer/Footer";
import "../css/CourseSingle.css";
import Loader from "../Components/Loader";
import {
    FaCheckCircle,
    FaRocket,
    FaLaptopCode,
    FaChevronDown,
    FaChevronUp,
    FaCalendarAlt,
    FaLightbulb,
    FaUsers,
    FaUserTie,
    FaFileAlt,
    FaWhatsapp,
    FaArrowRight,
    FaTimesCircle,
    FaQuestionCircle,
    FaCertificate,
    FaComments,
    FaBriefcase,
    FaChartLine
} from "react-icons/fa";
import { useParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import SEO from "../Components/SEO/SEO";
import logo from "../images/careerfastlogofinal.png";
import { getImageUrl } from "../utils/getImageUrl";

export default function CourseSingle() {
    const params = useParams();
    const { slug } = params;
    const [activeModule, setActiveModule] = useState(0);
    const [courseData, setCourseData] = useState(null);
    const [loading, setLoading] = useState(true);

    // Default icons mapping for dynamic content
    const iconMap = {
        FaCheckCircle: <FaCheckCircle />,
        FaLaptopCode: <FaLaptopCode />,
        FaUserTie: <FaUserTie />,
        FaComments: <FaComments />,
        FaBriefcase: <FaBriefcase />,
        FaLightbulb: <FaLightbulb />,
        FaChartLine: <FaChartLine />,
        FaRocket: <FaRocket />,
        FaFileAlt: <FaFileAlt />,
        FaWhatsapp: <FaWhatsapp />,
        FaCertificate: <FaCertificate />
    };

    React.useEffect(() => {
        const fetchCourse = async () => {
            try {
                const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/courses/${slug}`);
                if (response.ok) {
                    const data = await response.json();
                    setCourseData(data);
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
        return <Loader />;
    }

    if (!courseData) {
        return <div className="not-found" style={{ padding: '100px', textAlign: 'center' }}>Course not found.</div>;
    }

    // Map content from database to the format used in UI
    const content = courseData.content || {};
    const hero = content.hero || {};
    const highlights = hero.highlights || [];
    const prices = hero.prices || { original: courseData.originalPrice, discounted: courseData.discountedPrice, expiry: courseData.offerExpiry };

    const toggleModule = (index) => {
        setActiveModule(activeModule === index ? null : index);
    };

    return (
        <>
            <SEO
                title={`${courseData.title} - CareerFast Trainings`}
                description={courseData.description}
            />
            <Header />

            <div className="course-single-page">
                {/* Hero Section */}
                <div className="course-hero">
                    <div className="hero-content-flex">
                        <div className="hero-left">
                            <motion.h1
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5 }}
                            >
                                {courseData.title} 🚀
                            </motion.h1>
                            <p className="hero-subtitle">{hero.subtitle}</p>

                            <div className="hero-highlights-grid">
                                {highlights.map((h, i) => (
                                    <div key={i} className="hero-highlight-item">
                                        <div className="h-check-icon"><FaCheckCircle /></div>
                                        <div className="h-item-content">
                                            <span className="h-item-title">{h.text}</span>
                                            <span className="h-item-sub">{h.subtext}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="active-opp-section">
                                <div className="live-badge-premium">
                                    <div className="live-dot-wrapper">
                                        <span className="live-dot"></span>
                                        <span className="live-pulse"></span>
                                    </div>
                                    <div className="live-info">
                                        <span className="live-count-large">985</span>
                                        <span className="live-text">Web Development opportunities live now</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="hero-right">
                            <div className="enroll-form-card">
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
                                <div className="form-group">
                                    <label>Choose batch</label>
                                    <select>
                                        <option>1st May, 2026</option>
                                    </select>
                                </div>
                                <div className="form-pricing">
                                    <span className="f-current">₹{prices.discounted}</span>
                                    <span className="f-original">₹{prices.original}</span>
                                    <span className="f-valid">Valid till {prices.expiry}</span>
                                </div>
                                <button className="form-enroll-btn">Enroll Now</button>
                                <p className="form-terms">By enrolling, you agree to our <a href="#">Terms and Conditions</a>.</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Sub Navigation */}
                <div className="course-sub-nav">
                    <div className="sub-nav-container">
                        <a href="#learn" onClick={(e) => { e.preventDefault(); document.getElementById('curriculum').scrollIntoView({ behavior: 'smooth' }) }}>Learn</a>
                        <a href="#build" onClick={(e) => { e.preventDefault(); document.getElementById('projects').scrollIntoView({ behavior: 'smooth' }) }}>Build</a>
                        <a href="#how-it-works" onClick={(e) => { e.preventDefault(); document.getElementById('how-it-works').scrollIntoView({ behavior: 'smooth' }) }}>How it works</a>
                        <a href="#practice" onClick={(e) => { e.preventDefault(); document.getElementById('practice').scrollIntoView({ behavior: 'smooth' }) }}>Practice</a>
                        <a href="#certificate" onClick={(e) => { e.preventDefault(); document.getElementById('certificate').scrollIntoView({ behavior: 'smooth' }) }}>Certificate</a>
                        <a href="#faq" onClick={(e) => { e.preventDefault(); document.getElementById('faq').scrollIntoView({ behavior: 'smooth' }) }}>FAQ</a>
                    </div>
                </div>

                {/* Main Content & Sidebar */}
                <div className="course-container-main">
                    <div className="course-main-content">

                        {/* Why This Course - Redesigned Light Theme */}
                        <section className="section-card why-launchpad-section" id="learn">
                            <div className="section-header-centered">
                                <span className="section-tag-light">CORE BENEFITS</span>
                                <h2 className="section-title-large">{content.benefits?.title || "Why this launchpad?"}</h2>
                                <p className="section-desc">{content.benefits?.subtitle || "Everything you need to go from a beginner to a job-ready professional."}</p>
                            </div>

                            <div className="benefits-modern-grid">
                                {(content.benefits?.items || []).map((item, i) => (
                                    <motion.div key={i} className="benefit-modern-card">
                                        <div className={`b-icon-box ${['orange-soft', 'blue-soft', 'green-soft', 'purple-soft', 'yellow-soft', 'red-soft'][i % 6]}`}>
                                            {iconMap[item.icon] || <FaLaptopCode />}
                                        </div>
                                        <div className="b-content">
                                            <h4>{item.title}</h4>
                                            <p>{item.desc}</p>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        </section>

                        {/* How it works */}
                        <section className="section-card how-it-works-section" id="how-it-works">
                            <div className="section-header-centered">
                                <span className="section-tag-light">THE JOURNEY</span>
                                <h2 className="section-title-large">{content.howItWorks?.title || "How it works?"}</h2>
                                <p className="section-desc">{content.howItWorks?.subtitle || "A simple 4-step process to launch your career."}</p>
                            </div>

                            <div className="how-it-works-container">
                                <div className="hiw-line-connector"></div>
                                <div className="hiw-steps-grid">
                                    {(content.howItWorks?.steps || [
                                        { icon: "FaLaptopCode", title: "Learn Concepts", desc: "Learn from industry experts through structured video tutorials and live masterclasses." },
                                        { icon: "FaRocket", title: "Build Projects", desc: "Apply your learning by building real-world projects and assignments." },
                                        { icon: "FaCertificate", title: "Get Certified", desc: "Clear the final exam to get your verified certificate and showcase your skills." },
                                        { icon: "FaBriefcase", title: "Get Placed", desc: "Get access to top internships and jobs with profile boost and placement support." }
                                    ]).map((step, i) => (
                                        <div key={i} className="hiw-step">
                                            <div className={`hiw-icon-wrapper step-${i + 1}`}>
                                                {iconMap[step.icon] || <FaRocket />}
                                                <span className="hiw-number">{i + 1}</span>
                                            </div>
                                            <div className="hiw-content">
                                                <h4>{step.title}</h4>
                                                <p>{step.desc}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="hiw-footer-action">
                                <button className="hiw-video-btn">
                                    <div className="play-icon-circle"><div className="play-triangle"></div></div>
                                    <span>How it works in 2 mins</span>
                                </button>
                            </div>
                        </section>

                        {/* Practice Interviews */}
                        <section className="section-card" id="practice">
                            <div className="practice-header">
                                <h2 className="section-title"><FaUserTie /> {content.practice?.title || "Practice Interviews"}</h2>
                                <p className="section-subtitle">{content.practice?.subtitle || "Use AI tools to prepare and improve"}</p>
                            </div>
                            <div className="practice-features">
                                {(content.practice?.features || []).map((feature, i) => (
                                    <div key={i} className="p-feature">
                                        <div className="p-dot"></div>
                                        <span>{feature}</span>
                                    </div>
                                ))}
                            </div>
                        </section>

                        {/* 3x Selection Workflow */}
                        <section className="section-card selection-workflow-section" id="chances">
                            <div className="workflow-header">
                                <motion.div
                                    className="premium-badge"
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    whileInView={{ opacity: 1, scale: 1 }}
                                    viewport={{ once: true }}
                                >
                                    PRO FEATURE
                                </motion.div>
                                <h2 className="workflow-title">{content.workflow?.title || "3x your chances of getting selected"}</h2>
                                <p className="workflow-subtitle">{content.workflow?.subtitle || "Our automated workflow ensures you stand out."}</p>
                            </div>

                            <div className="workflow-container">
                                <div className="workflow-line"></div>
                                <div className="workflow-steps">
                                    {(content.workflow?.steps || []).map((step, i) => (
                                        <motion.div
                                            key={i}
                                            className="workflow-step"
                                            whileHover={{ y: -5 }}
                                            transition={{ type: "spring", stiffness: 300 }}
                                        >
                                            <div className="step-number">0{i + 1}</div>
                                            <div className="step-card">
                                                <div className={`step-icon-wrapper ${['resume-bg', 'alert-bg', 'rocket-bg'][i % 3]}`}>
                                                    {iconMap[step.icon] || <FaFileAlt />}
                                                </div>
                                                <div className="step-content">
                                                    <h4>{step.title}</h4>
                                                    <p>{step.desc}</p>
                                                    <span className="step-tag">{step.tag}</span>
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            </div>
                        </section>

                        {/* Curriculum */}
                        <section className="section-card" id="curriculum">
                            <h2 className="section-title"><FaLaptopCode /> Curriculum</h2>
                            <div className="curriculum-list">
                                {(content.curriculum || []).map((module, index) => (
                                    <div key={index} className={`curriculum-module ${activeModule === index ? 'active' : ''}`}>
                                        <div
                                            className="module-header"
                                            onClick={() => toggleModule(index)}
                                        >
                                            <div className="module-info">
                                                <span className="module-number">{index + 1}</span>
                                                <span className="module-title">{module.title}</span>
                                            </div>
                                            {activeModule === index ? <FaChevronUp /> : <FaChevronDown />}
                                        </div>
                                        <AnimatePresence>
                                            {activeModule === index && (
                                                <motion.div
                                                    initial={{ height: 0, opacity: 0 }}
                                                    animate={{ height: "auto", opacity: 1 }}
                                                    exit={{ height: 0, opacity: 0 }}
                                                    className="module-content"
                                                >
                                                    {module.content}
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                ))}
                            </div>
                        </section>

                        {/* Projects */}
                        <section className="section-card" id="projects">
                            <h2 className="section-title"><FaRocket /> Hands-on Projects</h2>
                            <div className="projects-grid">
                                {(content.projects || []).map((project, i) => (
                                    <div key={i} className="project-card">
                                        <div className="project-icon">{project.icon}</div>
                                        <div className="project-details">
                                            <h4>{project.title}</h4>
                                            <p>{project.desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>

                        {/* Comparison Section (From User Image) */}
                        <section className="section-card" id="comparison">
                            <div className="comparison-header">
                                <h2 className="section-title"><FaChartLine /> {content.comparison?.title || "What changes after this program?"}</h2>
                                <p className="section-subtitle">{content.comparison?.subtitle || "You don't just learn, you become ready to apply."}</p>
                            </div>
                            <div className="comparison-table">
                                <div className="comp-col before">
                                    <div className="comp-head">Before joining</div>
                                    {(content.comparison?.before || []).map((text, i) => (
                                        <div key={i} className="comp-row"><FaTimesCircle className="icon-red" /> {text}</div>
                                    ))}
                                </div>
                                <div className="comp-col after">
                                    <div className="comp-head">After completing</div>
                                    {(content.comparison?.after || []).map((text, i) => (
                                        <div key={i} className="comp-row"><FaCheckCircle className="icon-green" /> {text}</div>
                                    ))}
                                </div>
                            </div>
                        </section>

                        {/* Certificate Section */}
                        <section className="section-card" id="certificate">
                            <h2 className="section-title"><FaCertificate /> Get Certified</h2>
                            <div className="certificate-layout">
                                <div className="cert-text">
                                    <h3>{content.certification?.title || "Professional Certification"}</h3>
                                    <p>{content.certification?.description || "Boost your resume with a verified certificate from CareerFast. Showcase your skills to top employers and gain a competitive edge in the job market."}</p>
                                    <ul className="cert-features">
                                        {(content.certification?.features || [
                                            "Shareable on LinkedIn & Resumes",
                                            "Verified Credential ID",
                                            "Recognized by Top Tech Companies"
                                        ]).map((feature, i) => (
                                            <li key={i}><FaCheckCircle /> {feature}</li>
                                        ))}
                                    </ul>
                                </div>
                                <div className="cert-preview">
                                    {content.certification?.certificateImage ? (
                                        <div className="cert-image-wrapper">
                                            <img src={content.certification.certificateImage} alt="Professional Certificate" className="cert-uploaded-image" />
                                        </div>
                                    ) : (
                                        <div className="cert-mockup">
                                            <div className="cert-header">CERTIFICATE OF TRAINING</div>
                                            <div className="cert-body">
                                                <p className="cert-small">This is to certify that</p>
                                                <h4 className="cert-name">YOUR NAME</h4>
                                                <p className="cert-small">has successfully completed the</p>
                                                <h5 className="cert-course">{courseData.title}</h5>
                                                <div className="cert-footer">
                                                    <div className="cert-sign">CareerFast</div>
                                                    <div className="cert-stamp">Verified</div>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </section>

                        {/* FAQ Section */}
                        <section className="section-card" id="faq">
                            <h2 className="section-title"><FaQuestionCircle /> Frequently Asked Questions</h2>
                            <div className="faq-list">
                                {(content.faqs || []).map((faq, i) => (
                                    <div key={i} className={`faq-item ${activeModule === `faq-${i}` ? 'active' : ''}`}>
                                        <div className="faq-question" onClick={() => toggleModule(`faq-${i}`)}>
                                            <span>{faq.q}</span>
                                            {activeModule === `faq-${i}` ? <FaChevronUp /> : <FaChevronDown />}
                                        </div>
                                        {activeModule === `faq-${i}` && (
                                            <div className="faq-answer">{faq.a}</div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </section>

                        {/* Reviews */}
                        <section className="section-card" id="reviews">
                            <h2 className="section-title"><FaUsers /> Success Stories</h2>
                            <div className="reviews-container">
                                {(content.reviews || []).map((review, i) => (
                                    <div key={i} className="review-card">
                                        <div className="review-header">
                                            <img src={review.img} alt={review.name} className="reviewer-img" />
                                            <div className="reviewer-info">
                                                <h5>{review.name}</h5>
                                                <p>{review.role}</p>
                                            </div>
                                        </div>
                                        <p className="review-text">"{review.text}"</p>
                                    </div>
                                ))}
                            </div>
                        </section>

                    </div>

                    {/* Sticky Sidebar */}
                    <div className="course-sidebar">
                        <div className="sticky-pricing-card">
                            <div className="pricing-header">
                                <div className="price-container">
                                    <span className="current-price">₹{prices.discounted}</span>
                                    <span className="original-price">₹{prices.original}</span>
                                    <span className="discount-tag">OFFER</span>
                                </div>
                                <div className="offer-expiry">
                                    <FaCalendarAlt /> Valid till {prices.expiry}
                                </div>
                                <button className="enroll-btn">Enroll Now</button>
                            </div>
                            <div className="card-benefits">
                                {(prices.benefits || ["Placement Assistance", "8-week intense training", "Certificate of Training", "Hands-on Projects"]).map((benefit, i) => (
                                    <div key={i} className="benefit-item">
                                        <FaCheckCircle /> <span>{benefit}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>


            {/* Mobile Floating Bar */}
            <div className="mobile-enroll-bar">
                <div className="mobile-price-info">
                    <div className="m-price">₹{prices.discounted}</div>
                    <div className="m-offer">Valid till {prices.expiry}</div>
                </div>
                <button className="m-enroll-btn">Enroll Now <FaArrowRight /></button>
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
