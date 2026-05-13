'use client';
import React, { useState, useEffect } from "react";
import Header from "../Header/Header";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FaPlus, FaTrash, FaSave, FaImage, FaLayerGroup, FaEdit, FaTimes, FaListUl, FaExternalLinkAlt } from "react-icons/fa";
import { toast } from "react-toastify";
import { App } from "antd";
import { motion } from "framer-motion";
import logo from "../images/careerfastlogofinal.png";
import { getImageUrl } from "../utils/getImageUrl";
import "../css/PostCourses.css";

const INITIAL_FORM_STATE = {
    title: "",
    slug: "",
    category: "",
    description: "",
    link: "",
    imageBase64: "",
    content: {
        hero: {
            subtitle: "",
            highlights: [
                { text: "Learn the concepts", subtext: "Enough to start building" }
            ],
            prices: {
                original: "3999",
                discounted: "3499",
                expiry: "4th May",
                benefits: ["Placement Assistance", "8-week intense training", "Certificate of Training", "Hands-on Projects"]
            }
        },
        benefits: {
            title: "Why this launchpad?",
            subtitle: "Everything you need to go from a beginner to a job-ready professional.",
            items: [
                { title: "Learn the concepts", desc: "Master industry-standard tools", icon: "FaLaptopCode" }
            ]
        },
        curriculum: [
            { title: "Module 1", content: "Details about module 1" }
        ],
        projects: [
            { title: "Project 1", desc: "Description", icon: "🏠" }
        ],
        practice: {
            title: "Practice Interviews",
            subtitle: "Use AI tools to prepare and improve",
            features: [
                "Role & resume-customized questions",
                "Personalised feedback",
                "Ideal answers"
            ]
        },
        workflow: {
            title: "3x your chances of getting selected",
            subtitle: "Our automated workflow ensures you stand out.",
            steps: [
                { title: "AI Resume Builder", desc: "Create an ATS-friendly resume", tag: "Step 1: Preparation", icon: "FaFileAlt" },
                { title: "Priority Alerts", desc: "Instant WhatsApp notifications", tag: "Step 2: Discovery", icon: "FaWhatsapp" },
                { title: "Smart Feedback", desc: "Get actionable AI-driven feedback", tag: "Step 3: Optimization", icon: "FaRocket" }
            ]
        },
        comparison: {
            title: "What changes after this program?",
            subtitle: "You don't just learn, you become ready to apply.",
            before: ["No idea where to start", "No projects to show", "Empty or basic resume", "No interview practice", "Applying blindly", "Low confidence"],
            after: ["Clear roadmap to follow", "3-5 real projects in your portfolio", "Resume built with AI tools", "Mock interviews with feedback", "Better visibility on CareerFast", "Ready to apply with confidence"]
        },
        faqs: [
            { q: "Is this for beginners?", a: "Yes." }
        ],
        reviews: [
            { name: "John Doe", role: "Placed at Google", text: "Great course!", img: "https://randomuser.me/api/portraits/men/1.jpg" }
        ],
        certification: {
            title: "Professional Certification",
            description: "Boost your resume with a verified certificate from CareerFast. Showcase your skills to top employers and gain a competitive edge in the job market.",
            features: [
                "Shareable on LinkedIn & Resumes",
                "Verified Credential ID",
                "Recognized by Top Tech Companies"
            ],
            certificateImage: ""
        },
        howItWorks: {
            title: "How it works?",
            subtitle: "A simple 4-step process to launch your career.",
            steps: [
                { icon: "FaLaptopCode", title: "Learn Concepts", desc: "Learn from industry experts through structured video tutorials and live masterclasses." },
                { icon: "FaRocket", title: "Build Projects", desc: "Apply your learning by building real-world projects and assignments." },
                { icon: "FaCertificate", title: "Get Certified", desc: "Clear the final exam to get your verified certificate and showcase your skills." },
                { icon: "FaBriefcase", title: "Get Placed", desc: "Get access to top internships and jobs with profile boost and placement support." }
            ]
        }
    }
};

export default function PostCourses() {
    const { modal } = App.useApp();
    const router = useRouter();
    const [courses, setCourses] = useState([]);
    const [formMode, setFormMode] = useState("list"); // "list", "create", "edit"
    const [currentCourseId, setCurrentCourseId] = useState(null);
    const [courseData, setCourseData] = useState(INITIAL_FORM_STATE);
    const [loading, setLoading] = useState(false);

    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

    useEffect(() => {
        // Protection: Only admin (role_id 1) can access this page
        const stored = localStorage.getItem("loginDetails");
        if (stored) {
            try {
                const loginDetails = JSON.parse(stored);
                // Allow both Admins (1) and Recruiters (3)
                if (loginDetails.role_id !== 1 && loginDetails.role_id !== 3) {
                    toast.error("Access denied. Authorized personnel only.");
                    router.push("/");
                }
            } catch (err) {
                toast.error("Please Login to Post Course");
                setTimeout(() => {
                    router.push(`/login`);
                }, 200);
            }
        } else {
            toast.error("Please Login to Post Course");
            setTimeout(() => {
                router.push(`/login`);
            }, 200);
        }

        fetchCourses();
    }, [router]);

    const fetchCourses = async () => {
        setLoading(true);
        try {
            const response = await fetch(`${API_URL}/api/courses`);
            if (response.ok) {
                const data = await response.json();
                setCourses(data);
            }
        } catch (err) {
            console.error("Error fetching courses:", err);
        } finally {
            setTimeout(() => {
                setLoading(false);
            }, 800);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setCourseData(prev => {
            const newState = { ...prev, [name]: value };
            // Auto-generate slug from title if slug is currently empty or was just auto-generated
            if (name === "title" && (!prev.slug || prev.slug === prev.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''))) {
                newState.slug = value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
            }
            return newState;
        });
    };

    const handleHeroChange = (e) => {
        const { name, value } = e.target;
        setCourseData(prev => ({
            ...prev,
            content: {
                ...prev.content,
                hero: { ...prev.content.hero, [name]: value }
            }
        }));
    };

    const handlePriceChange = (e) => {
        const { name, value } = e.target;
        setCourseData(prev => ({
            ...prev,
            content: {
                ...prev.content,
                hero: {
                    ...prev.content.hero,
                    prices: { ...prev.content.hero.prices, [name]: value }
                }
            }
        }));
    };

    // Dynamic list handlers
    const addListItem = (section, item) => {
        setCourseData(prev => ({
            ...prev,
            content: {
                ...prev.content,
                [section]: [...prev.content[section], item]
            }
        }));
    };

    const removeListItem = (section, index) => {
        setCourseData(prev => ({
            ...prev,
            content: {
                ...prev.content,
                [section]: prev.content[section].filter((_, i) => i !== index)
            }
        }));
    };

    const updateListItem = (section, index, field, value) => {
        setCourseData(prev => {
            const newList = [...prev.content[section]];
            newList[index] = { ...newList[index], [field]: value };
            return {
                ...prev,
                content: { ...prev.content, [section]: newList }
            };
        });
    };

    const handleBenefitChange = (e) => {
        const { name, value } = e.target;
        setCourseData(prev => ({
            ...prev,
            content: {
                ...prev.content,
                benefits: { ...prev.content.benefits, [name]: value }
            }
        }));
    };

    const updateBenefitItem = (index, field, value) => {
        setCourseData(prev => {
            const newItems = [...prev.content.benefits.items];
            newItems[index] = { ...newItems[index], [field]: value };
            return {
                ...prev,
                content: {
                    ...prev.content,
                    benefits: { ...prev.content.benefits, items: newItems }
                }
            };
        });
    };

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setCourseData(prev => ({ ...prev, imageBase64: reader.result }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const url = formMode === "edit" ? `${API_URL}/api/courses/${currentCourseId}` : `${API_URL}/api/courses`;
        const method = formMode === "edit" ? "PUT" : "POST";

        try {
            const response = await fetch(url, {
                method: method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(courseData)
            });

            const data = await response.json();
            if (response.ok) {
                toast.success(`Course ${formMode === "edit" ? "updated" : "created"} successfully!`);
                fetchCourses();
                setTimeout(() => setFormMode("list"), 1500);
            } else {
                toast.error(data.error || "Failed to save course");
            }
        } catch (err) {
            toast.error("Connection error");
        } finally {
            setTimeout(() => {
                setLoading(false);
            }, 800);
        }
    };

    const handleEdit = (course) => {
        setCourseData({
            ...course,
            imageBase64: course.image, // Map DB 'image' to form 'imageBase64'
            content: course.content || INITIAL_FORM_STATE.content
        });
        setCurrentCourseId(course.id);
        setFormMode("edit");
    };

    const handleDelete = (id) => {
        modal.confirm({
            title: "Delete Course",
            content: "Are you sure you want to delete this course? This action cannot be undone.",
            okText: "Yes, Delete",
            okType: "danger",
            cancelText: "No, Keep it",
            centered: true,
            onOk: async () => {
                try {
                    const response = await fetch(`${API_URL}/api/courses/${id}`, { method: "DELETE" });
                    if (response.ok) {
                        toast.success("Course deleted successfully");
                        fetchCourses();
                    } else {
                        toast.error("Failed to delete course");
                    }
                } catch (err) {
                    toast.error("Connection error");
                    console.error("Error deleting course:", err);
                }
            }
        });
    };

    const resetForm = () => {
        setCourseData(INITIAL_FORM_STATE);
        setFormMode("create");
    };

    return (
        <div className="post-courses-page">
            {loading && (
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
            )}
            <Header />
            <div className="cms-container">
                <div className="cms-header">
                    <h1><FaLayerGroup /> Course Management</h1>
                    <p>{formMode === "list" ? "Manage your course offerings" : "Build your premium course page"}</p>
                </div>

                {formMode === "list" ? (
                    <div className="courses-list-view">
                        <div className="list-actions">
                            <button className="add-new-btn" onClick={resetForm}>
                                <FaPlus /> Add New Course
                            </button>
                        </div>
                        <div className="courses-grid">
                            {courses.length > 0 ? courses.map(course => (
                                <div key={course.id} className="course-admin-card">
                                    <Link href={`/courses/${course.slug}`} className="course-card-link">
                                        <div className="course-card-img">
                                            <img src={course.image || "https://via.placeholder.com/300x150?text=No+Image"} alt={course.title} />
                                        </div>
                                    </Link>
                                    <div className="course-card-info">
                                        <Link href={`/courses/${course.slug}`} className="course-card-title-link">
                                            <h3>{course.title}</h3>
                                        </Link>
                                        <span className="course-card-slug">/{course.slug}</span>
                                        <div className="course-card-btns">
                                            <button className="btn-edit" onClick={() => handleEdit(course)}><FaEdit /> Edit</button>
                                            <button className="btn-delete" onClick={() => handleDelete(course.id)}><FaTrash /> Delete</button>
                                            <Link href={`/courses/${course.slug}`} className="btn-view">
                                                <FaExternalLinkAlt /> View
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            )) : (
                                <div className="no-courses">No courses found. Add your first course!</div>
                            )}
                        </div>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="cms-form">
                        <div className="form-sticky-header">
                            <button type="button" className="back-btn" onClick={() => setFormMode("list")}>
                                <FaTimes /> Cancel
                            </button>
                            <h2>{formMode === "create" ? "New Course" : "Edit Course"}</h2>
                            <button type="submit" className="save-btn-small" disabled={loading}>
                                <FaSave /> {loading ? "..." : "Save"}
                            </button>
                        </div>

                        {/* General Information */}
                        <div className="cms-section-card">
                            <h3>General Information</h3>
                            <div className="form-grid">
                                <div className="form-group">
                                    <label>Course Title</label>
                                    <input name="title" value={courseData.title} onChange={handleInputChange} placeholder="e.g. Full Stack Web Development" required />
                                </div>
                                <div className="form-group">
                                    <label>Slug (URL)</label>
                                    <input name="slug" value={courseData.slug} onChange={handleInputChange} placeholder="e.g. web-dev-launchpad" required />
                                </div>
                                <div className="form-group">
                                    <label>Category</label>
                                    <input name="category" value={courseData.category} onChange={handleInputChange} placeholder="e.g. Development" />
                                </div>
                                <div className="form-group">
                                    <label>External Link</label>
                                    <input name="link" value={courseData.link} onChange={handleInputChange} placeholder="e.g. /enroll/web-dev" />
                                </div>
                            </div>
                            <div className="form-group full-width">
                                <label>Short Description (SEO)</label>
                                <textarea name="description" value={courseData.description} onChange={handleInputChange} rows="3"></textarea>
                            </div>
                            <div className="form-group">
                                <label>Featured Image</label>
                                <div className="image-upload-wrapper">
                                    <input type="file" onChange={handleImageUpload} accept="image/*" id="img-upload" hidden />
                                    <label htmlFor="img-upload" className="upload-btn">
                                        <FaImage /> {courseData.imageBase64 ? "Change Image" : "Upload Image"}
                                    </label>
                                    {courseData.imageBase64 && <img src={courseData.imageBase64} alt="Preview" className="img-preview" />}
                                </div>
                            </div>
                        </div>

                        {/* Hero Section CMS */}
                        <div className="cms-section-card">
                            <h3>Hero Section</h3>
                            <div className="form-group full-width">
                                <label>Hero Subtitle</label>
                                <input name="subtitle" value={courseData.content.hero.subtitle} onChange={handleHeroChange} placeholder="Catchy subtitle..." />
                            </div>
                            <div className="form-grid">
                                <div className="form-group">
                                    <label>Original Price</label>
                                    <input name="original" value={courseData.content.hero.prices.original} onChange={handlePriceChange} />
                                </div>
                                <div className="form-group">
                                    <label>Discounted Price</label>
                                    <input name="discounted" value={courseData.content.hero.prices.discounted} onChange={handlePriceChange} />
                                </div>
                                <div className="form-group">
                                    <label>Offer Expiry</label>
                                    <input name="expiry" value={courseData.content.hero.prices.expiry} onChange={handlePriceChange} />
                                </div>
                            </div>

                            <div className="dynamic-list">
                                <label>Hero Highlights</label>
                                {courseData.content.hero.highlights.map((h, i) => (
                                    <div key={i} className="list-item-row">
                                        <input placeholder="Title" value={h.text} onChange={(e) => {
                                            const newH = [...courseData.content.hero.highlights];
                                            newH[i].text = e.target.value;
                                            setCourseData(prev => ({ ...prev, content: { ...prev.content, hero: { ...prev.content.hero, highlights: newH } } }));
                                        }} />
                                        <input placeholder="Subtext" value={h.subtext} onChange={(e) => {
                                            const newH = [...courseData.content.hero.highlights];
                                            newH[i].subtext = e.target.value;
                                            setCourseData(prev => ({ ...prev, content: { ...prev.content, hero: { ...prev.content.hero, highlights: newH } } }));
                                        }} />
                                        <button type="button" onClick={() => {
                                            const newH = courseData.content.hero.highlights.filter((_, idx) => idx !== i);
                                            setCourseData(prev => ({ ...prev, content: { ...prev.content, hero: { ...prev.content.hero, highlights: newH } } }));
                                        }} className="delete-btn"><FaTrash /></button>
                                    </div>
                                ))}
                                <button type="button" onClick={() => {
                                    setCourseData(prev => ({
                                        ...prev,
                                        content: {
                                            ...prev.content,
                                            hero: {
                                                ...prev.content.hero,
                                                highlights: [...prev.content.hero.highlights, { text: "", subtext: "" }]
                                            }
                                        }
                                    }));
                                }} className="add-btn"><FaPlus /> Add Highlight</button>
                            </div>

                            <div className="dynamic-list" style={{ marginTop: '20px' }}>
                                <label>Pricing Card Benefits</label>
                                {(courseData.content.hero.prices.benefits || []).map((b, i) => (
                                    <div key={i} className="list-item-row">
                                        <input placeholder="Benefit (e.g. Placement Assistance)" value={b} onChange={(e) => {
                                            const newB = [...courseData.content.hero.prices.benefits];
                                            newB[i] = e.target.value;
                                            setCourseData(prev => ({ ...prev, content: { ...prev.content, hero: { ...prev.content.hero, prices: { ...prev.content.hero.prices, benefits: newB } } } }));
                                        }} />
                                        <button type="button" onClick={() => {
                                            const newB = courseData.content.hero.prices.benefits.filter((_, idx) => idx !== i);
                                            setCourseData(prev => ({ ...prev, content: { ...prev.content, hero: { ...prev.content.hero, prices: { ...prev.content.hero.prices, benefits: newB } } } }));
                                        }} className="delete-btn"><FaTrash /></button>
                                    </div>
                                ))}
                                <button type="button" onClick={() => {
                                    setCourseData(prev => ({
                                        ...prev,
                                        content: {
                                            ...prev.content,
                                            hero: {
                                                ...prev.content.hero,
                                                prices: {
                                                    ...prev.content.hero.prices,
                                                    benefits: [...(prev.content.hero.prices.benefits || []), ""]
                                                }
                                            }
                                        }
                                    }));
                                }} className="add-btn"><FaPlus /> Add Pricing Benefit</button>
                            </div>
                        </div>

                        {/* Benefits CMS */}
                        <div className="cms-section-card">
                            <h3>Core Benefits (Why this launchpad?)</h3>
                            <div className="form-group full-width">
                                <label>Section Title</label>
                                <input name="title" value={courseData.content.benefits.title} onChange={handleBenefitChange} placeholder="e.g. Why this launchpad?" />
                            </div>
                            <div className="form-group full-width">
                                <label>Section Subtitle</label>
                                <textarea name="subtitle" value={courseData.content.benefits.subtitle} onChange={handleBenefitChange} rows="2" placeholder="e.g. Everything you need to go from a beginner..." />
                            </div>
                            <div className="dynamic-list">
                                <label>Benefit Cards</label>
                                {courseData.content.benefits.items.map((item, i) => (
                                    <div key={i} className="list-item-block">
                                        <div className="block-header">
                                            <span>Benefit {i + 1}</span>
                                            <button type="button" onClick={() => {
                                                const newItems = courseData.content.benefits.items.filter((_, idx) => idx !== i);
                                                setCourseData(prev => ({ ...prev, content: { ...prev.content, benefits: { ...prev.content.benefits, items: newItems } } }));
                                            }} className="delete-btn"><FaTrash /></button>
                                        </div>
                                        <div className="form-grid">
                                            <input placeholder="Benefit Title" value={item.title} onChange={(e) => updateBenefitItem(i, "title", e.target.value)} />
                                            <input placeholder="Icon (FaIconName)" value={item.icon} onChange={(e) => updateBenefitItem(i, "icon", e.target.value)} />
                                        </div>
                                        <input placeholder="Short Description" value={item.desc} onChange={(e) => updateBenefitItem(i, "desc", e.target.value)} />
                                    </div>
                                ))}
                                <button type="button" onClick={() => {
                                    setCourseData(prev => ({
                                        ...prev,
                                        content: {
                                            ...prev.content,
                                            benefits: {
                                                ...prev.content.benefits,
                                                items: [...prev.content.benefits.items, { title: "", desc: "", icon: "FaLaptopCode" }]
                                            }
                                        }
                                    }));
                                }} className="add-btn"><FaPlus /> Add Benefit</button>
                            </div>
                        </div>

                        {/* Curriculum CMS */}
                        <div className="cms-section-card">
                            <h3>Curriculum / Modules</h3>
                            <div className="dynamic-list">
                                {courseData.content.curriculum.map((m, i) => (
                                    <div key={i} className="list-item-block">
                                        <div className="block-header">
                                            <span>Module {i + 1}</span>
                                            <button type="button" onClick={() => removeListItem("curriculum", i)} className="delete-btn"><FaTrash /></button>
                                        </div>
                                        <input placeholder="Module Title" value={m.title} onChange={(e) => updateListItem("curriculum", i, "title", e.target.value)} />
                                        <textarea placeholder="Module Content" value={m.content} onChange={(e) => updateListItem("curriculum", i, "content", e.target.value)} rows="2"></textarea>
                                    </div>
                                ))}
                                <button type="button" onClick={() => addListItem("curriculum", { title: "", content: "" })} className="add-btn"><FaPlus /> Add Module</button>
                            </div>
                        </div>

                        {/* Projects CMS */}
                        <div className="cms-section-card">
                            <h3>Projects</h3>
                            <div className="dynamic-list">
                                {courseData.content.projects.map((p, i) => (
                                    <div key={i} className="list-item-block">
                                        <div className="block-header">
                                            <span>Project {i + 1}</span>
                                            <button type="button" onClick={() => removeListItem("projects", i)} className="delete-btn"><FaTrash /></button>
                                        </div>
                                        <div className="form-grid">
                                            <input placeholder="Project Title" value={p.title} onChange={(e) => updateListItem("projects", i, "title", e.target.value)} />
                                            <input placeholder="Icon (Emoji)" value={p.icon} onChange={(e) => updateListItem("projects", i, "icon", e.target.value)} />
                                        </div>
                                        <textarea placeholder="Project Description" value={p.desc} onChange={(e) => updateListItem("projects", i, "desc", e.target.value)} rows="2"></textarea>
                                    </div>
                                ))}
                                <button type="button" onClick={() => addListItem("projects", { title: "", desc: "", icon: "🚀" })} className="add-btn"><FaPlus /> Add Project</button>
                            </div>
                        </div>

                        {/* How it works CMS */}
                        <div className="cms-section-card">
                            <h3>How it works?</h3>
                            <div className="form-group">
                                <label>Section Title</label>
                                <input value={courseData.content.howItWorks?.title} onChange={(e) => setCourseData(prev => ({ ...prev, content: { ...prev.content, howItWorks: { ...prev.content.howItWorks, title: e.target.value } } }))} />
                            </div>
                            <div className="form-group">
                                <label>Section Subtitle</label>
                                <input value={courseData.content.howItWorks?.subtitle} onChange={(e) => setCourseData(prev => ({ ...prev, content: { ...prev.content, howItWorks: { ...prev.content.howItWorks, subtitle: e.target.value } } }))} />
                            </div>
                            <div className="dynamic-list">
                                <label>Steps (Usually 4 steps)</label>
                                {(courseData.content.howItWorks?.steps || []).map((s, i) => (
                                    <div key={i} className="list-item-block">
                                        <div className="block-header">
                                            <span>Step {i + 1}</span>
                                            <button type="button" onClick={() => {
                                                const newSteps = courseData.content.howItWorks.steps.filter((_, idx) => idx !== i);
                                                setCourseData(prev => ({ ...prev, content: { ...prev.content, howItWorks: { ...prev.content.howItWorks, steps: newSteps } } }));
                                            }} className="delete-btn"><FaTrash /></button>
                                        </div>
                                        <div className="form-grid">
                                            <input placeholder="Title" value={s.title} onChange={(e) => {
                                                const newSteps = [...courseData.content.howItWorks.steps];
                                                newSteps[i].title = e.target.value;
                                                setCourseData(prev => ({ ...prev, content: { ...prev.content, howItWorks: { ...prev.content.howItWorks, steps: newSteps } } }));
                                            }} />
                                            <input placeholder="Icon (FaIconName)" value={s.icon} onChange={(e) => {
                                                const newSteps = [...courseData.content.howItWorks.steps];
                                                newSteps[i].icon = e.target.value;
                                                setCourseData(prev => ({ ...prev, content: { ...prev.content, howItWorks: { ...prev.content.howItWorks, steps: newSteps } } }));
                                            }} />
                                        </div>
                                        <textarea placeholder="Description" value={s.desc} onChange={(e) => {
                                            const newSteps = [...courseData.content.howItWorks.steps];
                                            newSteps[i].desc = e.target.value;
                                            setCourseData(prev => ({ ...prev, content: { ...prev.content, howItWorks: { ...prev.content.howItWorks, steps: newSteps } } }));
                                        }} rows="2"></textarea>
                                    </div>
                                ))}
                                <button type="button" onClick={() => {
                                    setCourseData(prev => ({
                                        ...prev,
                                        content: {
                                            ...prev.content,
                                            howItWorks: {
                                                ...prev.content.howItWorks,
                                                steps: [...(prev.content.howItWorks?.steps || []), { title: "", desc: "", icon: "FaRocket" }]
                                            }
                                        }
                                    }));
                                }} className="add-btn"><FaPlus /> Add Step</button>
                            </div>
                        </div>

                        {/* Practice CMS */}
                        <div className="cms-section-card">
                            <h3>Practice Interviews</h3>
                            <div className="form-group">
                                <label>Title</label>
                                <input value={courseData.content.practice?.title} onChange={(e) => setCourseData(prev => ({ ...prev, content: { ...prev.content, practice: { ...prev.content.practice, title: e.target.value } } }))} />
                            </div>
                            <div className="form-group">
                                <label>Subtitle</label>
                                <input value={courseData.content.practice?.subtitle} onChange={(e) => setCourseData(prev => ({ ...prev, content: { ...prev.content, practice: { ...prev.content.practice, subtitle: e.target.value } } }))} />
                            </div>
                            <div className="dynamic-list">
                                <label>Features</label>
                                {courseData.content.practice?.features.map((f, i) => (
                                    <div key={i} className="list-item-row">
                                        <input value={f} onChange={(e) => {
                                            const newF = [...courseData.content.practice.features];
                                            newF[i] = e.target.value;
                                            setCourseData(prev => ({ ...prev, content: { ...prev.content, practice: { ...prev.content.practice, features: newF } } }));
                                        }} />
                                        <button type="button" onClick={() => {
                                            const newF = courseData.content.practice.features.filter((_, idx) => idx !== i);
                                            setCourseData(prev => ({ ...prev, content: { ...prev.content, practice: { ...prev.content.practice, features: newF } } }));
                                        }} className="delete-btn"><FaTrash /></button>
                                    </div>
                                ))}
                                <button type="button" onClick={() => setCourseData(prev => ({ ...prev, content: { ...prev.content, practice: { ...prev.content.practice, features: [...prev.content.practice.features, ""] } } }))} className="add-btn"><FaPlus /> Add Feature</button>
                            </div>
                        </div>

                        {/* Workflow CMS */}
                        <div className="cms-section-card">
                            <h3>Selection Workflow</h3>
                            <div className="form-group">
                                <label>Title</label>
                                <input value={courseData.content.workflow?.title} onChange={(e) => setCourseData(prev => ({ ...prev, content: { ...prev.content, workflow: { ...prev.content.workflow, title: e.target.value } } }))} />
                            </div>
                            <div className="dynamic-list">
                                {courseData.content.workflow?.steps.map((s, i) => (
                                    <div key={i} className="list-item-block">
                                        <div className="form-grid">
                                            <input placeholder="Title" value={s.title} onChange={(e) => {
                                                const newS = [...courseData.content.workflow.steps];
                                                newS[i].title = e.target.value;
                                                setCourseData(prev => ({ ...prev, content: { ...prev.content, workflow: { ...prev.content.workflow, steps: newS } } }));
                                            }} />
                                            <input placeholder="Icon (FaIconName)" value={s.icon} onChange={(e) => {
                                                const newS = [...courseData.content.workflow.steps];
                                                newS[i].icon = e.target.value;
                                                setCourseData(prev => ({ ...prev, content: { ...prev.content, workflow: { ...prev.content.workflow, steps: newS } } }));
                                            }} />
                                        </div>
                                        <input placeholder="Tag" value={s.tag} onChange={(e) => {
                                            const newS = [...courseData.content.workflow.steps];
                                            newS[i].tag = e.target.value;
                                            setCourseData(prev => ({ ...prev, content: { ...prev.content, workflow: { ...prev.content.workflow, steps: newS } } }));
                                        }} />
                                        <textarea placeholder="Description" value={s.desc} onChange={(e) => {
                                            const newS = [...courseData.content.workflow.steps];
                                            newS[i].desc = e.target.value;
                                            setCourseData(prev => ({ ...prev, content: { ...prev.content, workflow: { ...prev.content.workflow, steps: newS } } }));
                                        }} rows="2"></textarea>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Comparison CMS */}
                        <div className="cms-section-card">
                            <h3>Comparison Section (Before vs After)</h3>
                            <div className="form-grid">
                                <div className="dynamic-list">
                                    <label>Before Joining</label>
                                    {courseData.content.comparison?.before.map((b, i) => (
                                        <div key={i} className="list-item-row">
                                            <input value={b} onChange={(e) => {
                                                const newB = [...courseData.content.comparison.before];
                                                newB[i] = e.target.value;
                                                setCourseData(prev => ({ ...prev, content: { ...prev.content, comparison: { ...prev.content.comparison, before: newB } } }));
                                            }} />
                                        </div>
                                    ))}
                                </div>
                                <div className="dynamic-list">
                                    <label>After Completing</label>
                                    {courseData.content.comparison?.after.map((a, i) => (
                                        <div key={i} className="list-item-row">
                                            <input value={a} onChange={(e) => {
                                                const newA = [...courseData.content.comparison.after];
                                                newA[i] = e.target.value;
                                                setCourseData(prev => ({ ...prev, content: { ...prev.content, comparison: { ...prev.content.comparison, after: newA } } }));
                                            }} />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Certification CMS */}
                        <div className="cms-section-card">
                            <h3>Certification Section</h3>
                            <div className="cms-grid-2">
                                <div className="cms-col-left">
                                    <div className="form-group">
                                        <label>Section Title</label>
                                        <input value={courseData.content.certification?.title} onChange={(e) => setCourseData(prev => ({ ...prev, content: { ...prev.content, certification: { ...(prev.content.certification || {}), title: e.target.value } } }))} placeholder="Professional Certification" />
                                    </div>
                                    <div className="form-group">
                                        <label>Section Description</label>
                                        <textarea value={courseData.content.certification?.description} onChange={(e) => setCourseData(prev => ({ ...prev, content: { ...prev.content, certification: { ...(prev.content.certification || {}), description: e.target.value } } }))} rows="3" placeholder="Describe the certification benefits..."></textarea>
                                    </div>
                                    <div className="dynamic-list">
                                        <label>Key Points / Features</label>
                                        {(courseData.content.certification?.features || []).map((f, i) => (
                                            <div key={i} className="list-item-row">
                                                <input value={f} onChange={(e) => {
                                                    const newF = [...(courseData.content.certification?.features || [])];
                                                    newF[i] = e.target.value;
                                                    setCourseData(prev => ({ ...prev, content: { ...prev.content, certification: { ...(prev.content.certification || {}), features: newF } } }));
                                                }} />
                                                <button type="button" onClick={() => {
                                                    const newF = (courseData.content.certification?.features || []).filter((_, idx) => idx !== i);
                                                    setCourseData(prev => ({ ...prev, content: { ...prev.content, certification: { ...(prev.content.certification || {}), features: newF } } }));
                                                }} className="delete-btn"><FaTrash /></button>
                                            </div>
                                        ))}
                                        <button type="button" onClick={() => setCourseData(prev => ({ ...prev, content: { ...prev.content, certification: { ...(prev.content.certification || {}), features: [...(prev.content.certification?.features || []), ""] } } }))} className="add-btn"><FaPlus /> Add Key Point</button>
                                    </div>
                                </div>

                                <div className="cms-col-right">
                                    <div className="form-group">
                                        <label>Certificate Design (Mockup Image)</label>
                                        <div className="image-upload-box">
                                            {courseData.content.certification?.certificateImage ? (
                                                <div className="image-preview-container">
                                                    <img src={courseData.content.certification.certificateImage} alt="Certificate" />
                                                    <button type="button" onClick={() => setCourseData(prev => ({ ...prev, content: { ...prev.content, certification: { ...(prev.content.certification || {}), certificateImage: "" } } }))} className="remove-image-btn"><FaTimes /></button>
                                                </div>
                                            ) : (
                                                <label className="upload-placeholder">
                                                    <FaImage />
                                                    <span>Click to upload certificate mockup</span>
                                                    <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '5px' }}>Optimal size: 800x600px</p>
                                                    <input type="file" accept="image/*" hidden onChange={(e) => {
                                                        const file = e.target.files[0];
                                                        if (file) {
                                                            const reader = new FileReader();
                                                            reader.onloadend = () => {
                                                                setCourseData(prev => ({ ...prev, content: { ...prev.content, certification: { ...(prev.content.certification || {}), certificateImage: reader.result } } }));
                                                            };
                                                            reader.readAsDataURL(file);
                                                        }
                                                    }} />
                                                </label>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* FAQ CMS */}
                        <div className="cms-section-card">
                            <h3>FAQs</h3>
                            <div className="dynamic-list">
                                {courseData.content.faqs.map((f, i) => (
                                    <div key={i} className="list-item-block">
                                        <input placeholder="Question" value={f.q} onChange={(e) => updateListItem("faqs", i, "q", e.target.value)} />
                                        <textarea placeholder="Answer" value={f.a} onChange={(e) => updateListItem("faqs", i, "a", e.target.value)} rows="2"></textarea>
                                        <button type="button" onClick={() => removeListItem("faqs", i)} className="delete-btn"><FaTrash /></button>
                                    </div>
                                ))}
                                <button type="button" onClick={() => addListItem("faqs", { q: "", a: "" })} className="add-btn"><FaPlus /> Add FAQ</button>
                            </div>
                        </div>

                        {/* Reviews CMS */}
                        <div className="cms-section-card">
                            <h3>Success Stories</h3>
                            <div className="dynamic-list">
                                {courseData.content.reviews.map((r, i) => (
                                    <div key={i} className="list-item-block">
                                        <div className="form-grid">
                                            <input placeholder="Name" value={r.name} onChange={(e) => updateListItem("reviews", i, "name", e.target.value)} />
                                            <input placeholder="Role/Company" value={r.role} onChange={(e) => updateListItem("reviews", i, "role", e.target.value)} />
                                        </div>
                                        <input placeholder="Image URL" value={r.img} onChange={(e) => updateListItem("reviews", i, "img", e.target.value)} />
                                        <textarea placeholder="Review Text" value={r.text} onChange={(e) => updateListItem("reviews", i, "text", e.target.value)} rows="2"></textarea>
                                        <button type="button" onClick={() => removeListItem("reviews", i)} className="delete-btn"><FaTrash /></button>
                                    </div>
                                ))}
                                <button type="button" onClick={() => addListItem("reviews", { name: "", role: "", text: "", img: "" })} className="add-btn"><FaPlus /> Add Review</button>
                            </div>
                        </div>

                        <div className="cms-footer-actions">
                            <button type="submit" className="save-btn" disabled={loading}>
                                <FaSave /> {loading ? "Saving..." : "Save Course Content"}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}
