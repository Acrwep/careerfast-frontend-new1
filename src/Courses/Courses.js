'use client';
import React, { useEffect, useState } from "react";
import SEO from "../Components/SEO/SEO";
import { getAllCourses } from "../ApiService/action";
import { FaClock, FaArrowRight, FaBookOpen, FaExclamationCircle } from "react-icons/fa";
import { motion } from "framer-motion";
import logo from "../images/careerfastlogofinal.png";
import { getImageUrl } from "../utils/getImageUrl";
import "../css/PostCourse.css";
import Header from "../Header/Header";
import Footer from "../Footer/Footer";
import Link from "next/link";

export default function Courses() {
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchCourses() {
            try {
                const res = await getAllCourses();
                setCourses(res || []);
            } catch (error) {
                console.error("❌ Error fetching courses:", error);
            } finally {
                setTimeout(() => {
                    setLoading(false);
                }, 800);
            }
        }
        fetchCourses();
    }, []);

    // Animation variants
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: {
            y: 0,
            opacity: 1,
            transition: {
                type: "spring",
                stiffness: 100
            }
        }
    };

    return (
        <>
            <SEO
                title="Online Courses - Master New Skills for Your Career"
                description="Explore our carefully crafted online courses designed to help you master new skills and advance your career. Learn from industry experts with hands-on projects and real-world applications."
                keywords="online courses, career development courses, skill development, professional training, online learning, career courses, upskilling, reskilling, CareerFast courses"
                ogImage="https://careerfast.in/og-image-courses.jpg"
                twitterImage="https://careerfast.in/twitter-image-courses.jpg"
                breadcrumbSchema={[
                    { name: "Home", item: "/" },
                    { name: "Courses", item: "/courses" }
                ]}
                structuredData={[
                    {
                        "@context": "https://schema.org",
                        "@type": "WebPage",
                        "name": "Online Courses - CareerFast",
                        "url": "https://careerfast.in/courses",
                        "description": "Explore our carefully crafted online courses designed to help you master new skills and advance your career."
                    },
                    ...(courses.length > 0 ? [{
                        "@context": "https://schema.org",
                        "@type": "ItemList",
                        "name": "Available Courses",
                        "description": "Browse our collection of professional development courses",
                        "numberOfItems": courses.length,
                        "itemListElement": courses.map((course, index) => ({
                            "@type": "Course",
                            "position": index + 1,
                            "name": course.title,
                            "description": course.description,
                            "provider": {
                                "@type": "Organization",
                                "name": "CareerFast"
                            },
                            "url": `https://careerfast.in/course/${course.slug}`
                        }))
                    }] : [])
                ]}
            />
            <Header />
            <div className="courses-page">
                <div className="courses-header">
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                        className="header-contentss"
                    >
                        <FaBookOpen className="header-icon" />
                        <h1 className="courses-heading">Premium Learning</h1>
                        <p className="courses-subtitle">
                            Master industry-ready skills with our professionally curated curriculum.
                        </p>
                    </motion.div>
                </div>

                <div className="courses-container">
                    {loading ? (
                        <div className="hp-loader-container">
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 0.5 }}
                                className="hp-loader-content"
                            >
                                <img src={getImageUrl(logo)} alt="CareerFast Logo" className="hp-loader-logo" />
                                <div className="hp-loader-dots">
                                    {[0, 0.2, 0.4].map((delay, i) => (
                                        <motion.div
                                            key={i}
                                            className="hp-loader-dot"
                                            animate={{ y: [0, -10, 0] }}
                                            transition={{ duration: 0.6, repeat: Infinity, delay }}
                                        />
                                    ))}
                                </div>
                            </motion.div>
                        </div>
                    ) : courses.length === 0 ? (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="no-courses"
                        >
                            <FaExclamationCircle className="no-courses-icon" />
                            <h3>No Courses Found</h3>
                            <p>We're currently updating our curriculum. Check back soon!</p>
                        </motion.div>
                    ) : (
                        <motion.div
                            variants={containerVariants}
                            initial="hidden"
                            animate="visible"
                            className="courses-grid"
                        >
                            {courses.map((course, index) => {
                                const courseContent = typeof course.content === 'string' ? JSON.parse(course.content) : course.content;
                                const discountedPrice = courseContent?.hero?.prices?.discounted || "3,499";
                                const originalPrice = courseContent?.hero?.prices?.original || "3,999";

                                return (
                                    <motion.div key={index} variants={itemVariants} className="course-card">
                                        <Link
                                            href={`/course/${course.slug}`}
                                            className="course-card-link"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            <div className="card-header">
                                                <div
                                                    className="course-image"
                                                    style={{ backgroundImage: `url(${course.image || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80'})` }}
                                                >
                                                </div>
                                                <div className="course-level">{course.category || "Launchpad"}</div>
                                            </div>

                                            <div className="course-content">
                                                <div className="course-meta">
                                                    <div className="course-lesson">
                                                        <FaClock /> {course.lessons || "8-Weeks"}
                                                    </div>
                                                    <div className="course-price">
                                                        <span className="price-now">₹{discountedPrice}</span>
                                                        <span className="price-was">₹{originalPrice}</span>
                                                    </div>
                                                </div>

                                                <h3 className="course-title">{course.title}</h3>

                                                <p className="course-desc">
                                                    {course.description?.length > 120
                                                        ? course.description.slice(0, 120) + "..."
                                                        : course.description || "Master the skills needed to land your dream job with this comprehensive training program."}
                                                </p>

                                                <div className="card-footers">
                                                    <div className="course-link">
                                                        Explore Curriculum
                                                        <FaArrowRight className="arrow-icon" />
                                                    </div>
                                                </div>
                                            </div>
                                        </Link>
                                    </motion.div>
                                );
                            })}
                        </motion.div>
                    )}
                </div>
            </div>
            <Footer />
        </>
    );
}


