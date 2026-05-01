'use client';
import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import Header from "../Header/Header";
import Footer from "../Footer/Footer";
import "../css/CourseSingle.css";
import {
    FaCheckCircle,
    FaClock,
    FaAward,
    FaRocket,
    FaLaptopCode,
    FaChevronDown,
    FaChevronUp,
    FaStar,
    FaCalendarAlt,
    FaFileDownload,
    FaLightbulb,
    FaUsers,
    FaMobileAlt,
    FaUserTie,
    FaFileAlt,
    FaWhatsapp,
    FaArrowRight,
    FaHammer,
    FaTimesCircle,
    FaQuestionCircle,
    FaShieldAlt,
    FaCertificate,
    FaComments,
    FaBriefcase,
    FaBars,
    FaChartLine
} from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import SEO from "../Components/SEO/SEO";

export default function CourseSingle() {
    const [activeModule, setActiveModule] = useState(0);

    // Dummy data for the Web Developer Launchpad
    const courseData = {
        title: "Web Developer Launchpad",
        subtitle: "Serious about getting hired? Get everything you need to start applying.",
        rating: 4.8,
        students: "1,24,532+",
        originalPrice: "3999",
        discountedPrice: "3499",
        offerExpiry: "4th May",
        highlights: [
            { icon: <FaCheckCircle />, text: "Learn the concepts", subtext: "Enough to start building" },
            { icon: <FaCheckCircle />, text: "Build your profile", subtext: "ATS friendly resume + real-world project portfolio" },
            { icon: <FaCheckCircle />, text: "Prepare for interviews", subtext: "Practice with AI tools" },
            { icon: <FaCheckCircle />, text: "Start applying with confidence", subtext: "With priority visibility on Internshala" }
        ],
        curriculum: [
            {
                title: "Frontend Development with HTML, CSS & Bootstrap",
                content: "Master the building blocks of the web. Learn to create responsive, beautiful layouts that work on all devices using modern CSS techniques and the Bootstrap framework."
            },
            {
                title: "Backend Development with PHP & Node.js",
                content: "Dive into server-side programming. Understand how to handle data, manage sessions, and build robust backends using popular technologies like PHP and Node.js."
            },
            {
                title: "Master JavaScript for Interactive Web Apps",
                content: "Learn the language of the web. From basics to advanced concepts like ES6, async/await, and DOM manipulation to create highly interactive user experiences."
            },
            {
                title: "Build Dynamic Applications with React",
                content: "Unlock the power of component-based architecture. Master React hooks, state management, and routing to build fast, scalable modern web applications."
            },
            {
                title: "Database Management with SQL and MongoDB",
                content: "Learn both relational and non-relational database systems. Understand how to design schemas, write complex queries, and manage data efficiently."
            }
        ],
        projects: [
            {
                title: "Launch a Student Accommodation Platform",
                desc: "Build and deploy a responsive website where users can explore listings, filter options, and send booking inquiries.",
                icon: "🏠"
            },
            {
                title: "Ship a Functional Shopping UI with React",
                desc: "Create a polished e-commerce experience with product discovery, cart, and checkout flows using modern React architecture.",
                icon: "🛒"
            },
            {
                title: "Deploy a Data Analysis App",
                desc: "Build a backend-powered application to manage data, run CRUD operations, and generate actionable insights.",
                icon: "📊"
            }
        ],
        reviews: [
            {
                name: "Yaswanth Mandapati",
                role: "Placed in Amazon",
                text: "I applied to Amazon and got the job! I wanted to get into tech but I was from an electrical background. I learned the skills, which came in handy in my interviews.",
                img: "https://randomuser.me/api/portraits/men/32.jpg"
            },
            {
                name: "Pankaj",
                role: "Placed in Star Health",
                text: "I had no idea how to enter the corporate world. Internshala guided me through the entire process, helping me build the right skills and confidence.",
                img: "https://randomuser.me/api/portraits/men/44.jpg"
            }
        ]
    };

    const toggleModule = (index) => {
        setActiveModule(activeModule === index ? null : index);
    };

    return (
        <>
            <SEO
                title={`${courseData.title} - CareerFast Trainings`}
                description={courseData.subtitle}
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
                            <p className="hero-subtitle">{courseData.subtitle}</p>

                            <div className="hero-highlights-grid">
                                {courseData.highlights.map((h, i) => (
                                    <div key={i} className="hero-highlight-item">
                                        <div className="h-check-icon">{h.icon}</div>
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
                                    <span className="f-current">₹{courseData.discountedPrice}</span>
                                    <span className="f-original">₹{courseData.originalPrice}</span>
                                    <span className="f-valid">Valid till {courseData.offerExpiry}</span>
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
                                <h2 className="section-title-large">Why this launchpad?</h2>
                                <p className="section-desc">Everything you need to go from a beginner to a job-ready professional.</p>
                            </div>

                            <div className="benefits-modern-grid">
                                <motion.div className="benefit-modern-card">
                                    <div className="b-icon-box orange-soft">
                                        <FaLaptopCode />
                                    </div>
                                    <div className="b-content">
                                        <h4>Learn the concepts</h4>
                                        <p>Master industry-standard tools and technologies through hands-on practice.</p>
                                    </div>
                                </motion.div>

                                <motion.div className="benefit-modern-card">
                                    <div className="b-icon-box blue-soft">
                                        <FaUserTie />
                                    </div>
                                    <div className="b-content">
                                        <h4>Build your profile</h4>
                                        <p>Create an ATS-friendly resume and a portfolio of real-world projects.</p>
                                    </div>
                                </motion.div>

                                <motion.div className="benefit-modern-card">
                                    <div className="b-icon-box green-soft">
                                        <FaComments />
                                    </div>
                                    <div className="b-content">
                                        <h4>Prepare for interviews</h4>
                                        <p>Practice with AI-powered mock interviews and get instant feedback.</p>
                                    </div>
                                </motion.div>

                                <motion.div className="benefit-modern-card">
                                    <div className="b-icon-box purple-soft">
                                        <FaBriefcase />
                                    </div>
                                    <div className="b-content">
                                        <h4>Start applying</h4>
                                        <p>Get priority visibility and start applying to top roles with confidence.</p>
                                    </div>
                                </motion.div>

                                <motion.div className="benefit-modern-card">
                                    <div className="b-icon-box yellow-soft">
                                        <FaLightbulb />
                                    </div>
                                    <div className="b-content">
                                        <h4>Doubt Clearing</h4>
                                        <p>Get your technical doubts resolved quickly by industry experts.</p>
                                    </div>
                                </motion.div>

                                <motion.div className="benefit-modern-card">
                                    <div className="b-icon-box red-soft">
                                        <FaChartLine />
                                    </div>
                                    <div className="b-content">
                                        <h4>Career Mentorship</h4>
                                        <p>1:1 guidance from mentors working at top tech companies.</p>
                                    </div>
                                </motion.div>
                            </div>
                        </section>

                        {/* Practice Interviews */}
                        <section className="section-card" id="practice">
                            <div className="practice-header">
                                <h2 className="section-title"><FaUserTie /> Practice Interviews</h2>
                                <p className="section-subtitle">Use AI tools to prepare and improve</p>
                            </div>
                            <div className="practice-features">
                                <div className="p-feature">
                                    <div className="p-dot"></div>
                                    <span>Role & resume-customized questions, just like real interviews</span>
                                </div>
                                <div className="p-feature">
                                    <div className="p-dot"></div>
                                    <span>Personalised feedback on concepts & soft skills</span>
                                </div>
                                <div className="p-feature">
                                    <div className="p-dot"></div>
                                    <span>Ideal answers for every question</span>
                                </div>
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
                                <h2 className="workflow-title">3x your chances of getting selected</h2>
                                <p className="workflow-subtitle">Our automated workflow ensures you stand out at every stage of the hiring process.</p>
                            </div>

                            <div className="workflow-container">
                                <div className="workflow-line"></div>
                                <div className="workflow-steps">
                                    <motion.div
                                        className="workflow-step"
                                        whileHover={{ y: -5 }}
                                        transition={{ type: "spring", stiffness: 300 }}
                                    >
                                        <div className="step-number">01</div>
                                        <div className="step-card">
                                            <div className="step-icon-wrapper resume-bg">
                                                <FaFileAlt />
                                            </div>
                                            <div className="step-content">
                                                <h4>AI Resume Builder</h4>
                                                <p>Create an ATS-friendly resume that passes automated screenings with ease.</p>
                                                <span className="step-tag">Step 1: Preparation</span>
                                            </div>
                                        </div>
                                    </motion.div>

                                    <motion.div
                                        className="workflow-step"
                                        whileHover={{ y: -5 }}
                                        transition={{ type: "spring", stiffness: 300 }}
                                    >
                                        <div className="step-number">02</div>
                                        <div className="step-card">
                                            <div className="step-icon-wrapper alert-bg">
                                                <FaWhatsapp />
                                            </div>
                                            <div className="step-content">
                                                <h4>Priority Alerts</h4>
                                                <p>Instant WhatsApp notifications when a role matches your profile perfectly.</p>
                                                <span className="step-tag">Step 2: Discovery</span>
                                            </div>
                                        </div>
                                    </motion.div>

                                    <motion.div
                                        className="workflow-step"
                                        whileHover={{ y: -5 }}
                                        transition={{ type: "spring", stiffness: 300 }}
                                    >
                                        <div className="step-number">03</div>
                                        <div className="step-card">
                                            <div className="step-icon-wrapper rocket-bg">
                                                <FaRocket />
                                            </div>
                                            <div className="step-content">
                                                <h4>Smart Feedback</h4>
                                                <p>Get actionable AI-driven feedback to improve every single application.</p>
                                                <span className="step-tag">Step 3: Optimization</span>
                                            </div>
                                        </div>
                                    </motion.div>
                                </div>
                            </div>
                        </section>

                        {/* Curriculum */}
                        <section className="section-card" id="curriculum">
                            <h2 className="section-title"><FaLaptopCode /> Curriculum</h2>
                            <div className="curriculum-list">
                                {courseData.curriculum.map((module, index) => (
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
                                {courseData.projects.map((project, i) => (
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
                                <h2 className="section-title"><FaChartLine /> What changes after this program?</h2>
                                <p className="section-subtitle">You don't just learn, you become ready to apply.</p>
                            </div>
                            <div className="comparison-table">
                                <div className="comp-col before">
                                    <div className="comp-head">Before joining</div>
                                    <div className="comp-row"><FaTimesCircle className="icon-red" /> No idea where to start</div>
                                    <div className="comp-row"><FaTimesCircle className="icon-red" /> No projects to show</div>
                                    <div className="comp-row"><FaTimesCircle className="icon-red" /> Empty or basic resume</div>
                                    <div className="comp-row"><FaTimesCircle className="icon-red" /> No interview practice</div>
                                    <div className="comp-row"><FaTimesCircle className="icon-red" /> Applying blindly</div>
                                    <div className="comp-row"><FaTimesCircle className="icon-red" /> Low confidence</div>
                                </div>
                                <div className="comp-col after">
                                    <div className="comp-head">After completing</div>
                                    <div className="comp-row"><FaCheckCircle className="icon-green" /> Clear roadmap to follow</div>
                                    <div className="comp-row"><FaCheckCircle className="icon-green" /> 3-5 real projects in your portfolio</div>
                                    <div className="comp-row"><FaCheckCircle className="icon-green" /> Resume built with AI tools</div>
                                    <div className="comp-row"><FaCheckCircle className="icon-green" /> Mock interviews with feedback</div>
                                    <div className="comp-row"><FaCheckCircle className="icon-green" /> Better visibility on CareerFast</div>
                                    <div className="comp-row"><FaCheckCircle className="icon-green" /> Ready to apply with confidence</div>
                                </div>
                            </div>
                        </section>

                        {/* Certificate Section */}
                        <section className="section-card" id="certificate">
                            <h2 className="section-title"><FaCertificate /> Get Certified</h2>
                            <div className="certificate-layout">
                                <div className="cert-text">
                                    <h3>Professional Certification</h3>
                                    <p>Boost your resume with a verified certificate from CareerFast. Showcase your skills to top employers and gain a competitive edge in the job market.</p>
                                    <ul className="cert-features">
                                        <li><FaCheckCircle /> Shareable on LinkedIn & Resumes</li>
                                        <li><FaCheckCircle /> Verified Credential ID</li>
                                        <li><FaCheckCircle /> Recognized by Top Tech Companies</li>
                                    </ul>
                                </div>
                                <div className="cert-preview">
                                    <div className="cert-mockup">
                                        <div className="cert-header">CERTIFICATE OF TRAINING</div>
                                        <div className="cert-body">
                                            <p className="cert-small">This is to certify that</p>
                                            <h4 className="cert-name">YOUR NAME</h4>
                                            <p className="cert-small">has successfully completed the</p>
                                            <h5 className="cert-course">Web Developer Launchpad</h5>
                                            <div className="cert-footer">
                                                <div className="cert-sign">CareerFast</div>
                                                <div className="cert-stamp">Verified</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* FAQ Section */}
                        <section className="section-card" id="faq">
                            <h2 className="section-title"><FaQuestionCircle /> Frequently Asked Questions</h2>
                            <div className="faq-list">
                                {[
                                    { q: "Is this course suitable for beginners?", a: "Yes, this course starts from the absolute basics and takes you to an advanced level. No prior coding experience is required." },
                                    { q: "Will I get placement assistance?", a: "Absolutely! We provide resume building tools, mock interviews, and priority access to jobs and internships on our platform." },
                                    { q: "How long is the course access?", a: "You will have lifetime access to the course content and all future updates." },
                                    { q: "Is there a refund policy?", a: "Yes, we offer a 7-day money-back guarantee if you're not satisfied with the course." }
                                ].map((faq, i) => (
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
                                {courseData.reviews.map((review, i) => (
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
                                    <span className="current-price">₹{courseData.discountedPrice}</span>
                                    <span className="original-price">₹{courseData.originalPrice}</span>
                                    <span className="discount-tag">12% OFF</span>
                                </div>
                                <div className="offer-expiry">
                                    <FaCalendarAlt /> Valid till {courseData.offerExpiry}
                                </div>
                                <button className="enroll-btn">Enroll Now</button>
                            </div>
                            <div className="card-benefits">
                                <div className="benefit-item">
                                    <FaCheckCircle /> <span>Placement Assistance</span>
                                </div>
                                <div className="benefit-item">
                                    <FaCheckCircle /> <span>8-week intense training</span>
                                </div>
                                <div className="benefit-item">
                                    <FaCheckCircle /> <span>Certificate of Training</span>
                                </div>
                                <div className="benefit-item">
                                    <FaCheckCircle /> <span>Hands-on Projects</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>


            {/* Mobile Floating Bar */}
            <div className="mobile-enroll-bar">
                <div className="mobile-price-info">
                    <div className="m-price">₹{courseData.discountedPrice}</div>
                    <div className="m-offer">Valid till {courseData.offerExpiry}</div>
                </div>
                <button className="m-enroll-btn">Enroll Now <FaArrowRight /></button>
            </div>

            <Footer />

            {/* Inline styles for quick fixes/specific tweaks not in CSS file */}
            <style jsx>{`
        .hero-subtitle {
          font-size: 20px;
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
