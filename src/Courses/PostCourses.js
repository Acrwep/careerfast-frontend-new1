'use client';
import React, { useState, useEffect } from "react";
import Header from "../Header/Header";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FaPlus, FaTrash, FaSave, FaImage, FaLayerGroup, FaEdit, FaTimes, FaExternalLinkAlt } from "react-icons/fa";
import { toast } from "react-toastify";
import { App } from "antd";
import { compressImage } from "../utils/imageCompressor";
import "../css/PostCourses.css";
import Loader from "../Components/Loader";

const INITIAL_FORM_STATE = {
    title: "",
    slug: "",
    category: "",
    description: "",
    enrollmentCount: "128,343",
    imageBase64: "",
    content: {
        duration: "8 weeks online course, 1 hour/day",
        hero: {
            highlights: [
                { text: "Build modern websites from scratch", subtext: "using the latest AI tools" }
            ],
            prices: {
                original: "2999",
                discounted: "999",
                expiry: "21st May"
            }
        },
        skills: [
            "Cloud Architecture", "Virtualization & Containers", "Cloud Security", "Cloud Storage",
            "Infrastructure as Code", "DevOps Automation", "Serverless Computing", "Cloud Monitoring"
        ],
        tools: [
            "Amazon Web Services", "IBM Cloud", "Google Cloud Platform", "Microsoft Azure", "Terraform", "CloudZero",
            "DigitalOcean", "Alibaba Cloud", "Ansible", "Chef", "Kubernetes", "VMware"
        ],
        curriculum: [
            { title: "Introduction to Cloud Computing", content: "Basics of cloud architecture..." }
        ],
        careerSection: {
            title: "Career Opportunities & Salary",
            description: "The Cloud Computing Certification Course Program covers cloud platforms, architecture, and security with hands-on training. Gain real-world experience through industry projects and a Cloud Computing Internship, enhancing your skills in deployment, automation, and cost optimization. With 100% Cloud Computing Placement support and flexible Cloud Computing course fees, explore top career opportunities in leading IT firms.",
            roles: [
                {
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
                }
            ]
        },
        certificationQs: [
            { q: "Question 1", a: "Answer 1" },
            { q: "Question 2", a: "Answer 2" },
            { q: "Question 3", a: "Answer 3" },
            { q: "Question 4", a: "Answer 4" },
            { q: "Question 5", a: "Answer 5" }
        ]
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

    const handleContentChange = (e) => {
        const { name, value } = e.target;
        setCourseData(prev => ({
            ...prev,
            content: {
                ...prev.content,
                [name]: value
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

    const addListItem = (section, item) => {
        setCourseData(prev => ({
            ...prev,
            content: {
                ...prev.content,
                [section]: [...(prev.content[section] || []), item]
            }
        }));
    };

    const removeListItem = (section, index) => {
        setCourseData(prev => ({
            ...prev,
            content: {
                ...prev.content,
                [section]: (prev.content[section] || []).filter((_, i) => i !== index)
            }
        }));
    };

    const updateListItem = (section, index, field, value) => {
        setCourseData(prev => {
            const newList = [...(prev.content[section] || [])];
            if (newList[index]) {
                newList[index] = { ...newList[index], [field]: value };
            }
            return {
                ...prev,
                content: { ...prev.content, [section]: newList }
            };
        });
    };

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (file) {
            try {
                const compressed = await compressImage(file, 150);
                setCourseData(prev => ({ ...prev, imageBase64: compressed }));
            } catch (err) {
                console.error("Error compressing image:", err);
                toast.error("Failed to compress image");
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const url = formMode === "edit" ? `${API_URL}/api/courses/${currentCourseId}` : `${API_URL}/api/courses`;
        const method = formMode === "edit" ? "PUT" : "POST";

        const payload = JSON.parse(JSON.stringify(courseData));
        if (typeof payload.content?.skills === 'string') {
            payload.content.skills = payload.content.skills.split(",").map(s => s.trim()).filter(Boolean);
        }
        if (typeof payload.content?.tools === 'string') {
            payload.content.tools = payload.content.tools.split(",").map(s => s.trim()).filter(Boolean);
        }

        try {
            const response = await fetch(url, {
                method: method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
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
            {loading && <Loader />}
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
                                    <label>Enrollment Count</label>
                                    <input name="enrollmentCount" value={courseData.enrollmentCount || ""} onChange={handleInputChange} placeholder="e.g. 128,343" />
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

                        {/* Hero / Pricing Section CMS */}
                        <div className="cms-section-card">
                            <h3>Pricing & Hero Data</h3>
                            <div className="form-group full-width">
                                <label>Course Duration / Mode</label>
                                <input name="duration" value={courseData.content.duration || ""} onChange={handleContentChange} placeholder="e.g. 8 weeks online course, 1 hour/day" />
                            </div>
                            <div className="form-grid">
                                <div className="form-group">
                                    <label>Original Price (₹)</label>
                                    <input name="original" value={courseData.content.hero?.prices?.original || ""} onChange={handlePriceChange} placeholder="2999" />
                                </div>
                                <div className="form-group">
                                    <label>Discounted Price (₹)</label>
                                    <input name="discounted" value={courseData.content.hero?.prices?.discounted || ""} onChange={handlePriceChange} placeholder="999" />
                                </div>
                                <div className="form-group">
                                    <label>Offer Expiry</label>
                                    <input name="expiry" value={courseData.content.hero?.prices?.expiry || ""} onChange={handlePriceChange} placeholder="21st May" />
                                </div>
                            </div>

                            <div className="dynamic-list" style={{ marginTop: '20px' }}>
                                <label>Hero Highlights (Checkmarks)</label>
                                {(courseData.content.hero?.highlights || []).map((h, i) => (
                                    <div key={i} className="list-item-row">
                                        <input placeholder="Text (e.g. Build modern websites from scratch)" value={h.text} onChange={(e) => {
                                            const newH = [...(courseData.content.hero.highlights || [])];
                                            newH[i].text = e.target.value;
                                            setCourseData(prev => ({ ...prev, content: { ...prev.content, hero: { ...prev.content.hero, highlights: newH } } }));
                                        }} />
                                        <input placeholder="Subtext (e.g. using the latest AI tools)" value={h.subtext} onChange={(e) => {
                                            const newH = [...(courseData.content.hero.highlights || [])];
                                            newH[i].subtext = e.target.value;
                                            setCourseData(prev => ({ ...prev, content: { ...prev.content, hero: { ...prev.content.hero, highlights: newH } } }));
                                        }} />
                                        <button type="button" onClick={() => {
                                            const newH = (courseData.content.hero.highlights || []).filter((_, idx) => idx !== i);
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
                                                highlights: [...(prev.content.hero?.highlights || []), { text: "", subtext: "" }]
                                            }
                                        }
                                    }));
                                }} className="add-btn"><FaPlus /> Add Highlight</button>
                            </div>
                        </div>

                        {/* Curriculum CMS */}
                        <div className="cms-section-card">
                            <h3>Curriculum / Modules</h3>
                            <div className="dynamic-list">
                                {(courseData.content.curriculum || []).map((m, i) => (
                                    <div key={i} className="list-item-block">
                                        <div className="block-header">
                                            <span>Module {i + 1}</span>
                                            <button type="button" onClick={() => removeListItem("curriculum", i)} className="delete-btn"><FaTrash /></button>
                                        </div>
                                        <input placeholder="Module Title" value={m.title} onChange={(e) => updateListItem("curriculum", i, "title", e.target.value)} />
                                        <textarea placeholder="Module Content (What you will learn)" value={m.content} onChange={(e) => updateListItem("curriculum", i, "content", e.target.value)} rows="2"></textarea>
                                    </div>
                                ))}
                                <button type="button" onClick={() => addListItem("curriculum", { title: "", content: "" })} className="add-btn"><FaPlus /> Add Module</button>
                            </div>
                        </div>

                        {/* Career Opportunities CMS */}
                        <div className="cms-section-card">
                            <h3>Career Opportunities & Salary</h3>

                            <div className="dynamic-list">
                                <label>Career Roles</label>
                                {(courseData.content.careerSection?.roles || []).map((r, i) => (
                                    <div key={i} className="list-item-block" style={{ background: '#f8fafc', padding: '15px', borderRadius: '8px', marginBottom: '15px' }}>
                                        <div className="block-header">
                                            <span>Role {i + 1}</span>
                                            <button type="button" onClick={() => {
                                                const newRoles = (courseData.content.careerSection?.roles || []).filter((_, idx) => idx !== i);
                                                setCourseData(prev => ({ ...prev, content: { ...prev.content, careerSection: { ...(prev.content.careerSection || {}), roles: newRoles } } }));
                                            }} className="delete-btn"><FaTrash /></button>
                                        </div>
                                        <div className="form-group full-width">
                                            <label>Role Title</label>
                                            <input value={r.title} onChange={(e) => {
                                                const newRoles = [...(courseData.content.careerSection?.roles || [])];
                                                newRoles[i].title = e.target.value;
                                                setCourseData(prev => ({ ...prev, content: { ...prev.content, careerSection: { ...(prev.content.careerSection || {}), roles: newRoles } } }));
                                            }} placeholder="e.g. Cloud Computing Architect" />
                                        </div>
                                        <div className="form-grid">
                                            <div className="form-group">
                                                <label>Min Salary</label>
                                                <input value={r.minSalary} onChange={(e) => {
                                                    const newRoles = [...(courseData.content.careerSection?.roles || [])];
                                                    newRoles[i].minSalary = e.target.value;
                                                    setCourseData(prev => ({ ...prev, content: { ...prev.content, careerSection: { ...(prev.content.careerSection || {}), roles: newRoles } } }));
                                                }} placeholder="8L" />
                                            </div>
                                            <div className="form-group">
                                                <label>Avg Salary</label>
                                                <input value={r.avgSalary} onChange={(e) => {
                                                    const newRoles = [...(courseData.content.careerSection?.roles || [])];
                                                    newRoles[i].avgSalary = e.target.value;
                                                    setCourseData(prev => ({ ...prev, content: { ...prev.content, careerSection: { ...(prev.content.careerSection || {}), roles: newRoles } } }));
                                                }} placeholder="12L" />
                                            </div>
                                            <div className="form-group">
                                                <label>Max Salary</label>
                                                <input value={r.maxSalary} onChange={(e) => {
                                                    const newRoles = [...(courseData.content.careerSection?.roles || [])];
                                                    newRoles[i].maxSalary = e.target.value;
                                                    setCourseData(prev => ({ ...prev, content: { ...prev.content, careerSection: { ...(prev.content.careerSection || {}), roles: newRoles } } }));
                                                }} placeholder="22L" />
                                            </div>
                                        </div>

                                        <div className="dynamic-list" style={{ marginTop: '15px' }}>
                                            <label>Top Recruiting Companies</label>
                                            {(r.companies || []).map((comp, compIdx) => (
                                                <div key={compIdx} className="list-item-row" style={{ display: 'grid', gridTemplateColumns: '1fr 2fr auto', gap: '10px', alignItems: 'center' }}>
                                                    <input placeholder="Company Name" value={comp.name} onChange={(e) => {
                                                        const newRoles = [...(courseData.content.careerSection?.roles || [])];
                                                        newRoles[i].companies[compIdx].name = e.target.value;
                                                        setCourseData(prev => ({ ...prev, content: { ...prev.content, careerSection: { ...(prev.content.careerSection || {}), roles: newRoles } } }));
                                                    }} />
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                        <input type="file" accept="image/*" onChange={async (e) => {
                                                            const file = e.target.files[0];
                                                            if (file) {
                                                                try {
                                                                    const compressed = await compressImage(file, 100);
                                                                    const newRoles = [...(courseData.content.careerSection?.roles || [])];
                                                                    newRoles[i].companies[compIdx].logo = compressed;
                                                                    setCourseData(prev => ({ ...prev, content: { ...prev.content, careerSection: { ...(prev.content.careerSection || {}), roles: newRoles } } }));
                                                                } catch (err) {
                                                                    console.error("Error compressing logo:", err);
                                                                    toast.error("Failed to compress logo");
                                                                }
                                                            }
                                                        }} style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px', width: '100%' }} />
                                                        {comp.logo && (
                                                            <div style={{ width: '40px', height: '40px', flexShrink: 0, borderRadius: '4px', overflow: 'hidden', border: '1px solid #ddd', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fff' }}>
                                                                <img src={comp.logo.startsWith('http') ? comp.logo : comp.logo} alt="logo preview" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                                                            </div>
                                                        )}
                                                    </div>
                                                    <button type="button" onClick={() => {
                                                        const newRoles = [...(courseData.content.careerSection?.roles || [])];
                                                        newRoles[i].companies = newRoles[i].companies.filter((_, idx) => idx !== compIdx);
                                                        setCourseData(prev => ({ ...prev, content: { ...prev.content, careerSection: { ...(prev.content.careerSection || {}), roles: newRoles } } }));
                                                    }} className="delete-btn"><FaTrash /></button>
                                                </div>
                                            ))}
                                            <button type="button" onClick={() => {
                                                const newRoles = [...(courseData.content.careerSection?.roles || [])];
                                                newRoles[i].companies.push({ name: "", logo: "" });
                                                setCourseData(prev => ({ ...prev, content: { ...prev.content, careerSection: { ...(prev.content.careerSection || {}), roles: newRoles } } }));
                                            }} className="add-btn"><FaPlus /> Add Company</button>
                                        </div>
                                    </div>
                                ))}
                                <button type="button" onClick={() => {
                                    setCourseData(prev => ({
                                        ...prev,
                                        content: {
                                            ...prev.content,
                                            careerSection: {
                                                ...(prev.content.careerSection || {}),
                                                roles: [...(prev.content.careerSection?.roles || []), { title: "", minSalary: "", avgSalary: "", maxSalary: "", companies: [] }]
                                            }
                                        }
                                    }));
                                }} className="add-btn"><FaPlus /> Add Career Role</button>
                            </div>
                        </div>

                        {/* Skills & Tools CMS */}
                        <div className="cms-section-card">
                            <h3>Skills & Tools</h3>
                            <div className="form-group full-width">
                                <label>Top Skills You Will Master (Comma separated)</label>
                                <textarea
                                    value={Array.isArray(courseData.content.skills) ? courseData.content.skills.join(", ") : (courseData.content.skills || "")}
                                    onChange={(e) => setCourseData(prev => ({ ...prev, content: { ...prev.content, skills: e.target.value } }))}
                                    rows="3"
                                    placeholder="e.g. Cloud Architecture, Virtualization, Cloud Security..."
                                />
                            </div>
                            <div className="form-group full-width">
                                <label>Tools Covered (Comma separated)</label>
                                <textarea
                                    value={Array.isArray(courseData.content.tools) ? courseData.content.tools.join(", ") : (courseData.content.tools || "")}
                                    onChange={(e) => setCourseData(prev => ({ ...prev, content: { ...prev.content, tools: e.target.value } }))}
                                    rows="3"
                                    placeholder="e.g. Amazon Web Services, Terraform, Docker..."
                                />
                            </div>
                        </div>

                        {/* Certification FAQs CMS */}
                        <div className="cms-section-card">
                            <h3>Exam & Certification FAQs</h3>
                            {(courseData.content.certificationQs || []).map((item, index) => (
                                <div key={index} className="module-edit-box">
                                    <div className="form-group full-width">
                                        <label>Question {index + 1}</label>
                                        <input
                                            type="text"
                                            value={item.q}
                                            onChange={(e) => updateListItem("certificationQs", index, "q", e.target.value)}
                                            placeholder="e.g. What are the prerequisites?"
                                        />
                                    </div>
                                    <div className="form-group full-width">
                                        <label>Answer {index + 1}</label>
                                        <textarea
                                            value={item.a}
                                            onChange={(e) => updateListItem("certificationQs", index, "a", e.target.value)}
                                            rows="2"
                                            placeholder="Answer to the question..."
                                        />
                                    </div>
                                    <button type="button" className="remove-btn" onClick={() => removeListItem("certificationQs", index)}>
                                        <FaTrash /> Remove FAQ
                                    </button>
                                </div>
                            ))}
                            <button
                                type="button"
                                className="add-btn"
                                onClick={() => addListItem("certificationQs", { q: "New Question", a: "New Answer" })}
                            >
                                + Add FAQ
                            </button>
                        </div>

                        <div className="cms-footer-actions">
                            <button type="submit" className="save-btn" disabled={loading}>
                                <FaSave /> {loading ? "Saving..." : "Save Course Content"}
                            </button>
                        </div>
                    </form>
                )}
            </div>

            <style jsx>{`
                .remove-btn {
                    display: inline-flex;
                    align-items: center;
                    gap: 6px;
                    padding: 8px 16px;
                    background-color: #fee2e2;
                    color: #ef4444;
                    border: 1px solid #fca5a5;
                    border-radius: 6px;
                    font-size: 14px;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.2s ease;
                    margin-top: 10px;
                }
                .remove-btn:hover {
                    background-color: #fecaca;
                    color: #dc2626;
                }
                .add-btn {
                    display: inline-flex;
                    align-items: center;
                    gap: 6px;
                    padding: 10px 20px;
                    background-color: #ecfdf5;
                    color: #059669;
                    border: 1px dashed #6ee7b7;
                    border-radius: 6px;
                    font-size: 15px;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.2s ease;
                    margin-top: 15px;
                    width: 100%;
                    justify-content: center;
                }
                .add-btn:hover {
                    background-color: #d1fae5;
                    color: #047857;
                }
                /* Additional generic nice styles for module-edit-box if needed */
                .module-edit-box {
                    background: #f8fafc;
                    border: 1px solid #e2e8f0;
                    border-radius: 8px;
                    padding: 20px;
                    margin-bottom: 20px;
                }
            `}</style>
        </div>
    );
}
